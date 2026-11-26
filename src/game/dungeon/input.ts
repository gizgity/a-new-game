import { touchVector, type WorldCamera } from './camera.js';
import type { Point } from './geometry.js';

export class DungeonInput {
  private readonly keys = new Set<string>();
  private readonly pads = new Map<number, { element: HTMLElement; origin: Point; kind: 'move' | 'aim' }>();
  private moveVector: Point = { x: 0, y: 0 };
  private aimVector: Point | null = null;
  private pointer: Point | null = null;
  private enabled = false;
  private readonly events = new AbortController();

  constructor(canvas: HTMLElement, move: HTMLElement, aim: HTMLElement, pause: () => void) {
    const options = { signal: this.events.signal };
    window.addEventListener('keydown', e => {
      if (!this.enabled || e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === 'Escape') { e.preventDefault(); pause(); return; }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) { this.keys.add(e.code); e.preventDefault(); }
    }, options);
    window.addEventListener('keyup', e => this.keys.delete(e.code), options);
    canvas.addEventListener('pointermove', e => {
      if (this.enabled && e.pointerType !== 'touch') this.pointer = { x: e.clientX, y: e.clientY };
    }, options);
    canvas.addEventListener('pointerleave', () => { this.pointer = null; }, options);
    for (const [kind, element] of [['move', move], ['aim', aim]] as const) {
      element.addEventListener('pointerdown', e => {
        if (!this.enabled || e.button !== 0 || [...this.pads.values()].some(p => p.kind === kind)) return;
        const origin = { x: e.clientX, y: e.clientY };
        this.pads.set(e.pointerId, { element, origin, kind }); element.setPointerCapture(e.pointerId); e.preventDefault();
      }, options);
      element.addEventListener('pointermove', e => {
        const pad = this.pads.get(e.pointerId);
        if (!this.enabled || pad?.element !== element) return;
        const vector = touchVector(e.clientX - pad.origin.x, e.clientY - pad.origin.y);
        if (kind === 'move') this.moveVector = vector; else this.aimVector = vector;
      }, options);
      const end = (e: PointerEvent) => {
        if (this.pads.get(e.pointerId)?.element !== element) return;
        this.pads.delete(e.pointerId);
        if (kind === 'move') this.moveVector = { x: 0, y: 0 }; else this.aimVector = null;
      };
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) element.addEventListener(name, end, options);
    }
    window.addEventListener('blur', () => { this.reset(); pause(); }, options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.reset(); pause(); } }, options);
  }
  setPlaying(playing: boolean) { this.reset(); this.enabled = playing; }
  reset() {
    for (const [id, pad] of this.pads) if (pad.element.hasPointerCapture(id)) pad.element.releasePointerCapture(id);
    this.pads.clear(); this.keys.clear(); this.moveVector = { x: 0, y: 0 }; this.pointer = null; this.aimVector = null;
  }
  sample(camera: WorldCamera, player: Point) {
    let x = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'));
    let y = Number(this.keys.has('KeyS')) - Number(this.keys.has('KeyW'));
    const len = Math.hypot(x, y);
    if (len) { x /= len; y /= len; } else ({ x, y } = this.moveVector);
    let aim = this.aimVector;
    if (this.pointer) {
const target = camera.screenToWorld(this.pointer); const dx = target.x - player.x, dy = target.y - player.y;
      const n = Math.hypot(dx, dy); aim = n ? { x: dx / n, y: dy / n } : null;
}
    return { move: { x, y }, aim };
  }
  destroy() { this.setPlaying(false); this.events.abort(); }
}
