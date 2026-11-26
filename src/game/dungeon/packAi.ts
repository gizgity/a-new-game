import { DUNGEON_ACTIVE_AFFIXES, DUNGEON_AFFIX_ATTACKS, DUNGEON_PACK_AI as AI, DUNGEON_PACK_GUARD as GUARD,
  DUNGEON_ROLE_ATTACKS } from '../config/dungeonEncounters.js';
import { FIXED_STEP } from '../movement.js';
import type { ActionTarget } from './actions.js';
import type { DungeonDefense } from './damageResolver.js';
import type { DungeonEncounter, DungeonPackActor } from './encounters.js';
import { distance, type Point } from './geometry.js';
import { attackOffers, createPackWindup, roleAttackRange, type PackActiveAffix, type PackAttackOffers,
  type PackAttackSlot, type PackWindup } from './packAttacks.js';
import { PackNavigation, packMovement } from './packNavigation.js';
import type { WorldQueries, Zone } from './queries.js';

type Phase = 'dormant' | 'chase' | 'wait' | 'windup' | 'recovery' | 'return' | 'dead';
type Request = { key: PackWindup['key']; since: number };
type Brain = {
  phase: Phase; facing: Point; lastInteraction: number; request: Request | null; windup: PackWindup | null;
  recoveryUntil: number; roleReady: number; affixReady: number;
};
type Pack = {
  actors: DungeonPackActor[]; leader: DungeonPackActor; affix?: PackActiveAffix;
  swift: boolean; directionalGuard: boolean; escortSpeed: boolean; escortGuard: boolean; directlyAlerted: boolean;
};
type Player = Readonly<{ point: Point; zone: Zone; alive: boolean }>;
type Frame = Readonly<{
  token: string; tick: number; playing: boolean; player: Player;
  slowFor?: (actor: DungeonPackActor) => number;
}>;
type Candidate = { actor: DungeonPackActor; state: Brain; offers: PackAttackOffers };
type Bid = { item: Candidate; offer: NonNullable<PackAttackOffers['role']>; since: number };

const wakeable = (phase: Phase) => phase === 'dormant' || phase === 'return';
const live = (actor: DungeonPackActor) => actor.hp > 0;

// Sample live neighbours before any actor updates its position.
function neighbourhood(actors: ReadonlyMap<number, DungeonPackActor>) {
  const size = AI.relay, cells = new Map<string, DungeonPackActor[]>();
  const cell = (coordinate: number) => Math.floor(coordinate / size);
  const key = (x: number, y: number) => `${x},${y}`;
  for (const actor of actors.values()) {
    if (!live(actor)) continue;
    const id = key(cell(actor.point.x), cell(actor.point.y));
    const bucket = cells.get(id);
    if (bucket) bucket.push(actor);
    else cells.set(id, [actor]);
  }
  return (point: Point, range: number) => {
    const neighbours: DungeonPackActor[] = [];
    for (let y = cell(point.y - range); y <= cell(point.y + range); y++) {
      for (let x = cell(point.x - range); x <= cell(point.x + range); x++) {
        const bucket = cells.get(key(x, y));
        if (bucket) neighbours.push(...bucket);
      }
    }
    return neighbours;
  };
}

export class DungeonPackAI {
  private readonly brains = new Map<number, Brain>();
  private readonly packs = new Map<string, Pack>();
  private readonly rallyLeaders: DungeonPackActor[] = [];
  private readonly nav = new PackNavigation();
  private readonly playerHits = new Set<number>();
  private readonly separationRange: number;
  private tick: number | null = null;
  private dungeonActive = false;
  private attackOrdinal = 0;

  constructor(readonly encounter: DungeonEncounter, private readonly queries: WorldQueries, private readonly areaScale: number,
    private readonly nextCast = () => ++this.attackOrdinal) {
    let maxRadius = 0;
    for (const actor of encounter.actors.values()) {
      this.brains.set(actor.id, { phase: 'dormant', facing: { x: 1, y: 0 }, lastInteraction: 0, request: null,
        windup: null, recoveryUntil: 0, roleReady: 0, affixReady: 0 });
      maxRadius = Math.max(maxRadius, actor.radius);
    }
    this.separationRange = 2 * maxRadius;
    for (const id of [...encounter.packs.keys()].sort()) {
      const { memberIds, affixes } = encounter.packs.get(id)!;
      const actors = memberIds.map(actorId => encounter.actors.get(actorId)!).sort((a, b) => a.id - b.id);
      const leader = actors.find(actor => actor.leader)!;
      const pack = { actors, leader, affix: DUNGEON_ACTIVE_AFFIXES.find(id => affixes.leader.includes(id)),
        swift: affixes.leader.includes('swift'), directionalGuard: affixes.leader.includes('directionalGuard'),
        escortSpeed: affixes.escorts === 'escortSpeed', escortGuard: affixes.escorts === 'escortGuard', directlyAlerted: false };
      this.packs.set(id, pack);
      if (affixes.leader.includes('rally')) this.rallyLeaders.push(leader);
    }
  }

