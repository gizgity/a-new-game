import { DUNGEON_POST_HIT_PROTECTION } from '../config/dungeonActions.js';
import { DUNGEON_AFFIX_ATTACKS } from '../config/dungeonEncounters.js';
import { DUNGEON_CAPS, DUNGEON_HIT, DUNGEON_NODE_CAPS } from '../config/dungeonResolution.js';
import { FIXED_STEP } from '../movement.js';
import { distance, type Point } from './geometry.js';
import { along, clipBeamLength, impactContains, rayCircleFraction, unitVector, volleyDirection, type HitQueries, type ImpactShape } from './hitGeometry.js';
import type { Zone } from './queries.js';
import type { Rarity, Role } from './roster.js';
import type { DungeonVolleyStats } from './skillStats.js';

type Side = 'player' | 'enemy';
type Guard = Readonly<{ direction: Point; halfAngle: number; reduction: number }>;
export type DungeonDefense = Readonly<{ scale?: number; guards?: readonly Guard[]; reduction?: number }>;
export type DungeonDashProtection = Readonly<{ until: number; perfectUntil: number }>;
export type WardState = { owner: number; capacity: number; expiresAt: number };
export type DungeonDamageActor = {
  readonly id: number;
  readonly side: Side;
  readonly point: Point;
  readonly radius: number;
  readonly zone: Zone;
  readonly role: Role | 'player' | 'boss';
  readonly rarity?: Rarity;
  readonly add?: boolean;
  readonly active?: boolean;
  readonly defense?: DungeonDefense;
  hp: number;
};
export type DungeonPlayerDamageActor = Omit<DungeonDamageActor, 'point' | 'zone'> & { readonly side: 'player'; point: Point; zone: Zone };

// All producers use stable cast and emission ordinals in the same session.
type EmissionBase = Readonly<{
  cast: number; emission: number; owner: number; source: string; side: Side; origin: Point; zone: Zone;
}>;
type Impact = EmissionBase & Readonly<{
  kind: 'impact'; shape: ImpactShape; damage: number; echo?: 'snapshot' | 'player'; echoDamage?: number;
  slow?: Readonly<{ amount: number; ticks: number; lifetime: number }>;
}>;
type Volley = EmissionBase & Readonly<{
  kind: 'volley'; direction: Point; projectile: DungeonVolleyStats; damage: number; echo?: 'snapshot'; echoDamage?: number;
  radius?: number; halfAngle?: number; contactLOS?: boolean;
}>;
type Ward = EmissionBase & Readonly<{ kind: 'ward'; capacity: number; duration: number }>;
export type DungeonEmission = Impact | Volley | Ward;
export type DungeonAttackEmission = Impact | Volley;
type Attack = DungeonAttackEmission;

export type DamageFrame = Readonly<{
  token: string;
  tick: number;
  playing: boolean;
  actors: ReadonlyMap<number, DungeonDamageActor>;
  queries: HitQueries;
  emissions?: readonly DungeonEmission[];
  cancelPendingEchoes?: boolean;
  playerProtection?: Readonly<{ owner: number; dash?: DungeonDashProtection | null }>;
  beforeContacts?: () => void;
  atDeadline?: () => readonly DungeonAttackEmission[];
  defenseFor?: (actor: DungeonDamageActor, tick: number, contact?: Readonly<{ time: number; echo: boolean; hop: number }>) => DungeonDefense | undefined;
}>;

type Family = {
  attack: Attack;
  id: string;
  echo: boolean;
  visited: Set<number>;
};
type Projectile = {
  family: Family & { attack: Volley };
  index: number;
  point: Point;
  previous: Point;
  direction: Point;
  remaining: number;
  pierce: number;
  hops: number;
  stopped: boolean;
  hop: number;
  seeking?: number;
  seekSpeed?: number;
  stepDistance: number;
};
type Contact = {
  kind: 'hit';
  family: Family;
  fraction: number;
  target: DungeonDamageActor;
  point: Point;
  projectile?: Projectile;
};
type End = {
  kind: 'wall' | 'range';
  family: Family;
  fraction: number;
  projectile: Projectile;
};
type TimedContact = Contact | End;

