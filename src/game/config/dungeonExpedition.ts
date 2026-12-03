import { WorldRandom, streamSeed } from '../dungeon/random.js';
import { DUNGEON_NODE_CAPS, DUNGEON_REWARDS, type SkillId, type SupportId } from './dungeonResolution.js';

export const INITIAL_ACTIVE_IDS: readonly SkillId[] = DUNGEON_REWARDS.initialActives;
export const INITIAL_SUPPORT_IDS: readonly SupportId[] = DUNGEON_REWARDS.initialSupports;

export const UNLOCK_CATALOG = {
  A3: 45,
  A4: 60,
  A6: 35,
  A8: 45,
  A9: 45,
  A10: 50,
  A11: 40,
  A12: 45,
  P1: 45,
  P2: 25,
  P3: 45,
  P5: 40,
  P6: 25,
  P11: 35,
  P12: 40,
  P14: 35,
  P15: 45,
} as const;

export type UnlockItemId = keyof typeof UNLOCK_CATALOG;
export const UNLOCK_ITEM_IDS = [
  'A3', 'A4', 'A6', 'A8', 'A9', 'A10', 'A11', 'A12',
  'P1', 'P2', 'P3', 'P5', 'P6', 'P11', 'P12', 'P14', 'P15',
] as const satisfies readonly UnlockItemId[];

export const BASE_BOSS_POINTS = [3, 4, 5, 6, 8, 10, 12, 15, 20] as const;
export const BASE_CLEAR_BONUS = 25;
export const ASCENSION_POINT_PERCENT = [100, 115, 130, 145, 160] as const;

export const BOSS_SHARD_REWARD_RANGES: readonly (readonly [number, number])[] = [
  [1, 2],
  [1, 2],
  [2, 3],
  [2, 3],
  [2, 4],
  [2, 4],
  [3, 5],
  [3, 5],
] as const;

export const HIGH_STAKES_BOSS_BONUS_SHARDS = 1;

export function rollBossShardReward(rewardSeed: number, outcomeId: string, depth: number): number {
  const range = BOSS_SHARD_REWARD_RANGES[depth - 1];
  if (!Number.isInteger(depth) || !range) {
    throw new RangeError(`Invalid boss shard reward depth: ${depth}`);
  }
  const [min, max] = range;
  return new WorldRandom(streamSeed(rewardSeed, `p5-v1/boss-shards/${outcomeId}`)).integer(min, max);
}

export type ExpeditionModifierKind = 'buff' | 'debuff';

export type ExpeditionModifierSpec = Readonly<{
  kind: ExpeditionModifierKind;
  low: number;
  high: number;
  cap: number;
  minDepth: number;
  discrete: boolean;
}>;

// Synced with roster.ts `ranges` and DUNGEON_NODE_CAPS (plus D06/D07/D08 roster caps).
export const EXPEDITION_MODIFIERS = {
  B01: { kind: 'buff', low: 5, high: 15, cap: DUNGEON_NODE_CAPS.B01, minDepth: 1, discrete: false },
  B02: { kind: 'buff', low: 4, high: 10, cap: DUNGEON_NODE_CAPS.B02, minDepth: 1, discrete: false },
  B03: { kind: 'buff', low: 4, high: 10, cap: DUNGEON_NODE_CAPS.B03, minDepth: 1, discrete: false },
  B04: { kind: 'buff', low: 3, high: 8, cap: DUNGEON_NODE_CAPS.B04, minDepth: 1, discrete: false },
  B05: { kind: 'buff', low: 5, high: 12, cap: DUNGEON_NODE_CAPS.B05, minDepth: 1, discrete: false },
  B06: { kind: 'buff', low: 3, high: 7, cap: DUNGEON_NODE_CAPS.B06, minDepth: 1, discrete: false },
  B07: { kind: 'buff', low: 4, high: 10, cap: DUNGEON_NODE_CAPS.B07, minDepth: 1, discrete: false },
  B08: { kind: 'buff', low: 8, high: 16, cap: DUNGEON_NODE_CAPS.B08, minDepth: 1, discrete: false },
  B09: { kind: 'buff', low: 1, high: 1, cap: DUNGEON_NODE_CAPS.B09, minDepth: 5, discrete: true },
  B10: { kind: 'buff', low: 6, high: 15, cap: DUNGEON_NODE_CAPS.B10, minDepth: 1, discrete: false },
  D01: { kind: 'debuff', low: 8, high: 18, cap: DUNGEON_NODE_CAPS.D01, minDepth: 1, discrete: false },
  D02: { kind: 'debuff', low: 5, high: 12, cap: DUNGEON_NODE_CAPS.D02, minDepth: 1, discrete: false },
  D03: { kind: 'debuff', low: 4, high: 10, cap: DUNGEON_NODE_CAPS.D03, minDepth: 1, discrete: false },
  D04: { kind: 'debuff', low: 1, high: 1, cap: DUNGEON_NODE_CAPS.D04, minDepth: 3, discrete: true },
  D05: { kind: 'debuff', low: 4, high: 10, cap: DUNGEON_NODE_CAPS.D05, minDepth: 1, discrete: false },
  D06: { kind: 'debuff', low: 6, high: 15, cap: 35, minDepth: 1, discrete: false },
  D07: { kind: 'debuff', low: 3, high: 6, cap: 15, minDepth: 3, discrete: false },
  D08: { kind: 'debuff', low: 1, high: 3, cap: 6, minDepth: 5, discrete: false },
  D09: { kind: 'debuff', low: 5, high: 12, cap: DUNGEON_NODE_CAPS.D09, minDepth: 1, discrete: false },
  D10: { kind: 'debuff', low: 6, high: 14, cap: DUNGEON_NODE_CAPS.D10, minDepth: 1, discrete: false },
  D11: { kind: 'debuff', low: 4, high: 10, cap: DUNGEON_NODE_CAPS.D11, minDepth: 1, discrete: false },
  D12: { kind: 'debuff', low: 5, high: 12, cap: DUNGEON_NODE_CAPS.D12, minDepth: 1, discrete: false },
} as const satisfies Record<string, ExpeditionModifierSpec>;