  stateFor(actorId: number) {
    const state = this.brains.get(actorId);
    return state ? { ...state, phase: live(this.encounter.actors.get(actorId)!) ? state.phase : 'dead' as const } : null;
  }

  actionTargets(activeOnly = false): ActionTarget[] {
    const targets: ActionTarget[] = [];
    for (const actor of this.encounter.actors.values()) {
      const { phase } = this.brains.get(actor.id)!;
      const alive = live(actor);
      const active = alive && this.dungeonActive && !wakeable(phase) && phase !== 'dead';
      if (activeOnly && !active) continue;
      targets.push({ id: actor.id, point: actor.point, zone: actor.zone, alive, active });
    }
    return targets;
  }

  defenseFor(actor: DungeonPackActor, tick: number): DungeonDefense | undefined {
    const state = this.brains.get(actor.id)!;
    const pack = this.packs.get(actor.packId)!;
    const escort = !actor.leader && actor.rarity === 'blue' && pack.escortGuard && live(pack.leader) && pack.leader.zone === actor.zone;
    const bulwark = actor.role === 'bulwark' && !state.windup && tick >= state.recoveryUntil;
    const directional = actor.leader && pack.directionalGuard && tick % GUARD.directional.cycle < GUARD.directional.activeTicks;
    if (!bulwark && !directional && !escort) return actor.defense;
    const guards = [...(actor.defense?.guards ?? [])];
    if (bulwark) {
      guards.push({ direction: state.facing, ...GUARD.bulwark });
    }
    if (directional) {
      const { halfAngle, reduction } = GUARD.directional;
      guards.push({ direction: state.facing, halfAngle, reduction });
    }
    return { scale: actor.defense?.scale, guards, reduction: Math.max(actor.defense?.reduction ?? 0, escort ? GUARD.escort : 0) };
  }

  cancelDeadWindups() {
    const cancelled: PackWindup[] = [];
    for (const [id, state] of this.brains) {
      if (!state.windup || live(this.encounter.actors.get(id)!)) continue;
      cancelled.push(state.windup);
      state.phase = 'dead';
      state.windup = state.request = null;
      this.nav.clear(id);
    }
    return cancelled;
  }

  /** Called with contacts accepted by the batch on this tick; hit-alert is consumed on the next step. */
  recordContact(token: string, tick: number, actorId: number, kind: 'playerHit' | 'hitPlayer') {
    if (token !== this.encounter.token || tick !== this.tick || !this.dungeonActive) return false;
    const state = this.brains.get(actorId);
    if (!state) return false;
    state.lastInteraction = tick;
    if (kind === 'playerHit') this.playerHits.add(actorId);
    return true;
  }

  /** Called at the commit boundary of the shared batch. The caller emits damage only on success. */
  finishWindup(token: string, tick: number, windup: PackWindup, outcome: 'commit' | 'cancel') {
    if (token !== this.encounter.token || tick !== this.tick || !this.dungeonActive || windup.commitTick !== tick) return false;
    const actor = this.encounter.actors.get(windup.actorId), state = this.brains.get(windup.actorId);
    if (!actor || state?.windup !== windup) return false;
    state.windup = null;
    state.phase = live(actor) ? 'chase' : 'dead';
    if (outcome === 'cancel' || !live(actor)) return false;
    if (windup.key === actor.role) {
      const { cycle, windup: duration, recovery } = DUNGEON_ROLE_ATTACKS[actor.role];
      state.roleReady = cycle ? tick + cycle - duration : Infinity;
      state.recoveryUntil = tick + recovery;
      if (recovery) state.phase = 'recovery';
    } else {
      state.affixReady = tick + DUNGEON_AFFIX_ATTACKS.cooldown;
    }
    return true;
  }

  /** Apply zone isolation immediately after the gate transaction, before publishing the frame. */
  isolate(token: string) {
    const cancelled: PackWindup[] = [];
    if (token !== this.encounter.token) return cancelled;
    this.dungeonActive = false;
    this.playerHits.clear();
    for (const [id, state] of this.brains) {
      state.request = null;
      if (!state.windup) continue;
      cancelled.push(state.windup);
      state.windup = null;
      state.phase = live(this.encounter.actors.get(id)!) ? 'chase' : 'dead';
    }
    return cancelled;
  }