export type DungeonHitEvent = Readonly<{
  tick: number; fraction: number; cast: number; emission: number; family: string; projectile: number | null;
  owner: number; source: string; target: number; echo: boolean; hop: number;
  offered: number; damage: number; absorbed: number; hpBefore: number; hpAfter: number;
  point?: Point;
}>;
export type DungeonKillEvent = Readonly<{
  killId: string; tick: number; target: number; cast: number; family: string; source: string; owner: number;
  role: DungeonDamageActor['role']; rarity: Rarity | null; zone: Zone; add: boolean;
}>;
type ProjectileEnd = Readonly<{ family: string; projectile: number; fraction: number; reason: 'wall' | 'range' | 'hit' }>;
type AreaEmission = Readonly<{
  family: string; source: string; origin: Point; shape: Extract<ImpactShape, { kind: 'cone' | 'disk' }>;
}>;
type Lane = { family: Family & { attack: Impact }; until: number };
type SlowContact = Readonly<{ target: number; owner: number; family: string; amount: number; tick: number; until: number }>;
type BlockedContact = Readonly<{
  target: number; owner: number; family: string; fraction: number; reason: 'perfectDash' | 'dash' | 'postHit';
}>;

const echoTicks = Math.ceil(DUNGEON_HIT.echoDelay / FIXED_STEP);
const live = (actor: DungeonDamageActor) => actor.hp > 0 && actor.active !== false;
const finitePoint = (point: Point) => Number.isFinite(point.x) && Number.isFinite(point.y);
const atLeastZero = (value: number) => Number.isFinite(value) && value >= 0;
const countBetween = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
const orderEmission = (a: EmissionBase, b: EmissionBase) => a.cast - b.cast || a.emission - b.emission;
const endpointFraction = (fraction: number) => fraction + 1e-10 >= 1 ? 1 : fraction;

function snapshot(emission: DungeonEmission): DungeonEmission {
  if (!Number.isSafeInteger(emission.cast) || emission.cast < 0 || !Number.isSafeInteger(emission.emission) ||
      emission.emission < 0 || !finitePoint(emission.origin)) throw new RangeError('Invalid dungeon emission identity or position');
  const origin = { ...emission.origin };
  if (emission.kind === 'ward') {
    if (!atLeastZero(emission.capacity) || !atLeastZero(emission.duration)) throw new RangeError('Invalid dungeon ward');
    return { ...emission, origin };
  }
  if (!atLeastZero(emission.damage)) throw new RangeError('Invalid dungeon damage');
  if (emission.kind === 'volley') {
    const { projectile } = emission;
    const maxCount = emission.side === 'player' ? DUNGEON_CAPS.projectiles : DUNGEON_AFFIX_ATTACKS.spines.count + DUNGEON_NODE_CAPS.D04;
    if (!atLeastZero(projectile.speed) || projectile.speed === 0 || !atLeastZero(projectile.range) || projectile.range === 0 ||
        !countBetween(projectile.count, 1, maxCount) ||
        !countBetween(projectile.pierce, 0, DUNGEON_CAPS.pierce) || !countBetween(projectile.hops, 0, DUNGEON_CAPS.hops) ||
        !atLeastZero(emission.radius ?? 0) || !atLeastZero(emission.halfAngle ?? 0) || (emission.halfAngle ?? 0) > Math.PI) {
      throw new RangeError('Invalid dungeon volley');
    }
    return { ...emission, origin, direction: unitVector(emission.direction), projectile: { ...projectile } };
  }
  const { shape } = emission;
  if (emission.slow) {
    const { amount, ticks, lifetime } = emission.slow;
    if (shape.kind !== 'beam' || emission.echo || emission.damage !== 0 || !atLeastZero(amount) || amount > 1 ||
        !countBetween(ticks, 1, Number.MAX_SAFE_INTEGER) || !countBetween(lifetime, 1, Number.MAX_SAFE_INTEGER)) {
      throw new RangeError('Invalid dungeon slow lane');
    }
  }
  switch (shape.kind) {
    case 'direct': return { ...emission, origin, shape: { ...shape, targets: [...shape.targets] } };
    case 'disk':
      if (!atLeastZero(shape.radius)) throw new RangeError('Invalid dungeon disk');
      return { ...emission, origin, shape: { ...shape } };
    case 'cone':
      if (!atLeastZero(shape.radius) || !atLeastZero(shape.halfAngle) || shape.halfAngle > Math.PI) {
        throw new RangeError('Invalid dungeon cone');
      }
      return { ...emission, origin, shape: { ...shape, direction: unitVector(shape.direction) },
        ...(emission.slow ? { slow: { ...emission.slow } } : {}) };
    case 'ring':
      if (!atLeastZero(shape.inner) || !atLeastZero(shape.outer) || shape.inner > shape.outer) throw new RangeError('Invalid dungeon ring');
      return { ...emission, origin, shape: { ...shape } };
    case 'cross':
    case 'beam':
      if (!atLeastZero(shape.length) || !atLeastZero(shape.width)) throw new RangeError('Invalid dungeon beam');
      return { ...emission, origin, shape: { ...shape, direction: unitVector(shape.direction) } };
  }
}

