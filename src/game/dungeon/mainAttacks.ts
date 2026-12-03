import { DUNGEON_HIT } from '../config/dungeonResolution.js';
import type { DungeonActions } from './actions.js';
import type { DungeonDamageResolver, DungeonEmission } from './damageResolver.js';
import { along, clipBeamLength, unitVector, type HitQueries } from './hitGeometry.js';
import type { SkillCue } from './skillCueArt.js';
import type { DungeonComboStats, DungeonSkillStats } from './skillStats.js';

type ActionStep = NonNullable<ReturnType<DungeonActions['step']>>;
type DamageBatch = NonNullable<ReturnType<DungeonDamageResolver['step']>>;
type BeamCue = Extract<SkillCue, { kind: 'beam' }>;

function activeCombo(combo: DungeonComboStats): DungeonComboStats | undefined {
  return combo.fractureScale > 0 || combo.chillSlow > 0 || combo.shatterPct > 0 || combo.shockBonus > 0 || combo.conductArcScale > 0
    ? combo : undefined;
}

/** Translate one action tick into main attacks for the shared damage batch. */
export class DungeonMainAttacks {
  private beam: { cast: number; damage: number; width: number; length: number; combo?: DungeonComboStats } | null = null;
  private spin: { cast: number; damage: number; radius: number; combo?: DungeonComboStats } | null = null;

  step(action: ActionStep, stats: DungeonSkillStats, owner: number, queries: HitQueries) {
    const emissions: DungeonEmission[] = [];
    let beamPulse = false;
    let spinPulse = false;
    let cancelPendingEchoes = false;
    const combo = activeCombo(stats.combo);
    for (const event of action.events) {
      if (event.type === 'dash') cancelPendingEchoes = event.cancelPendingEchoes;
      if (event.type === 'channelPulse') {
        if (event.id === 'A4') beamPulse = true;
        else if (event.id === 'A9') spinPulse = true;
        continue;
      }
      if (event.type !== 'commit' || !event.direction || event.id !== stats.timing.id || !('interval' in stats.timing)) continue;
      const { id, cast, origin, direction, zone } = event;
      const base = { cast, emission: 0, owner, source: id, side: 'player' as const, origin, zone, damage: stats.damage,
        ...(combo && { combo }) };
      switch (id) {
        case 'A1':
          emissions.push({ ...base, kind: 'impact',
            echo: stats.echo ? 'snapshot' : undefined, echoDamage: stats.echo ? stats.echoDamage : undefined,
            shape: { kind: 'cone', direction, radius: stats.radius, halfAngle: DUNGEON_HIT.sweepHalfAngle } });
          break;
        case 'A2':
        case 'A10':
          if (stats.volley) emissions.push({ ...base, kind: 'volley', direction, projectile: stats.volley,
            echo: stats.echo ? 'snapshot' : undefined, echoDamage: stats.echo ? stats.echoDamage : undefined });
          break;
        case 'A3':
          emissions.push({ ...base, kind: 'impact',
            echo: stats.echo ? 'player' : undefined, echoDamage: stats.echo ? stats.echoDamage : undefined,
            shape: { kind: 'disk', radius: stats.radius } });
          break;
        case 'A4':
          this.beam = { cast, damage: stats.damage, width: stats.beamWidth, length: stats.timing.range, combo };
          break;
        case 'A9':
          this.spin = { cast, damage: stats.damage, radius: stats.radius, combo };
          emissions.push({ ...base, kind: 'impact', shape: { kind: 'disk', radius: stats.radius } });
          break;
      }
    }

    const channel = action.channel;
    let beam: BeamCue | null = null;
    if (channel && channel.id === 'A4' && this.beam?.cast === channel.cast) {
      const { origin, zone, cast, charge, damageScale } = channel;
      const direction = unitVector(channel.direction);
      const { length, width, damage, combo: beamCombo } = this.beam;
      const clipped = clipBeamLength(origin, direction, length, zone, queries);
      if (clipped > 0) beam = { kind: 'beam', from: origin, to: along(origin, direction, clipped), width, hit: beamPulse, charge };
      if (beamPulse) emissions.push({ kind: 'impact', cast, emission: action.tick, owner, source: 'A4', side: 'player',
        origin, zone, damage: damage * damageScale, shape: { kind: 'beam', direction: channel.direction, width, length },
        ...(beamCombo && { combo: beamCombo }) });
    } else {
      this.beam = null;
    }
    if (channel && channel.id === 'A9' && this.spin?.cast === channel.cast) {
      if (spinPulse) {
        const { origin, zone, cast, damageScale } = channel;
        const { radius, damage, combo: spinCombo } = this.spin;
        emissions.push({ kind: 'impact', cast, emission: action.tick, owner, source: 'A9', side: 'player',
          origin, zone, damage: damage * damageScale, shape: { kind: 'disk', radius }, ...(spinCombo && { combo: spinCombo }) });
      }
    } else {
      this.spin = null;
    }
    return { emissions, beam, cancelPendingEchoes };
  }
}

/** Cue positions are sampled from the same hit geometry, including echo and wall stops. */
export function dungeonMainCues(batch: DamageBatch, beam: BeamCue | null): SkillCue[] {
  const cues: SkillCue[] = [];
  for (const { source, origin, shape } of batch.areas) {
    if (source === 'A1' && shape.kind === 'cone') {
      cues.push({ kind: 'sweep', center: origin, radius: shape.radius, halfAngle: shape.halfAngle,
        angle: Math.atan2(shape.direction.y, shape.direction.x) });
    } else if (source === 'A3' && shape.kind === 'disk') {
      cues.push({ kind: 'pulse', center: origin, radius: shape.radius });
    }
  }
  for (const { source, from, to } of batch.paths) {
    if (source === 'A2' && (from.x !== to.x || from.y !== to.y)) cues.push({ kind: 'projectile', from, to });
  }
  if (beam) cues.push(beam);
  return cues;
}
