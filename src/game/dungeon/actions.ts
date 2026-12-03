import {
  DUNGEON_AUX, DUNGEON_AUX_BUFFER, DUNGEON_CHANNEL_RAMP, DUNGEON_CHANNEL_SPEED, DUNGEON_DASH, DUNGEON_MAIN,
} from '../config/dungeonActions.js';
import { FIXED_STEP, PLAYER_SPEED } from '../movement.js';
import type { Rect } from './camera.js';
import type { Point } from './geometry.js';
import type { WorldQueries, Zone } from './queries.js';

export type MainId = keyof typeof DUNGEON_MAIN;
export type AuxId = keyof typeof DUNGEON_AUX;
export type AuxSlot = 0 | 1;
export type MainTiming = { id: MainId } & Record<keyof typeof DUNGEON_MAIN.A1, number>;
export type AuxTiming = { id: AuxId } & Record<keyof typeof DUNGEON_AUX.A5, number>;
export type ActionLoadout = { main: MainTiming; aux: readonly [AuxTiming | null, AuxTiming | null] };
export type AuxIntent = { slot: AuxSlot; id: AuxId; point: Point | null };
export type ActionFrame = {
  token: string;
  sequence: number;
  move: Point;
  mainHeld: boolean;
  manualDirection: Point | null;
  auto: boolean;
  aux: readonly AuxIntent[];
  dash: boolean;
  flask: boolean;
};
export type ActionTarget = { id: number; point: Point; zone: Zone; alive: boolean; active: boolean };
export type ActionWorld = {
  playing: boolean;
  alive: boolean;
  player: Point;
  facing: Point;
  zone: Zone;
  visible: Rect;
  targets: readonly ActionTarget[];
  queries: Pick<WorldQueries, 'lineOfSight' | 'canOccupy' | 'maskVersion'>;
  // Apply exactly one K-W movement step and return the actual pose and interaction zone.
  move: (delta: Point, dashing?: boolean) => { point: Point; zone: Zone };
  speed?: number;
  walkSlow?: number;
};
type GroundWorld = Pick<ActionWorld, 'player' | 'zone' | 'queries'>;
type MainCast = { kind: 'main'; spec: MainTiming; cast: number; due: number; direction: Point };
type AuxCast = { kind: 'aux'; spec: AuxTiming; cast: number; due: number; slot: AuxSlot; point: Point | null };
type Action = MainCast | AuxCast
  | { kind: 'channel'; spec: MainTiming; cast: number; startedAt: number; due: number }
  | { kind: 'mainRecovery'; due: number }
  | { kind: 'auxRecovery'; due: number };
export type ActionEvent =
  | { type: 'start'; id: MainId | AuxId; cast: number; point?: Point; direction?: Point }
  | { type: 'commit'; id: MainId | AuxId; cast: number; origin: Point; zone: Zone; point?: Point; direction?: Point; slot?: AuxSlot; cooldownUntil?: number }
  | { type: 'channelPulse'; id: 'A4' | 'A9'; cast: number; origin: Point; zone: Zone; direction: Point; charge: number; damageScale: number }
  | { type: 'cancel'; cast: number; reason: 'dash' | 'aux' | 'invalid-point' | 'release' | 'equip' | 'move' }
  | { type: 'reject'; slot: AuxSlot; reason: 'slot' | 'cooldown' | 'point' | 'lock' | 'priority' }
  | { type: 'buffer'; slot: AuxSlot; point: Point }
  | { type: 'dash'; direction: Point; cancelPendingEchoes: true }
  | { type: 'flask'; sequence: number };

const isChanneledMain = (id: MainId): id is 'A4' | 'A9' => id === 'A4' || id === 'A9';
const tickEpsilon = 1e-9;
const ticks = (seconds: number) => seconds / FIXED_STEP;
const reached = (tick: number, deadline: number) => tick + tickEpsilon >= deadline;
const channelCharge = (tick: number, startedAt: number) => {
  const span = ticks(DUNGEON_CHANNEL_RAMP.duration);
  const charge = span > 0 ? Math.min(1, Math.max(0, (tick - startedAt) / span)) : 1;
  return { charge, damageScale: 1 + charge * (DUNGEON_CHANNEL_RAMP.maxMultiplier - 1) };
};
type Cooldown = { start: number; ready: number };

export function containsPoint(rect: Rect, point: Point) {
  return point.x >= rect.x && point.y >= rect.y && point.x <= rect.x + rect.width && point.y <= rect.y + rect.height;
}

