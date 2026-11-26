import { DUNGEON_FLASK as FLASK } from '../config/dungeonEncounters.js';

export type FlaskClock = Readonly<{
  reuseReadyTick: number;
  hot: Readonly<{ startTick: number; endTick: number; healPerTick: number }> | null;
}>;
type FlaskOutcome = 'used' | 'full' | 'reuse' | 'low-charge';

/** Resolve a single accepted gameplay tick before action arbitration and any damage. */
export function stepDungeonFlask(clock: FlaskClock, charge: number, hp: number, maxHP: number,
  healScale: number, tick: number, pressed: boolean) {
  let outcome: FlaskOutcome | null = null;
  if (pressed) {
    if (hp >= maxHP) outcome = 'full';
    else if (tick < clock.reuseReadyTick) outcome = 'reuse';
    else if (charge < FLASK.cost) outcome = 'low-charge';
    else {
      hp = Math.min(maxHP, hp + FLASK.instant * maxHP * healScale);
      const hot = hp < maxHP ? { startTick: tick + 1, endTick: tick + FLASK.hotTicks,
        healPerTick: FLASK.overTime * maxHP * healScale / FLASK.hotTicks } : null;
      return { hp, charge: charge - FLASK.cost, clock: { reuseReadyTick: tick + FLASK.reuseTicks, hot }, outcome: 'used' as const };
    }
  }

  const { hot } = clock;
  if (hot && tick >= hot.startTick && tick <= hot.endTick) {
    hp += hot.healPerTick;
    // Snap at full HP within floating-point error accumulated over the HoT ticks.
    if (hp >= maxHP - maxHP * 1e-12) hp = maxHP;
    if (hp >= maxHP || tick === hot.endTick) clock = { ...clock, hot: null };
  }
  return { hp, charge, clock, outcome };
}
