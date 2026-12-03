import { FIXED_STEP } from '../movement.js';
import { directionFrom, selectDungeonTarget, type ActionWorld, type DungeonActions } from './actions.js';
import type { DungeonDamageActor, DungeonDamageResolver, DungeonEmission, WardState } from './damageResolver.js';
import type { Point } from './geometry.js';
import { impactContains, type HitQueries } from './hitGeometry.js';
import type { Zone } from './queries.js';
import type { SkillCue } from './skillCueArt.js';
import type { DungeonComboStats, DungeonSkillStats, DungeonVolleyStats } from './skillStats.js';

type ActionStep = NonNullable<ReturnType<DungeonActions['step']>>;
type DamageBatch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Source = {
  cast: number; owner: number; origin: Point; zone: Zone; damage: number;
  expiresAt: number; next: number; interval: number; emission: number; combo?: DungeonComboStats;
};
type Field = Source & { radius: number; slow: number; bossSlow: number };
type Totem = Source & { projectile: DungeonVolleyStats; direction: Point | null };
type AuxWorld = Pick<ActionWorld, 'queries' | 'visible' | 'targets'>;
type SlotStats = readonly [DungeonSkillStats | null, DungeonSkillStats | null];

const tickEpsilon = 1e-9;

function activeCombo(combo: DungeonComboStats): DungeonComboStats | undefined {
  return combo.fractureScale > 0 || combo.chillSlow > 0 || combo.shatterPct > 0 || combo.shockBonus > 0 || combo.conductArcScale > 0
    ? combo : undefined;
}

function sourceSchedule(tick: number, stats: DungeonSkillStats) {
  const interval = stats.interval / FIXED_STEP;
  return { expiresAt: tick + stats.duration / FIXED_STEP, next: tick + interval, interval, emission: 0 };
}

function due(source: Source, tick: number) {
  return source.next <= Math.min(tick, source.expiresAt) + tickEpsilon;
}

/** One instance per action session. Persistent sources keep the stats of their commit. */
export class DungeonAuxSkills {
  private field: Field | null = null;
  private totem: Totem | null = null;

  cleanup() { this.field = this.totem = null; }

  discardZone(zone: Zone) {
    if (this.field?.zone === zone) this.field = null;
    if (this.totem?.zone === zone) this.totem = null;
  }

  snapshot() {
    const { field, totem } = this;
    return {
      field: field && { cast: field.cast, center: field.origin, zone: field.zone, radius: field.radius,
        expiresAt: field.expiresAt, next: field.next, shatterPct: field.combo?.shatterPct ?? 0 },
      totem: totem && { cast: totem.cast, center: totem.origin, zone: totem.zone, direction: totem.direction,
        expiresAt: totem.expiresAt, next: totem.next },
    };
  }

  /** Movement multiplier input for enemy simulation. Attack timers keep their own clock. */
  slowFor(actor: DungeonDamageActor, queries: HitQueries) {
    const field = this.field;
    if (!field || actor.side !== 'enemy' || actor.zone !== field.zone || actor.hp <= 0 || actor.active === false ||
        !queries.canOccupy(field.origin, 0, field.zone)) return 0;
    const contains = impactContains({ kind: 'disk', radius: field.radius }, field.origin, field.zone, queries);
    return contains(actor.id, actor.point) ? (actor.role === 'boss' ? field.bossSlow : field.slow) : 0;
  }

  step(action: ActionStep, statsBySlot: SlotStats, owner: number, world: AuxWorld) {
    const emissions: DungeonEmission[] = [];
    for (const event of action.events) {
      if (event.type !== 'commit' || event.slot === undefined) continue;
      const stats = statsBySlot[event.slot];
      if (stats?.timing.id !== event.id) continue;
      const { id, cast, zone, point } = event;
      const combo = activeCombo(stats.combo);
      const base = { cast, owner, zone, side: 'player' as const, source: id, emission: 0 };
      if (id === 'A7') {
        emissions.push({ ...base, origin: event.origin, kind: 'ward', capacity: stats.shield, duration: stats.duration });
      } else if (point) {
        const origin = { ...point };
        if (id === 'A5') {
          emissions.push({ ...base, origin, kind: 'impact', damage: stats.damage,
            shape: { kind: 'disk', radius: stats.radius },
            echo: stats.echo ? 'snapshot' : undefined, echoDamage: stats.echo ? stats.echoDamage : undefined,
            ...(combo && { combo }) });
        } else if (id === 'A6') {
          this.field = { cast, owner, origin, zone, damage: stats.damage, ...sourceSchedule(action.tick, stats),
            radius: stats.radius, slow: stats.slow, bossSlow: stats.bossSlow, combo };
        } else if (id === 'A8' && stats.volley) {
          this.totem = { cast, owner, origin, zone, damage: stats.damage, ...sourceSchedule(action.tick, stats),
            projectile: { ...stats.volley }, direction: null, combo };
        }
      }
    }

    // Commit replaces the old source before checking this tick's pulses or shots.
    const { field, totem } = this;
    const { tick } = action;
    if (field && due(field, tick)) {
      field.next += field.interval;
      const emission = ++field.emission;
      if (world.queries.canOccupy(field.origin, 0, field.zone)) {
        emissions.push({ kind: 'impact', cast: field.cast, emission, owner: field.owner, source: 'A6', side: 'player',
          origin: field.origin, zone: field.zone, damage: field.damage, shape: { kind: 'disk', radius: field.radius },
          ...(field.combo && { combo: field.combo }) });
      }
    }
    if (totem && due(totem, tick)) {
      totem.next += totem.interval;
      const emission = ++totem.emission;
      const { cast, owner, origin, zone, damage, projectile, combo } = totem;
      const target = world.queries.canOccupy(origin, 0, zone)
        ? selectDungeonTarget({ ...world, player: origin, zone }, projectile.range) : null;
      if (target) {
        const direction = directionFrom(origin, target.point) ?? totem.direction ?? { x: 1, y: 0 };
        totem.direction = direction;
        emissions.push({ kind: 'volley', cast, emission, owner, source: 'A8', side: 'player', origin, zone, damage,
          direction, projectile, ...(combo && { combo }) });
      }
    }
    if (field && tick + tickEpsilon >= field.expiresAt) this.field = null;
    if (totem && tick + tickEpsilon >= totem.expiresAt) this.totem = null;
    return emissions;
  }
}

export function dungeonAuxCues(batch: DamageBatch, field: ReturnType<DungeonAuxSkills['snapshot']>['field'],
  ward: Readonly<WardState> | null, player: Point): SkillCue[] {
  const cues: SkillCue[] = [];
  let pulse = false;
  for (const { source, origin, shape } of batch.areas) {
    if (shape.kind !== 'disk') continue;
    if (source === 'A5') cues.push({ kind: 'blast', preview: false, center: origin, radius: shape.radius });
    if (source === 'A6') {
      pulse = true;
      cues.push({ kind: 'field', phase: 'pulse', center: origin, radius: shape.radius });
    }
  }
  if (field && !pulse) cues.push({ kind: 'field', phase: 'active', center: field.center, radius: field.radius });
  if (ward) cues.push({ kind: 'ward', center: player });
  for (const { source, from, to } of batch.paths) {
    if (source === 'A8' && (from.x !== to.x || from.y !== to.y)) cues.push({ kind: 'projectile', from, to });
  }
  return cues;
}
