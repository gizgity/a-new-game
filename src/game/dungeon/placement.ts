import { bigSlots, normalSlots, type Slot } from '../config/dungeonSlots.js';
import { clearSegment, distance, transform, D, EPS, type Grid, type Layout, type Point } from './geometry.js';
import { hashSeed, streamSeed, WorldRandom } from './random.js';
import type { Member, Pack } from './roster.js';

export interface Home { regionId: string; clusterId: string; pack: Pack }
interface Choice { elite: number; ids: string }
export function allocate(packs: Pack[], layout: Layout) {
  const totalKill = packs.reduce((s, p) => s + p.killWeight, 0), totalElite = packs.reduce((s, p) => s + p.eliteUnits, 0);
  if (totalElite <= 0 || totalKill <= 0) return { error: 'INVALID_DENOMINATOR' } as const;
  const m = Math.round(85 * packs.length / 100), o = packs.length - m;
  const dp = Array.from({ length: o + 1 }, () => new Map<number, Choice>());
  dp[0].set(0, { elite: 0, ids: '' });
  for (const pack of packs) {
    for (let n = o; n >= 1; n--) for (const [weight, prev] of dp[n - 1]) {
      const w = weight + pack.killWeight;
      if (w * 5 > totalKill) continue;
      const elite = prev.elite + pack.eliteUnits, existing = dp[n].get(w);
      if (existing && existing.elite < elite) continue;
      const ids = prev.ids + pack.packId;
      if (!existing || existing.elite > elite || ids < existing.ids) dp[n].set(w, { elite, ids });
    }
  }
  const best = [...dp[o]].filter(([, p]) => p.elite * 100 <= 55 * totalElite)
    .sort(([wa, a], [wb, b]) => a.elite - b.elite || wa - wb)[0];
  if (!best) return { error: 'BUDGET_UNSATISFIED' } as const;
  const [optionalKill, choice] = best;
  const optionalIds = new Set(choice.ids.match(/p\d{3}/g));
  const homes: Home[] = [];
  for (const kind of ['main', 'optional'] as const) {
    const regions = layout.regions.filter(r => r.kind === kind);
    const list = packs.filter(p => optionalIds.has(p.packId) === (kind === 'optional'));
    let offset = 0;
    regions.forEach((region, i) => {
      const count = Math.floor(list.length / regions.length) + Number(i < list.length % regions.length);
      const firstGroup = count === 4 ? 2 : 3;
      for (let n = 0; n < count; n++) homes.push({
        pack: list[offset++], regionId: region.id,
        clusterId: region.id + '/c' + Number(n >= firstGroup)
      });
    });
  }
  return { homes, budget: { totalKill, totalElite, mainKill: totalKill - optionalKill, mainElite: totalElite - choice.elite } };
}

export interface PlacedMember extends Member, Point {
  packId: string; homeRegionId: string; clusterId: string; slotId: string; localX: number; localY: number;
}
export interface Cluster { clusterId: string; regionId: string; side: number; members: PlacedMember[] }
export function place(layout: Layout, homes: Home[], seed: number, attempt: number) {
  const anchorSeed = streamSeed(seed, 'anchors', attempt), rng = new WorldRandom(anchorSeed);
  rng.integer(0, 0); // The first draw is reserved for count, even on retry.
  const clusters: Cluster[] = [];
  for (const region of layout.canonicalRegions) {
    const swap = rng.integer(0, 1), flip = rng.integer(0, 1) ? -1 : 1;
    const regionHomes = homes.filter(h => h.regionId === region.id);
    const groups = [...new Set(regionHomes.map(h => h.clusterId))];
    for (const [index, clusterId] of groups.entries()) {
      const side = groups.length === 1 ? -1 : (index ^ swap) ? 1 : -1;
      const members = regionHomes.filter(h => h.clusterId === clusterId).flatMap(h => h.pack.members.map(m => ({ ...m, packId: h.pack.packId })));
      const slots = new Map<string, Slot>();
      const used = new Set<Slot>();
      function bind(member: Member, slot: Slot) { slots.set(member.memberId, slot); used.add(slot); }
      members.filter(m => m.leader).forEach((m, i) => bind(m, bigSlots[[4, 2, 6][i]]));
      members.filter(m => !m.leader && m.role === 'bulwark').forEach((m, i) => bind(m, bigSlots[[0, 1, 3, 5, 7, 8][i]]));
      const keyed = new WorldRandom(hashSeed('dr-slot-v2|' + anchorSeed + '|' + clusterId));
      const fill = [...bigSlots.filter(s => !used.has(s)), ...normalSlots.slice(0, 3), ...keyed.shuffle(normalSlots.slice(3))];
      members.filter(m => !slots.has(m.memberId)).forEach((m, i) => bind(m, fill[i]));
      const positioned = members.map(m => {
        const slot = slots.get(m.memberId)!;
        const localX = side * slot.x, localY = flip * slot.y;
        const point = transform({ x: region.x + localX, y: region.y + localY }, layout.canonicalWidth, layout.canonicalHeight, layout.transform);
        return { ...m, homeRegionId: region.id, clusterId, slotId: slot.id, localX, localY, ...point };
      });
      clusters.push({ clusterId, regionId: region.id, side, members: positioned });
    }
  }
  return { clusters, anchorSeed, anchorDrawCount: rng.draws };
}

function gapValid(a: Cluster, b: Cluster, grid: Grid) {
  let witness = false;
  for (const p of a.members) for (const q of b.members) {
    const len = distance(p, q), gap = len - p.radius - q.radius;
    if (gap < 3 * D - 1e-8) return false;
    if (witness || gap > 6 * D) continue;
    const dx = (q.x - p.x) / len, dy = (q.y - p.y) / len;
    witness = clearSegment(grid, { x: p.x + dx * p.radius, y: p.y + dy * p.radius },
      { x: q.x - dx * q.radius, y: q.y - dy * q.radius }, 16);
  }
  return witness;
}

export function placementIssue(layout: Layout, grid: Grid, clusters: Cluster[], canReach: (p: Point, r: number) => boolean) {
  const cells = new Map<string, PlacedMember[]>();
  for (const c of clusters) for (const p of c.members) {
    if (!clearSegment(grid, p, p, p.radius) || !canReach(p, p.radius)) return 'MEMBER_CLEARANCE';
    if (distance(p, layout.entry) - p.radius < 6 * D) return 'ENTRY_UNSAFE';
    const x = Math.floor(p.x / 64), y = Math.floor(p.y / 64);
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++)
      for (const other of cells.get(i + ',' + j) ?? [])
        if (distance(p, other) < p.radius + other.radius + EPS) return 'MEMBER_OVERLAP';
    const key = x + ',' + y;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(p);
  }
  const byRegion = (id: string) => clusters.filter(c => c.regionId === id);
  for (const r of layout.regions) {
    const [a, b] = byRegion(r.id);
    if (b && !gapValid(a, b, grid)) return 'CLUSTER_GAP';
  }
  for (const edge of layout.edges) {
    const from = layout.canonicalRegions.find(r => r.id === edge.from)!;
    const to = layout.canonicalRegions.find(r => r.id === edge.to)!;
    const side = from.x === to.x ? -1 : 1;
    const a = byRegion(from.id).find(c => c.side === side)!;
    const b = byRegion(to.id).find(c => c.side === -1)!;
    if (!gapValid(a, b, grid)) return 'CLUSTER_GAP';
  }
  return null;
}
