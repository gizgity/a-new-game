import type { DungeonActions, groundPoint } from './actions.js';
import type { DungeonAuxSkills } from './auxSkills.js';
import type { SkillId } from '../config/dungeonResolution.js';
import type { DungeonDamageActor, DungeonDamageResolver } from './damageResolver.js';
import type { Point } from './geometry.js';
import type { BurstCue, SkillCue } from './skillCueArt.js';
import type { P2SkillVfxPresentation } from './p2SkillVfx.js';

type ActionStep = NonNullable<ReturnType<DungeonActions['step']>>;
type Active = ReturnType<DungeonActions['snapshot']>['active'];
type Batch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type Sources = ReturnType<DungeonAuxSkills['snapshot']>;
type GroundId = 'A5' | 'A6' | 'A8' | 'A11' | 'A12';
type GroundPreview = { id: GroundId; point: Point; radius: number; valid: boolean };
type Pose = { id: SkillId; cast: number; stage: 'prepare' | 'commit' | 'recover' | 'channel'; angle: number };
type HitFlash = { family: string; target: number; point: Point; radius: number; until: number; presented: boolean; player: boolean };
type Placement = NonNullable<ReturnType<typeof groundPoint>>;

// Keep the usual accent window short when the renderer has already shown the cue.
const accentTicks = 3;
const motionTicks = { sweep: 18, pulse: 22, blast: 38 } as const;

export function groundSkillPreview(id: SkillId, result: Placement, radius: number): GroundPreview | null {
  return id === 'A5' || id === 'A6' || id === 'A8' || id === 'A11' || id === 'A12' ? { id, radius, ...result } : null;
}

/** Session-local projection of action events. Effects never advance in render time. */
export class DungeonSkillPresentation {
  private tick = -1;
  private pose: Pose | null = null;
  private committedAt = -Infinity;
  private committedFrom: Point | null = null;
  private bursts: { cue: BurstCue; start: number; until: number; presented: boolean }[] = [];
  private flashes: HitFlash[] = [];
  private liveCues: SkillCue[] = [];
  private sources: Sources = { field: null, totem: null, traps: [] };
  private paths: Batch['paths'] = [];
  private readonly undrawnPaths = new Map<string, Batch['paths'][number]>();
  private beamPulse: { cast: number; until: number } | null = null;
  private fieldPulse: { cast: number; until: number } | null = null;

  constructor(private readonly liveMotion = false, private readonly p2Vfx?: P2SkillVfxPresentation) {}

  advance(action: ActionStep, active: Active, batch: Batch, cues: readonly SkillCue[], sources: Sources, player: Point,
    facing: Point, actors: ReadonlyMap<number, DungeonDamageActor>) {
    const tick = this.tick = action.tick;
    for (const event of action.events) {
      if (event.type === 'dash' || (event.type === 'cancel' && this.pose?.cast === event.cast)) this.pose = null;
      if (event.type === 'start') {
        const direction = event.direction ?? (event.point && { x: event.point.x - player.x, y: event.point.y - player.y });
        const aim = direction && (direction.x || direction.y) ? direction : facing;
        this.pose = { id: event.id, cast: event.cast, stage: 'prepare', angle: Math.atan2(aim.y, aim.x) };
      }
      if (event.type === 'commit' && this.pose?.cast === event.cast) {
        this.pose = { ...this.pose, stage: 'commit' };
        this.committedAt = tick;
        this.committedFrom = event.origin;
      }
    }
    if (this.pose?.stage === 'commit' && tick >= this.committedAt + accentTicks) this.pose = { ...this.pose, stage: 'recover' };
    if (!active && !(this.pose?.id === 'A7' && this.pose.stage === 'commit')) this.pose = null;
    this.sources = sources;
    if (this.pose && action.channel) {
      const { direction, cast } = action.channel;
      this.pose = { ...this.pose, stage: 'channel', angle: Math.atan2(direction.y, direction.x) };
      if (action.events.some(event => event.type === 'channelPulse')) this.beamPulse = { cast, until: tick + accentTicks };
    } else {
      this.beamPulse = null;
    }
    if (this.p2Vfx) return;

    // A slow render can step past the entire accent window before drawing once.
    this.bursts = this.bursts.filter(burst => !burst.presented || tick < burst.until);
    this.flashes = this.flashes.filter(flash => !flash.presented || tick < flash.until);
    this.liveCues = [];
    this.paths = batch.paths.filter(path => (path.source === 'A2' || path.source === 'A8') &&
      (path.from.x !== path.to.x || path.from.y !== path.to.y));
    for (const path of this.paths) {
      const key = `${path.family}:${path.projectile}`;
      const prior = this.undrawnPaths.get(key);
      this.undrawnPaths.set(key, prior ? { ...path, from: prior.from } : path);
    }
    for (const cue of cues) {
      switch (cue.kind) {
        case 'sweep':
        case 'pulse':
        case 'blast':
          this.bursts.push({ cue, start: tick, until: tick + (this.liveMotion ? motionTicks[cue.kind] : accentTicks), presented: false });
          break;
        case 'beam':
          this.liveCues.push({ ...cue, hit: this.beamPulse !== null &&
            this.beamPulse.cast === action.channel?.cast && this.beamPulse.until > tick });
          break;
        case 'field':
          if (cue.phase === 'pulse' && sources.field) this.fieldPulse = { cast: sources.field.cast, until: tick + accentTicks };
          this.liveCues.push(this.fieldPulse && sources.field?.cast === this.fieldPulse.cast && this.fieldPulse.until > tick
            ? { ...cue, phase: 'pulse' } : cue);
          break;
        case 'ward':
          this.liveCues.push(cue);
          break;
      }
    }
    for (const hit of this.liveMotion ? [] : batch.hits) {
      const actor = actors.get(hit.target);
      if (actor && hit.damage + hit.absorbed > 0 && this.flashes.length < 24) {
        this.flashes.push({ family: hit.family, target: hit.target, point: actor.point, radius: actor.radius,
          until: tick + accentTicks, presented: false, player: actor.side === 'player' });
      }
    }
  }

  frame(previews: readonly GroundPreview[]) {
    for (const burst of this.bursts) burst.presented = true;
    const motions = this.liveMotion ? this.bursts.map(({ cue, start, until }) => ({
      cue, age: Math.min(.95, (this.tick - start) / (until - start)),
    })) : [];
    const cues = this.bursts.filter(burst => !this.liveMotion || this.tick < burst.start + accentTicks).map(burst => {
      return burst.cue;
    });
    if (this.undrawnPaths.size) this.paths = [...this.undrawnPaths.values()];
    this.undrawnPaths.clear();
    for (const flash of this.flashes) flash.presented = true;
    const flashes = this.flashes.map(({ presented, ...flash }) => {
      return flash;
    });
    return {
      tick: this.tick, pose: this.pose,
      cues: [...cues, ...this.liveCues], motions,
      muzzle: !this.p2Vfx && this.pose?.id === 'A2' && this.pose.stage === 'commit' ? this.committedFrom : null,
      paths: this.paths, sources: this.sources, flashes, previews,
      p2Vfx: this.p2Vfx?.frame(),
    };
  }
}

export type DungeonSkillFrame = ReturnType<DungeonSkillPresentation['frame']>;