function contactOrder(a: TimedContact, b: TimedContact) {
  return a.fraction - b.fraction || orderEmission(a.family.attack, b.family.attack) ||
    Number(a.family.echo) - Number(b.family.echo) || (a.projectile?.index ?? 0) - (b.projectile?.index ?? 0) ||
    Number(a.kind === 'range') - Number(b.kind === 'range') ||
    (a.kind === 'hit' ? a.target.id : -1) - (b.kind === 'hit' ? b.target.id : -1);
}

function damageScale(actor: DungeonDamageActor, from: Point, defense: DungeonDefense | undefined) {
  const scale = Math.max(0, defense?.scale ?? 1);
  const guards = defense?.guards ?? [];
  let reduction = defense?.reduction ?? 0;
  const dx = from.x - actor.point.x, dy = from.y - actor.point.y;
  const length = Math.hypot(dx, dy);
  for (const guard of guards) {
    const facingLength = Math.hypot(guard.direction.x, guard.direction.y);
    if (length > 0 && facingLength > 0 &&
        (dx * guard.direction.x + dy * guard.direction.y) / (length * facingLength) + 1e-10 >= Math.cos(guard.halfAngle)) {
      reduction = Math.max(reduction, guard.reduction);
    }
  }
  return scale * (1 - Math.max(0, Math.min(1, reduction)));
}

export class DungeonDamageResolver {
  private tick: number | null = null;
  private projectiles: Projectile[] = [];
  private echoes: { due: number; attack: Attack }[] = [];
  private lanes: Lane[] = [];
  private readonly slows = new Map<number, SlowContact[]>();
  private readonly protectedUntil = new Map<number, number>();
  private readonly perfectDash = new Map<number, number>();
  private readonly wards = new Map<number, WardState>();
  private readonly emitted = new Set<string>();
  private readonly dead = new Set<number>();
  private closed = false;
  private castOrdinal = 0;

  constructor(readonly token: string, private readonly vfxGeometry = false) {}

  readonly nextCast = () => ++this.castOrdinal;

  slowFor(actorId: number, tick: number) {
    let amount = 0;
    for (const slow of this.slows.get(actorId) ?? []) {
      if (tick >= slow.tick && tick < slow.until) amount = Math.max(amount, slow.amount);
    }
    return amount;
  }

  discardZoneAttacks(zone: Zone) {
    this.projectiles = this.projectiles.filter(({ family }) => family.attack.zone !== zone);
    this.lanes = this.lanes.filter(({ family }) => family.attack.zone !== zone);
    this.echoes = this.echoes.filter(({ attack }) => attack.zone !== zone);
  }

  wardFor(actorId: number): Readonly<WardState> | null {
    const ward = this.wards.get(actorId);
    return ward ? { ...ward } : null;
  }

