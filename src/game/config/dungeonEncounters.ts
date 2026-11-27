import { D } from '../dungeon/geometry.js';
import type { Rarity, Role } from '../dungeon/roster.js';

// DR-P2 Encounters rev3, §1 and §2.1.
export const DUNGEON_ROLES = {
  grunt: { hp: 60, damage: 5, speed: 100 },
  archer: { hp: 45, damage: 6, speed: 90 },
  volatile: { hp: 45, damage: 10, speed: 110 },
  bulwark: { hp: 140, damage: 9, speed: 70 },
} as const satisfies Record<Role, { hp: number; damage: number; speed: number }>;

export const DUNGEON_LEADER_SCALE = {
  white: { hp: 3, damage: 1.3 }, blue: { hp: 7, damage: 1.6 }, amber: { hp: 15, damage: 2 },
} as const satisfies Record<Rarity, { hp: number; damage: number }>;

export const DUNGEON_ESCORT_SCALE = {
  white: { hp: 1, damage: 1 }, blue: { hp: 2.5, damage: 1.2 },
} as const;

export const DUNGEON_PASSIVE_AFFIXES = ['swift', 'rally', 'directionalGuard'] as const;
export const DUNGEON_ACTIVE_AFFIXES = ['spines', 'delayedMarks', 'snareLine'] as const;
export const DUNGEON_ESCORT_AFFIXES = ['escortSpeed', 'escortGuard'] as const;

export const DUNGEON_PACK_AI = {
  sight: 7 * D, relay: 3 * D, leash: 18 * D, leashTicks: 180, homeTolerance: 1,
  archerMin: 3 * D, archerPosition: 5 * D,
  swift: 0.20, rally: 0.15, rallyRange: 5 * D, escortSpeed: 0.15,
  slots: { melee: 6, ranged: 4, special: 2 },
} as const;

export const DUNGEON_ROLE_ATTACKS = {
  grunt: { slot: 'melee', range: 1.8 * D, windup: 26, recovery: 14, cycle: 51, halfAngle: Math.PI / 4 },
  archer: { slot: 'ranged', range: 7 * D, windup: 39, recovery: 21, cycle: 84 },
  volatile: { slot: 'special', range: 2 * D, windup: 51, recovery: 0, cycle: 0 },
  bulwark: { slot: 'melee', range: 2.8 * D, windup: 45, recovery: 45, cycle: 96, halfAngle: 50 * Math.PI / 180 },
} as const;

export const DUNGEON_AFFIX_ATTACKS = {
  spines: { range: 7 * D, windup: 48, count: 4, halfAngle: 24 * Math.PI / 180, damageScale: 0.5 },
  delayedMarks: { range: 7 * D, windup: 60, radius: D, spacing: 1.25 * D, damageScale: 0.5 },
  snareLine: { range: 4 * D, windup: 48, width: 0.6 * D, lifetime: 60, slow: 0.2, slowTicks: 90 },
  cooldown: 300,
} as const;

export const DUNGEON_HOSTILE_PROJECTILE = { speed: 7 * D, radius: 0.1 * D, halfAngle: 12 * Math.PI / 180 } as const;

export const DUNGEON_PACK_GUARD = {
  bulwark: { halfAngle: 50 * Math.PI / 180, reduction: 0.5 },
  directional: { halfAngle: Math.PI / 4, reduction: 0.35, activeTicks: 120, cycle: 300 },
  escort: 0.2,
} as const;

export const DUNGEON_CLEAR = { killPercent: 75, elitePercent: 45, maxCharge: 100, charge: { white: 4, blue: 8, amber: 20 } } as const;

// DR-P2 Encounters rev3 §3.2. Deadlines are gameplay ticks at 60 Hz.
export const DUNGEON_FLASK = { cost: 40, reuseTicks: 30, instant: 0.35, overTime: 0.20, hotTicks: 240 } as const;

