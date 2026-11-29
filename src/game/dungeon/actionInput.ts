import { containsPoint, directionFrom, groundPoint, type ActionFrame, type AuxIntent, type AuxSlot, type AuxTiming } from './actions.js';
import { touchVector, type Rect, type WorldCamera } from './camera.js';
import type { Point } from './geometry.js';

type AimContext = {
  camera: WorldCamera;
  player: Point;
  facing: Point;
  sticky: Point | null;
  aux: readonly [AuxTiming | null, AuxTiming | null];
  auxReady?: readonly [boolean, boolean];
};
type GroundGesture = { kind: 'ground'; slot: AuxSlot; id: AuxTiming['id']; origin: Point; tap: Point; point: Point; dragged: boolean };
type Gesture =
  | GroundGesture
  | { kind: 'move' | 'main'; origin: Point; point: Point }
  | { kind: 'mouse-main' }
  | { kind: 'dash' | 'flask' }
  | { kind: 'ward'; slot: AuxSlot };
type ActionInputOptions = {
  root: HTMLElement;
  readAim: () => AimContext | null;
  direct: (point: Point) => boolean;
  touchCancel: (point: Point) => boolean;
  pause: (reason?: 'manual' | 'blur') => void;
  clearBuffer: () => void;
  activateAudio?: () => void;
};
const moveKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];
const zero: Point = { x: 0, y: 0 };
const position = (event: PointerEvent) => ({ x: event.clientX, y: event.clientY });
const keySlot = (code: string): AuxSlot | null => code === 'KeyQ' ? 0 : code === 'KeyE' ? 1 : null;
const project = (origin: Point, direction: Point, length: number): Point =>
  ({ x: origin.x + direction.x * length, y: origin.y + direction.y * length });

export type InputTelemetryKind = 'move' | 'dash' | 'flask' | 'aux' | 'main' | 'aim';
export type InputTelemetrySample = {
  inputSeq: number;
  kind: InputTelemetryKind;
  enqueueTick: number;
  enqueueMs: number;
  simTick: number | null;
  tickLag: number | null;
};

const MAX_TELEMETRY_SAMPLES = 256;
const nowMs = () => typeof performance !== 'undefined' ? performance.now() : Date.now();

export function elementRect(element: Element): Rect {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, width, height };
}

export class DungeonActionInput {
  private readonly listeners = new AbortController();
  private readonly pointers = new Map<number, Gesture>();
  private readonly keys = new Set<string>();
  private readonly keyPreviews = new Map<string, AuxTiming['id']>();
  private readonly pending = new Map<AuxSlot, { intent: AuxIntent; pointerId?: number }>();
  private cursor: Point | null = null;
  private readonly dash = new Set<string | number>();
  private readonly flask = new Set<string | number>();
  private suppressContextMenu = false;
  private playing = false;
  private sequence = 0;
  private currentSimTick = 0;
  private telemetrySeq = 0;
  private readonly telemetryRing: InputTelemetrySample[] = [];
  private telemetryCursor = 0;
  private readonly pendingTelemetry: InputTelemetrySample[] = [];
  auto = true;