  cleanup() {
    this.closed = true;
    this.projectiles.length = 0;
    this.echoes.length = 0;
    this.lanes.length = 0;
    this.slows.clear();
    this.protectedUntil.clear();
    this.perfectDash.clear();
    this.wards.clear();
    this.emitted.clear();
    this.dead.clear();
  }

  step(frame: DamageFrame) {
    const { tick, actors, queries } = frame;
    if (this.closed || frame.token !== this.token || !frame.playing || !Number.isSafeInteger(tick) ||
        tick < 0 || (this.tick !== null && tick !== this.tick + 1)) return null;
    // Validate input before advancing the clock or mutating combat state.
    const emissions = (frame.emissions ?? []).map(snapshot).sort(orderEmission);
    this.tick = tick;
    frame.beforeContacts?.();
    if (frame.cancelPendingEchoes) this.echoes.length = 0;

    for (const [actorId, ward] of this.wards) {
      if (!actors.has(actorId) || tick + 1e-9 >= ward.expiresAt) this.wards.delete(actorId);
    }
    for (const [actorId, slows] of this.slows) {
      const active = slows.filter(slow => tick < slow.until);
      if (active.length && actors.has(actorId)) this.slows.set(actorId, active);
      else this.slows.delete(actorId);
    }
    this.lanes = this.lanes.filter(lane => tick < lane.until);
    const contacts: TimedContact[] = [];
    const spawned: Projectile[] = [];
    const hits: DungeonHitEvent[] = [];
    const blocks: BlockedContact[] = [];
    const slowContacts: SlowContact[] = [];
    const kills: DungeonKillEvent[] = [];
    const endings: ProjectileEnd[] = [];
    const areas: AreaEmission[] = [];
    const families: { id: string; cast: number; emission: number; echo: boolean; source: string; owner: number;
      volley?: { origin: Point; direction: Point } }[] = [];
    let playerTargets: DungeonDamageActor[] | undefined;
    for (const projectile of this.projectiles) {
      const targets = projectile.family.attack.side === 'enemy'
        ? (playerTargets ??= [...actors.values()].filter(actor => actor.side === 'player')) : actors.values();
      this.sweep(projectile, frame, contacts, targets);
    }
    const emit = (emission: DungeonEmission) => {
      const id = this.familyId(emission, false);
      if (this.emitted.has(id)) return;
      this.emitted.add(id);
      if (emission.kind === 'ward') {
        const actor = actors.get(emission.owner);
        if (actor && live(actor) && emission.duration > 0 && emission.capacity > 0) {
          this.wards.set(actor.id, { owner: emission.owner, capacity: emission.capacity, expiresAt: tick + emission.duration / FIXED_STEP });
        }
        return;
      }
      const family = { id, attack: emission, echo: false, visited: new Set<number>() };
      this.emit(family, frame, contacts, spawned, areas);
      families.push({ id, cast: emission.cast, emission: emission.emission, echo: false, source: emission.source, owner: emission.owner,
        ...(this.vfxGeometry && emission.source === 'A8' && emission.kind === 'volley' &&
          { volley: { origin: emission.origin, direction: emission.direction } }) });
      if (emission.echo) this.echoes.push({ due: tick + echoTicks, attack: emission });
    };
    for (const emission of emissions) emit(emission);
    this.echoes = this.echoes.filter(({ due, attack }) => {
      if (due > tick) return true;
      const owner = actors.get(attack.owner);
      const origin = attack.echo === 'player' ? owner?.point : attack.origin;
      if (origin && owner && live(owner) && owner.zone === attack.zone && queries.canOccupy(origin, 0, attack.zone) &&
          queries.lineOfSight(owner.point, origin, attack.zone)) {
        const id = this.familyId(attack, true);
        this.emit({ id, attack: { ...attack, origin }, echo: true, visited: new Set() }, frame, contacts, spawned, areas);
        families.push({ id, cast: attack.cast, emission: attack.emission, echo: true, source: attack.source, owner: attack.owner });
      }
      return false;
    });

    const turns = new Set<Projectile>();
    const resolve = (contact: TimedContact) => {
      const { family, projectile, fraction } = contact;
      if (projectile && (projectile.stopped || turns.has(projectile))) return;
      if (contact.kind !== 'hit') {
        this.end(contact.projectile, fraction, contact.kind, endings);
        return;
      }
      if (!this.eligible(family, contact.target)) return;
      if (family.attack.kind === 'impact' && family.attack.slow) {
        const { id } = contact.target;
        const { amount, ticks } = family.attack.slow;
        const slow = { target: id, owner: family.attack.owner, family: family.id, amount, tick, until: tick + ticks };
        const active = this.slows.get(id) ?? [];
        active.push(slow);
        this.slows.set(id, active);
        family.visited.add(id);
        slowContacts.push(slow);
        return;
      }
      this.hit(contact, projectile?.seeking !== undefined ? projectile.hop : 0, frame, hits, kills, blocks);
      if (!projectile) return;
      projectile.seeking = undefined;
      projectile.seekSpeed = undefined;
      if (family.attack.source === 'A2' && projectile.hops > 0) {
        const next = this.chainTarget(family, contact.point, frame);
        if (next) {
          const swept = distance(projectile.previous, projectile.point);
          projectile.point = contact.point;
          projectile.seeking = next.id;
          const speed = projectile.family.attack.projectile.speed;
          const gap = distance(contact.point, next.point);
          projectile.seekSpeed = Math.min(speed, Math.max(speed * .3, (gap - next.radius) / .18));
          projectile.hops--;
          projectile.hop++;
          // Refund the unused part of this sweep. The new segment starts at the real impact next tick.
          const used = distance(projectile.previous, contact.point);
          projectile.remaining = Math.max(projectile.remaining + swept - used, gap);
          turns.add(projectile);
          return;
        }
      }
      if (projectile.pierce > 0) {
        projectile.pierce--;
      } else {
        if (family.attack.source !== 'A2') this.chain(contact, projectile.hops, frame, hits, kills, blocks);
        this.end(projectile, fraction, 'hit', endings);
      }
    };
    // All sweeps end in this same batch. Contacts at the endpoint wait for live windups to commit.
    const endpoint: TimedContact[] = [];
    for (const contact of contacts.sort(contactOrder)) {
      if (contact.fraction < 1) resolve(contact);
      else endpoint.push(contact);
    }
    contacts.length = 0;
    for (const emission of frame.atDeadline?.() ?? []) emit(snapshot(emission));
    endpoint.push(...contacts);
    const lanes = this.collectLanes(frame, endpoint);
    for (const contact of endpoint.sort(contactOrder)) resolve(contact);
    const paths = this.projectiles.map(projectile => {
      const {family, index, previous, point, hop} = projectile;
      return {
        family: family.id, source: family.attack.source, projectile: index, from: previous, to: point,
        ...(hop > 0 && { segment: turns.has(projectile) ? hop - 1 : hop }),
        ...(this.vfxGeometry && family.echo && { echo: true }),
      };
    });
    this.projectiles = this.projectiles.filter(projectile => !projectile.stopped).concat(spawned);
    const playerAlive = [...actors.values()].some(actor => actor.side === 'player' && actor.hp > 0);
    return { token: this.token, tick, hits, kills, blocks, slowContacts, families, endings, areas, lanes, paths,
      playerAlive, projectiles: this.projectiles.length };
  }

