import {
  ADAPTIVE_POWER_SCALE,
  COMBAT_POWER_BASE_DPS,
  EXPECTED_ASCENSION_FACTOR,
  EXPECTED_POWER_BY_DEPTH,
} from '../config/dungeonExpedition.js';
import { DUNGEON_EFFECTS, type SkillId } from '../config/dungeonResolution.js';
import type { AuxTiming } from './actions.js';
import type { DungeonBuild } from './build.js';
import { clamp } from './geometry.js';
import { resolveDungeonSlotStats, type DungeonNodeStats, type DungeonSkillStats } from './skillStats.js';

export type AdaptivePowerScale = Readonly<{
  expectedPower: number;
  powerRatio: number;
  monsterHp: number;
  bossHp: number;
  damage: number;
}>;

const round2 = (value: number) => Math.round(value * 100) / 100;

function computeCoverage(skillId: SkillId, stats: DungeonSkillStats): number {
  const comboBonus =
    (stats.combo.fractureScale > 0 ? 0.14 : 0) +
    (stats.combo.shatterPct > 0 ? 0.12 : 0) +
    (stats.combo.shockBonus > 0 ? 0.14 : 0);
  if (stats.volley !== null) {
    return (
      1 +
      0.12 * (stats.volley.count - 1) +
      0.06 * stats.volley.pierce +
      0.09 * stats.volley.hops +
      (stats.volley.forkDamage ? 0.14 : 0) +
      (stats.volley.returnDamage ? 0.14 : 0) +
      comboBonus
    );
  }
  const baseEffect = DUNGEON_EFFECTS[skillId];
  let sizeRatio = 1;
  if (baseEffect.radius) {
    sizeRatio = stats.radius / baseEffect.radius;
  } else if (baseEffect.beamWidth) {
    sizeRatio = stats.beamWidth / baseEffect.beamWidth;
  }
  return 1 + 0.25 * (sizeRatio - 1) + comboBonus;
}

/**
 * Deterministic hidden CombatPower rating for K-X rev4 §4.3.
 */
export function computeCombatPower(build: DungeonBuild, node: DungeonNodeStats, unlockedCount: number): number {
  let mainScore = 0;
  let auxScore = 0;
  let wardBonus = 0;

  const mainSlot = build.slots.find(slot => slot.slotId === 'main');
  const mainStats = resolveDungeonSlotStats(build, 'main', node);
  if (mainSlot?.activeId && mainStats) {
    const coverage = computeCoverage(mainSlot.activeId, mainStats);
    // A10 pulsing orb hits ~3 pulses per cast in typical pack/boss flight
    const orbFactor = mainSlot.activeId === 'A10' ? 2.6 : 1;
    mainScore = (((mainStats.damage * orbFactor) / mainStats.interval) * (mainStats.echo ? 1 + mainStats.echoDamage : 1) * coverage) / COMBAT_POWER_BASE_DPS;
  }

  for (const slotId of ['sub1', 'sub2'] as const) {
    const slot = build.slots.find(entry => entry.slotId === slotId);
    const stats = resolveDungeonSlotStats(build, slotId, node);
    if (!slot?.activeId || !stats) continue;

    const coverage = computeCoverage(slot.activeId, stats);
    const cooldown = (stats.timing as AuxTiming).cooldown;

    switch (slot.activeId) {
      case 'A5':
        auxScore += ((stats.damage * (stats.echo ? 1 + stats.echoDamage : 1) * coverage) / cooldown) / COMBAT_POWER_BASE_DPS;
        break;
      case 'A6':
        auxScore +=
          ((stats.damage * (stats.duration / 0.5)) / cooldown) / COMBAT_POWER_BASE_DPS +
          0.18 * (stats.slow / 0.35) * (stats.duration / 4) * (10 / cooldown);
        break;
      case 'A7':
        auxScore += 0.15;
        wardBonus += (stats.shield / 100) * (stats.duration / cooldown) * 1.20;
        break;
      case 'A8':
        auxScore += ((stats.damage * (stats.duration / stats.interval) * coverage) / cooldown) / COMBAT_POWER_BASE_DPS;
        break;
      case 'A11':
        auxScore +=
          (((stats.damage + stats.hexDotDamage * (stats.duration / 0.5)) * (stats.echo ? 1 + stats.echoDamage : 1) * coverage) / cooldown) / COMBAT_POWER_BASE_DPS +
          0.22 * (stats.hexBonus / 0.20) * (stats.duration / 5) * (9 / cooldown);
        break;
      case 'A12':
        auxScore += ((stats.damage * (stats.echo ? 1 + stats.echoDamage : 1) * coverage) / cooldown) / COMBAT_POWER_BASE_DPS + 0.14;
        break;
    }
  }

  const survMult =
    1 +
    0.35 * (node.maxHP / 100 - 1) +
    0.20 * (0.5 * node.flaskHeal + 0.5 * node.flaskCharge - 1) +
    0.25 * (node.moveScale - 1) +
    wardBonus;

  const unlockFactor = 1 + 0.02 * clamp(unlockedCount, 0, 9);

  return Math.round((mainScore + auxScore) * survMult * unlockFactor * 100);
}

/**
 * Adaptive scaling multipliers against late-game power creep (K-X rev4 §4.3).
 */
export function computeAdaptivePowerScale(powerRating: number, depth: number, ascension: number): AdaptivePowerScale {
  const expectedBase = EXPECTED_POWER_BY_DEPTH[depth - 1];
  const ascFactor = EXPECTED_ASCENSION_FACTOR[ascension];
  if (!expectedBase || !ascFactor) {
    throw new RangeError(`Invalid adaptive scale difficulty: depth=${depth}, ascension=${ascension}`);
  }
  const expectedPower = Math.round(expectedBase * ascFactor);
  const powerRatio = round2(powerRating / expectedPower);
  const excess = Math.max(0, powerRatio - ADAPTIVE_POWER_SCALE.cushion);

  return {
    expectedPower,
    powerRatio,
    monsterHp: round2(Math.min(ADAPTIVE_POWER_SCALE.monsterHpCap, 1 + ADAPTIVE_POWER_SCALE.monsterHpSlope * excess)),
    bossHp: round2(Math.min(ADAPTIVE_POWER_SCALE.bossHpCap, 1 + ADAPTIVE_POWER_SCALE.bossHpSlope * excess)),
    damage: round2(Math.min(ADAPTIVE_POWER_SCALE.damageCap, 1 + ADAPTIVE_POWER_SCALE.damageSlope * excess)),
  };
}
