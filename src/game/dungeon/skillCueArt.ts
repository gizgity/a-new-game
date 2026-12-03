import type { Point } from './geometry';

type Area = { center: Point; radius: number };

/** Geometry and one-tick accents come from the resolver. This module owns only art. */
export type SkillCue =
  | ({ kind: 'sweep'; angle: number; halfAngle: number } & Area)
  | { kind: 'projectile'; from: Point; to: Point }
  | ({ kind: 'pulse' } & Area)
  | { kind: 'beam'; from: Point; to: Point; width: number; hit: boolean; charge?: number }
  | ({ kind: 'blast'; preview: boolean } & Area)
  | ({ kind: 'field'; phase: 'preview' | 'active' | 'pulse' } & Area)
  | { kind: 'ward'; center: Point }
  | { kind: 'placement'; center: Point };

export interface SkillStroke {
  points: Point[];
  color: number;
  alpha: number;
  /** Screen pixels. Preview and Phaser adapters convert to their own drawing space. */
  width: number;
  closed?: boolean;
  fillAlpha?: number;
}

export type BurstCue = Extract<SkillCue, { kind: 'sweep' | 'pulse' | 'blast' }>;

const mint = 0x6bf3d0;
const highlight = 0x9dffe2;
const cyan = 0x63d9f5;
const turn = Math.PI * 2;

function polar(center: Point, radius: number, angle: number): Point {
  return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
}

function arc(center: Point, radius: number, start: number, angle: number, segments: number): Point[] {
  return Array.from({ length: segments + 1 }, (_, step) => polar(center, radius, start + angle * step / segments));
}

function dashedRing(center: Point, radius: number, color: number, alpha: number, count: number): SkillStroke[] {
  const pitch = turn / count;
  return Array.from({ length: count }, (_, i) => ({
    points: arc(center, radius, i * pitch, pitch * 0.61, 4), color, alpha, width: 1.3,
  }));
}

function marker(center: Point, color: number, cross: boolean): SkillStroke[] {
  const { x, y } = center;
  const points = [{ x: x - 8, y }, { x, y: y - 8 }, { x: x + 8, y }, { x, y: y + 8 }];
  const lines: SkillStroke[] = [{ points, color, alpha: 0.8, width: 1.3, closed: true }];
  if (cross) {
    lines.push({ points: [{ x: x - 12, y }, { x: x + 12, y }], color, alpha: 0.75, width: 1 });
    lines.push({ points: [{ x, y: y - 12 }, { x, y: y + 12 }], color, alpha: 0.75, width: 1 });
  }
  return lines;
}

const easeOut = (progress: number) => 1 - (1 - Math.min(progress, 1)) ** 3;

function ribbon(center: Point, radius: number, start: number, end: number, thickness: number): Point[] {
  const points = arc(center, radius, start, end - start, 12);
  for (let i = 12; i >= 0; i--) {
    const taper = Math.sin(Math.PI * i / 12);
    points.push(polar(center, radius - thickness * taper, start + (end - start) * i / 12));
  }
  return points;
}

export function playerSlashTrail(cue: Extract<BurstCue, { kind: 'sweep' }>, age: number) {
  const { center, radius, angle, halfAngle } = cue;
  const sweepEnd = .55;
  const progress = Math.min(1, age / sweepEnd);
  const fade = Math.min(1, (1 - age) / (1 - sweepEnd));
  const head = .12 + .88 * progress;
  const tail = Math.max(0, head - .7 * fade);
  const startAngle = angle - halfAngle + tail * 2 * halfAngle;
  const heading = angle - halfAngle + head * 2 * halfAngle;
  const span = heading - startAngle;
  const edge = arc(center, radius * .91, startAngle, span, 10);
  const strokes: SkillStroke[] = [
    { points: ribbon(center, radius * .91, startAngle, heading, radius * .17), color: 0x6bf3d0,
      fillAlpha: .46 * fade, alpha: 0, width: 0 },
    { points: edge, color: 0xe5fff4, alpha: .9 * fade, width: 1.8 },
    { points: arc(center, radius * .77, startAngle, span * .78, 7), color: 0x6bf3d0, alpha: .62 * fade, width: 1.25 },
  ];
  return { heading, bladeAlpha: Math.max(0, 1 - Math.max(0, age - sweepEnd) / .23), strokes };
}