  private familyId(emission: EmissionBase, echo: boolean) {
    return JSON.stringify([this.token, emission.cast, emission.emission, echo]);
  }

  private eligible(family: Family, actor: DungeonDamageActor) {
    return live(actor) && actor.side !== family.attack.side && actor.zone === family.attack.zone &&
      !family.visited.has(actor.id) && !this.dead.has(actor.id);
  }

  private emit(family: Family, frame: DamageFrame, contacts: TimedContact[], spawned: Projectile[], areas: AreaEmission[]) {
    const { attack } = family;
    if (attack.kind === 'impact') {
      if (attack.slow) {
        this.lanes.push({ family: { ...family, attack }, until: frame.tick + attack.slow.lifetime });
        return;
      }
      if (attack.shape.kind === 'cone' || attack.shape.kind === 'disk') {
        areas.push({ family: family.id, source: attack.source, origin: attack.origin, shape: attack.shape });
      }
      const inShape = impactContains(attack.shape, attack.origin, attack.zone, frame.queries);
      for (const target of frame.actors.values()) {
        if (this.eligible(family, target) && inShape(target.id, target.point)) {
          contacts.push({ kind: 'hit', family, fraction: 1, target, point: attack.origin });
        }
      }
      return;
    }
    const volleyFamily = { ...family, attack };
    const { count, range, pierce, hops } = attack.projectile;
    const heading = Math.atan2(attack.direction.y, attack.direction.x);
    const halfAngle = attack.halfAngle ?? DUNGEON_HIT.fanHalfAngle;
    for (let index = 0; index < count; index++) {
      spawned.push({
        family: volleyFamily, index, point: attack.origin, previous: attack.origin,
        direction: volleyDirection(heading, halfAngle, count, index),
        remaining: range, pierce, hops, hop: 0, stepDistance: 0, stopped: false,
      });
    }
  }

