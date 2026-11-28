import { DUNGEON_WARDEN as WARDEN } from '../config/dungeonEncounters.js';
import type { DungeonDamageActor, DungeonPlayerDamageActor } from './damageResolver.js';
import { distance, EPS } from './geometry.js';
import type { WorldQueries } from './queries.js';
import type { WorldSessionBinding } from './session.js';
import type { DungeonNodeStats } from './skillStats.js';
import { WardenAdds } from './wardenAdds.js';
import type { WardenPad } from './wardenGeometry.js';

export type WaveCue = Readonly<{ waveId: string; threshold: number; pad: WardenPad; startTick: number; endTick: number; maskVersion: number }>;
export type WaveEvent = Readonly<{ waveId: string; padId: string; tick: number; outcome: 'spawned' | 'missed'; ids: readonly number[] }>;

/**
 * K-B §3.3 reinforcement queue shared by the new profiles: FIFO of 75/50/25 thresholds, one cue per wave and
 * atomic five-Grunt spawn. The profile owns the clock and only calls in when its beat has ended.
 */
export class BossWaves {
  readonly adds: WardenAdds;
  readonly queue: number[] = [];
  cue: WaveCue | null = null;
  event: WaveEvent | null = null;
  lastSpawnTick: number | null = null;
  retryAt: number | null = null;
  private readonly reached = new Set<number>();
  private nextSpawnId: number;

  constructor(binding: WorldSessionBinding, bossSpawnId: number, node: DungeonNodeStats, private readonly queries: WorldQueries,
    nextCast: () => number, private readonly pads: readonly WardenPad[], private readonly boss: DungeonDamageActor,
    adaptive?: Readonly<{ monsterHp: number; damage: number }>) {
    this.adds = new WardenAdds(binding, node, queries, nextCast, adaptive);
    this.nextSpawnId = bossSpawnId + 1;
  }

  track(hpBefore: number, hp: number, maxHP: number) {
    for (const threshold of WARDEN.adds.thresholds) {
      const mark = threshold * maxHP;
      if (!this.reached.has(threshold) && 100 * hpBefore > mark && 100 * hp <= mark) {
        this.reached.add(threshold);
        this.queue.push(threshold);
      }
    }
  }

  start(tick: number, player: DungeonPlayerDamageActor, token: string) {
    const threshold = this.queue[0], endTick = tick + WARDEN.adds.cueTicks;
    if (!threshold || this.adds.actors.size || this.lastSpawnTick !== null && endTick < this.lastSpawnTick + WARDEN.adds.interval) return false;
    let pad: WardenPad | null = null, nearest = Infinity;
    for (const candidate of this.pads) {
      const farthest = this.padDistance(candidate, player);
      if (farthest <= WARDEN.adds.maxRange && farthest < nearest - 1e-9) { pad = candidate; nearest = farthest; }
    }
    if (!pad) return false;
    const waveId = JSON.stringify([token, this.boss.id, threshold]);
    this.cue = { waveId, threshold, pad, startTick: tick, endTick, maskVersion: this.queries.maskVersion };
    return true;
  }

  /** False only when K-E rejects the spawn IDs; the profile must then discard the encounter. */
  finish(tick: number, player: DungeonPlayerDamageActor, register: (ids: readonly number[]) => boolean) {
    const { waveId, pad, maskVersion } = this.cue!;
    const canSpawn = maskVersion === this.queries.maskVersion && !this.adds.actors.size && Number.isFinite(this.padDistance(pad, player));
    const ids = canSpawn ? pad.slots.map((_, index) => this.nextSpawnId + index) : [];
    if (canSpawn) {
      if (!register(ids)) return false;
      this.adds.spawn(pad, waveId, this.nextSpawnId, tick);
      this.nextSpawnId += ids.length;
      this.queue.shift();
      this.lastSpawnTick = tick;
      this.retryAt = null;
    } else {
      this.retryAt = tick + WARDEN.gap;
    }
    this.event = { waveId, padId: pad.id, tick, outcome: canSpawn ? 'spawned' : 'missed', ids };
    this.cue = null;
    return true;
  }

  clear() {
    this.queue.length = 0;
    this.cue = null;
    this.retryAt = null;
    return this.adds.clear();
  }

  private padDistance(pad: WardenPad, player: DungeonPlayerDamageActor) {
    const bodies = [this.boss, ...this.adds.actors.values()];
    let farthest = 0;
    for (const point of pad.slots) {
      const gap = distance(player.point, point);
      if (gap < WARDEN.adds.minRange || !this.queries.canOccupy(point, WARDEN.adds.radius, 'boss') ||
          bodies.some(actor => distance(point, actor.point) <= actor.radius + WARDEN.adds.radius + EPS)) return Infinity;
      farthest = Math.max(farthest, gap);
    }
    return farthest;
  }
}