export function directionFrom(origin: Point, point: Point): Point | null {
  const x = point.x - origin.x, y = point.y - origin.y;
  const length = Math.hypot(x, y);
  return length > 0 && Number.isFinite(length) ? { x: x / length, y: y / length } : null;
}

export function groundPoint(world: GroundWorld, point: Point, range: number, clamp: boolean) {
  const { player, zone, queries } = world;
  const length = Math.hypot(point.x - player.x, point.y - player.y);
  if (!Number.isFinite(length) || (!clamp && length > range + tickEpsilon)) return null;
  const ratio = length > range && clamp ? range / length : 1;
  const target = ratio === 1 ? point : {
    x: player.x + (point.x - player.x) * ratio,
    y: player.y + (point.y - player.y) * ratio,
  };
  return { point: target, valid: queries.canOccupy(target, 0, zone) && queries.lineOfSight(player, target, zone) };
}

type TargetWorld = Pick<ActionWorld, 'player' | 'zone' | 'visible' | 'targets' | 'queries'>;

export function selectDungeonTarget(world: TargetWorld, range: number, sticky: number | null = null) {
  let nearest: ActionTarget | null = null, bestDistance = Infinity;
  for (const target of world.targets) {
    if (!target.alive || !target.active || target.zone !== world.zone || !containsPoint(world.visible, target.point)) continue;
    const dx = target.point.x - world.player.x, dy = target.point.y - world.player.y;
    const distance = dx * dx + dy * dy;
    if (distance > range * range + tickEpsilon || !world.queries.lineOfSight(world.player, target.point, world.zone)) continue;
    if (target.id === sticky) return target;
    if (!nearest || distance < bestDistance || (distance === bestDistance && target.id < nearest.id)) {
      nearest = target;
      bestDistance = distance;
    }
  }
  return nearest;
}

export class DungeonActions {
  private tick = -1;
  private sequence = 0;
  private castSequence = 0;
  private sticky: number | null = null;
  private mainCooldown: Cooldown = { start: 0, ready: 0 };
  private readonly auxCooldowns: [Cooldown, Cooldown] = [{ start: 0, ready: 0 }, { start: 0, ready: 0 }];
  private active: Action | null = null;
  private buffered: AuxIntent | null = null;
  private charges: number = DUNGEON_DASH.charges;
  private rechargeAt: number | null = null;
  private dash: { start: number; due: number; direction: Point } | null = null;
  private terminal = false;
  devZeroDashCooldown = false;

  constructor(readonly token: string, private readonly nextCast = () => ++this.castSequence) {}

  snapshot() {
    const remaining = ({ start, ready }: Cooldown) =>
      ready <= start || reached(this.tick, ready) ? 0 : (ready - Math.max(this.tick, start)) / (ready - start);
    const [first, second] = this.auxCooldowns;
    return {
      tick: this.tick, sticky: this.sticky, mainReady: this.mainCooldown.ready,
      auxReady: [first.ready, second.ready],
      cooldownRemaining: [remaining(this.mainCooldown), remaining(first), remaining(second)],
      active: this.active, buffered: this.buffered, dashCharges: this.charges, dashRechargeAt: this.rechargeAt,
      dashActive: this.dash !== null,
      perfectWindow: this.dash !== null && !reached(this.tick, this.dash.start + ticks(DUNGEON_DASH.perfectWindow)),
    };
  }

  flushInput() { this.buffered = null; }

  leaveZone() {
    if (this.active && 'cast' in this.active) this.active = null;
    this.sticky = null;
    this.flushInput();
  }

  finishAndRefill() {
    this.leaveZone();
    this.active = this.dash = this.rechargeAt = null;
    this.mainCooldown = { start: this.tick, ready: this.tick };
    this.auxCooldowns[0] = this.auxCooldowns[1] = this.mainCooldown;
    this.charges = DUNGEON_DASH.charges;
    this.terminal = true;
  }

  devRefillDash() {
    this.charges = DUNGEON_DASH.charges;
    this.rechargeAt = null;
  }

  stickyPoint(world: ActionWorld, range: number) {
    if (this.sticky === null) return null;
    const target = selectDungeonTarget(world, range, this.sticky);
    return target?.id === this.sticky ? target.point : null;
  }