  private collectLanes(frame: DamageFrame, contacts: TimedContact[]) {
    return this.lanes.flatMap(({ family, until }) => {
      const { origin, zone, shape, source, owner } = family.attack;
      if (shape.kind !== 'beam') return [];
      const length = clipBeamLength(origin, shape.direction, shape.length, zone, frame.queries);
      if (length < 0) return [];
      const inShape = impactContains({ ...shape, length }, origin, zone, frame.queries, length);
      for (const target of frame.actors.values()) {
        if (this.eligible(family, target) && inShape(target.id, target.point)) {
          contacts.push({ kind: 'hit', family, fraction: 1, target, point: origin });
        }
      }
      return [{ family: family.id, source, owner, origin, shape: { ...shape, length }, until }];
    });
  }

  private sweep(projectile: Projectile, frame: DamageFrame, contacts: TimedContact[], targets: Iterable<DungeonDamageActor>) {
    const { family, point: from } = projectile;
    const { zone, radius = 0 } = family.attack;
    const target = projectile.seeking === undefined ? undefined : frame.actors.get(projectile.seeking);
    if (target && this.eligible(family, target)) {
      const dx = target.point.x - from.x, dy = target.point.y - from.y;
      if (dx || dy) projectile.direction = unitVector({x: dx, y: dy});
    }
    const travel = projectile.stepDistance = (projectile.seekSpeed ?? family.attack.projectile.speed) * FIXED_STEP;
    const length = Math.min(travel, projectile.remaining);
    const end = along(from, projectile.direction, length);
    const wall = frame.queries.firstWallHit(from, end, radius, zone);
    const wallAt = wall.ok ? wall.hit?.fraction : 0;
    const timeScale = length / travel;
    for (const target of targets) {
      if (!this.eligible(family, target)) continue;
      const fraction = rayCircleFraction(from, end, target.point, target.radius + radius);
      if (fraction === null || (wallAt !== undefined && fraction + 1e-10 >= wallAt)) continue;
      const point = along(from, projectile.direction, length * fraction);
      if (family.attack.contactLOS && !frame.queries.lineOfSight(point, target.point, zone)) continue;
      contacts.push({
        kind: 'hit', family, projectile, fraction: endpointFraction(fraction * timeScale),
        point, target,
      });
    }
    projectile.previous = from;
    projectile.point = end;
    projectile.remaining -= length;
    if (wallAt !== undefined) contacts.push({ kind: 'wall', family, projectile, fraction: endpointFraction(wallAt * timeScale) });
    else if (projectile.remaining <= 1e-9) contacts.push({ kind: 'range', family, projectile, fraction: endpointFraction(timeScale) });
  }

  private end(projectile: Projectile, fraction: number, reason: ProjectileEnd['reason'], endings: ProjectileEnd[]) {
    projectile.stopped = true;
    const travel = projectile.stepDistance;
    projectile.point = along(projectile.previous, projectile.direction, fraction * travel);
    endings.push({ family: projectile.family.id, projectile: projectile.index, fraction, reason });
  }

