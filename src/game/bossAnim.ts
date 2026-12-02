import type { ArtDirection } from './ActorPose';
import type { BossSnapshot } from './dungeon/bossProfile';
import { p4Frame, p4Profile, transformIndex, type P4Profile } from './dungeon/p4BossArt';

export interface BossAnimInput {
  readonly boss: BossSnapshot;
  readonly tick: number;
  readonly clock: number;
  readonly facing: ArtDirection;
  /** True while moving or within movement hysteresis grace window (prevents replanTicks stutter). */
  readonly moving: boolean;
  /** Accumulated movement distance in sim px. */
  readonly stride: number;
  readonly dead: boolean;
  readonly deathElapsed: number;
  readonly deathSettleTicks: number;
  readonly hit: boolean;
}

export interface BossAnimOut {
  /** Primary multi-frame atlas key (e.g. `warden/south/walk_2`, `warden/south/slam/windup_1`). */
  frame: string;
  /** Guaranteed legacy/base fallback key if the multi-frame variant does not exist (e.g. north). */
  fallback: string;
  /** Subtle vertical lift in sim px (heavy stomp / breath). */
  bob: number;
  sx: number;
  sy: number;
  lean: number;
  /** Cosmetic alpha multiplier (e.g. Regent Void Blink dissolve/materialize). */
  alphaMul: number;
  /** Optional cosmetic world override during teleport transit (render-only). */
  posOverrideX: number;
  posOverrideY: number;
  hasPosOverride: boolean;
}

const OUT: BossAnimOut = {
  frame: '',
  fallback: '',
  bob: 0,
  sx: 1,
  sy: 1,
  lean: 0,
  alphaMul: 1,
  posOverrideX: 0,
  posOverrideY: 0,
  hasPosOverride: false,
};

const ARCHER_KEY = { nail: 'nail', lunge: 'beak', wing: 'sweep', volley: 'cord', cord: 'cord' } as const;
const REGENT_KEY = { pierce: 'lance', fan: 'fan', seals: 'seals', slam: 'slam', storm: 'fan' } as const;

function phaseSubIndex(tick: number, start: number, end: number, count: number): number {
  const span = Math.max(1, end - start);
  const progress = Math.max(0, Math.min(0.999, (tick - start) / span));
  return Math.min(count - 1, Math.floor(progress * count));
}

function walkFrameIndex(stride: number, pixelsPerCycle: number): number {
  const raw = Math.floor((stride / pixelsPerCycle) * 4) % 4;
  return raw < 0 ? raw + 4 : raw;
}

function idleFrameIndex(clock: number, fps: number): number {
  return Math.floor(clock * fps) % 4;
}

function deathStage(deathElapsed: number, settleTicks: number): number {
  const p = Math.max(0, Math.min(0.999, deathElapsed / Math.max(1, settleTicks)));
  return Math.min(2, Math.floor(p * 3));
}

/**
 * Selects multi-frame HD-2D Boss animation keys (`idle_0..3`, `walk_0..3`,
 * 2-stage `windup/active/recovery`, 3-stage `death_0..2`) with guaranteed base fallbacks.
 * Render-only; never mutates simulation state.
 */
