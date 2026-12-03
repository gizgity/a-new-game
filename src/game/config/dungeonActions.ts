import { D } from '../dungeon/geometry.js';

// DR-P3 Actions rev1, Lv1 before stat resolution. Durations are seconds.
export const DUNGEON_MAIN = {
  A1: { range: 2.4 * D, windup: 0.10, recovery: 0.12, interval: 0.60 },
  A2: { range: 7 * D, windup: 0.05, recovery: 0.08, interval: 0.40 },
  A3: { range: 3.2 * D, windup: 0.08, recovery: 0.10, interval: 0.80 },
  A4: { range: 6.5 * D, windup: 0.12, recovery: 0, interval: 0.10 },
  A9: { range: 2.5 * D, windup: 0.08, recovery: 0, interval: 0.22 },
  A10: { range: 7.5 * D, windup: 0.08, recovery: 0.10, interval: 0.72 },
} as const;

export const DUNGEON_AUX = {
  A5: { range: 6 * D, windup: 0.25, recovery: 0.20, cooldown: 7 },
  A6: { range: 5 * D, windup: 0.20, recovery: 0.15, cooldown: 10 },
  A7: { range: 0, windup: 0, recovery: 0, cooldown: 12 },
  A8: { range: 5 * D, windup: 0.25, recovery: 0.15, cooldown: 12 },
  A11: { range: 6 * D, windup: 0.18, recovery: 0.12, cooldown: 9 },
  A12: { range: 6 * D, windup: 0.15, recovery: 0.10, cooldown: 8 },
} as const;

export const DUNGEON_DASH = {
  charges: 2, recharge: 2.2, duration: 0.18, speed: 920, perfectWindow: 0.16,
} as const;
export const DUNGEON_POST_HIT_PROTECTION = 0.65;
export const DUNGEON_AUX_BUFFER = 0.12;
export const DUNGEON_CHANNEL_SPEED = 0;
export const DUNGEON_CHANNEL_RAMP = {
  duration: 2.4,
  maxMultiplier: 1.8,
} as const;