  step(frame: ActionFrame, world: ActionWorld, loadout: ActionLoadout, beforeActions?: (tick: number, flaskPressed: boolean) => void | false) {
    if (!world.alive) {
      this.terminal = true;
      this.active = this.buffered = this.dash = null;
    }
    if (!world.playing) this.flushInput();
    if (this.terminal || !world.playing || frame.token !== this.token || !Number.isSafeInteger(frame.sequence) || frame.sequence <= this.sequence) return null;
    const tick = this.tick + 1;
    if (beforeActions?.(tick, frame.flask) === false) return null;
    this.sequence = frame.sequence;
    this.tick = tick;
    const events: ActionEvent[] = [];
    const boundAux = loadout.aux;
    const previousDash = this.dash;
    if (this.dash && reached(tick, this.dash.due)) this.dash = null;
    if (this.rechargeAt !== null && reached(tick, this.rechargeAt)) {
      this.charges++;
      this.rechargeAt = this.charges === DUNGEON_DASH.charges ? null : this.rechargeAt + ticks(DUNGEON_DASH.recharge);
    }
    if ((this.active?.kind === 'mainRecovery' || this.active?.kind === 'auxRecovery') && reached(tick, this.active.due)) this.active = null;
    const active = this.active;
    if (active?.kind === 'aux' && boundAux[active.slot]?.id !== active.spec.id ||
        (active?.kind === 'main' || active?.kind === 'channel') && loadout.main.id !== active.spec.id) {
      this.cancel('equip', events);
    }

    const target = frame.auto && !frame.mainHeld ? selectDungeonTarget(world, loadout.main.range, this.sticky) : null;
    if (frame.auto && !frame.mainHeld) this.sticky = target?.id ?? null;
    const aim = frame.mainHeld
      ? (frame.manualDirection ?? (loadout.main.id === 'A9' ? world.facing : null))
      : target && (directionFrom(world.player, target.point) ?? world.facing);
    if (frame.flask) events.push({ type: 'flask', sequence: frame.sequence });
    if (frame.dash && !this.dash && this.charges > 0) {
      this.cancel('dash', events);
      this.flushInput();
      const moving = frame.move.x !== 0 || frame.move.y !== 0;
      const direction = { ...(moving ? frame.move : world.facing) };
      this.dash = { start: tick, due: tick + ticks(DUNGEON_DASH.duration), direction };
      if (!this.devZeroDashCooldown) {
        this.charges--;
        this.rechargeAt ??= tick + ticks(DUNGEON_DASH.recharge);
      }
      events.push({ type: 'dash', direction, cancelPendingEchoes: true });
    } else {
      this.chooseAux(frame.aux, world, boundAux, events);
    }

    const moving = frame.move.x !== 0 || frame.move.y !== 0;
    const isChannelAction = this.active?.kind === 'channel' || (this.active?.kind === 'main' && isChanneledMain(this.active.spec.id));
    if (isChannelAction && moving) {
      this.cancel('move', events);
    } else if (!aim && isChannelAction) {
      this.cancel('release', events);
    }
    const mainReady = this.mainCooldown.ready;
    if ((!this.active || this.active.kind === 'mainRecovery') && !this.dash && aim && reached(tick, mainReady) &&
        !(isChanneledMain(loadout.main.id) && moving)) {
      const spec = { ...loadout.main }, cast = this.nextCast();
      this.active = { kind: 'main', spec, cast, due: tick + ticks(spec.windup), direction: { ...aim } };
      if (!isChanneledMain(spec.id)) {
        const cadenceBase = mainReady > 0 && !reached(tick - 1, mainReady) ? mainReady : tick;
        this.mainCooldown = { start: cadenceBase, ready: cadenceBase + ticks(spec.interval) };
      }
      events.push({ type: 'start', id: spec.id, cast, direction: aim });
    }

    const dashStep = this.dash && Math.min(1, this.dash.due - tick);
    const channelSpeed = this.active?.kind === 'channel' ? DUNGEON_CHANNEL_SPEED : 1;
    const speed = dashStep ? DUNGEON_DASH.speed * dashStep
      : (world.speed ?? PLAYER_SPEED) * channelSpeed * (1 - (world.walkSlow ?? 0));
    const move = this.dash?.direction ?? frame.move;
    const next = world.move({ x: move.x * speed * FIXED_STEP, y: move.y * speed * FIXED_STEP }, !!dashStep);
    const moved = { ...world, player: next.point, zone: next.zone };
    let effectAim = aim;
    if (frame.auto && !frame.mainHeld &&
        (this.active?.kind === 'channel' || (this.active?.kind === 'main' && isChanneledMain(this.active.spec.id)))) {
      const tracked = selectDungeonTarget(moved, this.active.spec.range, this.sticky);
      this.sticky = tracked?.id ?? null;
      effectAim = tracked && (directionFrom(next.point, tracked.point) ?? world.facing);
      if (!effectAim) this.cancel('release', events);
    }
    this.advance(moved, effectAim, events);
    const channel = this.active?.kind === 'channel' && effectAim
      ? {
          id: this.active.spec.id as 'A4' | 'A9', cast: this.active.cast, origin: next.point, zone: next.zone,
          direction: effectAim, ...channelCharge(tick, this.active.startedAt),
        }
      : null;
    const dash = this.dash ?? previousDash;
    const protection = dash ? { until: dash.due, perfectUntil: dash.start + ticks(DUNGEON_DASH.perfectWindow) } : null;
    return { tick, sequence: frame.sequence, maskVersion: world.queries.maskVersion, target: this.sticky, events, channel, protection };
  }

