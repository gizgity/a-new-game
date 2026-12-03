import type { SkillId } from './config/dungeonResolution';

export interface PlayerAnimInput {
  /** Render-time clock in seconds (frozen during cosmetic hitstop). */
  clock: number;
  /** Walk phase in radians (distance driven). */
  stride: number;
  moving: boolean;
  /** Facing angle in radians (ground plane). */
  angle: number;
  /** Active (or visually held) skill pose id, cast counter, stage and elapsed cast time in seconds. */
  skillId: SkillId | null;
  cast: number;
  stage: 'prepare' | 'commit' | 'recover' | 'channel' | null;
  castT: number;
  /** Seconds since dash began, or -1 when not dashing. */
  dashT: number;
  hit: boolean;
}

export interface PlayerAnimOut {
  /** Multi-frame HD-2D pose key when available; null keeps skillView mapping. */
  frame: string | null;
  /** Fallback base pose key when the direction lacks a multi-frame variant (e.g. north). */
  fallback: string | null;
  sx: number;
  sy: number;
  /** Vertical lift in sim px. */
  bob: number;
  /** Z-rotation of the billboard in radians. */
  lean: number;
}

const OUT: PlayerAnimOut = { frame: null, fallback: null, sx: 1, sy: 1, bob: 0, lean: 0 };
const A1_COMBO = ['light1', 'light2', 'light3'] as const;

/** Visual hold duration (seconds) so fast skill casts always display their full silhouette. */
export function skillVisualHoldSec(id: SkillId): number {
  switch (id) {
    case 'A1':
      return 0.28;
    case 'A2':
      return 0.22;
    case 'A3':
      return 0.26;
    case 'A4':
      return 0.14;
    case 'A7':
      return 0.24;
    default:
      return 0.30;
  }
}

/**
 * Clean, crisp Player animation selector:
 * - Idle: real 4-frame vertical-breathing pixel art (`idle_0..3`, zero horizontal sway).
 * - Walk: real 4-frame stride cycle (`walk_0..3`, ~7.5 FPS, zero tilt/stretch blur).
 * - Skills & Dash: full multi-stage combo poses (`light1/light2/light3/heavy/attack`, `shoot/charged`, `deploy/cast/pulse`, `dash/dash-exit`).
 */
export function playerAnim(input: PlayerAnimInput): PlayerAnimOut {
  const out = OUT;
  out.frame = null;
  out.fallback = null;
  out.sx = 1;
  out.sy = 1;
  out.bob = 0;
  out.lean = 0;

  if (input.dashT >= 0) {
    const exit = input.dashT >= 0.14;
    out.frame = exit ? 'dash-exit' : 'dash';
    out.fallback = out.frame;
    return out;
  }

  if (input.skillId) {
    const id = input.skillId;
    const t = input.castT;
    if (id === 'A1') {
      const comboIdx = ((input.cast % 3) + 3) % 3;
      if (input.stage === 'prepare' && t < 0.08) {
        out.frame = 'windup';
      } else if (t < 0.17) {
        out.frame = A1_COMBO[comboIdx];
      } else if (t < 0.23) {
        out.frame = comboIdx === 2 ? 'heavy' : 'attack';
      } else {
        out.frame = 'recovery';
      }
    } else if (id === 'A2') {
      if (t < 0.06) out.frame = 'shoot';
      else if (t < 0.16) out.frame = 'charged';
      else out.frame = 'recovery';
    } else if (id === 'A4') {
      if (input.stage === 'prepare') out.frame = 'shoot';
      else if (input.stage === 'channel') out.frame = 'channel';
      else out.frame = 'recovery';
    } else if (id === 'A7') {
      out.frame = t < 0.12 ? 'cast' : 'pulse';
    } else {
      // A3, A5, A6, A8
      if (t < 0.08) out.frame = 'deploy';
      else if (t < 0.17) out.frame = 'cast';
      else if (t < 0.24) out.frame = 'pulse';
      else out.frame = 'recovery';
    }
    out.fallback = out.frame;
  } else if (input.moving) {
    const raw = Math.floor(((input.stride * 0.95) / (Math.PI * 2)) * 4) % 4;
    const i = raw < 0 ? raw + 4 : raw;
    out.frame = `walk_${i}`;
    out.fallback = i % 2 === 0 ? 'move' : 'idle';
  } else {
    const i = Math.floor(input.clock * 4.5) % 4;
    out.frame = `idle_${i}`;
    out.fallback = 'idle';
  }

  return out;
}
