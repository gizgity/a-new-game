import type { AuxId, MainId } from '../dungeon/actions.js';
import { D } from '../dungeon/geometry.js';

export type SkillId = MainId | AuxId;

type EffectBase = {
  damage: number;
  radius?: number;
  beamWidth?: number;
  interval?: number;
  duration?: number;
  durationLimit?: number;
};

export const DUNGEON_EFFECTS: Record<SkillId, EffectBase> = {
  A1: { damage: 58, radius: 2.4 * D },
  A2: { damage: 64 },
  A3: { damage: 84, radius: 3.2 * D },
  A4: { damage: 14, beamWidth: 0.7 * D },
  A5: { damage: 240, radius: 3 * D },
  A6: { damage: 8, radius: 3.5 * D, interval: 0.5, duration: 4, durationLimit: 8 },
  A7: { damage: 0, duration: 3, durationLimit: 6 },
  A8: { damage: 35, interval: 0.5, duration: 5, durationLimit: 8 },
  A9: { damage: 26, radius: 2.5 * D },
  A10: { damage: 34, radius: 1.8 * D, interval: 0.25 },
  A11: { damage: 55, radius: 3.2 * D, interval: 0.5, duration: 5, durationLimit: 8 },
  A12: { damage: 180, radius: 3.2 * D, duration: 8, durationLimit: 12 },
};

export const DUNGEON_SUPPORT = {
  P1: ['A2', 'A8', 'A10'],
  P2: ['A2', 'A8'],
  P3: ['A2', 'A8'],
  P4: ['A1', 'A3', 'A4', 'A5', 'A6', 'A9', 'A10', 'A11', 'A12'],
  P5: ['A1', 'A2', 'A3', 'A5', 'A10', 'A11', 'A12'],
  P6: ['A6', 'A7', 'A8', 'A11', 'A12'],
  P7: ['A1', 'A2', 'A3', 'A4', 'A8', 'A9', 'A10'],
  P8: ['A5', 'A6', 'A7', 'A8', 'A11', 'A12'],
  P9: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12'],
  P10: ['A2', 'A8'],
  P11: ['A2', 'A8', 'A10'],
  P12: ['A2', 'A8', 'A10'],
  P13: ['A1', 'A2', 'A3', 'A4', 'A5', 'A9', 'A10', 'A11', 'A12'],
  P14: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A9', 'A10', 'A11', 'A12'],
  P15: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A8', 'A9', 'A10', 'A11', 'A12'],
} as const satisfies Record<string, readonly SkillId[]>;
export type SupportId = keyof typeof DUNGEON_SUPPORT;

export type DungeonSkillBuckets = {
  damage: number; rate: number; size: number; cooldown: number; duration: number;
  projectiles: number; pierce: number; hops: number; shield: number; slow: number;
};
type BucketChanges = Partial<DungeonSkillBuckets>;
type SupportChanges = Readonly<{
  all?: BucketChanges;
  main?: BucketChanges;
  aux?: BucketChanges;
  skills?: Partial<Record<SkillId, BucketChanges>>;
}>;

