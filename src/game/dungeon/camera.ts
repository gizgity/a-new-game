import { D, type Point } from './geometry.js';

export interface Rect extends Point { width: number; height: number }
export interface Insets { top: number; right: number; bottom: number; left: number }
export interface CameraProjection {
  worldToScreen(world2D: Point, center: Point, zoom: number, rect: Rect): Point;
  screenToWorld(screen: Point, center: Point, zoom: number, rect: Rect): Point;
  visibleRect(center: Point, zoom: number, rect: Rect): Rect;
}
const Q = .75;
export function fixtureLanes(width: number, height: number, touch: boolean, insets: Insets) {
  const margin = touch ? 8 : 24, x = insets.left + margin, y = insets.top + 8;
  const w = width - x - insets.right - margin, bottom = height - insets.bottom - 8;
  const header = { x, y, width: w, height: 44 }, top = y + 52;
  const landscape = touch && width > height;
  let play: Rect, map: Rect, move: Rect, aim: Rect, hud: Rect;
  if (landscape) {
    hud = { x, y: top, width: 128, height: 80 };
    play = { x: x + 136, y: top, width: w - 272, height: bottom - top };
    map = { x: x + w - 120, y: top, width: 112, height: 112 };
    move = { x, y: top + 88, width: 128, height: bottom - top - 88 };
    aim = { x: x + w - 128, y: top + 120, width: 128, height: bottom - top - 120 };
  } else {
    hud = { x, y: top, width: w, height: 128 };
    map = { x: x + w - 120, y: top + 8, width: 112, height: 112 };
    const controls = touch ? 144 : 56;
    play = { x, y: top + 136, width: w, height: bottom - controls - 8 - top - 136 };
    move = { x, y: bottom - controls, width: touch ? (w - 8) / 2 : w, height: controls };
    aim = { ...move, x: move.x + move.width + 8 };
  }
  return { header, hud, play, map, move, aim, landscape };
}

export function touchVector(dx: number, dy: number): Point {
  const y = dy / Q, length = Math.hypot(dx, y);
  return length ? { x: dx / length, y: y / length } : { x: 0, y: 0 };
}
export class WorldCamera {
  readonly q = Q;
  center: Point;
  zoom: number;
  rect: Rect;
  private resumed = false;
  private projection: CameraProjection | null = null;
  constructor(rect: Rect, player: Point) {
    this.center = { ...player };
    this.rect = rect;
    this.zoom = this.scale(rect);
  }
  private scale(rect: Rect) {
    if (!(rect.width > 0 && rect.height > 0)) throw new RangeError('Invalid play rectangle');
    return Math.min(rect.width / (16 * D), rect.height / (16 * D * Q));
  }
  resize(rect: Rect, player: Point) {
    this.zoom = this.scale(rect); this.rect = rect; this.snap(player);
  }
  snap(player: Point) { this.center = { ...player }; this.resumed = true; }
  setProjection(projection: CameraProjection | null) {
    this.projection = projection;
  }
  update(player: Point, aim: Point | null, dt: number, playing: boolean) {
    if (!playing) { this.resumed = true; return; }
    const elapsed = this.resumed ? 0 : Math.max(0, Math.min(.1, dt)); this.resumed = false;
    const blend = 1 - Math.exp(-elapsed / .08), len = aim ? Math.hypot(aim.x, aim.y) : 0;
    const limitX = this.rect.width / (2 * this.zoom) - 7.25 * D, limitY = this.rect.height / (2 * this.zoom * Q) - 7.25 * D;
    const step = (old: number, origin: number, direction: number, limit: number) => {
      const target = origin + (len ? direction / len * .75 * D : 0);
      return Math.max(origin - limit, Math.min(origin + limit, old + (target - old) * blend));
    };
    this.center = { x: step(this.center.x, player.x, aim?.x ?? 0, limitX), y: step(this.center.y, player.y, aim?.y ?? 0, limitY) };
  }
  worldToScreen(p: Point): Point {
    if (this.projection) return this.projection.worldToScreen(p, this.center, this.zoom, this.rect);
    return {
x: this.rect.x + this.rect.width / 2 + (p.x - this.center.x) * this.zoom,
      y: this.rect.y + this.rect.height / 2 + (p.y - this.center.y) * this.zoom * Q
};
  }
  screenToWorld(p: Point): Point {
    if (this.projection) return this.projection.screenToWorld(p, this.center, this.zoom, this.rect);
    return {
x: this.center.x + (p.x - this.rect.x - this.rect.width / 2) / this.zoom,
      y: this.center.y + (p.y - this.rect.y - this.rect.height / 2) / (this.zoom * Q)
};
  }
  get visibleRect(): Rect {
    if (this.projection) return this.projection.visibleRect(this.center, this.zoom, this.rect);
    const origin = this.screenToWorld(this.rect);
    return { ...origin, width: this.rect.width / this.zoom, height: this.rect.height / (this.zoom * Q) };
  }
}
