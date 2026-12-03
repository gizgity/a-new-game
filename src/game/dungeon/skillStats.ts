import { DUNGEON_AUX, DUNGEON_MAIN } from '../config/dungeonActions.js';
import {
  DUNGEON_BUILD, DUNGEON_CAPS, DUNGEON_EFFECTS, DUNGEON_HIT, DUNGEON_LEVEL, DUNGEON_M4, DUNGEON_NODE_CAPS, DUNGEON_SCALING,
  DUNGEON_SUPPORT, DUNGEON_SUPPORT_CONDUCT, DUNGEON_SUPPORT_ECHO_DAMAGE, DUNGEON_SUPPORT_FORK_DAMAGE,
  DUNGEON_SUPPORT_FRACTURE_SCALE, DUNGEON_SUPPORT_LEVEL_CHANGES, DUNGEON_SUPPORT_RETURN_DAMAGE, DUNGEON_SUPPORT_SHATTER,
  type DungeonSkillBuckets, type SkillId, type SupportId,
} from '../config/dungeonResolution.js';
import type { AuxTiming, MainId, MainTiming } from './actions.js';
import type { Modifier } from './roster.js';
import { supportCopyLevel, type DungeonBuild, type DungeonSlotId } from './build.js';
import { clamp } from './geometry.js';

export type SupportSpec = SupportId | Readonly<{ supportId: SupportId; level?: number }>;

const isMain = (skill: SkillId): skill is MainId => Object.hasOwn(DUNGEON_MAIN, skill);

export function supportsDungeonSkill(skill: SkillId, support: SupportId) {
  const compatible: readonly SkillId[] | undefined = DUNGEON_SUPPORT[support];
  return Object.hasOwn(DUNGEON_SUPPORT, support) && compatible?.includes(skill) === true;
}

// R05 modifier rolls use percentage points (or a count for B09).
type RelevantMod = keyof typeof DUNGEON_NODE_CAPS;

function scalar(totals: Partial<Record<RelevantMod, number>>, id: RelevantMod) {
  return clamp(totals[id] ?? 0, 0, DUNGEON_NODE_CAPS[id]) / 100;
}

export function resolveDungeonNodeStats(modifiers: readonly Modifier[]) {
  const totals: Partial<Record<RelevantMod, number>> = {};
  for (const mod of modifiers) {
    if (!Object.hasOwn(DUNGEON_NODE_CAPS, mod.id)) continue;
    const id = mod.id as RelevantMod;
    if (id === 'B09' && mod.depth < 5) continue;
    if (id === 'D04' && mod.depth < 3) continue;
    totals[id] = (totals[id] ?? 0) + mod.numerator / mod.denominator;
  }
  return {
    damage: scalar(totals, 'B01'), rate: scalar(totals, 'B02'), size: scalar(totals, 'B03'),
    cooldown: scalar(totals, 'D11') - scalar(totals, 'B04'), duration: scalar(totals, 'B10'),
    projectiles: Math.floor(clamp(totals.B09 ?? 0, 0, DUNGEON_NODE_CAPS.B09)),
    maxHP: 100 * (1 + scalar(totals, 'B05')), moveScale: 1 + scalar(totals, 'B06'),
    monsterHP: 1 + scalar(totals, 'D01'), monsterDamage: 1 + scalar(totals, 'D02'),
    monsterMoveScale: 1 + scalar(totals, 'D03'),
    monsterProjectiles: Math.floor(clamp(totals.D04 ?? 0, 0, DUNGEON_NODE_CAPS.D04)),
    monsterAreaScale: 1 + scalar(totals, 'D05'),
    monsterProjectileSpeedScale: 1 + scalar(totals, 'D12'),
    flaskHeal: clamp(1 + scalar(totals, 'B07') - scalar(totals, 'D09'), DUNGEON_CAPS.flaskHealMin, DUNGEON_CAPS.flaskHealMax),
    flaskCharge: clamp(1 + scalar(totals, 'B08') - scalar(totals, 'D10'), DUNGEON_CAPS.flaskChargeMin, DUNGEON_CAPS.flaskChargeMax),
  };
}

export type DungeonNodeStats = ReturnType<typeof resolveDungeonNodeStats>;
const unmodified = resolveDungeonNodeStats([]);

export function capDungeonSkillBuckets(buckets: DungeonSkillBuckets, nova = false) {
  const caps = DUNGEON_CAPS;
  return {
    damage: clamp(1 + buckets.damage, caps.damageMin, caps.damageMax),
    rate: 1 + clamp(buckets.rate, caps.rateMin, caps.rateMax),
    size: 1 + Math.min(caps.size, buckets.size),
    cooldown: Math.max(caps.cooldownMin, 1 + buckets.cooldown),
    duration: 1 + Math.min(caps.duration, buckets.duration),
    projectiles: Math.min(nova ? caps.novaProjectiles : caps.projectiles, buckets.projectiles),
    pierce: Math.min(caps.pierce, buckets.pierce), hops: Math.min(caps.hops, buckets.hops),
    shield: 1 + buckets.shield, slow: buckets.slow,
  };
}

