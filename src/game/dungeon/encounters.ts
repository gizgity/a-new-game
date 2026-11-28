import {
  DUNGEON_ACTIVE_AFFIXES, DUNGEON_ESCORT_AFFIXES, DUNGEON_ESCORT_SCALE,
  DUNGEON_LEADER_SCALE, DUNGEON_PASSIVE_AFFIXES, DUNGEON_ROLES,
} from '../config/dungeonEncounters.js';
import type { DungeonDamageActor } from './damageResolver.js';
import { distance, EPS, type Point } from './geometry.js';
import { hashSeed, WorldRandom } from './random.js';
import { validIdentity, validModifiers, type MapIdentity } from './roster.js';
import type { WorldDefinition, WorldSession, WorldSessionBinding } from './session.js';
import { resolveDungeonNodeStats, scaleDungeonEnemy } from './skillStats.js';

type PackAnchor = WorldDefinition['packAnchors'][number];
type Spawn = PackAnchor['members'][number];
const leaderPool = [...DUNGEON_PASSIVE_AFFIXES, ...DUNGEON_ACTIVE_AFFIXES] as const;
type LeaderAffix = typeof leaderPool[number];
type EscortAffix = typeof DUNGEON_ESCORT_AFFIXES[number];
type AffixRoll = Readonly<{ seed: number; leader: readonly LeaderAffix[]; escorts: EscortAffix | null; draws: number }>;

export type DungeonPackActor = DungeonDamageActor & {
  readonly side: 'enemy';
  readonly zone: 'dungeon';
  readonly role: Spawn['role'];
  readonly rarity: Spawn['rarity'];
  readonly packId: string;
  readonly memberId: string;
  readonly leader: boolean;
  readonly spawn: Point;
  readonly home: Point;
  readonly killWeight: number;
  readonly eliteUnits: number;
  readonly maxHP: number;
  readonly damage: number;
  readonly moveSpeed: number;
  point: Point;
};

type DungeonPack = Readonly<{
  rarity: PackAnchor['rarity']; home: Point; homeRegionId: string; clusterId: string;
  memberIds: readonly number[]; affixes: AffixRoll;
}>;

export type DungeonEncounter = Readonly<{
  identity: MapIdentity; token: string; actors: ReadonlyMap<number, DungeonPackActor>;
  packs: ReadonlyMap<string, DungeonPack>; nextSpawnId: number;
}>;

const validId = (id: string) => typeof id === 'string' && /^[!-~]+$/.test(id);
const validWeight = (n: number) => Number.isSafeInteger(n) && n >= 0;

function rollAffixes(id: MapIdentity, pack: PackAnchor): AffixRoll {
  const fields = [id.worldSpecVersion, id.generatorVersion, id.mapSeed, id.nodeId,
    id.depth, id.ascension, id.modifierSnapshotId, pack.packId];
  const seed = hashSeed('dr-p2-affix-v1|' + JSON.stringify(fields));
  const rng = new WorldRandom(seed);
  const pick = <T>(pool: readonly T[]): T => pool[rng.integer(0, pool.length - 1)];
  const leader: LeaderAffix[] = [];
  if (pack.rarity !== 'white') leader.push(pick(leaderPool));
  if (pack.rarity === 'amber') {
    const first = leader[0];
    const pool = DUNGEON_PASSIVE_AFFIXES.some(affix => affix === first) ? leaderPool : DUNGEON_PASSIVE_AFFIXES;
    leader.push(pick(pool.filter(affix => affix !== first)));
  }
  const escorts = pack.blueEscortPack ? pick(DUNGEON_ESCORT_AFFIXES) : null;
  return { seed, leader, escorts, draws: rng.draws };
}

function overlaps(spawns: readonly Spawn[]) {
  const ordered = [...spawns].sort((a, b) => a.x - b.x);
  const maxRadius = Math.max(...ordered.map(spawn => spawn.radius));
  for (const [i, spawn] of ordered.entries()) {
    for (let j = i - 1; j >= 0; j--) {
      const other = ordered[j];
      if (spawn.x - other.x >= spawn.radius + maxRadius + EPS) break;
      if (distance(spawn, other) < spawn.radius + other.radius + EPS) return spawn.memberId;
    }
  }
  return null;
}

const scaledEncounters = new WeakSet<DungeonEncounter>();

export function isEncounterAdaptiveScaled(encounter: DungeonEncounter): boolean {
  return scaledEncounters.has(encounter);
}

/**
 * Apply adaptive HP/damage scaling in-place on `encounter.actors` once so
 * `DungeonPackCombat`, `DungeonPackAI`, and `DungeonDamageResolver` share identical actor references.
 */
export function applyEncounterAdaptiveScale(
  encounter: DungeonEncounter,
  adaptiveScale: Readonly<{ monsterHp: number; damage: number }>,
): void {
  if (scaledEncounters.has(encounter)) return;
  if (adaptiveScale.monsterHp === 1 && adaptiveScale.damage === 1) return;
  scaledEncounters.add(encounter);
  for (const actor of encounter.actors.values()) {
    const mutable = actor as { hp: number; maxHP: number; damage: number };
    mutable.hp *= adaptiveScale.monsterHp;
    mutable.maxHP *= adaptiveScale.monsterHp;
    mutable.damage *= adaptiveScale.damage;
  }
}

