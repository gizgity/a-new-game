import type { DungeonActions } from './actions.js';
import type { DungeonAuxSkills } from './auxSkills.js';
import type { DungeonDamageActor, DungeonDamageResolver, WardState } from './damageResolver.js';
import type { Point } from './geometry.js';
import type { SkillCue } from './skillCueArt.js';

type Action = NonNullable<ReturnType<DungeonActions['step']>>;
type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Sources = ReturnType<DungeonAuxSkills['snapshot']>;
type Beam = Extract<SkillCue, { kind: 'beam' }>;
type Flight = Batch['paths'][number] & { trail: Point; ended: boolean };
type Effect =
  | { kind: 'area'; area: Batch['areas'][number]; cast: number; echo: boolean; charge?: number }
  | { kind: 'shot' | 'turretShot'; point: Point; direction: Point; cast: number }
  | { kind: 'contact'; point: Point; source: string; echo: boolean; direction?: Point }
  | { kind: 'chain'; from: Point; to: Point; echo: boolean }
  | { kind: 'wardRelease'; point: Point }
  | { kind: 'turretLand'; point: Point }
  | { kind: 'fieldTail'; field: NonNullable<Sources['field']> }
  | { kind: 'fractureStack'; point: Point; stacks: number; maxStacks: number }
  | { kind: 'fractureBurst'; point: Point; radius: number; stacks: number }
  | { kind: 'shatterBurst'; point: Point; radius: number; depth: number }
  | { kind: 'conductArc'; from: Point; to: Point; seed: number }
  | { kind: 'forkSplit'; point: Point; direction: Point }
  | { kind: 'returnTurn'; point: Point }
  | { kind: 'orbZap'; from: Point; to: Point; seed: number }
  | { kind: 'hexSpread'; from: Point; to: Point };

type TimedEffect = { effect: Effect; start: number; until: number; shownAt: number | null };
const maxEffects = 96;
const maxTrail = 44;

/** Presentation clocks and positions come exclusively from the current P2 session. */
export class P2SkillVfxPresentation {
  private tick = -1;
  private effects: TimedEffect[] = [];
  private flights = new Map<string, Flight>();
  private pendingFlights = new Map<string, Flight>();
  private drawnFlights: Flight[] = [];
  private beam: { cue: Beam; cast: number } | null = null;
  private pulse: { cast: number; tick: number; shownAt: number | null } | null = null;
  private field: (NonNullable<Sources['field']> & { start: number }) | null = null;
  private totem: (NonNullable<Sources['totem']> & { start: number }) | null = null;
  private traps: Sources['traps'] = [];
  private ward: { cast: number; start: number; absorbedAt: number } | null = null;