// DR-P2 Slice rev3 §2 and R08. The attack order is part of the encounter.
export const DUNGEON_WARDEN = {
  revision: 3, hp: 2400, radius: 32, speed: 120, minRange: 2 * D, gap: 24, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13,
  patterns: [
    { key: 'sweep', windup: 42, active: 9, recovery: 36, damage: 18, radius: 4 * D, halfAngle: 75 * Math.PI / 180 },
    { key: 'slam', windup: 54, active: 8, recovery: 42, damage: 24, radius: 2.5 * D, range: 3.5 * D },
    { key: 'hook', windup: 51, recovery: 42, damage: 14, range: 7 * D, radius: 0.4 * D, speed: 6 * D },
  ],
  adds: { count: 5, hp: 40, damage: 3, radius: 14, thresholds: [75, 50, 25], interval: 240, cueTicks: 36,
    minRange: 4 * D, maxRange: 7 * D, columns: [4, 6, 7, 8, 12, 16, 18, 20], rows: [-9, -4, 0, 4, 9] },
} as const;

// DR-P4 K-B rev7 §2.5, Void Archer (Sếu Khâm Liệm). Ticks are 60 Hz, lengths in world px (D = 32).
export const DUNGEON_ARCHER = {
  revision: 1, hp: 2400, radius: 32, speed: 120, minRange: 2 * D, maxRange: 6 * D, gap: 24, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13, missesBeforeCord: 2,
  // Pulse and nail share the cast deadline; the next turn opens `hold` ticks later with no extra gap.
  nail: { windup: 54, damage: 12, radius: 0.75 * D, hold: 60 },
  lunge: { windup: 60, damage: 18, maxLength: 5 * D, stepLength: 0.25 * D, activeTicks: 20, halfWidth: 0.4 * D,
    recovery: 36, snagRadius: 0.6 * D, snagRecovery: 120, hollowTicks: 120, hollowScale: 1.5 },
  wing: { windup: 48, active: 8, recovery: 42, damage: 14, radius: 2.25 * D, minRange: 1.5 * D, halfAngle: 75 * Math.PI / 180 },
  cord: { windup: 54, active: 8, recovery: 36, damage: 10, halfWidth: 0.3 * D },
  shuffle: { ticks: 36, length: 1.5 * D, hpPercent: 50, every: 2 },
  adds: DUNGEON_WARDEN.adds,
} as const;

// DR-P4 K-B rev7 §2.6, Seal Binder (Ấn Truy). Marks (ấn tích) are harmless; all strikes are deadlines or short active windows.
export const DUNGEON_BINDER = {
  revision: 1, hp: 2400, radius: 32, speed: 120, minRange: 2 * D, maxRange: 6 * D, gap: 18, stuckGap: 24, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13,
  marks: { max: [4, 5], merge: 1.5 * D, hpPhase2: 50, burstAt: 3, crossSet: 3 },
  seal: { cue: [30, 28], stagger: 14, count: 3, radius: 1.5 * D, damage: 10, recovery: 36 },
  ring: { windup: 48, active: 6, inner: 3 * D, outer: 5 * D, core: 3.5 * D, coreAt: 30, damage: 18, recovery: 42 },
  cross: { windup: 27, active: 6, stagger: 10, length: 3 * D, halfWidth: 0.4 * D, damage: 14, recovery: 36 },
  descend: { chase: 30, retry: 6, maxWait: 60, drop: 28, radius: 1.6 * D, damage: 26, recovery: 48, stuck: 120, stuckRadius: 0.6 * D,
    stuckScale: 1.5, body: D },
  burst: { windup: 44, stagger: 12, radius: 1.5 * D, damage: 12, recovery: 36 },
  adds: DUNGEON_WARDEN.adds,
} as const;

// DR-P4 K-B rev7 §2.3/§3.2, Abyss Regent (final Boss, two phases). hp is the depth-9/A0 base before mods.
export const DUNGEON_REGENT = {
  revision: 1, hp: 14000, radius: 32, speed: 120, minRange: 2 * D, maxRange: 6 * D, gap: 24, comboGap: 36, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13,
  pierce: { windup: 54, active: 8, recovery: 48, damage: 24, length: 7 * D, width: 0.8 * D },
  fan: { windup: 48, recovery: 42, damage: 8, count: 5, halfAngle: 28 * Math.PI / 180, radius: 0.125 * D, range: 7 * D, speed: 7 * D },
  seals: { windup: 60, second: 18, damage: 12, radius: 2 * D, offset: 2.5 * D, recovery: 48 },
  slam: { windup: 66, active: 8, damage: 32, radius: 3 * D, recovery: 60 },
  phase2: { hpPercent: 50, freezeMs: 1400 },
  adds: DUNGEON_WARDEN.adds,
} as const;