/** Prepare a fresh encounter at node entry. The caller publishes it only on success. */
export function createDungeonEncounter(session: WorldSession, binding: WorldSessionBinding,
  adaptiveScale?: Readonly<{ monsterHp: number; damage: number }>) {
  const reject = (reason: string, id?: string) => ({ ok: false as const, reason, ...(id === undefined ? {} : { id }) });
  if (!session.matches(binding)) return reject('WRONG_SESSION');
  if (!session.playing) return reject('NOT_PLAYING');
  const { identity, modifiers, packAnchors, layout, budget } = session.definition;
  if (!validIdentity(identity) || !validModifiers(identity.depth, modifiers) ||
      !Array.isArray(packAnchors) || packAnchors.length < 45 || packAnchors.length > 70) return reject('INVALID_WORLD');

  const regions = new Map(layout.regions.map(region => [region.id, region.kind]));
  const packs = new Map<string, DungeonPack & { memberIds: number[] }>();
  const spawns = new Map<string, { spawn: Spawn; pack: PackAnchor }>();
  const totals = { totalKill: 0, totalElite: 0, mainKill: 0, mainElite: 0 };
  for (const pack of packAnchors as readonly PackAnchor[]) {
    if (!pack || !validId(pack.packId) || !validId(pack.clusterId) || !regions.has(pack.homeRegionId) ||
        !Object.hasOwn(DUNGEON_LEADER_SCALE, pack.rarity) || !Array.isArray(pack.members) || !pack.home ||
        typeof pack.blueEscortPack !== 'boolean' || (pack.blueEscortPack && pack.rarity !== 'amber')) {
      return reject('INVALID_PACK', pack?.packId);
    }
    if (packs.has(pack.packId)) return reject('DUPLICATE_ID', pack.packId);
    let leaders = 0, kill = 0, elite = 0;
    for (const spawn of pack.members as readonly Spawn[]) {
      if (!spawn || !validId(spawn.memberId) || !Object.hasOwn(DUNGEON_ROLES, spawn.role) ||
          typeof spawn.leader !== 'boolean' || spawn.rarity !== (spawn.leader ? pack.rarity : pack.blueEscortPack ? 'blue' : 'white') ||
          spawn.homeRegionId !== pack.homeRegionId || spawn.clusterId !== pack.clusterId ||
          !validWeight(spawn.killWeight) || spawn.killWeight === 0 || !validWeight(spawn.eliteUnits) ||
          !Number.isFinite(spawn.radius) || spawn.radius <= 0 || !spawn.offset ||
          spawn.offset.x !== spawn.x - pack.home.x || spawn.offset.y !== spawn.y - pack.home.y ||
          (spawn.leader && (spawn.role === 'volatile' || spawn.x !== pack.home.x || spawn.y !== pack.home.y))) {
        return reject('INVALID_MEMBER', spawn?.memberId ?? pack.packId);
      }
      if (spawns.has(spawn.memberId)) return reject('DUPLICATE_ID', spawn.memberId);
      if (!session.queries.canOccupy(spawn, spawn.radius, 'dungeon')) return reject('INVALID_OCCUPANCY', spawn.memberId);
      spawns.set(spawn.memberId, { spawn, pack });
      leaders += Number(spawn.leader);
      kill += spawn.killWeight;
      elite += spawn.eliteUnits;
    }
    if (leaders !== 1) return reject('INVALID_PACK', pack.packId);
    if (kill !== pack.killWeight || elite !== pack.eliteUnits) return reject('INVALID_BUDGET', pack.packId);
    totals.totalKill += kill;
    totals.totalElite += elite;
    if (regions.get(pack.homeRegionId) === 'main') {
      totals.mainKill += kill;
      totals.mainElite += elite;
    }
    packs.set(pack.packId, {
      rarity: pack.rarity, home: pack.home, homeRegionId: pack.homeRegionId, clusterId: pack.clusterId,
      memberIds: [], affixes: rollAffixes(identity, pack),
    });
  }
  if (!budget || totals.totalElite === 0 || totals.totalKill !== budget.totalKill || totals.totalElite !== budget.totalElite ||
      totals.mainKill !== budget.mainKill || totals.mainElite !== budget.mainElite) return reject('INVALID_BUDGET');
  const overlap = overlaps([...spawns.values()].map(({ spawn }) => spawn));
  if (overlap) return reject('INVALID_OCCUPANCY', overlap);

  const node = resolveDungeonNodeStats(modifiers);
  const adaptive = adaptiveScale && (adaptiveScale.monsterHp !== 1 || adaptiveScale.damage !== 1)
    ? { hp: adaptiveScale.monsterHp, damage: adaptiveScale.damage }
    : undefined;
  const actors = new Map<number, DungeonPackActor>();
  for (const memberId of [...spawns.keys()].sort()) {
    const { spawn, pack } = spawns.get(memberId)!;
    const { role, leader, rarity, radius, killWeight, eliteUnits, x, y } = spawn;
    const profile = DUNGEON_ROLES[role];
    const scale = leader ? DUNGEON_LEADER_SCALE[rarity] : DUNGEON_ESCORT_SCALE[pack.blueEscortPack ? 'blue' : 'white'];
    const { hp, damage } = scaleDungeonEnemy({ ...profile, kind: 'monster' }, identity.depth, identity.ascension, node, scale, adaptive);
    const id = actors.size + 1;
    actors.set(id, {
      id, side: 'enemy', zone: 'dungeon', role, leader, rarity, radius, killWeight, eliteUnits,
      packId: pack.packId, memberId, spawn: { x, y }, home: pack.home, point: { x, y },
      hp, maxHP: hp, damage, moveSpeed: profile.speed * node.monsterMoveScale,
    });
    packs.get(pack.packId)!.memberIds.push(id);
  }
  const encounter: DungeonEncounter = { identity, token: session.token, actors, packs, nextSpawnId: actors.size + 1 };
  if (adaptive) scaledEncounters.add(encounter);
  return { ok: true as const, encounter };
}