export type ExpeditionModifierId = keyof typeof EXPEDITION_MODIFIERS;
export const EXPEDITION_MODIFIER_IDS = Object.keys(EXPEDITION_MODIFIERS) as readonly ExpeditionModifierId[];

export type ExpeditionNodeRisk = 'opener' | 'balanced' | 'highStakes' | 'climax';

export type ExpeditionNodeQuota = Readonly<{
  risk: ExpeditionNodeRisk;
  buffs: number;
  debuffs: number;
}>;

export const EXPEDITION_NODE_QUOTAS: Readonly<Record<ExpeditionNodeRisk, ExpeditionNodeQuota>> = {
  opener: { risk: 'opener', buffs: 1, debuffs: 0 },
  balanced: { risk: 'balanced', buffs: 1, debuffs: 1 },
  highStakes: { risk: 'highStakes', buffs: 2, debuffs: 2 },
  climax: { risk: 'climax', buffs: 1, debuffs: 2 },
};

export type ExpeditionTier = Readonly<{
  minDepth: number;
  maxDepth: number;
  minMods: number;
  maxMods: number;
  scale: number;
}>;

export const EXPEDITION_TIERS: readonly ExpeditionTier[] = [
  { minDepth: 1, maxDepth: 2, minMods: 1, maxMods: 2, scale: 35 },
  { minDepth: 3, maxDepth: 4, minMods: 2, maxMods: 4, scale: 55 },
  { minDepth: 5, maxDepth: 6, minMods: 2, maxMods: 4, scale: 80 },
  { minDepth: 7, maxDepth: 9, minMods: 2, maxMods: 4, scale: 100 },
] as const;

export const FORBIDDEN_NODE_TRIPLE = ['D04', 'D05', 'D12'] as const satisfies readonly ExpeditionModifierId[];

export const COMBAT_POWER_BASE_DPS = 165;
export const EXPECTED_POWER_BY_DEPTH = [130, 160, 195, 235, 280, 330, 385, 445, 510] as const;
export const EXPECTED_ASCENSION_FACTOR = [1.00, 1.06, 1.12, 1.18, 1.24] as const;

export const ADAPTIVE_POWER_SCALE = {
  cushion: 1.20,
  monsterHpSlope: 0.45,
  monsterHpCap: 1.65,
  bossHpSlope: 0.55,
  bossHpCap: 1.85,
  damageSlope: 0.20,
  damageCap: 1.30,
} as const;

export function getExpeditionTier(depth: number): ExpeditionTier {
  const tier = EXPEDITION_TIERS.find(entry => depth >= entry.minDepth && depth <= entry.maxDepth);
  if (!tier) throw new RangeError(`Invalid expedition depth: ${depth}`);
  return tier;
}