export const DUNGEON_SUPPORT_LEVEL_CHANGES: Record<SupportId, readonly SupportChanges[]> = {
  P1: [
    { all: { projectiles: 2, damage: -0.40 } },
    { all: { projectiles: 2, damage: -0.35 } },
    { all: { projectiles: 2, damage: -0.30 } },
    { all: { projectiles: 3, damage: -0.28 } },
    { all: { projectiles: 3, damage: -0.22 } },
  ],
  P2: [
    { all: { pierce: 2, damage: -0.10 } },
    { all: { pierce: 2, damage: -0.05 } },
    { all: { pierce: 3, damage: 0 } },
    { all: { pierce: 3, damage: 0.05 } },
    { all: { pierce: 4, damage: 0.10 } },
  ],
  P3: [
    { all: { hops: 2, damage: -0.25 } },
    { all: { hops: 2, damage: -0.20 } },
    { all: { hops: 2, damage: -0.15 } },
    { all: { hops: 3, damage: -0.12 } },
    { all: { hops: 3, damage: -0.06 } },
  ],
  P4: [
    { all: { size: 0.25, damage: -0.15 }, skills: { A6: { slow: -0.05 } } },
    { all: { size: 0.30, damage: -0.11 }, skills: { A6: { slow: -0.04 } } },
    { all: { size: 0.35, damage: -0.07 }, skills: { A6: { slow: -0.03 } } },
    { all: { size: 0.40, damage: -0.03 }, skills: { A6: { slow: -0.02 } } },
    { all: { size: 0.45, damage: 0 }, skills: { A6: { slow: 0 } } },
  ],
  P5: [
    { main: { rate: -0.20 }, aux: { cooldown: 0.20 } },
    { main: { rate: -0.17 }, aux: { cooldown: 0.17 } },
    { main: { rate: -0.14 }, aux: { cooldown: 0.14 } },
    { main: { rate: -0.11 }, aux: { cooldown: 0.11 } },
    { main: { rate: -0.08 }, aux: { cooldown: 0.08 } },
  ],
  P6: [
    { all: { duration: 0.50, cooldown: 0.15 } },
    { all: { duration: 0.55, cooldown: 0.11 } },
    { all: { duration: 0.60, cooldown: 0.07 } },
    { all: { duration: 0.60, cooldown: 0.02 } },
    { all: { duration: 0.60, cooldown: -0.05 } },
  ],
  P7: [
    { all: { rate: 0.25, damage: -0.10 } },
    { all: { rate: 0.30, damage: -0.08 } },
    { all: { rate: 0.35, damage: -0.06 } },
    { all: { rate: 0.40, damage: -0.03 } },
    { all: { rate: 0.45, damage: 0 } },
  ],
  P8: [
    { all: { cooldown: -0.25, damage: -0.10 }, skills: { A6: { slow: -0.05 }, A7: { shield: -0.10 } } },
    { all: { cooldown: -0.28, damage: -0.07 }, skills: { A6: { slow: -0.04 }, A7: { shield: -0.07 } } },
    { all: { cooldown: -0.32, damage: -0.04 }, skills: { A6: { slow: -0.03 }, A7: { shield: -0.04 } } },
    { all: { cooldown: -0.36, damage: -0.02 }, skills: { A6: { slow: -0.02 }, A7: { shield: -0.02 } } },
    { all: { cooldown: -0.40, damage: 0 }, skills: { A6: { slow: 0 }, A7: { shield: 0 } } },
  ],
  P9: [
    { all: { damage: 0.35 }, main: { rate: -0.15 }, aux: { cooldown: 0.20 }, skills: { A6: { slow: 0.15 }, A7: { shield: 0.25 } } },
    { all: { damage: 0.42 }, main: { rate: -0.13 }, aux: { cooldown: 0.17 }, skills: { A6: { slow: 0.17 }, A7: { shield: 0.30 } } },
    { all: { damage: 0.50 }, main: { rate: -0.11 }, aux: { cooldown: 0.14 }, skills: { A6: { slow: 0.19 }, A7: { shield: 0.35 } } },
    { all: { damage: 0.58 }, main: { rate: -0.09 }, aux: { cooldown: 0.11 }, skills: { A6: { slow: 0.21 }, A7: { shield: 0.40 } } },
    { all: { damage: 0.66 }, main: { rate: -0.07 }, aux: { cooldown: 0.08 }, skills: { A6: { slow: 0.23 }, A7: { shield: 0.45 } } },
  ],
  P10: [
    { all: { damage: -0.20 } },
    { all: { damage: -0.16 } },
    { all: { damage: -0.12 } },
    { all: { damage: -0.08 } },
    { all: { damage: -0.04 } },
  ],
  P11: [
    { all: { damage: -0.15 } },
    { all: { damage: -0.11 } },
    { all: { damage: -0.08 } },
    { all: { damage: -0.04 } },
    { all: { damage: 0 } },
  ],
  P12: [
    { all: { projectiles: 4, damage: -0.45 } },
    { all: { projectiles: 4, damage: -0.41 } },
    { all: { projectiles: 5, damage: -0.38 } },
    { all: { projectiles: 5, damage: -0.34 } },
    { all: { projectiles: 6, damage: -0.30 } },
  ],
  P13: [
    { main: { rate: -0.10 }, aux: { cooldown: 0.10 } },
    { main: { rate: -0.08 }, aux: { cooldown: 0.08 } },
    { main: { rate: -0.06 }, aux: { cooldown: 0.06 } },
    { main: { rate: -0.04 }, aux: { cooldown: 0.04 } },
    { main: { rate: -0.02 }, aux: { cooldown: 0.02 } },
  ],
  P14: [
    { all: { damage: -0.08 } },
    { all: { damage: -0.06 } },
    { all: { damage: -0.04 } },
    { all: { damage: -0.02 } },
    { all: { damage: 0 } },
  ],
  P15: [
    { all: { damage: -0.10 } },
    { all: { damage: -0.08 } },
    { all: { damage: -0.05 } },
    { all: { damage: -0.02 } },
    { all: { damage: 0 } },
  ],
};