  constructor(private readonly options: ActionInputOptions) {
    const { root } = options;
    const listener = { signal: this.listeners.signal };
    window.addEventListener('keydown', event => this.keyDown(event), listener);
    window.addEventListener('keyup', event => this.keyUp(event), listener);
    window.addEventListener('pointermove', event => this.pointerMove(event), listener);
    root.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') this.cursor = null; }, listener);
    root.addEventListener('pointerdown', event => this.pointerDown(event), listener);
    root.addEventListener('pointerup', event => this.endPointer(event, true), listener);
    for (const name of ['pointercancel', 'lostpointercapture'] as const) {
      root.addEventListener(name, event => this.endPointer(event, false), listener);
    }
    root.addEventListener('contextmenu', event => {
      if (this.playing && (this.suppressContextMenu || this.cancelPreviews())) event.preventDefault();
      this.suppressContextMenu = false;
    }, listener);
    window.addEventListener('blur', event => {
      if (event.target !== window) return;
      // Check after focus settles so a touch within the page cannot open the pause panel.
      queueMicrotask(() => { if (!document.hasFocus()) this.pause('blur'); });
    }, listener);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause('blur'); }, listener);
  }

  private pause(reason: 'manual' | 'blur' = 'manual') {
    if (!this.playing) return;
    this.setPlaying(false);
    this.options.pause(reason);
  }

  setPlaying(playing: boolean) {
    this.flush();
    this.playing = playing;
  }

  private release(id: number) {
    this.pointers.delete(id);
    const { root } = this.options;
    if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
  }

  flush() {
    for (const id of this.pointers.keys()) this.release(id);
    this.keyPreviews.clear();
    this.pending.clear();
    this.keys.clear();
    this.cursor = null;
    this.dash.clear();
    this.flask.clear();
    this.suppressContextMenu = false;
    this.options.clearBuffer();
  }

  destroy() {
    this.setPlaying(false);
    this.listeners.abort();
  }

  cancelPreviews() {
    let cancelled = this.keyPreviews.size > 0 || [...this.pending.values()].some(({ intent }) => intent.point !== null);
    this.keyPreviews.clear();
    for (const [id, gesture] of this.pointers) {
      if (gesture.kind === 'ground') {
        cancelled = true;
        this.release(id);
      }
    }
    for (const [slot, { intent }] of this.pending) if (intent.point) this.pending.delete(slot);
    this.options.clearBuffer();
    return cancelled;
  }

  setCurrentSimTick(tick: number) {
    this.currentSimTick = tick;
  }

  private recordTelemetry(kind: InputTelemetryKind) {
    const inputSeq = ++this.telemetrySeq;
    const enqueueTick = this.currentSimTick;
    const enqueueMs = nowMs();
    let entry: InputTelemetrySample;
    if (this.telemetryRing.length < MAX_TELEMETRY_SAMPLES) {
      entry = { inputSeq, kind, enqueueTick, enqueueMs, simTick: null, tickLag: null };
      this.telemetryRing.push(entry);
    } else {
      entry = this.telemetryRing[this.telemetryCursor];
      entry.inputSeq = inputSeq;
      entry.kind = kind;
      entry.enqueueTick = enqueueTick;
      entry.enqueueMs = enqueueMs;
      entry.simTick = null;
      entry.tickLag = null;
      this.telemetryCursor = (this.telemetryCursor + 1) % MAX_TELEMETRY_SAMPLES;
    }
    if (this.pendingTelemetry.length < MAX_TELEMETRY_SAMPLES) {
      this.pendingTelemetry.push(entry);
    }
  }

  markSamplesAdmitted(simTick: number) {
    this.currentSimTick = simTick;
    for (let i = 0; i < this.pendingTelemetry.length; i++) {
      const sample = this.pendingTelemetry[i];
      if (sample.simTick === null) {
        sample.simTick = simTick;
        sample.tickLag = Math.max(0, simTick - sample.enqueueTick);
      }
    }
    this.pendingTelemetry.length = 0;
  }

  resetTelemetry() {
    this.currentSimTick = 0;
    this.telemetrySeq = 0;
    this.telemetryRing.length = 0;
    this.telemetryCursor = 0;
    this.pendingTelemetry.length = 0;
  }

  telemetrySnapshot() {
    const start = this.telemetryRing.length < MAX_TELEMETRY_SAMPLES ? 0 : this.telemetryCursor;
    const ordered: InputTelemetrySample[] = [];
    for (let i = 0; i < this.telemetryRing.length; i++) {
      const s = this.telemetryRing[(start + i) % this.telemetryRing.length];
      ordered.push({ ...s });
    }
    return {
      currentSimTick: this.currentSimTick,
      totalEnqueued: this.telemetrySeq,
      samples: ordered,
    };
  }

  private keyDown(event: KeyboardEvent) {
    if (!this.playing || event.repeat || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const code = event.code;
    if (code === 'Escape') {
      if (!this.cancelPreviews()) this.pause('manual');
    } else if (moveKeys.includes(code) || code === 'Space' || code === 'KeyF' || keySlot(code) !== null) {
      if (this.keys.has(code)) return;
      this.keys.add(code);
      if (code === 'Space') { this.dash.add(code); this.recordTelemetry('dash'); }
      else if (code === 'KeyF') { this.flask.add(code); this.recordTelemetry('flask'); }
      else if (moveKeys.includes(code)) this.recordTelemetry('move');
      const slot = keySlot(code);
      if (slot !== null) {
        const context = this.options.readAim();
        const spec = context?.auxReady?.[slot] === false ? null : context?.aux[slot];
        if (spec?.id === 'A7') { this.queue({ slot, id: spec.id, point: null }); this.recordTelemetry('aux'); }
        else if (spec && this.cursor && this.options.direct(this.cursor)) { this.keyPreviews.set(code, spec.id); this.recordTelemetry('aux'); }
      }
    } else return;
    if (event.isTrusted) this.options.activateAudio?.();
    event.preventDefault();
  }

  private keyUp(event: KeyboardEvent) {
    const code = event.code, id = this.keyPreviews.get(code);
    this.keys.delete(code);
    this.keyPreviews.delete(code);
    const slot = keySlot(code), context = this.options.readAim();
    if (this.playing && id && slot !== null && this.cursor && this.options.direct(this.cursor) && context &&
        context.auxReady?.[slot] !== false && context.aux[slot]?.id === id) {
      this.queue({ slot, id, point: context.camera.screenToWorld(this.cursor) });
      this.recordTelemetry('aux');
    }
  }

  private gesture(kind: 'move' | 'main') {
    for (const gesture of this.pointers.values()) if (gesture.kind === kind) return gesture;
    return null;
  }

  private pointerDown(event: PointerEvent) {
    if (!this.playing || this.pointers.has(event.pointerId)) return;
    const point = position(event);
    const touch = event.pointerType === 'touch';
    if (!touch) this.cursor = point;
    if (!touch && event.button === 2) {
      this.suppressContextMenu = this.cancelPreviews();
      if (this.suppressContextMenu) event.preventDefault();
      return;
    }
    if (event.button !== 0) return;
    const { root, direct, readAim } = this.options;
    const control = touch && event.target instanceof Element
      ? event.target.closest<HTMLElement>('[data-dungeon-action]') : null;
    let gesture: Gesture;
    if (control && root.contains(control)) {
      if (control.getAttribute('aria-disabled') === 'true' || control.matches(':disabled')) return;
      switch (control.dataset.dungeonAction) {
        case 'main':
          if (this.gesture('main')) return;
          gesture = { kind: 'main', origin: point, point };
          break;
        case 'dash':
          this.dash.add(event.pointerId);
          gesture = { kind: 'dash' };
          break;
        case 'flask':
          this.flask.add(event.pointerId);
          gesture = { kind: 'flask' };
          break;
        case 'aux1':
        case 'aux2': {
          const slot = control.dataset.dungeonAction === 'aux1' ? 0 : 1;
          const context = readAim(), spec = context?.aux[slot];
          if (!context || !spec || context.auxReady?.[slot] === false ||
              [...this.pointers.values()].some(p => p.kind === 'ground' && p.slot === slot)) return;
          if (spec.id === 'A7') {
            this.queue({ slot, id: spec.id, point: null }, event.pointerId);
            gesture = { kind: 'ward', slot };
          } else {
            const manual = this.manualPoint(context);
            const tap = manual ?? context.sticky ?? project(context.player, context.facing, spec.range);
            gesture = { kind: 'ground', slot, id: spec.id, origin: point, point, tap, dragged: false };
          }
          break;
        }
        default: return;
      }
    } else if (!direct(point)) return;
    else if (!touch) gesture = { kind: 'mouse-main' };
    else {
      const rect = elementRect(root);
      if (point.x >= rect.x + rect.width / 2 || this.gesture('move')) return;
      gesture = { kind: 'move', origin: point, point };
    }
    root.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, gesture);
    const telKind: InputTelemetryKind =
      gesture.kind === 'dash' ? 'dash'
        : gesture.kind === 'flask' ? 'flask'
          : gesture.kind === 'move' ? 'move'
            : gesture.kind === 'ground' || gesture.kind === 'ward' ? 'aux'
              : 'main';
    this.recordTelemetry(telKind);
    if (event.isTrusted) this.options.activateAudio?.();
    event.preventDefault();
  }

  private pointerMove(event: PointerEvent) {
    if (!this.playing) return;
    const point = position(event);
    if (event.pointerType !== 'touch') this.cursor = point;
    const gesture = this.pointers.get(event.pointerId);
    if (gesture && 'point' in gesture) gesture.point = point;
    if (gesture?.kind === 'ground') gesture.dragged ||= Math.hypot(point.x - gesture.origin.x, point.y - gesture.origin.y) >= 6;
  }

  private endPointer(event: PointerEvent, released: boolean) {
    const gesture = this.pointers.get(event.pointerId);
    if (!gesture) return;
    // Touch activation can be granted on release, depending on the browser.
    if (released && this.playing && event.isTrusted && event.pointerType === 'touch') this.options.activateAudio?.();
    if (!released) {
      this.dash.delete(event.pointerId);
      this.flask.delete(event.pointerId);
      if (gesture.kind === 'ward' && this.pending.get(gesture.slot)?.pointerId === event.pointerId) this.pending.delete(gesture.slot);
    }
    if (released && this.playing && gesture.kind === 'ground' && !this.options.touchCancel(position(event))) {
      this.pointerMove(event);
      const context = this.options.readAim(), spec = context?.aux[gesture.slot];
      if (context && spec?.id === gesture.id && context.auxReady?.[gesture.slot] !== false) {
        this.queue({ slot: gesture.slot, id: spec.id, point: this.groundTouchPoint(gesture, context.player, spec.range) });
        this.recordTelemetry('aux');
      }
    }
    this.release(event.pointerId);
  }

  private queue(intent: AuxIntent, pointerId?: number) {
    if (!this.pending.has(intent.slot)) this.pending.set(intent.slot, { intent, pointerId });
  }

  private groundTouchPoint(gesture: GroundGesture, player: Point, range: number) {
    if (!gesture.dragged) return gesture.tap;
    const dx = gesture.point.x - gesture.origin.x, dy = gesture.point.y - gesture.origin.y;
    return project(player, touchVector(dx, dy), range * Math.min(1, Math.hypot(dx, dy) / 44));
  }

  private mouseHeld() { return [...this.pointers.values()].some(p => p.kind === 'mouse-main'); }

  private manualPoint(context: AimContext) {
    if (this.mouseHeld() && this.cursor && this.options.direct(this.cursor)) return context.camera.screenToWorld(this.cursor);
    const main = this.gesture('main');
    if (main) {
      const direction = touchVector(main.point.x - main.origin.x, main.point.y - main.origin.y);
      if (direction.x || direction.y) return project(context.player, direction, context.camera.rect.width / (2 * context.camera.zoom));
    }
    return null;
  }

  get joystickOrigin() { return this.gesture('move')?.origin ?? null; }
  get joystickOffset() {
    const stick = this.gesture('move');
    return stick ? touchVector(stick.point.x - stick.origin.x, stick.point.y - stick.origin.y) : zero;
  }
  get hasPreview() { return this.keyPreviews.size > 0 || [...this.pointers.values()].some(p => p.kind === 'ground'); }

  previews(world: Parameters<typeof groundPoint>[0]) {
    const context = this.options.readAim();
    if (!context) return [];
    const previews = [];
    for (const [code, id] of this.keyPreviews) {
      const slot = keySlot(code)!;
      const spec = context.aux[slot];
      const raw = this.cursor && this.options.direct(this.cursor) && context.camera.screenToWorld(this.cursor);
      previews.push({ slot, result: spec?.id === id && raw ? groundPoint(world, raw, spec.range, true) : null });
    }
    for (const gesture of this.pointers.values()) {
      if (gesture.kind !== 'ground') continue;
      const spec = context.aux[gesture.slot];
      const result = spec?.id === gesture.id && !this.options.touchCancel(gesture.point)
        ? groundPoint(world, this.groundTouchPoint(gesture, context.player, spec.range), spec.range, true) : null;
      previews.push({ slot: gesture.slot, result });
    }
    return previews;
  }

  sample(token: string, context: AimContext): ActionFrame {
    if (context.auxReady) {
      for (const code of this.keyPreviews.keys()) {
        if (!context.auxReady[keySlot(code)!]) this.keyPreviews.delete(code);
      }
      for (const [pointer, gesture] of this.pointers) {
        if (gesture.kind === 'ground' && !context.auxReady[gesture.slot]) this.release(pointer);
      }
    }
    const dx = Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'));
    const dy = Number(this.keys.has('KeyS')) - Number(this.keys.has('KeyW'));
    const stick = this.gesture('move');
    const move = directionFrom(zero, { x: dx, y: dy })
      ?? (stick ? touchVector(stick.point.x - stick.origin.x, stick.point.y - stick.origin.y) : zero);
    const main = this.gesture('main');
    const manual = this.manualPoint(context);
    const aim = manual ?? (main && context.sticky);
    const manualDirection = aim ? directionFrom(context.player, aim) ?? context.facing : main ? context.facing : null;
    const frame = {
      token, sequence: ++this.sequence, move, mainHeld: this.mouseHeld() || main !== null, manualDirection,
      auto: this.auto, aux: [...this.pending.values()].map(({ intent }) => intent).filter(intent => context.auxReady?.[intent.slot] !== false),
      dash: this.dash.size > 0, flask: this.flask.size > 0,
    };
    this.pending.clear();
    this.dash.clear();
    this.flask.clear();
    return frame;
  }
}

export function safeDirectPoint(point: Point, play: Rect, safe: Rect, blocked: readonly Rect[]) {
  return containsPoint(play, point) && containsPoint(safe, point)
    && !blocked.some(rect => rect.width > 0 && rect.height > 0 && containsPoint(rect, point));
}
