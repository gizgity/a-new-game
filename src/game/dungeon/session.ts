import { CELL, D, cellCenter, distance, type Point } from './geometry.js';
import { DUNGEON_CLEAR } from '../config/dungeonEncounters.js';
import { WorldQueries, type GateState } from './queries.js';
import type { generateWorld } from './world.js';
import type { MapIdentity } from './roster.js';

export type WorldDefinition = Extract<Awaited<ReturnType<typeof generateWorld>>, { ok: true }>['definition'];
export interface CommandHeader { identity: MapIdentity; token: string; sequence: number }
export type WorldSessionBinding = Pick<CommandHeader, 'identity' | 'token'>;
export interface ProgressSnapshot { totalKill: number; totalElite: number; killed: number; earnedElite: number; alive: boolean; draftPending: boolean }
const reject = (reason: string) => ({ ok: false as const, reason });
const EMPTY_KNOWN: readonly number[] = [];
let sessionCount = 0;
export class WorldSession {
  readonly token = 'p1-session-' + ++sessionCount;
  readonly queries: WorldQueries;
  private readonly known: Uint8Array;
  private readonly discovered: number[] = [];
  private lastCell = -1;
  private lastMaskVersion = -1;
  private lastSequence = 0;
  private requestCount = 0;
  private outstanding: string | null = null;
  private armed = true;
  private phase: 'playing' | 'paused' | 'exited' = 'playing';
  private state: GateState = 'locked';
  private alive = true;
  private draftPending = false;
  private killed = 0;
  private elite = 0;
  private seenBoss = false;
  constructor(readonly definition: WorldDefinition) {
    this.queries = new WorldQueries(definition.grid, definition.layout);
    this.known = new Uint8Array(definition.grid.width * definition.grid.height);
  }
  get gate() { return this.state; }
  get bossDiscovered() { return this.seenBoss; }
  get eligible() { return this.killed * 100 >= DUNGEON_CLEAR.killPercent * this.definition.budget.totalKill; }
  get playing() { return this.phase === 'playing'; }
  get knownCount() { return this.discovered.length; }
  knownSince(count: number): readonly number[] {
    return count >= this.discovered.length ? EMPTY_KNOWN : this.discovered.slice(count);
  }
  isKnown(index: number) { return this.known[index] === 1; }
  private transition(state: GateState) { this.state = state; this.queries.setGate(state); }
  setPlaying(playing: boolean) {
    if (this.phase === 'exited') return;
    this.phase = playing ? 'playing' : 'paused'; this.outstanding = null;
  }
  exit() {
    this.phase = 'exited'; this.outstanding = null; this.discovered.length = 0;
    this.known.fill(0); this.seenBoss = false; this.lastCell = -1; this.lastMaskVersion = -1;
  }
  private index(p: Point) { return Math.floor(p.y / CELL) * this.definition.grid.width + Math.floor(p.x / CELL); }
  reveal(player: Point) {
    if (!this.playing || !this.queries.canOccupy(player, 0, 'world')) return;
    const cell = this.index(player), version = this.queries.maskVersion;
    if (cell === this.lastCell && version === this.lastMaskVersion) return;
    this.lastCell = cell; this.lastMaskVersion = version;
    const grid = this.definition.grid, range = 7 * D;
    const minX = Math.max(0, Math.floor((player.x - range) / CELL)), maxX = Math.min(grid.width - 1, Math.floor((player.x + range) / CELL));
    for (let y = Math.max(0, Math.floor((player.y - range) / CELL)); y <= Math.min(grid.height - 1, Math.floor((player.y + range) / CELL)); y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * grid.width + x;
        if (grid.rows[y][x] !== '1' || this.known[i]) continue;
        const p = cellCenter(grid, i);
        if (distance(player, p) <= range && this.queries.lineOfSight(player, p, 'world')) {
          this.known[i] = 1; this.discovered.push(i);
        }
      }
    }
    this.seenBoss = this.isKnown(this.index(this.definition.layout.approach));
  }
  matches(binding: WorldSessionBinding) {
    const id = this.definition.identity, actual = binding?.identity;
    return !!actual && binding.token === this.token &&
      Object.keys(id).every(k => id[k as keyof MapIdentity] === actual[k as keyof MapIdentity]);
  }
  private check(header: CommandHeader) {
    if (!this.playing) return 'NOT_PLAYING';
    if (!this.matches(header)) return 'WRONG_SESSION';
    if (!Number.isSafeInteger(header.sequence) || header.sequence <= this.lastSequence) return 'STALE_SEQUENCE';
    return null;
  }
  progress(header: CommandHeader, s: ProgressSnapshot) {
    const error = this.check(header); if (error) return reject(error);
    const { totalKill, totalElite } = this.definition.budget;
    if (!s || s.totalKill !== totalKill || s.totalElite !== totalElite || !Number.isSafeInteger(s.killed) || s.killed < this.killed || s.killed > totalKill ||
      !Number.isSafeInteger(s.earnedElite) || s.earnedElite < this.elite || s.earnedElite > totalElite || typeof s.alive !== 'boolean' || typeof s.draftPending !== 'boolean')
      return reject('INVALID_PROGRESS');
    if (!this.alive && s.alive) return reject('TERMINAL');
    this.lastSequence = header.sequence; this.killed = s.killed; this.elite = s.earnedElite; this.alive = s.alive; this.draftPending = s.draftPending;
    if (this.state === 'locked' || this.state === 'open') this.transition(this.alive && this.eligible && !this.draftPending ? 'open' : 'locked');
    if (!this.alive || this.draftPending) this.outstanding = null;
    return { ok: true as const };
  }
  private side(p: Point) {
    const { gate, boss } = this.definition.layout;
    return ((p.x - gate.x) * (boss.x - gate.x) + (p.y - gate.y) * (boss.y - gate.y)) / distance(gate, boss);
  }
  private atDoor(p: Point) {
    const { gate, gateEnds } = this.definition.layout;
    const along = gateEnds[0].x === gateEnds[1].x ? p.y - gate.y : p.x - gate.x;
    return Math.abs(along) <= 3 * D - 16 && Math.abs(this.side(p)) <= D;
  }
  insideBoss(p: Point) { return this.side(p) > 0; }
  approach(from: Point, to: Point) {
    if (!this.playing || this.state === 'engaged' || this.state === 'cleared') return null;
    if (this.side(to) < -D) { this.armed = true; this.outstanding = null; }
    if (!this.armed || this.state !== 'open' || !this.atDoor(from) || !this.atDoor(to) || this.side(from) > 0 || this.side(to) <= 0) return null;
    const sweep = this.queries.sweepDisc(from, to, 16, 'world');
    if (!sweep.ok || sweep.hit) return null;
    this.armed = false; this.outstanding = this.token + '/entry/' + ++this.requestCount;
    return this.outstanding;
  }
  resolveEntry(header: CommandHeader, requestId: string, accepted: boolean, position: Point) {
    const error = this.check(header); if (error) return reject(error);
    if (!this.outstanding || requestId !== this.outstanding) return reject('STALE_REQUEST');
    this.outstanding = null; this.lastSequence = header.sequence;
    if (!accepted || this.state !== 'open' || !this.alive || this.draftPending || !this.atDoor(position) ||
      !this.queries.canOccupy(position, 16, 'world')) return reject('ENTRY_REJECTED');
    this.transition('engaged');
    return { ok: true as const, position: this.definition.layout.bossEntry };
  }
  clear(header: CommandHeader) {
    const error = this.check(header); if (error) return reject(error);
    if (this.state !== 'engaged' || !this.alive) return reject('INVALID_BOSS_CLEAR');
    this.lastSequence = header.sequence; this.transition('cleared');
    return { ok: true as const };
  }
  /** Dev Control Panel helper: force gate state for instant boss room testing. */
  devSetGate(next: GateState) {
    this.outstanding = null;
    this.armed = true;
    this.transition(next);
  }
}