export const DUNGEON_SUPPORT_ECHO_DAMAGE = [0.40, 0.46, 0.52, 0.58, 0.65] as const;
export const DUNGEON_SUPPORT_FORK_DAMAGE = [0.65, 0.70, 0.75, 0.80, 0.85] as const;
export const DUNGEON_SUPPORT_RETURN_DAMAGE = [0.60, 0.66, 0.72, 0.78, 0.85] as const;
export const DUNGEON_SUPPORT_FRACTURE_SCALE = [0.75, 0.85, 0.95, 1.05, 1.15] as const;
export const DUNGEON_SUPPORT_SHATTER = {
  chillSlow: [0.20, 0.22, 0.25, 0.27, 0.30],
  chilledBonus: [0.12, 0.15, 0.18, 0.21, 0.24],
  burstPct: [0.28, 0.32, 0.36, 0.40, 0.44],
} as const;
export const DUNGEON_SUPPORT_CONDUCT = {
  shockBonus: [0.15, 0.18, 0.21, 0.24, 0.27],
  arcScale: [0.40, 0.45, 0.50, 0.55, 0.60],
} as const;

export const DUNGEON_COMBO = {
  forkAngle: 35 * Math.PI / 180,
  forkRange: 5 * D,
  novaProjectiles: 8,
  fractureMaxStacks: 3,
  fractureTicks: 300,
  fractureRadius: 2.4 * D,
  chillTicks: 150,
  shatterRadius: 2.6 * D,
  shatterDamageCap: 180,
  shatterMaxDepth: 2,
  shockTicks: 180,
  shockCap: 0.30,
  conductMaxTargets: 2,
  conductRange: 4.5 * D,
  conductTotemRange: 3.5 * D,
  conductIcdTicks: 30,
  totalDebuffCap: 0.55,
} as const;

export const DUNGEON_M4 = {
  orbSpeed: 4.6 * D,
  orbRange: 7.5 * D,
  orbPulseTicks: 15,
  hexBonus: [0.20, 0.23, 0.26, 0.29, 0.32],
  hexDotDamage: [14, 17, 21, 25, 29],
  hexDotTicks: 30,
  hexSpreadRadius: 3.0 * D,
  hexSpreadTicks: 210,
  hexSpreadMaxDepth: 2,
  trapTriggerRadius: 2.2 * D,
  trapArmTicks: 15,
  trapMaxActive: 2,
  trapShockBonus: 0.15,
} as const;