  private cancel(reason: Extract<ActionEvent, { type: 'cancel' }>['reason'], events: ActionEvent[]) {
    if (this.active && 'cast' in this.active) events.push({ type: 'cancel', cast: this.active.cast, reason });
    this.active = null;
  }

  private chooseAux(requests: readonly AuxIntent[], world: GroundWorld, slots: ActionLoadout['aux'], events: ActionEvent[]) {
    const lock = this.dash ?? (this.active?.kind === 'aux' ? { due: this.active.due + ticks(this.active.spec.recovery) }
      : this.active?.kind === 'auxRecovery' ? this.active : null);
    const buffered = this.buffered;
    const ordered = ([0, 1] as const).flatMap(slot => {
      const request = requests.find(intent => intent.slot === slot);
      return request ? [request] : [];
    });
    if (!lock && buffered) {
      this.buffered = null;
      ordered.unshift(buffered);
    }
    let accepted = false;
    for (const request of ordered) {
      const { slot, id } = request, spec = slots[slot];
      const ground = id !== 'A7' && spec && request.point ? groundPoint(world, request.point, spec.range, request !== buffered) : null;
      let reason: Extract<ActionEvent, { type: 'reject' }>['reason'] | null = null;
      if (spec?.id !== id) reason = 'slot';
      else if (!reached(this.tick, this.auxCooldowns[slot].ready)) reason = 'cooldown';
      else if (id !== 'A7' && !ground?.valid) reason = 'point';
      else if (accepted) reason = 'priority';
      else if (lock) {
        if (id === 'A7' || !ground || this.buffered || !reached(this.tick + ticks(DUNGEON_AUX_BUFFER), lock.due)) reason = 'lock';
        else {
          this.buffered = { slot, id, point: ground.point };
          events.push({ type: 'buffer', slot, point: ground.point });
          accepted = true;
        }
      } else {
        this.cancel('aux', events);
        const point = ground?.point ?? null, cast = this.nextCast();
        this.active = { kind: 'aux', spec: { ...spec }, slot, point, cast, due: this.tick + ticks(spec.windup) };
        events.push({ type: 'start', id, cast, point: point ?? undefined });
        accepted = true;
      }
      if (reason) events.push({ type: 'reject', slot, reason });
    }
  }

  private advance(world: GroundWorld, aim: Point | null, events: ActionEvent[]) {
    const action = this.active;
    if (!action || !reached(this.tick, action.due)) return;
    const { player: origin, zone } = world;
    if (action.kind === 'aux') {
      if (action.point && !groundPoint(world, action.point, action.spec.range, false)?.valid) {
        this.cancel('invalid-point', events);
        return;
      }
      const cooldownUntil = this.tick + ticks(action.spec.cooldown);
      this.auxCooldowns[action.slot] = { start: this.tick, ready: cooldownUntil };
      this.active = action.spec.recovery ? { kind: 'auxRecovery', due: this.tick + ticks(action.spec.recovery) } : null;
      events.push({ type: 'commit', id: action.spec.id, cast: action.cast, origin, zone, point: action.point ?? undefined,
        slot: action.slot, cooldownUntil });
    } else if (action.kind === 'main') {
      if (isChanneledMain(action.spec.id)) {
        this.active = { kind: 'channel', spec: action.spec, cast: action.cast, startedAt: this.tick, due: this.tick + ticks(action.spec.interval) };
      } else {
        this.active = { kind: 'mainRecovery', due: this.tick + ticks(action.spec.recovery) };
      }
      events.push({ type: 'commit', id: action.spec.id, cast: action.cast, origin, zone,
        direction: isChanneledMain(action.spec.id) ? aim ?? action.direction : action.direction });
    } else if (action.kind === 'channel' && aim) {
      this.active = { ...action, due: action.due + ticks(action.spec.interval) };
      const { charge, damageScale } = channelCharge(this.tick, action.startedAt);
      events.push({ type: 'channelPulse', id: action.spec.id as 'A4' | 'A9', cast: action.cast, origin, zone, direction: aim, charge, damageScale });
    }
  }
}