  step(frame: Frame) {
    const { token, tick, player } = frame;
    if (!frame.playing || token !== this.encounter.token || !Number.isSafeInteger(tick) || tick < 0 ||
        this.tick !== null && tick !== this.tick + 1) return null;
    const target = player.alive && player.zone === 'dungeon' ? player.point : null;
    if (target) {
      for (const [id, state] of this.brains) {
        if (state.windup && state.windup.commitTick < tick && live(this.encounter.actors.get(id)!)) {
          throw new Error('Pack windup was not resolved at its commit tick');
        }
      }
    }
    this.tick = tick;
    const cancelled = target ? [] : this.isolate(token);
    this.dungeonActive = target !== null;
    const nearby = neighbourhood(this.encounter.actors);
    if (target) this.alert(target, tick, nearby);
    this.playerHits.clear();

    const moved: { actor: DungeonPackActor; state: Brain; point: Point }[] = [];
    const due: PackWindup[] = [];
    const contenders: { actor: DungeonPackActor; state: Brain }[] = [];
    const occupied = { melee: 0, ranged: 0, special: 0 };
    for (const actor of this.encounter.actors.values()) {
      const state = this.brains.get(actor.id)!;
      if (!live(actor)) {
        if (state.phase === 'dead') continue;
        if (state.windup) cancelled.push(state.windup);
        state.phase = 'dead';
        state.windup = state.request = null;
        this.nav.clear(actor.id);
        continue;
      }
      if (state.windup) {
        occupied[state.windup.slot]++;
        if (state.windup.commitTick === tick) due.push(state.windup);
        continue;
      }
      if (state.phase === 'dormant' || state.phase === 'dead' || tick < state.recoveryUntil) continue;
      if (state.phase === 'recovery') state.phase = 'chase';
      if (!player.alive) continue;
      if (!wakeable(state.phase) && tick - state.lastInteraction >= AI.leashTicks && distance(actor.point, actor.home) > AI.leash) {
        state.phase = 'return';
        state.request = null;
        this.nav.clear(actor.id);
      }
      const point = this.move(actor, state, frame, target, nearby);
      if (point !== actor.point) moved.push({ actor, state, point });
      if (target && !wakeable(state.phase)) contenders.push({ actor, state });
    }
    for (const { actor, state, point } of moved) {
      const length = distance(actor.point, point);
      if (length) state.facing = { x: (point.x - actor.point.x) / length, y: (point.y - actor.point.y) / length };
      actor.point = point;
      if (state.phase === 'return' && distance(actor.point, actor.spawn) <= AI.homeTolerance) this.sleep(actor, state);
    }
    const started = target ? this.admit(contenders.map(({ actor, state }) => ({ actor, state, offers: attackOffers(actor,
      target, state.facing, this.areaScale, tick >= state.roleReady,
      tick >= state.affixReady ? this.packs.get(actor.packId)!.affix : undefined, this.queries) })), occupied, tick) : [];
    return { started, due: due.sort((a, b) => a.attackId - b.attackId), cancelled };
  }

  private alert(target: Point, tick: number, nearby: ReturnType<typeof neighbourhood>) {
    const direct: DungeonPackActor[] = [];
    const sleepingPacks = new Set<string>();
    for (const [id, pack] of this.packs) {
      let source: DungeonPackActor | null = null;
      let asleep = false, active = false, wake = false;
      for (const actor of pack.actors) {
        const state = this.brains.get(actor.id)!;
        const alive = live(actor);
        const sleeping = alive && wakeable(state.phase);
        const sees = alive && Math.abs(actor.point.x - target.x) <= AI.sight && Math.abs(actor.point.y - target.y) <= AI.sight &&
          distance(actor.point, target) <= AI.sight && this.queries.lineOfSight(actor.point, target, actor.zone);
        const hit = this.playerHits.has(actor.id);
        if (sees) state.lastInteraction = tick;
        if (!source && (sees || hit)) source = actor;
        wake ||= sleeping && sees || hit;
        asleep ||= sleeping;
        active ||= alive && !sleeping;
      }
      if (!active) pack.directlyAlerted = false;
      if (source && !pack.directlyAlerted) {
        pack.directlyAlerted = true;
        if (live(source)) direct.push(source);
      }
      if (asleep) {
        if (wake) this.wake(pack, tick);
        else sleepingPacks.add(id);
      }
    }
    for (const source of direct) {
      for (const other of nearby(source.point, AI.relay)) {
        if (source.zone !== other.zone || !sleepingPacks.has(other.packId) ||
            distance(source.point, other.point) > AI.relay || !this.queries.lineOfSight(source.point, other.point, source.zone)) continue;
        this.wake(this.packs.get(other.packId)!, tick);
        sleepingPacks.delete(other.packId);
      }
    }
  }

