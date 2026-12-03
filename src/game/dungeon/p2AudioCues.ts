import type { ActionEvent } from './actions.js';
import type { DungeonP2Run } from './p2Run.js';

export const p2AudioCue = {
  blade: { cooldown: 60, priority: 2 }, cut: { cooldown: 60, priority: 1 },
  bolt: { cooldown: 100, priority: 2 }, stick: { cooldown: 55, priority: 1 },
  pulse: { cooldown: 160, priority: 2 }, stone: { cooldown: 140, priority: 1 },
  ray: { cooldown: 90, priority: 2 }, spark: { cooldown: 95, priority: 1 },
  blast: { cooldown: 140, priority: 1 }, field: { cooldown: 70, priority: 2 },
  fieldHit: { cooldown: 75, priority: 1, gain: 0.65 }, ward: { cooldown: 70, priority: 2 },
  plant: { cooldown: 70, priority: 2 }, turret: { cooldown: 100, priority: 2, gain: 0.75 },
  turretHit: { cooldown: 55, priority: 1, gain: 0.62 }, hurt: { cooldown: 85, priority: 0 },
} as const;

export type P2AudioCue = keyof typeof p2AudioCue;
type CombatFrame = NonNullable<ReturnType<DungeonP2Run['step']>>;
type Commit = Extract<ActionEvent, { type: 'commit' }>['id'];
const commits: Partial<Record<Commit, P2AudioCue>> = {
  A1: 'blade', A2: 'bolt', A3: 'pulse', A4: 'ray', A6: 'field', A7: 'ward', A8: 'plant',
  A9: 'blade', A10: 'ray', A11: 'field', A12: 'plant',
};
const contacts = new Map<string, P2AudioCue>([
  ['A1', 'cut'], ['A2', 'stick'], ['A3', 'stone'], ['A4', 'spark'], ['A6', 'fieldHit'], ['A8', 'turretHit'],
  ['A9', 'cut'], ['A10', 'spark'], ['A11', 'fieldHit'], ['A12', 'blast'],
]);
// Keep delayed contacts in range while retiring old cast IDs permanently.
const castWindow = 256;

export class DungeonP2AudioCues {
  private token: string | undefined;
  private tick = -1;
  private newestCast = 0;
  private seen = new Map<number, Set<string>>();

  reset(token?: string) {
    this.token = token;
    this.tick = -1;
    this.newestCast = 0;
    this.seen.clear();
  }

  read(frame: CombatFrame, player: number, mode: 'playing' | 'defeat' | 'silent') {
    const { batch, action, entry } = frame;
    const cues: P2AudioCue[] = [];
    if (batch.token !== this.token || batch.tick <= this.tick || batch.tick !== action.tick) return cues;
    this.tick = batch.tick;
    const add = (cue: P2AudioCue, cast: number, emission?: number) => {
      if (this.first(cue, cast, emission) && mode === 'playing' && !entry) cues.push(cue);
    };
    for (const event of action.events) {
      if (event.type !== 'commit') continue;
      const cue = commits[event.id];
      if (cue) add(cue, event.cast);
    }
    for (const family of batch.families) {
      if (family.owner !== player || family.echo) continue;
      if (family.source === 'A5' && batch.areas.some(area => area.family === family.id)) add('blast', family.cast);
      if (family.source === 'A8') add('turret', family.cast, family.emission);
    }
    let hurt = false;
    for (const hit of batch.hits) {
      if (hit.damage <= 0) continue;
      if (hit.target === player) hurt = true;
      const cue = contacts.get(hit.source);
      if (cue && hit.owner === player && hit.target !== player) {
        add(cue, hit.cast, hit.source === 'A8' ? hit.emission : undefined);
      }
    }
    if (hurt && mode !== 'silent' && !entry) cues.push('hurt');
    return cues;
  }

  private first(cue: P2AudioCue, cast: number, emission?: number) {
    if (cast <= this.newestCast - castWindow) return false;
    if (cast > this.newestCast) {
      this.newestCast = cast;
      for (const oldCast of this.seen.keys()) {
        if (oldCast <= cast - castWindow) this.seen.delete(oldCast);
      }
    }
    const key = emission === undefined ? cue : `${cue}:${emission}`;
    const cues = this.seen.get(cast) ?? new Set<string>();
    if (cues.has(key)) return false;
    cues.add(key);
    this.seen.set(cast, cues);
    return true;
  }
}
