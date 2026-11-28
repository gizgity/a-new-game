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
  revision: 3, hp: 4200, radius: 32, speed: 120, minRange: 2 * D, gap: 24, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13,
  patterns: [
    { key: 'sweep', windup: 42, active: 9, recovery: 36, damage: 18, radius: 4 * D, halfAngle: 75 * Math.PI / 180 },
    { key: 'slam', windup: 54, active: 8, recovery: 42, damage: 24, radius: 2.5 * D, range: 3.5 * D },
    { key: 'hook', windup: 34, recovery: 42, damage: 14, range: 8 * D, radius: 0.4 * D, speed: 13.5 * D },
  ],
  adds: { count: 5, hp: 40, damage: 3, radius: 14, thresholds: [75, 50, 25], interval: 240, cueTicks: 36,
    minRange: 4 * D, maxRange: 7 * D, columns: [4, 6, 7, 8, 12, 16, 18, 20], rows: [-9, -4, 0, 4, 9] },
} as const;

// DR-P4 Delta P4-PT-03 (rev2), Void Archer (Sếu Khâm Liệm). Ticks are 60 Hz, lengths in world px (D = 32).
export const DUNGEON_ARCHER = {
  revision: 2, hp: 4200, radius: 32, speed: 220, minRange: 2 * D, maxRange: 6 * D, gap: 18, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13, missesBeforeCord: 2,
  // Pulse and nail share the cast deadline; Sếu hops back 2D and opens the next beat after `hold`.
  nail: { windup: 42, damage: 12, radius: 0.75 * D, hold: 24, maxNails: [1, 2] as const, backstep: 2 * D, backstepTicks: 16 },
  lunge: { windup: 48, chainWindup: 36, damage: 18, maxLength: 5.5 * D, stepLength: 0.30 * D, activeTicks: 19, halfWidth: 0.4 * D,
    recovery: 30, snagRadius: 0.6 * D, snagRecovery: 120, hollowTicks: 120, hollowScale: 1.5 },
  wing: { windup: 36, active: 8, recovery: 20, damage: 14, radius: 2.4 * D, minRange: 0, halfAngle: 75 * Math.PI / 180,
    backstep: 2.5 * D, backstepTicks: 14 },
  volley: { windup: 38, recovery: 28, damage: 10, count: 3, secondCount: 2, secondDelay: 18,
    halfAngle: 18 * Math.PI / 180, secondHalfAngle: 9 * Math.PI / 180, radius: 0.14 * D, range: 7.5 * D, speed: 8 * D },
  cord: { windup: 46, active: 8, recovery: 22, damage: 12, halfWidth: 0.3 * D, zipTicks: 14, zipMinDistance: 3.5 * D },
  shuffle: { ticks: 20, length: 2.5 * D, hpPercent: 50, every: 2 },
  adds: DUNGEON_WARDEN.adds,
} as const;

// DR-P4 K-B rev7 §2.6, Seal Binder (Ấn Truy). Marks (ấn tích) are harmless; all strikes are deadlines or short active windows.
export const DUNGEON_BINDER = {
  revision: 1, hp: 4200, radius: 32, speed: 120, minRange: 2 * D, maxRange: 6 * D, gap: 18, stuckGap: 24, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13,
  marks: { max: [4, 5], merge: 1.5 * D, hpPhase2: 50, burstAt: 3, crossSet: 3 },
  seal: { cue: [30, 28], stagger: 14, count: 3, radius: 1.5 * D, damage: 10, recovery: 36 },
  ring: { windup: 48, active: 6, inner: 3.2 * D, outer: 11 * D, core: 3.5 * D, coreAt: 30, damage: 18, recovery: 42 },
  cross: { windup: 27, active: 6, stagger: 10, length: 3 * D, halfWidth: 0.4 * D, damage: 14, recovery: 36 },
  descend: { chase: 30, retry: 6, maxWait: 60, drop: 28, radius: 1.6 * D, damage: 26, recovery: 48, stuck: 120, stuckRadius: 0.6 * D,
    stuckScale: 1.5, body: D },
  burst: { windup: 44, stagger: 12, radius: 1.5 * D, damage: 12, recovery: 36 },
  adds: DUNGEON_WARDEN.adds,
} as const;

// DR-P4 Delta P4-PT-03 (rev2), Abyss Regent (final Boss, two phases + Void Blink). hp is the depth-9/A0 base before mods.
export const DUNGEON_REGENT = {
  revision: 2, hp: 24000, radius: 32, speed: 140, minRange: 2 * D, maxRange: 6.5 * D, gap: 18, comboGap: 20, replanTicks: 6,
  maxMoveScale: 1.15, maxAreaScale: 1.15, dodgeMargin: D / 4, dodgeLeadTicks: 13,
  blink: { ticks: 20, minRangeP1: 3.5 * D, maxRangeP1: 5.5 * D, minRangeP2: 2.2 * D, maxRangeP2: 3.2 * D, minPlayerClearance: 2.0 * D },
  pierce: { windup: 44, blinkWindup: 38, comboWindup: 40, active: 8, aftershockDelay: 24, aftershockActive: 6, aftershockDamage: 14,
    recovery: 36, damage: 22, length: 7.5 * D, width: 0.85 * D },
  fan: { windup: 42, comboWindup: 38, secondDelay: 22, recovery: 34, damage: 8, count: 5, secondCount: 4,
    halfAngle: 28 * Math.PI / 180, secondHalfAngle: 21 * Math.PI / 180, radius: 0.125 * D, range: 7.5 * D, speed: 7.5 * D },
  seals: { windup: 48, stagger: 14, count: 3, damage: 12, radius: 2 * D, offset: 2.4 * D, recovery: 36 },
  slam: { windup: 48, doubleWindup1: 44, doubleWindup2: 40, doubleGap: 14, doubleRecovery: 64, doubleHpPercent: 30,
    active: 8, ringDelay: 22, ringActive: 6, ringInner: 3 * D, ringOuter: 5.5 * D, ringDamage: 18,
    damage: 30, radius: 3 * D, doubleRadius: 2.8 * D, recovery: 48 },
  storm: { windup: 34, hoverTicks: 26, count: 6, ringRadius: 3.5 * D, radius: 0.14 * D, speed: 8.5 * D, range: 9 * D, damage: 12, recovery: 36 },
  phase2: { hpPercent: 50, freezeMs: 1400 },
  adds: DUNGEON_WARDEN.adds,
} as const;