  private wake(pack: Pack, tick: number) {
    for (const actor of pack.actors) {
      const state = this.brains.get(actor.id)!;
      if (!live(actor) || !wakeable(state.phase)) continue;
      state.phase = 'chase';
      if (!this.playerHits.has(actor.id)) state.lastInteraction = tick;
      this.nav.clear(actor.id);
    }
  }

  private sleep(actor: DungeonPackActor, state: Brain) {
    state.phase = 'dormant';
    this.nav.clear(actor.id);
  }

  private move(actor: DungeonPackActor, state: Brain, frame: Frame, target: Point | null, nearby: ReturnType<typeof neighbourhood>) {
    const returning = state.phase === 'return';
    if (!returning && !target) return actor.point;
    if (returning && distance(actor.point, actor.spawn) <= AI.homeTolerance) {
      this.sleep(actor, state);
      return actor.point;
    }
    const range = roleAttackRange(actor.role, this.areaScale);
    const destination = returning ? actor.spawn : target!;
    const archer = actor.role === 'archer';
    const gap = distance(actor.point, destination);
    const hold = !returning && gap <= range && (!archer || gap >= AI.archerMin) &&
      this.queries.lineOfSight(actor.point, destination, actor.zone);
    if (hold) this.nav.clear(actor.id);
    const waypoint = hold ? null : this.nav.waypoint(actor, {
      kind: returning ? 'return' : archer ? 'archer' : 'melee', target: destination, range,
    }, this.queries);
    if (!hold && !waypoint) return actor.point;

    const pack = this.packs.get(actor.packId)!;
    const escort = !actor.leader && actor.rarity === 'blue' && pack.escortSpeed && live(pack.leader) && pack.leader.zone === actor.zone;
    const rally = !escort && this.rallyLeaders.some(leader => leader !== actor && leader.zone === actor.zone && live(leader) &&
      distance(actor.point, leader.point) <= AI.rallyRange && this.queries.lineOfSight(leader.point, actor.point, actor.zone));
    const haste = (actor.leader && pack.swift ? AI.swift : 0) + (escort ? AI.escortSpeed : rally ? AI.rally : 0);
    const slow = Math.max(0, Math.min(1, frame.slowFor?.(actor) ?? 0));
    const maxStep = actor.moveSpeed * (1 + haste) * (1 - slow) * FIXED_STEP;
    return packMovement(actor, waypoint, maxStep, nearby(actor.point, this.separationRange), this.queries);
  }

  private admit(candidates: Candidate[], occupied: Record<PackAttackSlot, number>, tick: number) {
    const started: PackWindup[] = [];
    const bid = (item: Candidate, offer: Bid['offer']): Bid => ({ item, offer,
      since: item.state.request?.key === offer.key ? item.state.request.since : tick });
    const grant = ({ item: { actor, state }, offer }: Bid) => {
      occupied[offer.slot]++;
      const windup = createPackWindup(actor, offer, this.nextCast(), tick);
      state.windup = windup;
      state.request = null;
      state.phase = 'windup';
      state.facing = windup.direction;
      this.nav.clear(actor.id);
      started.push(windup);
    };
    const order = (a: Bid, b: Bid) => a.since - b.since || a.item.actor.id - b.item.actor.id;
    const special: Bid[] = [];
    const roles: Bid[] = [];
    for (const item of candidates) {
      const { affix, role } = item.offers;
      const offer = affix ?? role;
      if (!offer) {
        item.state.request = null;
        item.state.phase = 'chase';
        continue;
      }
      (offer.slot === 'special' ? special : roles).push(bid(item, offer));
    }
    for (const entry of special.sort(order)) {
      if (occupied.special < AI.slots.special) grant(entry);
      else {
        const { item, offer, since } = entry;
        const role = item.offers.role;
        if (role && role.slot !== 'special') roles.push(bid(item, role));
        else {
          item.state.request = { key: offer.key, since };
          item.state.phase = 'wait';
        }
      }
    }
    for (const entry of roles.sort(order)) {
      const { item, offer, since } = entry;
      if (occupied[offer.slot] < AI.slots[offer.slot]) grant(entry);
      else {
        item.state.request = { key: offer.key, since };
        item.state.phase = 'wait';
      }
    }
    return started;
  }
}