export const DUNGEON_SUPPORT_CHANGES: Record<SupportId, SupportChanges> = {
  P1: DUNGEON_SUPPORT_LEVEL_CHANGES.P1[0],
  P2: DUNGEON_SUPPORT_LEVEL_CHANGES.P2[0],
  P3: DUNGEON_SUPPORT_LEVEL_CHANGES.P3[0],
  P4: DUNGEON_SUPPORT_LEVEL_CHANGES.P4[0],
  P5: DUNGEON_SUPPORT_LEVEL_CHANGES.P5[0],
  P6: DUNGEON_SUPPORT_LEVEL_CHANGES.P6[0],
  P7: DUNGEON_SUPPORT_LEVEL_CHANGES.P7[0],
  P8: DUNGEON_SUPPORT_LEVEL_CHANGES.P8[0],
  P9: DUNGEON_SUPPORT_LEVEL_CHANGES.P9[0],
  P10: DUNGEON_SUPPORT_LEVEL_CHANGES.P10[0],
  P11: DUNGEON_SUPPORT_LEVEL_CHANGES.P11[0],
  P12: DUNGEON_SUPPORT_LEVEL_CHANGES.P12[0],
  P13: DUNGEON_SUPPORT_LEVEL_CHANGES.P13[0],
  P14: DUNGEON_SUPPORT_LEVEL_CHANGES.P14[0],
  P15: DUNGEON_SUPPORT_LEVEL_CHANGES.P15[0],
};

export const DUNGEON_NODE_CAPS = {
  B01: 120, B02: 40, B03: 30, B04: 25, B05: 60, B06: 20, B07: 25, B08: 50,
  B09: 2, B10: 30, D01: 75, D02: 40, D03: 25, D04: 2, D05: 25, D09: 30, D10: 35, D11: 25, D12: 30,
} as const;

export const DUNGEON_CAPS = {
  damageMin: 0.25, damageMax: 3, rateMin: -0.30, rateMax: 0.75, size: 0.60, duration: 0.60, cooldownMin: 0.50,
  projectiles: 5, novaProjectiles: 8, pierce: 5, hops: 3, shield: 0.60, slow: 0.60, bossSlow: 0.20, bossSlowFactor: 0.35,
  flaskHealMin: 0.70, flaskHealMax: 1.25, flaskChargeMin: 0.65, flaskChargeMax: 1.50,
} as const;

export const DUNGEON_HIT = {
  sweepHalfAngle: 52 * Math.PI / 180,
  projectileSpeed: 12 * D, projectileRange: 7 * D, fanHalfAngle: Math.PI / 15,
  chainRange: 4 * D, echoDelay: 0.18, echoDamage: 0.40,
} as const;

export const DUNGEON_LEVEL = {
  damage: [1, 1.20, 1.45, 1.70, 2],
  shield: [0.30, 0.35, 0.40, 0.45, 0.50],
  slow: [0.35, 0.40, 0.45, 0.50, 0.55],
} as const;

// DR-P3 Rewards rev1 + M2 Support Upgrades. Upgrade costs are indexed by current level minus one.
export const DUNGEON_BUILD = {
  mainSockets: 3, auxSockets: 2, upgradeCosts: [2, 4, 6, 8], supportUpgradeCosts: [1, 2, 4, 6],
  salvageShards: 2, midClearShards: 1, maxSupportLevel: 5,
} as const;

export const LEGACY_INITIAL_SUPPORT_IDS = ['P4', 'P7', 'P8', 'P9'] as const satisfies readonly SupportId[];

export const DUNGEON_REWARDS = {
  initialActives: ['A1', 'A2', 'A5', 'A7'], initialSupports: ['P4', 'P7', 'P8', 'P9', 'P10', 'P13'], finalDepth: 9,
} as const satisfies { initialActives: readonly SkillId[]; initialSupports: readonly SupportId[]; finalDepth: number };

export const DUNGEON_SCALING = {
  monsterHP: [1, 1.08, 1.16, 1.26, 1.38, 1.52, 1.68, 1.88, 2.10],
  monsterDamage: [1, 1.03, 1.06, 1.10, 1.15, 1.20, 1.25, 1.30, 1.35],
  bossHP: [1, 1.25, 1.55, 1.90, 2.30, 2.75, 3.25, 3.80],
  bossDamage: [1, 1.05, 1.10, 1.15, 1.20, 1.25, 1.30, 1.35],
  ascensionHP: [1, 1.12, 1.26, 1.42, 1.60],
  ascensionDamage: [1, 1.08, 1.18, 1.28, 1.40],
} as const;