/** The animated combat strokes from the rev2 target. The live cue still defines the hit geometry. */
export function skillBurstStrokes(cue: BurstCue, age: number): SkillStroke[] {
  const { center, radius } = cue;
  if (cue.kind === 'sweep') {
    const travel = easeOut((age + .08) / .55);
    const first = cue.angle - cue.halfAngle;
    const tip = first + 2 * cue.halfAngle * travel;
    const tail = Math.max(first, tip - cue.halfAngle * 1.35);
    const intensity = 1 - age;
    return [
      { points: ribbon(center, radius, tail, tip, radius * .16), color: 0xbcffe5, fillAlpha: .72 * intensity,
        alpha: .92 * intensity, width: 1.7, closed: true },
      { points: ribbon(center, radius * .84, tail, tip - (tip - tail) * .1, radius * .11), color: 0x48a68c,
        fillAlpha: .58 * intensity, alpha: 0, width: 0 },
    ];
  }

  const blast = cue.kind === 'blast';
  const travel = easeOut((age + .06) * 2.8);
  const intensity = (1 - age) ** 1.5;
  const edge = blast ? 0xff9d50 : 0xa6ffd9;
  const core = blast ? 0xffe3a2 : 0xe3fff2;
  const strokes: SkillStroke[] = [];
  for (let i = 0; i < 7; i++) {
    const angle = .25 + i * turn / 7;
    const reach = radius * (.35 + .65 * travel);
    strokes.push({ points: ribbon(center, reach, angle, angle + .57, radius * .12), color: edge,
      alpha: .85 * intensity, width: 2.3, fillAlpha: .62 * intensity, closed: true });
    const inner = reach * .4;
    strokes.push({ points: [polar(center, inner, angle), polar(center, reach * .63, angle - .08),
      polar(center, reach * .72, angle + .04), polar(center, reach, angle)], color: core,
      alpha: .86 * intensity, width: 1.7 });
  }
  if (blast) {
    const rise = Math.sin(Math.PI * Math.min(1, age * 1.55 + .1)) * radius * .5;
    const x = center.x, y = center.y;
    strokes.push({ points: [{ x: x - radius * .25, y }, { x: x - radius * .14, y: y - rise * .58 },
      { x: x + radius * .05, y: y - rise }, { x: x + radius * .3, y: y - rise * .67 },
      { x: x + radius * .18, y: y - rise * .15 }], color: 0xf4703e,
      alpha: .72 * intensity, width: 1.5, fillAlpha: .62 * intensity, closed: true });
  }
  return strokes;
}

export function projectileHead(from: Point, to: Point, turret: boolean): SkillStroke | null {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (!length) return null;
  const x = (to.x - from.x) / length, y = (to.y - from.y) / length;
  const tail = Math.min(length, 15);
  const center = { x: to.x - x * tail * .45, y: to.y - y * tail * .45 };
  return { points: [to, { x: center.x - y * 3, y: center.y + x * 3 },
    { x: to.x - x * tail, y: to.y - y * tail }, { x: center.x + y * 3, y: center.y - x * 3 }],
    color: turret ? 0xffcd8a : 0xbaffde, alpha: .94, width: 1.4, fillAlpha: .78, closed: true };
}

export function turretArtFrame(angle: number): string {
  return `turret/${((Math.round(angle * 16 / turn) % 16) + 16) % 16}`;
}

