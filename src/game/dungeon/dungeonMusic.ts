import type { MusicState } from '../AdaptiveMusic.js';
import type { DungeonSettings } from './expeditionProfile.js';
import { clamp } from './geometry.js';

export type DungeonMusicScreen =
  | 'menu'
  | 'unlock'
  | 'tree'
  | 'prep'
  | 'postBossTree'
  | 'abandoned'
  | 'inNode'
  | 'postBossPending'
  | 'finalVictory'
  | 'defeat'
  | 'corrupt';

export type DungeonMusicBossKind = 'warden' | 'archer' | 'binder' | 'regent';

export type DungeonMusicSnapshot = Readonly<{
  screen: DungeonMusicScreen;
  inBossRoom: boolean;
  killProgress: number;
  aggroCount: number;
  blueLeaderAggro: boolean;
  amberLeaderAggro: boolean;
  bossProfile: DungeonMusicBossKind | null;
  bossHpRatio: number | null;
  regentPhase2: boolean;
  regentTransforming: boolean;
  bossDeathHold: boolean;
}>;

export type DungeonMusicVolumeSettings = Pick<DungeonSettings, 'masterVolume' | 'musicVolume' | 'muted'>;
export type DungeonSfxVolumeSettings = Pick<DungeonSettings, 'masterVolume' | 'sfxVolume' | 'muted'>;

const HYSTERESIS_SECONDS = 3.0;
const HYSTERESIS_EPSILON = 1e-9;

const EXPLORE_RANK: Partial<Record<MusicState, 0 | 1 | 2>> = {
  early: 0,
  tension: 1,
  anomaly: 2,
};

function clampUnit(value: number): number {
  return Number.isFinite(value) ? clamp(value, 0, 1) : 0;
}

/** Pure K-U §2.2 mapping from dungeon snapshot to AdaptiveMusic state (no 5-minute Arena clock). */
export function dungeonMusicState(snapshot: DungeonMusicSnapshot): MusicState {
  if (snapshot.screen === 'finalVictory') return 'victory';
  if (snapshot.screen === 'defeat') return 'defeat';
  if (snapshot.screen !== 'inNode') return 'silent';

  if (snapshot.inBossRoom) {
    if (snapshot.bossProfile === 'regent') {
      if (snapshot.regentTransforming) return 'boss';
      if (snapshot.regentPhase2 || (snapshot.bossHpRatio !== null && snapshot.bossHpRatio <= 0.5)) return 'enraged';
      return 'boss';
    }
    if (snapshot.bossHpRatio !== null && snapshot.bossHpRatio <= 0.35) return 'enraged';
    return 'boss';
  }

  if (snapshot.killProgress >= 0.75 || snapshot.aggroCount >= 24 || snapshot.amberLeaderAggro) return 'anomaly';
  if (snapshot.killProgress >= 0.45 || snapshot.aggroCount >= 12 || snapshot.blueLeaderAggro) return 'tension';
  return 'early';
}

/** Asymmetric K-U §2.3 tracker: immediate escalation & family switch, 3.0s de-escalation in explore rooms. */
export class DungeonMusicTracker {
  private current: MusicState = 'silent';
  private belowSinceSec: number | null = null;

  get state(): MusicState {
    return this.current;
  }

  reset(): void {
    this.current = 'silent';
    this.belowSinceSec = null;
  }

  update(snapshot: DungeonMusicSnapshot, nowSec: number): MusicState {
    const target = dungeonMusicState(snapshot);
    const currentRank = EXPLORE_RANK[this.current];
    const targetRank = EXPLORE_RANK[target];

    if (currentRank === undefined || targetRank === undefined || targetRank > currentRank) {
      this.current = target;
      this.belowSinceSec = null;
      return this.current;
    }

    if (targetRank === currentRank) {
      this.belowSinceSec = null;
      return this.current;
    }

    const time = Number.isFinite(nowSec) ? nowSec : 0;
    if (this.belowSinceSec === null || time < this.belowSinceSec) {
      this.belowSinceSec = time;
    } else if (time - this.belowSinceSec >= HYSTERESIS_SECONDS - HYSTERESIS_EPSILON) {
      this.current = target;
      this.belowSinceSec = null;
    }
    return this.current;
  }
}

export function computeEffectiveMusicGain(settings: DungeonMusicVolumeSettings): number {
  if (settings.muted) return 0;
  return clampUnit(settings.masterVolume) * clampUnit(settings.musicVolume);
}

export function computeEffectiveSfxGain(settings: DungeonSfxVolumeSettings): number {
  if (settings.muted) return 0;
  return clampUnit(settings.masterVolume) * clampUnit(settings.sfxVolume);
}
