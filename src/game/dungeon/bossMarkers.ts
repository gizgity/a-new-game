/**
 * Token-owned harmless markers (Archer nail, Binder seal). Key = [token, bossSpawnId, seq] as in K-B §2.5/§2.6.
 * Placement rules live in the profile; this only enforces ownership and the cleanup contract.
 */
export class BossMarkers<T extends { point: { x: number; y: number } }> {
  private readonly items = new Map<string, T>();

  constructor(private readonly token: string, private readonly bossSpawnId: number) {}

  key(seq: number) { return JSON.stringify([this.token, this.bossSpawnId, seq]); }
  get size() { return this.items.size; }
  values() { return [...this.items.values()]; }
  get(token: string, seq: number) { return token === this.token ? this.items.get(this.key(seq)) : undefined; }

  put(token: string, seq: number, marker: T) {
    if (token !== this.token || !Number.isSafeInteger(seq) || seq < 0) return false;
    this.items.set(this.key(seq), marker);
    return true;
  }

  remove(token: string, seq: number) { return token === this.token && this.items.delete(this.key(seq)); }

  /** Terminal, reset, discard or mask change: drop everything before any new cue is published. */
  clear() { this.items.clear(); }
}