export type DungeonVolleyStats = Readonly<{
  speed: number; range: number; count: number; pierce: number; hops: number;
  forkDamage?: number; returnDamage?: number; nova?: boolean;
  orbPulseRadius?: number; orbPulseTicks?: number;
}>;
export type DungeonComboStats = Readonly<{
  fractureScale: number;
  chillSlow: number;
  chilledBonus: number;
  shatterPct: number;
  shockBonus: number;
  conductArcScale: number;
}>;
export type DungeonSkillStats = Readonly<{
  timing: Readonly<MainTiming | AuxTiming>;
  damage: number;
  radius: number;
  beamWidth: number;
  interval: number;
  duration: number;
  shield: number;
  slow: number;
  bossSlow: number;
  hexBonus: number;
  hexDotDamage: number;
  volley: DungeonVolleyStats | null;
  echo: boolean;
  echoDamage: number;
  combo: DungeonComboStats;
}>;

export function resolveDungeonSkill(skill: SkillId, level: number, supports: readonly SupportSpec[] = [],
  node: DungeonNodeStats = unmodified, maxHP = node.maxHP): DungeonSkillStats {
  const tier = level - 1;
  if (!Number.isInteger(tier) || tier < 0 || tier >= DUNGEON_LEVEL.damage.length) throw new RangeError('Invalid dungeon slot level');
  const main = isMain(skill);
  const normalized = supports.map(entry => {
    const supportId = typeof entry === 'string' ? entry : entry.supportId;
    const supportLvl = typeof entry === 'string' ? 1 : (entry.level ?? 1);
    if (!Number.isInteger(supportLvl) || supportLvl < 1 || supportLvl > DUNGEON_BUILD.maxSupportLevel) {
      throw new RangeError('Invalid dungeon support level');
    }
    return { supportId, level: supportLvl };
  });
  if (normalized.length > (main ? DUNGEON_BUILD.mainSockets : DUNGEON_BUILD.auxSockets) ||
      new Set(normalized.map(s => s.supportId)).size !== normalized.length ||
      normalized.some(s => !supportsDungeonSkill(skill, s.supportId))) throw new RangeError('Invalid dungeon supports');
  const projectile = skill === 'A2' || skill === 'A8' || skill === 'A10';
  const buckets: DungeonSkillBuckets = {
    damage: node.damage, rate: node.rate, size: node.size, cooldown: node.cooldown, duration: node.duration,
    projectiles: projectile ? 1 + node.projectiles : 0, pierce: 0, hops: 0,
    shield: 0, slow: 0,
  };
  let echoDamage = 0;
  let forkDamage = 0;
  let returnDamage = 0;
  let nova = false;
  let fractureScale = 0;
  let chillSlow = 0;
  let chilledBonus = 0;
  let shatterPct = 0;
  let shockBonus = 0;
  let conductArcScale = 0;
  // Apply in catalog order so equip order cannot change floating-point sums.
  for (const entry of [...normalized].sort((a, b) => a.supportId < b.supportId ? -1 : a.supportId > b.supportId ? 1 : 0)) {
    const idx = entry.level - 1;
    const { all, main: mainChanges, aux, skills } = DUNGEON_SUPPORT_LEVEL_CHANGES[entry.supportId][idx];
    for (const changes of [all, main ? mainChanges : aux, skills?.[skill]]) {
      if (!changes) continue;
      for (const stat of Object.keys(changes) as (keyof DungeonSkillBuckets)[]) buckets[stat] += changes[stat]!;
    }
    if (entry.supportId === 'P5') echoDamage = DUNGEON_SUPPORT_ECHO_DAMAGE[idx];
    else if (entry.supportId === 'P10') forkDamage = DUNGEON_SUPPORT_FORK_DAMAGE[idx];
    else if (entry.supportId === 'P11') returnDamage = DUNGEON_SUPPORT_RETURN_DAMAGE[idx];
    else if (entry.supportId === 'P12') nova = true;
    else if (entry.supportId === 'P13') fractureScale = DUNGEON_SUPPORT_FRACTURE_SCALE[idx];
    else if (entry.supportId === 'P14') {
      chillSlow = DUNGEON_SUPPORT_SHATTER.chillSlow[idx];
      chilledBonus = DUNGEON_SUPPORT_SHATTER.chilledBonus[idx];
      shatterPct = DUNGEON_SUPPORT_SHATTER.burstPct[idx];
    } else if (entry.supportId === 'P15') {
      shockBonus = DUNGEON_SUPPORT_CONDUCT.shockBonus[idx];
      conductArcScale = DUNGEON_SUPPORT_CONDUCT.arcScale[idx];
    }
  }
  const capped = capDungeonSkillBuckets(buckets, nova);
  const effect = DUNGEON_EFFECTS[skill];
  const radius = (effect.radius ?? 0) * capped.size;
  const interval = (main ? DUNGEON_MAIN[skill].interval : effect.interval ?? 0) / (skill === 'A6' || skill === 'A11' ? 1 : capped.rate);
  const timing: MainTiming | AuxTiming = main
    ? { id: skill, ...DUNGEON_MAIN[skill], interval, range: skill === 'A10' ? DUNGEON_MAIN.A10.range : (radius || DUNGEON_MAIN[skill].range) }
    : { id: skill, ...DUNGEON_AUX[skill], cooldown: DUNGEON_AUX[skill].cooldown * capped.cooldown };
  const slow = skill === 'A6' ? Math.min(DUNGEON_CAPS.slow, DUNGEON_LEVEL.slow[tier] + capped.slow) : 0;
  const hexBonus = skill === 'A11' ? DUNGEON_M4.hexBonus[tier] : 0;
  const hexDotDamage = skill === 'A11' ? DUNGEON_M4.hexDotDamage[tier] * capped.damage : 0;
  const isOrb = skill === 'A10';
  return {
    timing, interval, radius, beamWidth: (effect.beamWidth ?? 0) * capped.size,
    damage: effect.damage * (skill === 'A6' ? 1 : DUNGEON_LEVEL.damage[tier]) * capped.damage,
    duration: Math.min((effect.duration ?? 0) * capped.duration, effect.durationLimit ?? 0),
    shield: skill === 'A7' ? maxHP * Math.min(DUNGEON_CAPS.shield, DUNGEON_LEVEL.shield[tier] * capped.shield) : 0,
    slow, bossSlow: Math.min(DUNGEON_CAPS.bossSlow, slow * DUNGEON_CAPS.bossSlowFactor),
    hexBonus, hexDotDamage,
    echo: echoDamage > 0, echoDamage,
    combo: { fractureScale, chillSlow, chilledBonus, shatterPct, shockBonus, conductArcScale },
    volley: projectile ? {
      speed: isOrb ? DUNGEON_M4.orbSpeed : DUNGEON_HIT.projectileSpeed,
      range: isOrb ? DUNGEON_M4.orbRange : DUNGEON_HIT.projectileRange,
      count: capped.projectiles, pierce: capped.pierce, hops: capped.hops,
      ...(forkDamage > 0 && { forkDamage }),
      ...(returnDamage > 0 && { returnDamage }),
      ...(nova && { nova: true }),
      ...(isOrb && { orbPulseRadius: radius, orbPulseTicks: DUNGEON_M4.orbPulseTicks }),
    } : null,
  };
}

