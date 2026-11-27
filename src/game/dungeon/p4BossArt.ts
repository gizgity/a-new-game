import type { ArtDirection } from '../ActorPose';
import type { BossSnapshot } from './bossProfile';
import type { Point } from './geometry';

/** Atlas keys and registration pivots (ART-01/02/03 manifests). Box 320 for Archer/Binder, 384 for Regent. */
export const P4_ART = {
  archer: { key: 'archer-v1', box: 320, pivot: [160, 168] },
  binder: { key: 'binder-v1', box: 320, pivot: [160, 168] },
  regent: { key: 'regent-v1', box: 384, pivot: [192, 216] },
} as const;
export type P4Profile = keyof typeof P4_ART;

/** Ground props: Archer nail (box 64, pivot 32,56) and Binder seal decal (box 128, pivot 64,64, drawn 1D wide per half-size). */
export const NAIL_PROP = { box: 64, pivot: [32, 56], spentTicks: 40 } as const;
export const SEAL_DECAL = { box: 128, pivot: [64, 64], diameterWorldPx: 64 } as const;

export const TRANSFORM_FRAMES = 5;
const ARCHER_KEY = { nail: 'nail', lunge: 'beak', wing: 'sweep', volley: 'cord', cord: 'cord' } as const;
const REGENT_KEY = { pierce: 'lance', fan: 'fan', seals: 'seals', slam: 'slam', storm: 'fan' } as const;
const RISE_TICKS = 12;
const BINDER_DEATH_TICKS = 8;

export function p4Profile(boss: Pick<BossSnapshot, 'archer' | 'binder' | 'regent'>): P4Profile | null {
  return boss.archer ? 'archer' : boss.binder ? 'binder' : boss.regent ? 'regent' : null;
}

type Common = Readonly<{ tick: number; facing: ArtDirection; moving: boolean; hit: boolean }>;
type Phase = 'windup' | 'active' | 'recovery';
const actionPhase = (phase: string): Phase | null => phase === 'windup' || phase === 'active' || phase === 'recovery' ? phase : null;

export function archerFrame(boss: BossSnapshot, { tick, facing, moving, hit }: Common) {
  const view = boss.archer!, dir = `archer/${facing}`;
  if (boss.hp <= 0) return `${dir}/death`;
  // Hở chuông: collapsed with the bell exposed, rising for the last ticks of the window.
  if (view.hollow && tick < view.hollow.until) return `${dir}/stuck/${view.hollow.until - tick <= RISE_TICKS ? 'rise' : 'stuck'}`;
  const phase = actionPhase(view.phase), attack = view.attack;
  if (attack && phase) return `${dir}/${ARCHER_KEY[attack.pattern]}/${phase}`;
  return hit ? `${dir}/hit` : moving || view.phase === 'step' ? `${dir}/move` : `${dir}/idle`;
}

export function binderFrame(boss: BossSnapshot, { tick, hit }: Common) {
  const view = boss.binder!;
  if (boss.hp <= 0) {
    const since = Math.max(0, tick - (boss.terminal?.tick ?? tick));
    return `binder/death_${Math.min(2, Math.floor(since / BINDER_DEATH_TICKS))}`;
  }
  if (view.stuck && tick < view.stuck.until) return 'binder/stuck';
  const attack = view.attack, phase = actionPhase(view.phase);
  if (attack && phase && phase !== 'recovery') {
    if (attack.pattern === 'descend') {
      // Rises and chases until the lock; the slam holds while the strike is active.
      return view.phase === 'active' ? 'binder/slam' : 'binder/rise';
    }
    if (attack.pattern === 'ring' || attack.pattern === 'cross' || attack.pattern === 'burst') {
      return attack.strikes.some(strike => tick >= strike.from && tick < strike.until) ? 'binder/open_active' : 'binder/open';
    }
  }
  return hit ? 'binder/hit' : 'binder/idle';
}

/** Index 0..4 of the transform clip from the encounter's own presentation clock; null when no clip is running. */
export function transformIndex(boss: BossSnapshot) {
  const transform = boss.regent?.transform;
  if (!transform || transform.done || transform.durationMs <= 0) return null;
  return Math.min(TRANSFORM_FRAMES - 1, Math.floor(TRANSFORM_FRAMES * transform.elapsedMs / transform.durationMs));
}

export function regentFrame(boss: BossSnapshot, { facing, moving, hit }: Common) {
  const view = boss.regent!, clip = transformIndex(boss);
  if (clip !== null) return `regent/transform/t${clip}`;
  // Phase 1 has no death pose; the Regent only dies after the 50% transform.
  if (boss.hp <= 0) return `regent/p2/${facing}/death`;
  const phase = actionPhase(view.phase), attack = view.attack;
  // An attack begun in phase 1 keeps its phase-1 pose set after the latch (Seals and Slam exist in one set only).
  if (attack && phase) {
    const set = attack.key === 'seals' ? 'p1' : attack.key === 'slam' || attack.key === 'storm' ? 'p2' : view.phase2 ? 'p2' : 'p1';
    return `regent/${set}/${facing}/${REGENT_KEY[attack.key]}/${phase}`;
  }
  const dir = `regent/${view.phase2 ? 'p2' : 'p1'}/${facing}`;
  return hit ? `${dir}/hit` : moving || view.phase === 'blink' ? `${dir}/move` : `${dir}/idle`;
}

export function p4Frame(boss: BossSnapshot, common: Common) {
  return boss.archer ? archerFrame(boss, common) : boss.binder ? binderFrame(boss, common) : regentFrame(boss, common);
}

/** Facing source: the locked aim of the current attack, else the snapshot facing. */
export function p4Aim(boss: BossSnapshot): Point {
  return (boss.archer?.attack?.aim ?? boss.regent?.attack?.aim) ?? boss.facing;
}

/** Fade of the cleanup frame after a terminal snapshot (K-B §3.4); 1 while alive. */
export function p4Alpha(boss: BossSnapshot, tick: number, ticks = 60) {
  if (!boss.terminal) return 1;
  return Math.max(0, Math.min(1, 1 - (tick - boss.terminal.tick - ticks / 2) / (ticks / 2)));
}

/** Visible body half-width and height (screen px at zoom 1) for occlusion fade, avoiding transparent 320/384 atlas padding. */
export const BODY_OCCLUSION = {
  warden: { halfWidth: 34, height: 84 },
  archer: { halfWidth: 36, height: 96 },
  binder: { halfWidth: 34, height: 96 },
  regent: { halfWidth: 36, height: 112 },
  add: { halfWidth: 16, height: 42 },
} as const;

const PLAYER_TORSO_HALF_WIDTH = 10;

/** True only when a body standing in front of the Player (larger world Y) visually overlaps the Player's torso. */
export function occludesPlayer(player: Point, body: Point, q: number, halfWidth: number, height: number) {
  if (body.y <= player.y) return false;
  if (Math.abs(player.x - body.x) > halfWidth + PLAYER_TORSO_HALF_WIDTH) return false;
  return (body.y - player.y) * q <= height;
}
