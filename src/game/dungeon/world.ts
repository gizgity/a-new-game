import { attachment, boundaryRuns, clearSegment, reachable, makeLayout, rasterize, transform, CELL, type Grid, type Layout, type Point } from './geometry.js';
import { makeAsymmetricLayout } from './asymmetricLayout.js';
import { allocate, place, placementIssue, type Home } from './placement.js';
import { digest, freezeTree, hashText, streamSeed } from './random.js';
import { normalizedModifiers, packCount, rollRoster, validIdentity, validModifiers, type MapIdentity, type Modifier, type Pack } from './roster.js';

function failure(identity: MapIdentity, stage: string, reason: string, attempt: number | null = null) {
  return { ok: false as const, code: 'GENERATION_FAILED' as const, identity, stage, reason, attempt };
}

function graphDigest(layout: Layout) {
  const edges = layout.edges.map(e => [e.from, e.to]);
  const variants = Array.from({ length: 8 }, (_, t) => {
    const rotated = layout.regions.map(r => transform(r, layout.width, layout.height, t));
    const x0 = Math.min(...rotated.map(p => p.x)), y0 = Math.min(...rotated.map(p => p.y));
    const points = rotated.map((p, i) => ({ id: layout.regions[i].id, kind: layout.regions[i].kind, x: p.x - x0, y: p.y - y0 }));
    return JSON.stringify({ points, edges });
  });
  return hashText(variants.sort()[0]);
}

export function routeChecks(layout: Layout, grid: Grid) {
  const components = new Map<number, Uint8Array>();
  function canReach(p: Point, r: number) {
    let cells = components.get(r);
    if (!cells) { cells = reachable(grid, layout.entry, r); components.set(r, cells); }
    return cells[attachment(grid, p, r)] === 1;
  }
  const valid = layout.routeD >= 140 && layout.routeD <= 220 &&
    [...layout.regions, layout.approach, layout.bossEntry, layout.boss].every(p => canReach(p, 16));
  return { valid, canReach };
}

// This stage accepts a frozen roster so that retries can never roll its members or homes.
export async function assembleWorld(id: MapIdentity, mods: readonly Modifier[], roster: { packs: Pack[]; encounterDrawCount: number },
  layout: Layout, grid: ReturnType<typeof rasterize>) {
  const checks = routeChecks(layout, grid);
  if (!checks.valid) return failure(id, 'connectivity', 'NO_PATH');
  if (id.generatorVersion === 3) {
    const mainGrid = { ...grid, rows: grid.zoneRows.map(row => row.replace(/[01]/g, '0').replace(/[234]/g, '1')) };
    const routeFits = layout.mainRoute.slice(1).every((p, i) => clearSegment(mainGrid, layout.mainRoute[i], p, 16));
    if (!routeFits) return failure(id, 'connectivity', 'NO_MAIN_ROUTE');
  }
  const partition = allocate(roster.packs, layout);
  if ('error' in partition && partition.error) return failure(id, 'budget', partition.error);
  const { homes, budget } = partition;
  const assignments = homes.map(({ regionId, clusterId, pack }: Home) => ({ packId: pack.packId, regionId, clusterId }))
    .sort((a, b) => a.packId < b.packId ? -1 : 1);
  const [layoutHash, countHash, rosterHash, budgetHash] = await Promise.all([
    digest(layout), digest(roster.packs.length), digest(roster.packs), digest({ assignments, budget })]);
  const frozen = { layoutHash, countHash, rosterHash, budgetHash };
  const attempts: { attempt: number; anchorSeed: number; reason: string | null }[] = [];
  for (let attempt = 0; attempt < 16; attempt++) {
    const placed = place(layout, homes, id.mapSeed, attempt);
    const reason = placementIssue(layout, grid, placed.clusters, checks.canReach);
    attempts.push({ attempt, anchorSeed: placed.anchorSeed, reason });
    if (reason) continue;
    const positioned = new Map(placed.clusters.flatMap(c => c.members.map(m => [m.memberId, m] as const)));
    const packAnchors = roster.packs.map(pack => {
      const leader = positioned.get(pack.members[0].memberId)!;
      const home = { x: leader.x, y: leader.y };
      const members = pack.members.map(m => {
        const p = positioned.get(m.memberId)!;
        return { ...p, offset: { x: p.x - home.x, y: p.y - home.y } };
      });
      return { ...pack, members, home, homeRegionId: leader.homeRegionId, clusterId: leader.clusterId };
    });
    const definition = freezeTree({
      identity: id, modifiers: mods, placementSpecRevision: 2, cellSize: CELL, canonicalGraphDigest: await graphDigest(layout),
      layout, grid, budget, packAnchors, renderPlacements: {
        boundaryRuns: boundaryRuns(grid), entry: layout.entry,
        gate: layout.gate, boss: layout.boss, pockets: layout.regions, variant: layout.variant
      },
      decorationSeed: streamSeed(id.mapSeed, 'decoration')
    });
    return {
      ok: true as const, definition, digest: await digest(definition), trace: {
        ...frozen, attempts,
        encounterDrawCount: roster.encounterDrawCount, anchorDrawCount: placed.anchorDrawCount
      }
    };
  }
  return { ...failure(id, 'placement', 'ATTEMPTS_EXHAUSTED', 15), trace: { ...frozen, attempts } };
}

export async function generateWorld(identity: MapIdentity, modifiers: readonly Modifier[]) {
  if (!validIdentity(identity)) return failure(identity, 'identity', 'INVALID_IDENTITY');
  if (!validModifiers(identity.depth, modifiers)) return failure(identity, 'identity', 'INVALID_MODIFIER_SNAPSHOT');
  const { worldSpecVersion, generatorVersion, mapSeed, nodeId, depth, ascension, modifierSnapshotId } = identity;
  const id = { worldSpecVersion, generatorVersion, mapSeed, nodeId, depth, ascension, modifierSnapshotId };
  const mods = normalizedModifiers(modifiers);
  const count = packCount(id);
  const layout = makeLayout(id.mapSeed, Math.round(count * 85 / 100));
  const roster = rollRoster(id, mods, count);
  if (id.generatorVersion === 3) {
    const shape = makeAsymmetricLayout(layout, id.mapSeed);
    return assembleWorld(id, mods, roster, shape.layout, shape.grid);
  }
  return assembleWorld(id, mods, roster, layout, rasterize(layout));
}