  advance(action: Action, batch: Batch, beam: Beam | null, sources: Sources, ward: Readonly<WardState> | null,
    player: DungeonDamageActor, actors: ReadonlyMap<number, DungeonDamageActor>) {
    const tick = this.tick = action.tick;
    this.drawnFlights = [];
    this.effects = this.effects.filter(effect => effect.shownAt === null || tick < effect.until);
    const add = (effect: Effect, ticks: number) => {
      if (this.effects.length < maxEffects) this.effects.push({ effect, start: tick, until: tick + ticks, shownAt: null });
    };
    const cast = action.channel?.cast;
    this.beam = beam && cast !== undefined ? { cue: beam, cast } : null;
    if (cast === undefined || this.pulse?.cast !== cast) this.pulse = null;
    if (cast !== undefined && action.events.some(event => event.type === 'channelPulse' && event.cast === cast)) {
      this.pulse = { cast, tick, shownAt: null };
    }
    const commits = action.events.filter(event => event.type === 'commit');
    const shot = commits.find(event => event.id === 'A2');
    if (shot?.direction) add({ kind: 'shot', point: shot.origin, direction: shot.direction, cast: shot.cast }, 5);

    const wardCommit = commits.find(event => event.id === 'A7');
    const absorbed = batch.hits.some(hit => hit.target === player.id && hit.absorbed > 0);
    if (wardCommit) this.ward = { cast: wardCommit.cast, start: tick, absorbedAt: -Infinity };
    if (ward && this.ward && absorbed) this.ward.absorbedAt = tick;
    if (!ward && this.ward) {
      add({ kind: 'wardRelease', point: player.point }, 15);
      this.ward = null;
    }

    if (this.field && this.field.cast !== sources.field?.cast) add({ kind: 'fieldTail', field: this.field }, 16);
    this.field = sources.field && { ...sources.field, start: this.field?.cast === sources.field.cast ? this.field.start : tick };
    if (sources.totem && this.totem?.cast !== sources.totem.cast) add({ kind: 'turretLand', point: sources.totem.center }, 19);
    this.totem = sources.totem && { ...sources.totem, start: this.totem?.cast === sources.totem.cast ? this.totem.start : tick };
    this.traps = sources.traps ?? [];
    const families = new Map(batch.families.filter(family => family.owner === player.id).map(family => [family.id, family]));
    const spinCharge = action.channel?.id === 'A9' ? action.channel.charge : 0;
    for (const area of batch.areas) {
      const family = families.get(area.family);
      if (!family) continue;
      const ticks =
        area.source === 'A1' ? 18
        : area.source === 'A3' ? 22
        : area.source === 'A5' ? 38
        : area.source === 'A6' ? 7
        : area.source === 'A9' ? 14
        : area.source === 'A11' ? 28
        : area.source === 'A12' ? 26
        : 0;
      if (ticks) add({ kind: 'area', area, cast: family.cast, echo: family.echo, ...(area.source === 'A9' && { charge: spinCharge }) }, ticks);
    }
    for (const { source, cast: shotCast, volley, echo } of families.values()) {
      if (source === 'A8' && volley && !echo) add({ kind: 'turretShot', cast: shotCast, point: volley.origin,
        direction: volley.direction }, 7);
    }
    const ended = new Set(batch.endings.map(item => `${item.family}:${item.projectile}`));
    const flights = new Map<string, Flight>();
    for (const path of batch.paths) {
      if (path.source !== 'A2' && path.source !== 'A8' && path.source !== 'A10') continue;
      const key = `${path.family}:${path.projectile}`;
      const last = this.flights.get(key);
      const from = last && (last.segment ?? 0) === (path.segment ?? 0) ? last.trail : path.from;
      const dx = path.to.x - from.x, dy = path.to.y - from.y;
      const ratio = maxTrail / Math.hypot(dx, dy);
      const trail = ratio < 1 ? { x: path.to.x - dx * ratio, y: path.to.y - dy * ratio } : from;
      const flight = { ...path, trail, ended: ended.has(key) };
      if (trail.x === path.to.x && trail.y === path.to.y) continue;
      if (!flight.ended) flights.set(key, flight);
      this.pendingFlights.set(key, flight);
    }
    this.flights = flights;
    for (const hit of batch.hits) {
      if (hit.owner !== player.id || !hit.point || hit.projectile === null || hit.damage + hit.absorbed <= 0) continue;
      if (hit.hop === 0 || hit.source === 'A2') {
        const path = hit.source === 'A2' && batch.paths.find(candidate =>
          candidate.family === hit.family && candidate.projectile === hit.projectile);
        const direction = path ? { x: path.to.x - path.from.x, y: path.to.y - path.from.y } : undefined;
        add({ kind: 'contact', point: hit.point, source: hit.source, echo: hit.echo, ...(direction && { direction }) }, 8);
      } else {
        const to = actors.get(hit.target)?.point;
        if (to) add({ kind: 'chain', from: hit.point, to, echo: hit.echo }, 8);
      }
    }
    for (let i = 0; i < batch.combos.length; i++) {
      const combo = batch.combos[i];
      if (combo.kind === 'fractureStack') {
        add({ kind: 'fractureStack', point: combo.point, stacks: combo.stacks, maxStacks: combo.maxStacks }, 18);
      } else if (combo.kind === 'fractureBurst') {
        add({ kind: 'fractureBurst', point: combo.point, radius: combo.radius, stacks: combo.stacks }, 26);
      } else if (combo.kind === 'shatterBurst') {
        add({ kind: 'shatterBurst', point: combo.point, radius: combo.radius, depth: combo.depth }, 24);
      } else if (combo.kind === 'conductArc') {
        add({ kind: 'conductArc', from: combo.from, to: combo.to, seed: tick * 17 + i * 31 + combo.target }, 12);
      } else if (combo.kind === 'fork') {
        add({ kind: 'forkSplit', point: combo.point, direction: combo.direction }, 10);
      } else if (combo.kind === 'returnTurn') {
        add({ kind: 'returnTurn', point: combo.point }, 10);
      } else if (combo.kind === 'orbZap') {
        add({ kind: 'orbZap', from: combo.from, to: combo.to, seed: tick * 13 + i * 29 + combo.target }, 9);
      } else if (combo.kind === 'hexSpread') {
        add({ kind: 'hexSpread', from: combo.from, to: combo.to }, 16);
      }
    }
  }

  frame() {
    const { tick, pulse, beam } = this;
    const pulseVisible = beam && pulse?.cast === beam.cast &&
      (pulse.shownAt === null || pulse.shownAt === tick || tick < pulse.tick + 5);
    if (pulseVisible) pulse.shownAt ??= tick;
    if (this.pendingFlights.size) {
      this.drawnFlights = [...this.pendingFlights.values()];
      this.pendingFlights.clear();
    }
    return {
      tick, beam: beam && { ...beam.cue, hit: !!pulseVisible }, field: this.field, totem: this.totem, traps: this.traps, ward: this.ward,
      flights: this.drawnFlights,
      effects: this.effects.map(item => {
        item.shownAt ??= tick;
        const age = item.shownAt === tick && tick >= item.until ? (item.effect.kind === 'turretLand' ? .4 : 0)
          : Math.min(.99, (tick - item.start) / (item.until - item.start));
        return { effect: item.effect, age };
      }),
    };
  }
}

export type P2SkillVfxFrame = ReturnType<P2SkillVfxPresentation['frame']>;