  private chainTarget(family: Family, point: Point, frame: DamageFrame) {
    let nearest: DungeonDamageActor | null = null;
    let nearestDistance = DUNGEON_HIT.chainRange;
    for (const actor of frame.actors.values()) {
      if (!this.eligible(family, actor)) continue;
      const separation = distance(point, actor.point);
      if (separation > nearestDistance || (nearest && separation === nearestDistance && actor.id >= nearest.id) ||
          !frame.queries.lineOfSight(point, actor.point, family.attack.zone)) continue;
      nearest = actor;
      nearestDistance = separation;
    }
    return nearest;
  }

  private chain(contact: Contact, budget: number, frame: DamageFrame, hits: DungeonHitEvent[], kills: DungeonKillEvent[], blocks: BlockedContact[]) {
    const { family } = contact;
    let point = contact.point;
    for (let hop = 1; hop <= budget; hop++) {
      const nearest = this.chainTarget(family, point, frame);
      if (!nearest) break;
      this.hit({ ...contact, point, target: nearest }, hop, frame, hits, kills, blocks);
      point = nearest.point;
    }
  }

  private hit(contact: Contact, hop: number, frame: DamageFrame, hits: DungeonHitEvent[], kills: DungeonKillEvent[], blocks: BlockedContact[]) {
    const { family, target } = contact;
    const { tick } = frame;
    const { cast, emission, source, owner, damage } = family.attack;
    family.visited.add(target.id);
    const time = tick - 1 + contact.fraction;
    const playerProtection = target.side === 'player' && frame.playerProtection?.owner === target.id ? frame.playerProtection : null;
    if (playerProtection) {
      const protection = playerProtection.dash;
      if (protection && time + 1e-9 < protection.until) {
        const perfect = time + 1e-9 < protection.perfectUntil && this.perfectDash.get(target.id) !== protection.until;
        if (perfect) this.perfectDash.set(target.id, protection.until);
        blocks.push({ target: target.id, owner, family: family.id, fraction: contact.fraction, reason: perfect ? 'perfectDash' : 'dash' });
        return;
      }
      if (time + 1e-9 < (this.protectedUntil.get(target.id) ?? -Infinity)) {
        blocks.push({ target: target.id, owner, family: family.id, fraction: contact.fraction, reason: 'postHit' });
        return;
      }
    }
    const offered = damage * (family.echo ? (family.attack.echoDamage ?? DUNGEON_HIT.echoDamage) : 1);
    const afterDefense = offered * damageScale(target, contact.point, frame.defenseFor?.(target, tick, { time, echo: family.echo, hop }) ?? target.defense);
    if (playerProtection && afterDefense > 0) this.protectedUntil.set(target.id, time + DUNGEON_POST_HIT_PROTECTION / FIXED_STEP);
    const ward = this.wards.get(target.id);
    const absorbed = ward ? Math.min(ward.capacity, afterDefense) : 0;
    if (ward) {
      ward.capacity -= absorbed;
      if (ward.capacity <= 0) this.wards.delete(target.id);
    }
    const hpBefore = target.hp;
    target.hp = Math.max(0, target.hp - (afterDefense - absorbed));
    hits.push({
      tick, fraction: contact.fraction, cast, emission, family: family.id, projectile: contact.projectile?.index ?? null,
      owner, source, target: target.id, echo: family.echo, hop, offered, damage: hpBefore - target.hp,
      absorbed, hpBefore, hpAfter: target.hp,
      ...(this.vfxGeometry && contact.projectile && (source === 'A2' || source === 'A8') && { point: contact.point }),
    });
    if (target.hp > 0) return;
    this.dead.add(target.id);
    this.wards.delete(target.id);
    kills.push({
      killId: JSON.stringify([this.token, target.id]), tick, target: target.id, cast, family: family.id, source, owner,
      role: target.role, rarity: target.rarity ?? null, zone: target.zone, add: target.add === true,
    });
  }
}