export function scaleDungeonEnemy(profile: Readonly<{ hp: number; damage: number; kind: 'monster' | 'boss' | 'final' }>,
  depth: number, ascension: number, node: DungeonNodeStats = unmodified,
  rarity: Readonly<{ hp: number; damage: number }> = { hp: 1, damage: 1 },
  adaptive: Readonly<{ hp: number; damage: number }> = { hp: 1, damage: 1 }) {
  const { monsterHP, monsterDamage, bossHP, bossDamage, ascensionHP, ascensionDamage } = DUNGEON_SCALING;
  const index = depth - 1;
  const hpDepth = profile.kind === 'final' ? 1 : (profile.kind === 'boss' ? bossHP : monsterHP)[index];
  const damageDepth = profile.kind === 'final' ? 1 : (profile.kind === 'boss' ? bossDamage : monsterDamage)[index];
  if (!hpDepth || !damageDepth || !ascensionHP[ascension]) throw new RangeError('Invalid dungeon difficulty');
  return {
    hp: profile.hp * rarity.hp * hpDepth * ascensionHP[ascension] * node.monsterHP * adaptive.hp,
    damage: profile.damage * rarity.damage * damageDepth * ascensionDamage[ascension] * node.monsterDamage * adaptive.damage,
  };
}

export function rescaleDungeonHP(hp: number, previousMaxHP: number, maxHP: number) {
  return previousMaxHP > 0 ? clamp(hp / previousMaxHP, 0, 1) * maxHP : 0;
}

export function resolveDungeonSlotStats(build: DungeonBuild, slotId: DungeonSlotId, node: DungeonNodeStats) {
  const slot = build.slots.find(slot => slot.slotId === slotId);
  if (!slot?.activeId) return null;
  const supports = build.copies
    .filter(copy => copy.location !== 'bag' && copy.location.slotId === slotId)
    .map(copy => ({ supportId: copy.supportId, level: supportCopyLevel(copy) }));
  return resolveDungeonSkill(slot.activeId, slot.level, supports, node);
}