/** Return strokes in the ground plane. Apply the world camera projection exactly once. */
export function skillCueStrokes(cue: SkillCue): SkillStroke[] {
  switch (cue.kind) {
    case 'sweep':
      return [{
        points: [cue.center, ...arc(cue.center, cue.radius, cue.angle - cue.halfAngle, cue.halfAngle * 2, 32)],
        color: mint, alpha: 0.88, width: 1.8, closed: true, fillAlpha: 0.07,
      }];
    case 'projectile':
      return [{ points: [cue.from, cue.to], color: highlight, alpha: 0.92, width: 1.7 }];
    case 'pulse': {
      const edge = arc(cue.center, cue.radius, 0, turn, 48);
      const teeth: SkillStroke[] = Array.from({ length: 8 }, (_, i) => {
        const angle = turn * i / 8;
        return { points: [polar(cue.center, cue.radius * 0.91, angle), edge[i * 6]], color: mint, alpha: 0.58, width: 1.2 };
      });
      return [{ points: edge, color: mint, alpha: 0.74, width: 1.5, closed: true, fillAlpha: 0.04 }, ...teeth];
    }
    case 'beam': {
      const dx = cue.to.x - cue.from.x;
      const dy = cue.to.y - cue.from.y;
      const length = Math.hypot(dx, dy);
      if (length === 0) return [];
      const x = -dy * cue.width / (2 * length);
      const y = dx * cue.width / (2 * length);
      const points = [
        { x: cue.from.x + x, y: cue.from.y + y }, { x: cue.to.x + x, y: cue.to.y + y },
        { x: cue.to.x - x, y: cue.to.y - y }, { x: cue.from.x - x, y: cue.from.y - y },
      ];
      return [
        { points, color: cyan, alpha: 0.58, width: 1.2, closed: true, fillAlpha: cue.hit ? 0.12 : 0.06 },
        { points: [cue.from, cue.to], color: cue.hit ? highlight : cyan, alpha: cue.hit ? 0.95 : 0.45, width: cue.hit ? 1.6 : 1 },
      ];
    }
    case 'blast': {
      const outline = cue.preview
        ? dashedRing(cue.center, cue.radius, mint, 0.5, 32)
        : [{ points: arc(cue.center, cue.radius, 0, turn, 48), color: highlight, alpha: 0.82, width: 1.8, closed: true, fillAlpha: 0.08 }];
      return [...outline, ...marker(cue.center, highlight, true)];
    }
    case 'field': {
      const active = cue.phase !== 'preview';
      const pulse = cue.phase === 'pulse';
      const outline = dashedRing(cue.center, cue.radius, cyan, pulse ? 0.72 : 0.5, active ? 14 : 32);
      if (!active) return [...outline, ...marker(cue.center, cyan, false)];
      const arrows: SkillStroke[] = Array.from({ length: 4 }, (_, i) => {
        const angle = i * turn / 4;
        return { points: [
          polar(cue.center, cue.radius * 0.38, angle - 0.08),
          polar(cue.center, cue.radius * 0.31, angle),
          polar(cue.center, cue.radius * 0.38, angle + 0.08),
        ], color: cyan, alpha: pulse ? 0.7 : 0.43, width: 1.2 };
      });
      return [
        { points: arc(cue.center, cue.radius, 0, turn, 48), color: cyan, alpha: 0, width: 0, closed: true, fillAlpha: pulse ? 0.08 : 0.036 },
        ...outline, ...arrows, ...marker(cue.center, cyan, false),
      ];
    }
    case 'ward': {
      const radius = 21;
      return Array.from({ length: 6 }, (_, i) => {
        const a = polar(cue.center, radius, i * turn / 6);
        const b = polar(cue.center, radius, (i + 1) * turn / 6);
        const inset = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        return { points: [inset(0.09), inset(0.91)], color: cyan, alpha: 0.74, width: 1.5 };
      });
    }
    case 'placement':
      return marker(cue.center, highlight, true);
  }
}