export function bossAnim(input: BossAnimInput): BossAnimOut {
  const out = OUT;
  out.bob = 0;
  out.sx = 1;
  out.sy = 1;
  out.lean = 0;
  out.alphaMul = 1;
  out.hasPosOverride = false;

  const { boss, tick, clock, facing, moving, stride, dead, deathElapsed, deathSettleTicks, hit } = input;
  const profile: P4Profile | null = p4Profile(boss);

  // 1. Chain Warden
  if (!profile) {
    const dir = `warden/${facing}`;
    const { phase, attack } = boss;
    if (dead) {
      const stage = deathStage(deathElapsed, deathSettleTicks);
      const p = Math.min(1, deathElapsed / Math.max(1, deathSettleTicks));
      out.frame = `${dir}/death_${stage}`;
      out.fallback = `${dir}/death`;
      out.sx = 1 + 0.04 * p;
      out.sy = 1 - 0.08 * p;
      return out;
    }

    if (attack && (phase === 'windup' || phase === 'active' || phase === 'recovery')) {
      const base = `${dir}/${attack.pattern}/${phase}`;
      const sub = phaseSubIndex(tick, boss.phaseStart, boss.phaseEnd, 2);
      out.frame = `${base}_${sub}`;
      out.fallback = base;
      if (phase === 'windup') {
        const t = Math.min(1, Math.max(0, (tick - boss.phaseStart) / Math.max(1, boss.phaseEnd - boss.phaseStart)));
        out.sx = 1 + 0.03 * t;
        out.sy = 1 - 0.035 * t;
      } else if (phase === 'active') {
        out.sx = 1.03;
        out.sy = 0.98;
      }
      return out;
    }

    if (moving) {
      // Alternating 4-frame heavy stomp walk cycle (~68 sim px per cycle -> crisp 7 FPS at speed 120)
      const i = walkFrameIndex(stride, 68);
      out.frame = `${dir}/walk_${i}`;
      out.fallback = i % 2 === 0 ? `${dir}/move` : `${dir}/idle`;
      out.bob = i === 1 || i === 3 ? 3.0 : 0;
      out.lean = i === 0 ? -0.025 : i === 2 ? 0.025 : 0;
      return out;
    }

    if (hit && phase === 'gap') {
      out.frame = `${dir}/hit`;
      out.fallback = `${dir}/hit`;
      return out;
    }

    const i = idleFrameIndex(clock, 3.8);
    out.frame = `${dir}/idle_${i}`;
    out.fallback = `${dir}/idle`;
    return out;
  }

  // 2. Void Archer
  if (profile === 'archer') {
    const view = boss.archer!;
    const dir = `archer/${facing}`;
    const fallback = p4Frame(boss, { tick, facing, moving, hit: false });

    if (dead) {
      const stage = deathStage(deathElapsed, deathSettleTicks);
      const p = Math.min(1, deathElapsed / Math.max(1, deathSettleTicks));
      out.frame = `${dir}/death_${stage}`;
      out.fallback = `${dir}/death`;
      out.sx = 1 + 0.04 * p;
      out.sy = 1 - 0.08 * p;
      return out;
    }

    if (view.hollow && tick < view.hollow.until) {
      out.frame = fallback;
      out.fallback = fallback;
      return out;
    }

    const phase = view.phase;
    const attack = view.attack;
    if (attack && (phase === 'windup' || phase === 'active' || phase === 'recovery')) {
      const base = `${dir}/${ARCHER_KEY[attack.pattern]}/${phase}`;
      const sub = phaseSubIndex(tick, boss.phaseStart, boss.phaseEnd, 2);
      out.frame = `${base}_${sub}`;
      out.fallback = base;
      if (phase === 'windup') {
        out.sy = 0.97;
        out.sx = 1.025;
      }
      return out;
    }

    if (moving || view.phase === 'step') {
      const i = walkFrameIndex(stride, 112);
      out.frame = `${dir}/walk_${i}`;
      out.fallback = i % 2 === 0 ? `${dir}/move` : `${dir}/idle`;
      out.bob = i === 1 || i === 3 ? 3.0 : 0;
      return out;
    }

    const i = idleFrameIndex(clock, 4.2);
    out.frame = `${dir}/idle_${i}`;
    out.fallback = `${dir}/idle`;
    return out;
  }

  // 3. Abyss Regent
  if (profile === 'regent') {
    const view = boss.regent!;
    const clip = transformIndex(boss);
    if (clip !== null) {
      const frame = `regent/transform/t${clip}`;
      out.frame = frame;
      out.fallback = frame;
      return out;
    }

    const setDir = `regent/${view.phase2 ? 'p2' : 'p1'}/${facing}`;
    if (dead) {
      const stage = deathStage(deathElapsed, deathSettleTicks);
      const p = Math.min(1, deathElapsed / Math.max(1, deathSettleTicks));
      out.frame = `regent/p2/${facing}/death_${stage}`;
      out.fallback = `regent/p2/${facing}/death`;
      out.sx = 1 + 0.04 * p;
      out.sy = 1 - 0.08 * p;
      return out;
    }

    const phase = view.phase;
    const attack = view.attack;
    if (attack && (phase === 'windup' || phase === 'active' || phase === 'recovery')) {
      const set =
        attack.key === 'seals'
          ? 'p1'
          : attack.key === 'slam' || attack.key === 'storm'
            ? 'p2'
            : view.phase2
              ? 'p2'
              : 'p1';
      const base = `regent/${set}/${facing}/${REGENT_KEY[attack.key]}/${phase}`;
      const sub = phaseSubIndex(tick, boss.phaseStart, boss.phaseEnd, 2);
      out.frame = `${base}_${sub}`;
      out.fallback = base;
      if (phase === 'windup') {
        out.bob = 2.0;
      }
      return out;
    }

    if (view.phase === 'blink' && view.blink) {
      const span = Math.max(1, view.blink.endTick - view.blink.startTick);
      const p = Math.max(0, Math.min(1, (tick - view.blink.startTick) / span));
      out.frame = `${setDir}/move`;
      out.fallback = `${setDir}/move`;
      if (p < 0.48) {
        // Phase A: Collapse into vertical void rift at `from`
        const t = p / 0.48;
        const ease = t * t;
        out.sx = Math.max(0.16, 1 - 0.84 * ease);
        out.sy = 1 + 0.52 * ease;
        out.bob = 14 * ease;
        out.alphaMul = Math.max(0.18, 1 - 0.82 * ease);
        out.posOverrideX = view.blink.from.x;
        out.posOverrideY = view.blink.from.y;
        out.hasPosOverride = true;
      } else if (p < 0.56) {
        // Phase B: Brief void transit flash
        out.sx = 0.14;
        out.sy = 1.55;
        out.bob = 16;
        out.alphaMul = 0.06;
        out.posOverrideX = view.blink.to.x;
        out.posOverrideY = view.blink.to.y;
        out.hasPosOverride = true;
      } else {
        // Phase C: Materialize & settle at `to`
        const t = (p - 0.56) / 0.44;
        const ease = 1 - (1 - t) * (1 - t);
        const settle = Math.sin(t * Math.PI) * 0.08;
        out.sx = 0.16 + 0.84 * ease + settle;
        out.sy = 1.52 - 0.52 * ease - settle * 0.6;
        out.bob = 14 * (1 - ease);
        out.alphaMul = 0.22 + 0.78 * ease;
        out.posOverrideX = view.blink.to.x;
        out.posOverrideY = view.blink.to.y;
        out.hasPosOverride = true;
      }
      return out;
    }

    if (moving) {
      const i = walkFrameIndex(stride, 104);
      out.frame = `${setDir}/walk_${i}`;
      out.fallback = i % 2 === 0 ? `${setDir}/move` : `${setDir}/idle`;
      out.bob = 2.0 * Math.sin(clock * 5.2);
      return out;
    }

    const i = idleFrameIndex(clock, 4.0);
    out.frame = `${setDir}/idle_${i}`;
    out.fallback = `${setDir}/idle`;
    out.bob = 1.6 * Math.sin(clock * 3.0);
    return out;
  }

  // 4. Seal Binder (2.5D concept-faithful HD-2D + smooth vertical float/rise/slam/open/stuck motion)
  const bView = boss.binder!;
  const fallback = p4Frame(boss, { tick, facing, moving, hit: false });
  if (dead) {
    const stage = deathStage(deathElapsed, deathSettleTicks);
    const p = Math.min(1, deathElapsed / Math.max(1, deathSettleTicks));
    out.frame = `binder/death_${stage}`;
    out.fallback = fallback;
    out.sx = 1 + 0.05 * p;
    out.sy = 1 - 0.10 * p;
    return out;
  }
  if (bView.stuck && tick < bView.stuck.until) {
    out.frame = 'binder/stuck';
    out.fallback = 'binder/stuck';
    out.lean = Math.sin(clock * 20) * 0.025;
    out.bob = -4;
    return out;
  }
  const bAtk = bView.attack;
  const bPhase = bView.phase;
  if (bAtk && (bPhase === 'windup' || bPhase === 'active')) {
    if (bAtk.pattern === 'descend') {
      const sub = phaseSubIndex(tick, boss.phaseStart, boss.phaseEnd, 2);
      if (bPhase === 'active') {
        out.frame = `binder/slam_${sub}`;
        out.fallback = 'binder/slam';
        out.bob = sub === 0 ? 6 : -3;
        out.sx = sub === 1 ? 1.05 : 0.98;
        out.sy = sub === 1 ? 0.94 : 1.03;
      } else {
        out.frame = `binder/rise_${sub}`;
        out.fallback = 'binder/rise';
        out.bob = 14 + sub * 10 + Math.sin(clock * 8) * 2;
      }
      return out;
    }
    if (bAtk.pattern === 'ring' || bAtk.pattern === 'cross' || bAtk.pattern === 'burst') {
      const striking = bAtk.strikes.some(s => tick >= s.from && tick < s.until);
      const sub = Math.floor(clock * 7) % 2;
      out.frame = striking ? `binder/open_active_${sub}` : `binder/open_${sub}`;
      out.fallback = striking ? 'binder/open_active' : 'binder/open';
      out.bob = 8 + Math.sin(clock * (striking ? 14 : 4.2)) * 2.5;
      return out;
    }
  }
  const i = idleFrameIndex(clock, 4.0);
  out.frame = `binder/idle_${i}`;
  out.fallback = 'binder/idle';
  out.bob = 5.5 + Math.sin(clock * 2.8) * 4.0;
  out.lean = Math.sin(clock * 1.5) * 0.02;
  return out;
}
