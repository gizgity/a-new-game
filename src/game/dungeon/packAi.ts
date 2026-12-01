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
type GuardEntry = { direction: Point; halfAngle: number; reduction: number };
type DefenseCache = { scale?: number; guards: GuardEntry[]; reduction: number };
type EscortDefenseCache = { scale?: number; guards: DungeonDefense['guards']; reduction: number };
type Brain = {
  phase: Phase; facing: Point; lastInteraction: number; request: Request | null; windup: PackWindup | null;
  recoveryUntil: number; roleReady: number; affixReady: number;
  guardDefense?: DefenseCache; escortDefense?: EscortDefenseCache;
  bulwarkGuard?: GuardEntry; directionalGuard?: GuardEntry;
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
const cellCoord = (coordinate: number) => Math.floor(coordinate / AI.relay);
const cellKey = (cx: number, cy: number) => ((cx & 0xffff) << 16) | (cy & 0xffff);
const orderBids = (a: Bid, b: Bid) => a.since - b.since || a.item.actor.id - b.item.actor.id;
const orderWindups = (a: PackWindup, b: PackWindup) => a.attackId - b.attackId;

export class DungeonPackAI {
  private readonly brains = new Map<number, Brain>();
  private readonly packs = new Map<string, Pack>();
  private readonly rallyLeaders: DungeonPackActor[] = [];
  private readonly nav = new PackNavigation();
  private readonly playerHits = new Set<number>();
  private readonly gridCells = new Map<number, DungeonPackActor[]>();
  private readonly usedBuckets: DungeonPackActor[][] = [];
  private readonly bucketPool: DungeonPackActor[][] = [];
  private readonly neighboursScratch: DungeonPackActor[] = [];
  private readonly movedActors: DungeonPackActor[] = [];
  private readonly movedStates: Brain[] = [];
  private readonly movedPoints: Point[] = [];
  private readonly contenderActors: DungeonPackActor[] = [];
  private readonly contenderStates: Brain[] = [];
  private readonly candidatesScratch: Candidate[] = [];
  private readonly candidatePool: Candidate[] = [];
  private readonly specialScratch: Bid[] = [];
  private readonly rolesScratch: Bid[] = [];
  private readonly bidPool: Bid[] = [];
  private readonly directScratch: DungeonPackActor[] = [];
  private readonly sleepingPacksScratch = new Set<string>();
  private readonly occupiedScratch: Record<PackAttackSlot, number> = { melee: 0, ranged: 0, special: 0 };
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

  /** Zero-allocation read-only view for renderers (do not mutate). */
  peekState(actorId: number): Readonly<Brain> | undefined {
    return this.brains.get(actorId);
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

  aggroSummary(): { aggroCount: number; blueLeaderAggro: boolean; amberLeaderAggro: boolean } {
    if (!this.dungeonActive) return { aggroCount: 0, blueLeaderAggro: false, amberLeaderAggro: false };
    let aggroCount = 0;
    let blueLeaderAggro = false;
    let amberLeaderAggro = false;
    for (const pack of this.packs.values()) {
      for (const actor of pack.actors) {
        if (!live(actor)) continue;
        const brain = this.brains.get(actor.id);
        if (!brain || wakeable(brain.phase) || brain.phase === 'dead') continue;
        aggroCount++;
        if (actor.leader) {
          if (actor.rarity === 'blue') blueLeaderAggro = true;
          else if (actor.rarity === 'amber') amberLeaderAggro = true;
        }
      }
    }
    return { aggroCount, blueLeaderAggro, amberLeaderAggro };
  }

  defenseFor(actor: DungeonPackActor, tick: number): DungeonDefense | undefined {
    const state = this.brains.get(actor.id)!;
    const pack = this.packs.get(actor.packId)!;
    const escort = !actor.leader && actor.rarity === 'blue' && pack.escortGuard && live(pack.leader) && pack.leader.zone === actor.zone;
    const bulwark = actor.role === 'bulwark' && !state.windup && tick >= state.recoveryUntil;
    const directional = actor.leader && pack.directionalGuard && tick % GUARD.directional.cycle < GUARD.directional.activeTicks;
    if (!bulwark && !directional && !escort) return actor.defense;
    const baseGuards = actor.defense?.guards;
    const reduction = Math.max(actor.defense?.reduction ?? 0, escort ? GUARD.escort : 0);
    if (!bulwark && !directional) {
      let cache = state.escortDefense;
      if (!cache) {
        cache = state.escortDefense = { scale: actor.defense?.scale, guards: baseGuards, reduction };
      } else {
        cache.scale = actor.defense?.scale;
        cache.guards = baseGuards;
        cache.reduction = reduction;
      }
      return cache;
    }
    let cache = state.guardDefense;
    if (!cache) {
      cache = state.guardDefense = { scale: actor.defense?.scale, guards: [], reduction };
    } else {
      cache.scale = actor.defense?.scale;
      cache.guards.length = 0;
      cache.reduction = reduction;
    }
    if (baseGuards) {
      for (let i = 0; i < baseGuards.length; i++) cache.guards.push(baseGuards[i]);
    }
    if (bulwark) {
      let guard = state.bulwarkGuard;
      if (!guard) {
        guard = state.bulwarkGuard = { direction: state.facing, halfAngle: GUARD.bulwark.halfAngle, reduction: GUARD.bulwark.reduction };
      } else {
        guard.direction = state.facing;
      }
      cache.guards.push(guard);
    }
    if (directional) {
      let guard = state.directionalGuard;
      if (!guard) {
        guard = state.directionalGuard = { direction: state.facing, halfAngle: GUARD.directional.halfAngle, reduction: GUARD.directional.reduction };
      } else {
        guard.direction = state.facing;
      }
      cache.guards.push(guard);
    }
    return cache;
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

  private buildGrid() {
    for (let i = 0; i < this.usedBuckets.length; i++) {
      const bucket = this.usedBuckets[i];
      bucket.length = 0;
      this.bucketPool.push(bucket);
    }
    this.usedBuckets.length = 0;
    this.gridCells.clear();
    for (const actor of this.encounter.actors.values()) {
      if (!live(actor)) continue;
      const id = cellKey(cellCoord(actor.point.x), cellCoord(actor.point.y));
      let bucket = this.gridCells.get(id);
      if (!bucket) {
        bucket = this.bucketPool.pop() ?? [];
        this.gridCells.set(id, bucket);
        this.usedBuckets.push(bucket);
      }
      bucket.push(actor);
    }
  }

  private queryNearby(point: Point, range: number): readonly DungeonPackActor[] {
    const out = this.neighboursScratch;
    out.length = 0;
    const minY = cellCoord(point.y - range);
    const maxY = cellCoord(point.y + range);
    const minX = cellCoord(point.x - range);
    const maxX = cellCoord(point.x + range);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const bucket = this.gridCells.get(cellKey(x, y));
        if (bucket) {
          for (let i = 0; i < bucket.length; i++) out.push(bucket[i]);
        }
      }
    }
    return out;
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
    this.buildGrid();
    if (target) this.alert(target, tick);
    this.playerHits.clear();

    this.movedActors.length = 0;
    this.movedStates.length = 0;
    this.movedPoints.length = 0;
    this.contenderActors.length = 0;
    this.contenderStates.length = 0;
    const due: PackWindup[] = [];
    const occupied = this.occupiedScratch;
    occupied.melee = 0;
    occupied.ranged = 0;
    occupied.special = 0;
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
      const point = this.move(actor, state, frame, target);
      if (point !== actor.point) {
        this.movedActors.push(actor);
        this.movedStates.push(state);
        this.movedPoints.push(point);
      }
      if (target && !wakeable(state.phase)) {
        this.contenderActors.push(actor);
        this.contenderStates.push(state);
      }
    }
    for (let i = 0; i < this.movedActors.length; i++) {
      const actor = this.movedActors[i];
      const state = this.movedStates[i];
      const point = this.movedPoints[i];
      const length = distance(actor.point, point);
      if (length) state.facing = { x: (point.x - actor.point.x) / length, y: (point.y - actor.point.y) / length };
      actor.point = point;
      if (state.phase === 'return' && distance(actor.point, actor.spawn) <= AI.homeTolerance) this.sleep(actor, state);
    }
    this.movedActors.length = 0;
    this.movedStates.length = 0;
    this.movedPoints.length = 0;
    let started: PackWindup[];
    if (target) {
      const candidates = this.candidatesScratch;
      candidates.length = 0;
      for (let i = 0; i < this.contenderActors.length; i++) {
        const actor = this.contenderActors[i];
        const state = this.contenderStates[i];
        const offers = attackOffers(actor, target, state.facing, this.areaScale, tick >= state.roleReady,
          tick >= state.affixReady ? this.packs.get(actor.packId)!.affix : undefined, this.queries);
        let candidate = this.candidatePool.pop();
        if (candidate) {
          candidate.actor = actor;
          candidate.state = state;
          candidate.offers = offers;
        } else {
          candidate = { actor, state, offers };
        }
        candidates.push(candidate);
      }
      started = this.admit(candidates, occupied, tick);
      for (let i = 0; i < candidates.length; i++) this.candidatePool.push(candidates[i]);
      candidates.length = 0;
    } else {
      started = [];
    }
    this.contenderActors.length = 0;
    this.contenderStates.length = 0;
    return { started, due: due.length > 1 ? due.sort(orderWindups) : due, cancelled };
  }

  private alert(target: Point, tick: number) {
    const direct = this.directScratch;
    const sleepingPacks = this.sleepingPacksScratch;
    direct.length = 0;
    sleepingPacks.clear();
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
    for (let i = 0; i < direct.length; i++) {
      const source = direct[i];
      const neighbours = this.queryNearby(source.point, AI.relay);
      for (let j = 0; j < neighbours.length; j++) {
        const other = neighbours[j];
        if (source.zone !== other.zone || !sleepingPacks.has(other.packId) ||
            distance(source.point, other.point) > AI.relay || !this.queries.lineOfSight(source.point, other.point, source.zone)) continue;
        this.wake(this.packs.get(other.packId)!, tick);
        sleepingPacks.delete(other.packId);
      }
    }
    direct.length = 0;
    sleepingPacks.clear();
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

  private move(actor: DungeonPackActor, state: Brain, frame: Frame, target: Point | null) {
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
    let rally = false;
    if (!escort) {
      for (let i = 0; i < this.rallyLeaders.length; i++) {
        const leader = this.rallyLeaders[i];
        if (leader !== actor && leader.zone === actor.zone && live(leader) &&
            distance(actor.point, leader.point) <= AI.rallyRange && this.queries.lineOfSight(leader.point, actor.point, actor.zone)) {
          rally = true;
          break;
        }
      }
    }
    const haste = (actor.leader && pack.swift ? AI.swift : 0) + (escort ? AI.escortSpeed : rally ? AI.rally : 0);
    const slow = Math.max(0, Math.min(1, frame.slowFor?.(actor) ?? 0));
    const maxStep = actor.moveSpeed * (1 + haste) * (1 - slow) * FIXED_STEP;
    return packMovement(actor, waypoint, maxStep, this.queryNearby(actor.point, this.separationRange), this.queries);
  }

  private createBid(item: Candidate, offer: Bid['offer'], tick: number): Bid {
    const since = item.state.request?.key === offer.key ? item.state.request.since : tick;
    const bid = this.bidPool.pop();
    if (bid) {
      bid.item = item;
      bid.offer = offer;
      bid.since = since;
      return bid;
    }
    return { item, offer, since };
  }

  private grantWindup(item: Candidate, offer: Bid['offer'], occupied: Record<PackAttackSlot, number>, tick: number, started: PackWindup[]) {
    const { actor, state } = item;
    occupied[offer.slot]++;
    const windup = createPackWindup(actor, offer, this.nextCast(), tick);
    state.windup = windup;
    state.request = null;
    state.phase = 'windup';
    state.facing = windup.direction;
    this.nav.clear(actor.id);
    started.push(windup);
  }

  private admit(candidates: Candidate[], occupied: Record<PackAttackSlot, number>, tick: number) {
    const started: PackWindup[] = [];
    const special = this.specialScratch;
    const roles = this.rolesScratch;
    special.length = 0;
    roles.length = 0;
    for (let i = 0; i < candidates.length; i++) {
      const item = candidates[i];
      const { affix, role } = item.offers;
      const offer = affix ?? role;
      if (!offer) {
        item.state.request = null;
        item.state.phase = 'chase';
        continue;
      }
      (offer.slot === 'special' ? special : roles).push(this.createBid(item, offer, tick));
    }
    if (special.length > 1) special.sort(orderBids);
    for (let i = 0; i < special.length; i++) {
      const entry = special[i];
      if (occupied.special < AI.slots.special) this.grantWindup(entry.item, entry.offer, occupied, tick, started);
      else {
        const { item, offer, since } = entry;
        const role = item.offers.role;
        if (role && role.slot !== 'special') roles.push(this.createBid(item, role, tick));
        else {
          item.state.request = { key: offer.key, since };
          item.state.phase = 'wait';
        }
      }
      this.bidPool.push(entry);
    }
    special.length = 0;
    if (roles.length > 1) roles.sort(orderBids);
    for (let i = 0; i < roles.length; i++) {
      const entry = roles[i];
      const { item, offer, since } = entry;
      if (occupied[offer.slot] < AI.slots[offer.slot]) this.grantWindup(item, offer, occupied, tick, started);
      else {
        item.state.request = { key: offer.key, since };
        item.state.phase = 'wait';
      }
      this.bidPool.push(entry);
    }
    roles.length = 0;
    return started;
  }
}
