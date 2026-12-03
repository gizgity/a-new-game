import { CELL, distance, type Grid, type Layout, type Point } from './geometry.js';
import { WorldRandom } from './random.js';

export type MacroBlockingKind =
  | 'pillar_intact'
  | 'pillar_broken'
  | 'occult_altar'
  | 'sarcophagus'
  | 'low_barricade'
  | 'supply_cluster'
  | 'ruined_archway';

export type WallMidKind =
  | 'wall_buttress'
  | 'occult_banner'
  | 'rune_obelisk'
  | 'standing_brazier'
  | 'iron_cage_post';

export type ClusterKind = 'urn_cluster' | 'rubble_cluster';

export type EnvPropKind = MacroBlockingKind | WallMidKind | ClusterKind;

export type RoomArchetype =
  | 'grand_shrine'
  | 'colonnade_ns'
  | 'crossroads_plaza'
  | 'royal_crypt'
  | 'war_bastion'
  | 'execution_yard'
  | 'collapsed_cloister'
  | 'twin_obelisks_hall'
  | 'reliquary_vault'
  | 'ritual_amphitheater';

export type FloorZoneKind = 'carpet' | 'mosaic' | 'ritual_seal' | 'cracked_stone';
export type RoomLightMood = 'sanctum_cyan' | 'torch_amber' | 'crypt_violet';

export interface GridCell {
  readonly gx: number;
  readonly gy: number;
}

export interface DungeonEnvProp {
  readonly id: number;
  readonly kind: EnvPropKind;
  readonly blocking: boolean;
  /** World-space center in sim px. */
  readonly x: number;
  readonly y: number;
  /** Footprint width & height in grid cells (informational). */
  readonly cellsW: number;
  readonly cellsH: number;
  /** Y-axis rotation in radians (Three.js right-handed Y-up). */
  readonly rotationY: number;
  /** Uniform visual scale multiplier (~0.92..1.14). */
  readonly scale: number;
  /** Optional light-mood tint for lamps/obelisks/altars inside themed rooms. */
  readonly mood?: RoomLightMood;
}

export interface DungeonFloorZone {
  readonly kind: FloorZoneKind;
  /** World-space center in sim px. */
  readonly x: number;
  readonly y: number;
  /** Width & length in grid cells (1 cell = 1 world unit). */
  readonly widthCells: number;
  readonly lengthCells: number;
  /** Y-axis rotation in radians. */
  readonly rotationY: number;
}

export interface DungeonEnvPropSet {
  readonly props: readonly DungeonEnvProp[];
  readonly blockingCells: readonly GridCell[];
  readonly floorZones: readonly DungeonFloorZone[];
  readonly roomArchetypes: Readonly<Record<string, RoomArchetype>>;
}

export interface PropGeneratorInput {
  readonly grid: Grid;
  readonly layout: Pick<Layout, 'entry' | 'gate' | 'approach' | 'bossEntry' | 'boss' | 'regions' | 'edges'>;
  readonly packAnchors: readonly {
    readonly home: Point;
    readonly members: readonly (Point & { readonly radius?: number })[];
  }[];
  readonly decorationSeed: number;
}

/** 10 distinct handcrafted room blueprints drawn via no-repeat Bag/Deck shuffle. */
const ALL_ARCHETYPES: readonly RoomArchetype[] = [
  'grand_shrine',
  'colonnade_ns',
  'crossroads_plaza',
  'royal_crypt',
  'war_bastion',
  'execution_yard',
  'collapsed_cloister',
  'twin_obelisks_hall',
  'reliquary_vault',
  'ritual_amphitheater',
];

const ARCHETYPE_MOOD: Readonly<Record<RoomArchetype, RoomLightMood>> = {
  grand_shrine: 'sanctum_cyan',
  colonnade_ns: 'torch_amber',
  crossroads_plaza: 'sanctum_cyan',
  royal_crypt: 'crypt_violet',
  war_bastion: 'torch_amber',
  execution_yard: 'torch_amber',
  collapsed_cloister: 'crypt_violet',
  twin_obelisks_hall: 'sanctum_cyan',
  reliquary_vault: 'crypt_violet',
  ritual_amphitheater: 'sanctum_cyan',
};

function isBossOrGateZone(layout: Pick<Layout, 'gate' | 'boss'>, gx: number, gy: number): boolean {
  const px = (gx + 0.5) * CELL;
  const py = (gy + 0.5) * CELL;
  const vx = layout.boss.x - layout.gate.x;
  const vy = layout.boss.y - layout.gate.y;
  const len = Math.hypot(vx, vy);
  if (len > 1) {
    const proj = ((px - layout.gate.x) * vx + (py - layout.gate.y) * vy) / len;
    if (proj >= -2.5 * CELL) return true;
  }
  return distance({ x: px, y: py }, layout.boss) <= 18 * CELL;
}

function isBossInteriorOnly(layout: Pick<Layout, 'gate' | 'boss'>, gx: number, gy: number): boolean {
  const px = (gx + 0.5) * CELL;
  const py = (gy + 0.5) * CELL;
  const vx = layout.boss.x - layout.gate.x;
  const vy = layout.boss.y - layout.gate.y;
  const len = Math.hypot(vx, vy);
  if (len > 1) {
    const proj = ((px - layout.gate.x) * vx + (py - layout.gate.y) * vy) / len;
    return proj >= 2.5 * CELL;
  }
  return false;
}

function isFloor(open: Uint8Array, w: number, h: number, gx: number, gy: number): boolean {
  return gx >= 0 && gy >= 0 && gx < w && gy < h && open[gy * w + gx] === 1;
}

function isWideWalkable(open: Uint8Array, w: number, h: number, gx: number, gy: number): boolean {
  if (gx < 1 || gy < 1 || gx >= w - 1 || gy >= h - 1) return false;
  const r0 = (gy - 1) * w + gx;
  const r1 = gy * w + gx;
  const r2 = (gy + 1) * w + gx;
  return (
    open[r0 - 1] === 1 && open[r0] === 1 && open[r0 + 1] === 1 &&
    open[r1 - 1] === 1 && open[r1] === 1 && open[r1 + 1] === 1 &&
    open[r2 - 1] === 1 && open[r2] === 1 && open[r2 + 1] === 1
  );
}

function verifyConnectivity(
  open: Uint8Array,
  w: number,
  h: number,
  start: GridCell,
  targets: readonly GridCell[],
  visited: Uint8Array,
  queue: Int32Array,
): boolean {
  visited.fill(0);
  const startIdx = start.gy * w + start.gx;
  if (!isWideWalkable(open, w, h, start.gx, start.gy)) return false;
  visited[startIdx] = 1;
  let head = 0;
  let tail = 0;
  queue[tail++] = startIdx;

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    if (cx > 1) {
      const n = cur - 1;
      if (visited[n] === 0 && isWideWalkable(open, w, h, cx - 1, cy)) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cx + 2 < w) {
      const n = cur + 1;
      if (visited[n] === 0 && isWideWalkable(open, w, h, cx + 1, cy)) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cy > 1) {
      const n = cur - w;
      if (visited[n] === 0 && isWideWalkable(open, w, h, cx, cy - 1)) { visited[n] = 1; queue[tail++] = n; }
    }
    if (cy + 2 < h) {
      const n = cur + w;
      if (visited[n] === 0 && isWideWalkable(open, w, h, cx, cy + 1)) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    if (t.gx < 1 || t.gy < 1 || t.gx >= w - 1 || t.gy >= h - 1) continue;
    if (isWideWalkable(open, w, h, t.gx, t.gy) && visited[t.gy * w + t.gx] === 0) {
      return false;
    }
  }
  return true;
}

function nearestWalkableCell(open: Uint8Array, w: number, h: number, p: Point): GridCell {
  const gx = Math.max(1, Math.min(w - 2, Math.floor(p.x / CELL)));
  const gy = Math.max(1, Math.min(h - 2, Math.floor(p.y / CELL)));
  if (isWideWalkable(open, w, h, gx, gy)) return { gx, gy };
  for (let r = 1; r <= 6; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (isWideWalkable(open, w, h, gx + dx, gy + dy)) return { gx: gx + dx, gy: gy + dy };
      }
    }
  }
  return { gx, gy };
}

function markDiscExclusion(
  mask: Uint8Array,
  w: number,
  h: number,
  p: Point,
  radiusPx: number,
): void {
  const minX = Math.max(0, Math.floor((p.x - radiusPx) / CELL));
  const maxX = Math.min(w - 1, Math.floor((p.x + radiusPx) / CELL));
  const minY = Math.max(0, Math.floor((p.y - radiusPx) / CELL));
  const maxY = Math.min(h - 1, Math.floor((p.y + radiusPx) / CELL));
  const r2 = radiusPx * radiusPx;
  for (let gy = minY; gy <= maxY; gy++) {
    const top = gy * CELL;
    const bottom = top + CELL;
    const dy = p.y < top ? top - p.y : p.y > bottom ? p.y - bottom : 0;
    for (let gx = minX; gx <= maxX; gx++) {
      const left = gx * CELL;
      const right = left + CELL;
      const dx = p.x < left ? left - p.x : p.x > right ? p.x - right : 0;
      if (dx * dx + dy * dy <= r2) {
        mask[gy * w + gx] = 1;
      }
    }
  }
}

/**
 * H-P7 rev4: 10 Distinct Non-Repeating Handcrafted Room Blueprints (Bag/Deck shuffle),
 * 4 Architectural Floor Zone Styles (carpet, mosaic, ritual_seal, cracked_stone),
 * 3 Room Lighting Moods (sanctum_cyan, torch_amber, crypt_violet), strict mirror symmetry,
 * wall-to-wall corridor archways, and zero blocking obstacles inside Boss/Gate zones.
 */
export function generateDungeonProps(input: PropGeneratorInput): DungeonEnvPropSet {
  const { grid, layout, packAnchors, decorationSeed } = input;
  const w = grid.width;
  const h = grid.height;
  const rng = new WorldRandom(decorationSeed || 0x9e3779b9);
  const randFloat = () => rng.integer(0, 9999) / 10000;

  const baseFloor = new Uint8Array(w * h);
  const open = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = grid.rows[y] ?? '';
    const off = y * w;
    for (let x = 0; x < w; x++) {
      const v = row[x] === '1' ? 1 : 0;
      baseFloor[off + x] = v;
      open[off + x] = v;
    }
  }

  const excluded = new Uint8Array(w * h);
  markDiscExclusion(excluded, w, h, layout.entry, 5.0 * CELL);
  markDiscExclusion(excluded, w, h, layout.gate, 5.5 * CELL);
  markDiscExclusion(excluded, w, h, layout.approach, 4.5 * CELL);
  markDiscExclusion(excluded, w, h, layout.bossEntry, 6.0 * CELL);
  markDiscExclusion(excluded, w, h, layout.boss, 10.5 * CELL);
  for (let i = 0; i < packAnchors.length; i++) {
    const pack = packAnchors[i];
    markDiscExclusion(excluded, w, h, pack.home, 20);
    for (let j = 0; j < pack.members.length; j++) {
      const m = pack.members[j];
      const safeRadius = (typeof m.radius === 'number' && Number.isFinite(m.radius) ? m.radius : 18) + 2;
      markDiscExclusion(excluded, w, h, m, safeRadius);
    }
  }

  const decorOccupied = new Uint8Array(w * h);
  const markDecorCell = (cx: number, cy: number, radius = 0) => {
    for (let dy = -radius; dy <= radius; dy++) {
      const gy = cy + dy;
      if (gy < 0 || gy >= h) continue;
      for (let dx = -radius; dx <= radius; dx++) {
        const gx = cx + dx;
        if (gx < 0 || gx >= w) continue;
        decorOccupied[gy * w + gx] = 1;
      }
    }
  };

  const startCell = nearestWalkableCell(open, w, h, layout.entry);
  const criticalTargets: GridCell[] = [
    nearestWalkableCell(open, w, h, layout.approach),
    ...layout.regions.map(r => nearestWalkableCell(open, w, h, r)),
    ...packAnchors.map(p => nearestWalkableCell(open, w, h, p.home)),
  ];
  const bfsVisited = new Uint8Array(w * h);
  const bfsQueue = new Int32Array(w * h);

  const props: DungeonEnvProp[] = [];
  const blockingCells: GridCell[] = [];
  const floorZones: DungeonFloorZone[] = [];
  let nextId = 1;
  let activeMood: RoomLightMood = 'torch_amber';

  const buildFootprint = (cx: number, cy: number, cellsW: number, cellsH: number, relCells?: readonly GridCell[]) => {
    const footprint: GridCell[] = [];
    if (relCells) {
      for (let i = 0; i < relCells.length; i++) {
        footprint.push({ gx: cx + relCells[i].gx, gy: cy + relCells[i].gy });
      }
    } else {
      const x0 = cx - Math.floor(cellsW / 2);
      const y0 = cy - Math.floor(cellsH / 2);
      for (let dy = 0; dy < cellsH; dy++) {
        for (let dx = 0; dx < cellsW; dx++) {
          footprint.push({ gx: x0 + dx, gy: y0 + dy });
        }
      }
    }
    return footprint;
  };

  const canFootprintFit = (footprint: readonly GridCell[], laneMargin: number): boolean => {
    for (let i = 0; i < footprint.length; i++) {
      const { gx, gy } = footprint[i];
      if (!isFloor(open, w, h, gx, gy)) return false;
      if (excluded[gy * w + gx] === 1 || isBossOrGateZone(layout, gx, gy)) return false;
      if (decorOccupied[gy * w + gx] === 1) return false;
    }
    if (laneMargin > 0) {
      for (let i = 0; i < footprint.length; i++) {
        const { gx, gy } = footprint[i];
        for (let dy = -laneMargin; dy <= laneMargin; dy++) {
          for (let dx = -laneMargin; dx <= laneMargin; dx++) {
            const nx = gx + dx;
            const ny = gy + dy;
            if (!isFloor(open, w, h, nx, ny) || isBossOrGateZone(layout, nx, ny)) {
              return false;
            }
          }
        }
      }
    }
    return true;
  };

  const tryPlaceBlocking = (
    kind: EnvPropKind,
    cx: number,
    cy: number,
    cellsW: number,
    cellsH: number,
    rotationY: number,
    scale: number,
    relCells?: readonly GridCell[],
    laneMargin = 1,
    centerOverride?: Point,
  ): Point | null => {
    const footprint = buildFootprint(cx, cy, cellsW, cellsH, relCells);
    if (!canFootprintFit(footprint, laneMargin)) return null;

    for (let i = 0; i < footprint.length; i++) open[footprint[i].gy * w + footprint[i].gx] = 0;
    if (!verifyConnectivity(open, w, h, startCell, criticalTargets, bfsVisited, bfsQueue)) {
      for (let i = 0; i < footprint.length; i++) open[footprint[i].gy * w + footprint[i].gx] = 1;
      return null;
    }

    let centerX: number;
    let centerY: number;
    if (centerOverride) {
      centerX = centerOverride.x;
      centerY = centerOverride.y;
    } else if (relCells) {
      centerX = (cx + 0.5) * CELL;
      centerY = (cy + 0.5) * CELL;
    } else {
      const x0 = cx - Math.floor(cellsW / 2);
      const y0 = cy - Math.floor(cellsH / 2);
      centerX = (x0 + cellsW * 0.5) * CELL;
      centerY = (y0 + cellsH * 0.5) * CELL;
    }

    for (let i = 0; i < footprint.length; i++) {
      blockingCells.push(footprint[i]);
      decorOccupied[footprint[i].gy * w + footprint[i].gx] = 1;
    }
    props.push({
      id: nextId++,
      kind,
      blocking: true,
      x: centerX,
      y: centerY,
      cellsW,
      cellsH,
      rotationY,
      scale,
      mood: activeMood,
    });
    return { x: centerX, y: centerY };
  };

  /** Atomic left/right X-mirror pair around `(rcx, y)`. */
  const tryPlaceMirrorX = (
    kindLeft: EnvPropKind,
    kindRight: EnvPropKind,
    rcx: number,
    y: number,
    dx: number,
    cellsW: number,
    cellsH: number,
    yawLeft: number,
    yawRight: number,
    scale: number,
    laneMargin = 1,
  ): [Point, Point] | null => {
    const fpL = buildFootprint(rcx - dx, y, cellsW, cellsH);
    const fpR = buildFootprint(rcx + dx, y, cellsW, cellsH);
    if (!canFootprintFit(fpL, laneMargin) || !canFootprintFit(fpR, laneMargin)) return null;
    for (let i = 0; i < fpL.length; i++) {
      for (let j = 0; j < fpR.length; j++) {
        if (fpL[i].gx === fpR[j].gx && fpL[i].gy === fpR[j].gy) return null;
      }
    }
    const both = [...fpL, ...fpR];
    for (let i = 0; i < both.length; i++) open[both[i].gy * w + both[i].gx] = 0;
    if (!verifyConnectivity(open, w, h, startCell, criticalTargets, bfsVisited, bfsQueue)) {
      for (let i = 0; i < both.length; i++) open[both[i].gy * w + both[i].gx] = 1;
      return null;
    }
    const x0L = rcx - dx - Math.floor(cellsW / 2);
    const x0R = rcx + dx - Math.floor(cellsW / 2);
    const y0 = y - Math.floor(cellsH / 2);
    const ptL: Point = { x: (x0L + cellsW * 0.5) * CELL, y: (y0 + cellsH * 0.5) * CELL };
    const ptR: Point = { x: (x0R + cellsW * 0.5) * CELL, y: (y0 + cellsH * 0.5) * CELL };
    for (let i = 0; i < both.length; i++) {
      blockingCells.push(both[i]);
      decorOccupied[both[i].gy * w + both[i].gx] = 1;
    }
    props.push(
      { id: nextId++, kind: kindLeft, blocking: true, x: ptL.x, y: ptL.y, cellsW, cellsH, rotationY: yawLeft, scale, mood: activeMood },
      { id: nextId++, kind: kindRight, blocking: true, x: ptR.x, y: ptR.y, cellsW, cellsH, rotationY: yawRight, scale, mood: activeMood },
    );
    return [ptL, ptR];
  };

  /** Atomic north/south Y-mirror pair around `(x, rcy)` for horizontal East-West rooms! */
  const tryPlaceMirrorY = (
    kindNorth: EnvPropKind,
    kindSouth: EnvPropKind,
    x: number,
    rcy: number,
    dy: number,
    cellsW: number,
    cellsH: number,
    yawNorth: number,
    yawSouth: number,
    scale: number,
    laneMargin = 1,
  ): [Point, Point] | null => {
    const fpN = buildFootprint(x, rcy - dy, cellsW, cellsH);
    const fpS = buildFootprint(x, rcy + dy, cellsW, cellsH);
    if (!canFootprintFit(fpN, laneMargin) || !canFootprintFit(fpS, laneMargin)) return null;
    for (let i = 0; i < fpN.length; i++) {
      for (let j = 0; j < fpS.length; j++) {
        if (fpN[i].gx === fpS[j].gx && fpN[i].gy === fpS[j].gy) return null;
      }
    }
    const both = [...fpN, ...fpS];
    for (let i = 0; i < both.length; i++) open[both[i].gy * w + both[i].gx] = 0;
    if (!verifyConnectivity(open, w, h, startCell, criticalTargets, bfsVisited, bfsQueue)) {
      for (let i = 0; i < both.length; i++) open[both[i].gy * w + both[i].gx] = 1;
      return null;
    }
    const x0 = x - Math.floor(cellsW / 2);
    const y0N = rcy - dy - Math.floor(cellsH / 2);
    const y0S = rcy + dy - Math.floor(cellsH / 2);
    const ptN: Point = { x: (x0 + cellsW * 0.5) * CELL, y: (y0N + cellsH * 0.5) * CELL };
    const ptS: Point = { x: (x0 + cellsW * 0.5) * CELL, y: (y0S + cellsH * 0.5) * CELL };
    for (let i = 0; i < both.length; i++) {
      blockingCells.push(both[i]);
      decorOccupied[both[i].gy * w + both[i].gx] = 1;
    }
    props.push(
      { id: nextId++, kind: kindNorth, blocking: true, x: ptN.x, y: ptN.y, cellsW, cellsH, rotationY: yawNorth, scale, mood: activeMood },
      { id: nextId++, kind: kindSouth, blocking: true, x: ptS.x, y: ptS.y, cellsW, cellsH, rotationY: yawSouth, scale, mood: activeMood },
    );
    return [ptN, ptS];
  };

  const tryMirrorXList = (
    kindLeft: EnvPropKind,
    kindRight: EnvPropKind,
    rcx: number,
    rcy: number,
    candidates: readonly [number, number][],
    cellsW: number,
    cellsH: number,
    yawLeft: number,
    yawRight: number,
    scale: number,
    laneMargin = 1,
  ): [Point, Point] | null => {
    for (let i = 0; i < candidates.length; i++) {
      const [dx, dy] = candidates[i];
      const pair = tryPlaceMirrorX(kindLeft, kindRight, rcx, rcy + dy, dx, cellsW, cellsH, yawLeft, yawRight, scale, laneMargin);
      if (pair) return pair;
    }
    // Axis-locked ruin fallback: if asymmetric monster spawns block one side, keep exact grid
    // alignment on whichever side(s) fit cleanly (never crooked jitter!).
    let placedL: Point | null = null;
    let placedR: Point | null = null;
    for (let i = 0; i < candidates.length && !placedL; i++) {
      const [dx, dy] = candidates[i];
      placedL = tryPlaceBlocking(kindLeft, rcx - dx, rcy + dy, cellsW, cellsH, yawLeft, scale, undefined, laneMargin);
    }
    for (let i = 0; i < candidates.length && !placedR; i++) {
      const [dx, dy] = candidates[i];
      placedR = tryPlaceBlocking(kindRight, rcx + dx, rcy + dy, cellsW, cellsH, yawRight, scale, undefined, laneMargin);
    }
    if (placedL && placedR) return [placedL, placedR];
    return null;
  };

  const tryMirrorYList = (
    kindNorth: EnvPropKind,
    kindSouth: EnvPropKind,
    rcx: number,
    rcy: number,
    candidates: readonly [number, number][],
    cellsW: number,
    cellsH: number,
    yawNorth: number,
    yawSouth: number,
    scale: number,
    laneMargin = 1,
  ): [Point, Point] | null => {
    for (let i = 0; i < candidates.length; i++) {
      const [dx, dy] = candidates[i];
      const pair = tryPlaceMirrorY(kindNorth, kindSouth, rcx + dx, rcy, dy, cellsW, cellsH, yawNorth, yawSouth, scale, laneMargin);
      if (pair) return pair;
    }
    let placedN: Point | null = null;
    let placedS: Point | null = null;
    for (let i = 0; i < candidates.length && !placedN; i++) {
      const [dx, dy] = candidates[i];
      placedN = tryPlaceBlocking(kindNorth, rcx + dx, rcy - dy, cellsW, cellsH, yawNorth, scale, undefined, laneMargin);
    }
    for (let i = 0; i < candidates.length && !placedS; i++) {
      const [dx, dy] = candidates[i];
      placedS = tryPlaceBlocking(kindSouth, rcx + dx, rcy + dy, cellsW, cellsH, yawSouth, scale, undefined, laneMargin);
    }
    if (placedN && placedS) return [placedN, placedS];
    return null;
  };

  const tryPlaceDecor = (
    kind: EnvPropKind,
    wx: number,
    wy: number,
    cellsW: number,
    cellsH: number,
    rotationY: number,
    scale: number,
    minClearPx: number,
    allowNearBlocking = false,
  ): boolean => {
    const gx = Math.floor(wx / CELL);
    const gy = Math.floor(wy / CELL);
    if (!isFloor(allowNearBlocking ? baseFloor : open, w, h, gx, gy)) return false;
    if (distance({ x: wx, y: wy }, layout.entry) < 3.5 * CELL) return false;
    if (distance({ x: wx, y: wy }, layout.gate) < 4.8 * CELL) return false;
    if (distance({ x: wx, y: wy }, layout.bossEntry) < 4.8 * CELL) return false;
    if (distance({ x: wx, y: wy }, layout.boss) < 11.5 * CELL) return false;

    const minSq = minClearPx * minClearPx;
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (allowNearBlocking && p.blocking) continue;
      const dx = p.x - wx;
      const dy = p.y - wy;
      if (dx * dx + dy * dy < minSq) return false;
    }

    markDecorCell(gx, gy, 0);
    props.push({
      id: nextId++,
      kind,
      blocking: false,
      x: wx,
      y: wy,
      cellsW,
      cellsH,
      rotationY,
      scale,
      mood: activeMood,
    });
    return true;
  };

  const tryAddFloorZone = (
    kind: FloorZoneKind,
    cx: number,
    cy: number,
    widthCells: number,
    lengthCells: number,
    rotationY: number,
  ): void => {
    const rotated = Math.abs(Math.sin(rotationY)) > 0.5;
    const spanX = rotated ? lengthCells : widthCells;
    const spanY = rotated ? widthCells : lengthCells;
    const halfX = Math.floor(spanX * 0.5);
    const halfY = Math.floor(spanY * 0.5);
    for (let dy = -halfY; dy <= halfY; dy++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        if (!isFloor(baseFloor, w, h, cx + dx, cy + dy)) return;
      }
    }
    floorZones.push({
      kind,
      x: (cx + 0.5) * CELL,
      y: (cy + 0.5) * CELL,
      widthCells,
      lengthCells,
      rotationY,
    });
  };

  // ============================================================================
  // 1. WALL-TO-WALL CORRIDOR ARCHWAYS + PORTAL RUNNERS
  // ============================================================================
  activeMood = 'torch_amber';
  const regionMap = new Map(layout.regions.map(r => [r.id, r]));
  for (let ei = 0; ei < layout.edges.length; ei++) {
    const edge = layout.edges[ei];
    const ra = regionMap.get(edge.from);
    const rb = regionMap.get(edge.to);
    if (!ra || !rb) continue;

    const mx = Math.floor(((ra.x + rb.x) * 0.5) / CELL);
    const my = Math.floor(((ra.y + rb.y) * 0.5) / CELL);
    const horizontalCorridor = Math.abs(ra.x - rb.x) >= Math.abs(ra.y - rb.y);

    const steps = [0, -2, 2, -4, 4, -6, 6];
    for (const step of steps) {
      const sx = horizontalCorridor ? mx + step : mx;
      const sy = horizontalCorridor ? my : my + step;
      if (!isFloor(open, w, h, sx, sy)) continue;

      if (horizontalCorridor) {
        let yLo = sy;
        while (yLo > 1 && baseFloor[(yLo - 1) * w + sx] === 1) yLo--;
        let yHi = sy;
        while (yHi < h - 2 && baseFloor[(yHi + 1) * w + sx] === 1) yHi++;
        const span = yHi - yLo + 1;
        if (span < 10 || span > 14) continue;
        if (baseFloor[(yLo - 1) * w + (sx - 1)] !== 0 || baseFloor[(yHi + 1) * w + (sx - 1)] !== 0) continue;
        if (baseFloor[(yLo - 1) * w + (sx + 1)] !== 0 || baseFloor[(yHi + 1) * w + (sx + 1)] !== 0) continue;

        const midY = Math.floor((yLo + yHi) * 0.5);
        const exactCenterY = (yLo + yHi + 1) * 0.5 * CELL;
        const exactCenterX = (sx + 0.5) * CELL;

        const archPiers: GridCell[] = [{ gx: 0, gy: -2 }, { gx: 0, gy: -3 }, { gx: 0, gy: 2 }, { gx: 0, gy: 3 }];
        if (!tryPlaceBlocking('ruined_archway', sx, midY, 2, 5, Math.PI * 0.5, 1.12, archPiers, 0, {
          x: exactCenterX, y: exactCenterY,
        })) continue;

        const northCells: GridCell[] = [];
        for (let gy = yLo; gy <= midY - 4; gy++) northCells.push({ gx: 0, gy: gy - midY });
        if (northCells.length > 0) {
          tryPlaceBlocking('low_barricade', sx, midY, 1, 3, Math.PI * 0.5, 1.02, northCells, 0, {
            x: exactCenterX, y: (yLo + (midY - 3)) * 0.5 * CELL,
          });
        }
        const southCells: GridCell[] = [];
        for (let gy = midY + 4; gy <= yHi; gy++) southCells.push({ gx: 0, gy: gy - midY });
        if (southCells.length > 0) {
          tryPlaceBlocking('low_barricade', sx, midY, 1, 3, -Math.PI * 0.5, 1.02, southCells, 0, {
            x: exactCenterX, y: (yHi + 1 + (midY + 4)) * 0.5 * CELL,
          });
        }

        tryAddFloorZone('carpet', sx, midY, 3, 7, Math.PI * 0.5);
        tryPlaceDecor('standing_brazier', exactCenterX - 1.35 * CELL, exactCenterY - 2.6 * CELL, 1, 1, 0, 0.96, 1.2 * CELL, true);
        tryPlaceDecor('standing_brazier', exactCenterX - 1.35 * CELL, exactCenterY + 2.6 * CELL, 1, 1, 0, 0.96, 1.2 * CELL, true);
        break;
      } else {
        let xLo = sx;
        while (xLo > 1 && baseFloor[sy * w + (xLo - 1)] === 1) xLo--;
        let xHi = sx;
        while (xHi < w - 2 && baseFloor[sy * w + (xHi + 1)] === 1) xHi++;
        const span = xHi - xLo + 1;
        if (span < 10 || span > 14) continue;
        if (baseFloor[(sy - 1) * w + (xLo - 1)] !== 0 || baseFloor[(sy - 1) * w + (xHi + 1)] !== 0) continue;
        if (baseFloor[(sy + 1) * w + (xLo - 1)] !== 0 || baseFloor[(sy + 1) * w + (xHi + 1)] !== 0) continue;

        const midX = Math.floor((xLo + xHi) * 0.5);
        const exactCenterX = (xLo + xHi + 1) * 0.5 * CELL;
        const exactCenterY = (sy + 0.5) * CELL;

        const archPiers: GridCell[] = [{ gx: -2, gy: 0 }, { gx: -3, gy: 0 }, { gx: 2, gy: 0 }, { gx: 3, gy: 0 }];
        if (!tryPlaceBlocking('ruined_archway', midX, sy, 5, 2, 0, 1.12, archPiers, 0, {
          x: exactCenterX, y: exactCenterY,
        })) continue;

        const westCells: GridCell[] = [];
        for (let gx = xLo; gx <= midX - 4; gx++) westCells.push({ gx: gx - midX, gy: 0 });
        if (westCells.length > 0) {
          tryPlaceBlocking('low_barricade', midX, sy, 3, 1, 0, 1.02, westCells, 0, {
            x: (xLo + (midX - 3)) * 0.5 * CELL, y: exactCenterY,
          });
        }
        const eastCells: GridCell[] = [];
        for (let gx = midX + 4; gx <= xHi; gx++) eastCells.push({ gx: gx - midX, gy: 0 });
        if (eastCells.length > 0) {
          tryPlaceBlocking('low_barricade', midX, sy, 3, 1, Math.PI, 1.02, eastCells, 0, {
            x: (xHi + 1 + (midX + 4)) * 0.5 * CELL, y: exactCenterY,
          });
        }

        tryAddFloorZone('carpet', midX, sy, 3, 7, 0);
        tryPlaceDecor('standing_brazier', exactCenterX - 2.6 * CELL, exactCenterY + 1.35 * CELL, 1, 1, 0, 0.96, 1.2 * CELL, true);
        tryPlaceDecor('standing_brazier', exactCenterX + 2.6 * CELL, exactCenterY + 1.35 * CELL, 1, 1, 0, 0.96, 1.2 * CELL, true);
        break;
      }
    }
  }

  // ============================================================================
  // 2. 10 NON-REPEATING HANDCRAFTED ROOM BLUEPRINTS (Bag/Deck Shuffle)
  // ============================================================================
  const deck: RoomArchetype[] = [...ALL_ARCHETYPES];
  rng.shuffle(deck);
  const roomArchetypes: Record<string, RoomArchetype> = {};

  for (let ri = 0; ri < layout.regions.length; ri++) {
    const region = layout.regions[ri];
    const arch = deck[ri % deck.length];
    roomArchetypes[region.id] = arch;
    activeMood = ARCHETYPE_MOOD[arch];

    const rcx = Math.floor(region.x / CELL);
    const rcy = Math.floor(region.y / CELL);

    switch (arch) {
      // 1. GRAND SHRINE: T-carpet + North mosaic altar dais + twin braziers + 4 cathedral pillars
      case 'grand_shrine': {
        let altarY = rcy - 8;
        let altarPt: Point | null = null;
        for (const tryY of [rcy - 9, rcy - 6, rcy - 11, rcy - 2, rcy]) {
          altarPt = tryPlaceBlocking('occult_altar', rcx, tryY, 4, 3, 0, 1.08, undefined, 1);
          if (altarPt) { altarY = tryY; break; }
        }
        tryAddFloorZone('mosaic', rcx, altarY, 10, 7, 0);
        tryAddFloorZone('carpet', rcx, rcy + 4, 4, 14, 0);
        if (altarPt) {
          tryMirrorXList('standing_brazier', 'standing_brazier', rcx, altarY, [[4, 1], [4, 2], [5, 1]], 1, 1, 0, 0, 1.04, 0);
          tryPlaceDecor('urn_cluster', altarPt.x - 3.6 * CELL, altarPt.y - 1.8 * CELL, 2, 2, 0.4, 1.0, 1.8 * CELL, true);
          tryPlaceDecor('urn_cluster', altarPt.x + 3.6 * CELL, altarPt.y - 1.8 * CELL, 2, 2, -0.4, 1.0, 1.8 * CELL, true);
        }
        tryMirrorXList('pillar_intact', 'pillar_intact', rcx, rcy, [[7, -2], [8, -2], [6, -2], [7, -1], [9, -2]], 2, 2, 0, 0, 1.02, 1);
        const p2 = tryMirrorXList('pillar_intact', 'pillar_broken', rcx, rcy, [[7, 7], [8, 7], [6, 7], [8, 8], [7, 5]], 2, 2, 0, 0.5, 1.02, 1);
        if (p2) tryPlaceDecor('rubble_cluster', p2[1].x - 1.5 * CELL, p2[1].y + 1.3 * CELL, 2, 2, 0.8, 0.96, 1.6 * CELL, true);
        break;
      }

      // 2. GRAND COLONNADE HALL (North-South): long crimson avenue + 3 pairs of columns + 4 corner braziers
      case 'colonnade_ns': {
        tryAddFloorZone('carpet', rcx, rcy, 4, 22, 0);
        tryAddFloorZone('mosaic', rcx, rcy, 8, 8, 0);
        for (let i = 0; i < 3; i++) {
          const yOff = [-8, 0, 8][i];
          const kL: EnvPropKind = i === 1 ? 'pillar_broken' : 'pillar_intact';
          const kR: EnvPropKind = i === 2 ? 'pillar_broken' : 'pillar_intact';
          const p = tryMirrorXList(kL, kR, rcx, rcy, [[6, yOff], [7, yOff], [8, yOff], [6, yOff + 1], [9, yOff]], 2, 2, kL === 'pillar_broken' ? 0.6 : 0, kR === 'pillar_broken' ? -0.7 : 0, 1.02, 1);
          if (p) {
            if (kL === 'pillar_broken') tryPlaceDecor('rubble_cluster', p[0].x + 1.5 * CELL, p[0].y + 1.2 * CELL, 2, 2, 0.4, 0.95, 1.6 * CELL, true);
            if (kR === 'pillar_broken') tryPlaceDecor('rubble_cluster', p[1].x - 1.5 * CELL, p[1].y + 1.2 * CELL, 2, 2, -0.5, 0.95, 1.6 * CELL, true);
          }
        }
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, -10], [5, -10], [4, -9]], 1, 1, 0, 0, 1.0, 0);
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, 10], [5, 10], [4, 9]], 1, 1, 0, 0, 1.0, 0);
        break;
      }

      // 3. CROSSROADS PLAZA: "+" cross crimson carpets intersecting a glowing ritual seal + diagonal obelisk ring!
      case 'crossroads_plaza': {
        tryAddFloorZone('carpet', rcx, rcy, 4, 22, 0);
        tryAddFloorZone('carpet', rcx, rcy, 4, 22, Math.PI * 0.5);
        tryAddFloorZone('ritual_seal', rcx, rcy, 8, 8, 0);
        // Center hero obelisk (or keep glowing seal open if monster spawns at center!)
        tryPlaceBlocking('rune_obelisk', rcx, rcy, 2, 2, 0, 1.12, undefined, 1);
        // 4 symmetrical diagonal corner anchors framing the 4 quadrants
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[6, -6], [7, -6], [6, -7]], 1, 1, 0, 0, 1.04, 0);
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[6, 6], [7, 6], [6, 7]], 1, 1, 0, 0, 1.04, 0);
        tryMirrorXList('pillar_intact', 'pillar_intact', rcx, rcy, [[10, -10], [9, -9], [10, -8]], 2, 2, 0, 0, 1.0, 1);
        tryMirrorXList('pillar_intact', 'pillar_intact', rcx, rcy, [[10, 10], [9, 9], [10, 8]], 2, 2, 0, 0, 1.0, 1);
        break;
      }

      // 4. ROYAL CRYPT: long dark mosaic nave + 3 symmetrical pairs of sarcophagi + violet crypt obelisk
      case 'royal_crypt': {
        tryAddFloorZone('mosaic', rcx, rcy, 6, 20, 0);
        for (const tryY of [rcy - 9, rcy - 6, rcy - 3, rcy]) {
          if (tryPlaceBlocking('rune_obelisk', rcx, tryY, 2, 2, 0, 1.08, undefined, 1)) {
            tryMirrorXList('standing_brazier', 'standing_brazier', rcx, tryY, [[3, 1], [4, 1], [3, 2]], 1, 1, 0, 0, 1.0, 0);
            break;
          }
        }
        for (const yOff of [-6, 1, 8]) {
          const p = tryMirrorXList('sarcophagus', 'sarcophagus', rcx, rcy, [[8, yOff], [9, yOff], [10, yOff], [8, yOff + 1], [11, yOff]], 2, 3, Math.PI * 0.5, -Math.PI * 0.5, 1.02, 1);
          if (p && yOff === 1) {
            tryPlaceDecor('urn_cluster', p[0].x - 1.6 * CELL, p[0].y + 1.5 * CELL, 2, 2, 0.3, 0.96, 1.8 * CELL, true);
            tryPlaceDecor('urn_cluster', p[1].x + 1.6 * CELL, p[1].y + 1.5 * CELL, 2, 2, -0.3, 0.96, 1.8 * CELL, true);
          }
        }
        tryMirrorXList('iron_cage_post', 'iron_cage_post', rcx, rcy, [[11, 11], [10, 10], [12, 9]], 1, 1, 0.5, -2.6, 1.0, 1);
        break;
      }

      // 5. WAR BASTION: cracked stone staging square + twin fortified barricade+supply bastions
      case 'war_bastion': {
        tryAddFloorZone('cracked_stone', rcx, rcy, 14, 14, 0);
        tryAddFloorZone('mosaic', rcx, rcy, 6, 6, 0);
        const northBar = tryMirrorXList('low_barricade', 'low_barricade', rcx, rcy, [[7, -5], [8, -5], [6, -5], [7, -6], [9, -5]], 3, 1, 0, 0, 1.04, 1);
        if (northBar) {
          tryPlaceBlocking('supply_cluster', Math.floor(northBar[0].x / CELL), Math.floor(northBar[0].y / CELL) - 2, 2, 2, 0.18, 1.02, undefined, 0);
          tryPlaceBlocking('supply_cluster', Math.floor(northBar[1].x / CELL), Math.floor(northBar[1].y / CELL) - 2, 2, 2, -0.22, 1.02, undefined, 0);
          tryPlaceDecor('rubble_cluster', northBar[0].x + 2.0 * CELL, northBar[0].y + 0.6 * CELL, 2, 2, 0.5, 0.95, 1.6 * CELL, true);
          tryPlaceDecor('rubble_cluster', northBar[1].x - 2.0 * CELL, northBar[1].y + 0.6 * CELL, 2, 2, -0.5, 0.95, 1.6 * CELL, true);
        } else {
          tryMirrorXList('supply_cluster', 'supply_cluster', rcx, rcy, [[8, -7], [9, -6], [7, -8]], 2, 2, 0.18, -0.22, 1.02, 1);
        }
        const southBar = tryMirrorXList('low_barricade', 'low_barricade', rcx, rcy, [[7, 6], [8, 6], [6, 6], [7, 7], [9, 6]], 3, 1, Math.PI, Math.PI, 1.04, 1);
        if (southBar) {
          tryPlaceBlocking('supply_cluster', Math.floor(southBar[0].x / CELL), Math.floor(southBar[0].y / CELL) + 2, 2, 2, -0.3, 1.0, undefined, 0);
          tryPlaceBlocking('supply_cluster', Math.floor(southBar[1].x / CELL), Math.floor(southBar[1].y / CELL) + 2, 2, 2, 0.3, 1.0, undefined, 0);
        }
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, 0], [5, 0], [4, 1]], 1, 1, 0, 0, 1.02, 0);
        break;
      }

      // 6. EXECUTION YARD: stark cracked courtyard + central ritual seal + 4 tall iron cage gibbets + warm fire ring!
      case 'execution_yard': {
        tryAddFloorZone('cracked_stone', rcx, rcy, 16, 16, 0);
        tryAddFloorZone('ritual_seal', rcx, rcy, 6, 6, 0);
        // 4 ominous iron cage posts framing the courtyard
        tryMirrorXList('iron_cage_post', 'iron_cage_post', rcx, rcy, [[7, -7], [8, -7], [7, -6], [6, -8]], 1, 1, 0.7, -2.3, 1.06, 1);
        tryMirrorXList('iron_cage_post', 'iron_cage_post', rcx, rcy, [[7, 7], [8, 7], [7, 6], [6, 8]], 1, 1, -0.7, 2.3, 1.06, 1);
        // 4 braziers + outer tactical barricades on North/South perimeter
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, -4], [5, -5], [4, -5]], 1, 1, 0, 0, 1.04, 0);
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, 4], [5, 5], [4, 5]], 1, 1, 0, 0, 1.04, 0);
        tryPlaceBlocking('low_barricade', rcx, rcy - 11, 3, 1, 0, 1.04, undefined, 1);
        tryPlaceBlocking('low_barricade', rcx, rcy + 11, 3, 1, Math.PI, 1.04, undefined, 1);
        break;
      }

      // 7. COLLAPSED CLOISTER: freestanding ruined archway monument in center + shattered pillars + heavy rubble!
      case 'collapsed_cloister': {
        tryAddFloorZone('cracked_stone', rcx, rcy, 18, 12, 0);
        tryAddFloorZone('carpet', rcx, rcy, 3, 14, 0);
        // Freestanding ruined archway right through the center — dash right underneath it!
        const centerArchPiers: GridCell[] = [{ gx: -2, gy: 0 }, { gx: 2, gy: 0 }];
        tryPlaceBlocking('ruined_archway', rcx, rcy, 5, 2, 0, 1.06, centerArchPiers, 1);
        // 4 shattered columns with fallen drums & clustered rubble framing the ruins
        const ruins1 = tryMirrorXList('pillar_broken', 'pillar_broken', rcx, rcy, [[8, -7], [9, -7], [7, -8], [8, -6]], 2, 2, 0.5, -0.9, 1.04, 1);
        const ruins2 = tryMirrorXList('pillar_broken', 'pillar_broken', rcx, rcy, [[8, 7], [9, 7], [7, 8], [8, 6]], 2, 2, -1.2, 0.8, 1.04, 1);
        if (ruins1) {
          tryPlaceDecor('rubble_cluster', ruins1[0].x + 1.6 * CELL, ruins1[0].y + 1.4 * CELL, 2, 2, 0.3, 1.0, 1.6 * CELL, true);
          tryPlaceDecor('rubble_cluster', ruins1[1].x - 1.6 * CELL, ruins1[1].y + 1.4 * CELL, 2, 2, -0.6, 1.0, 1.6 * CELL, true);
        }
        if (ruins2) {
          tryPlaceDecor('rubble_cluster', ruins2[0].x + 1.6 * CELL, ruins2[0].y - 1.4 * CELL, 2, 2, 1.1, 1.0, 1.6 * CELL, true);
          tryPlaceDecor('rubble_cluster', ruins2[1].x - 1.6 * CELL, ruins2[1].y - 1.4 * CELL, 2, 2, -1.0, 1.0, 1.6 * CELL, true);
        }
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, 2], [5, 2]], 1, 1, 0, 0, 0.98, 0);
        break;
      }

      // 8. TWIN OBELISKS HALL (East-West Horizontal Promenade!): rotated 90° carpet + twin glowing West/East seals!
      case 'twin_obelisks_hall': {
        tryAddFloorZone('carpet', rcx, rcy, 4, 24, Math.PI * 0.5);
        tryAddFloorZone('ritual_seal', rcx - 8, rcy, 6, 6, 0);
        tryAddFloorZone('ritual_seal', rcx + 8, rcy, 6, 6, 0);
        // Twin towering Rune Obelisks anchoring the West & East glowing seals
        tryMirrorXList('rune_obelisk', 'rune_obelisk', rcx, rcy, [[8, 0], [9, 0], [7, 0], [8, -1], [8, 1]], 2, 2, 0, 0, 1.08, 1);
        // North & South horizontal colonnade framing (flipped 90° from Colonnade NS!)
        tryMirrorYList('pillar_intact', 'pillar_intact', rcx, rcy, [[-5, 7], [-6, 7], [-5, 8]], 2, 2, 0, 0, 1.02, 1);
        tryMirrorYList('pillar_intact', 'pillar_intact', rcx, rcy, [[5, 7], [6, 7], [5, 8]], 2, 2, 0, 0, 1.02, 1);
        tryMirrorYList('standing_brazier', 'standing_brazier', rcx, rcy, [[0, 6], [0, 7], [0, 5]], 1, 1, 0, 0, 1.02, 0);
        break;
      }

      // 9. RELIQUARY VAULT: twin mosaic side aisles + central carpet + treasure supply clusters + funerary urns!
      case 'reliquary_vault': {
        tryAddFloorZone('carpet', rcx, rcy, 3, 20, 0);
        tryAddFloorZone('mosaic', rcx - 8, rcy, 5, 16, 0);
        tryAddFloorZone('mosaic', rcx + 8, rcy, 5, 16, 0);
        // North vault reliquary shrine
        for (const tryY of [rcy - 9, rcy - 7, rcy - 11]) {
          if (tryPlaceBlocking('occult_altar', rcx, tryY, 4, 3, 0, 1.0, undefined, 1)) break;
        }
        // Symmetrical vault bays alternating supply_cluster & sarcophagus + urn clusters!
        const bay1 = tryMirrorXList('supply_cluster', 'supply_cluster', rcx, rcy, [[8, -5], [9, -5], [8, -4], [7, -6]], 2, 2, 0.15, -0.15, 1.04, 1);
        const bay2 = tryMirrorXList('sarcophagus', 'sarcophagus', rcx, rcy, [[8, 5], [9, 5], [8, 6], [10, 5]], 2, 3, Math.PI * 0.5, -Math.PI * 0.5, 1.0, 1);
        if (bay1) {
          tryPlaceDecor('urn_cluster', bay1[0].x, bay1[0].y + 2.2 * CELL, 2, 2, 0.4, 1.0, 1.6 * CELL, true);
          tryPlaceDecor('urn_cluster', bay1[1].x, bay1[1].y + 2.2 * CELL, 2, 2, -0.4, 1.0, 1.6 * CELL, true);
        }
        if (bay2) {
          tryPlaceDecor('urn_cluster', bay2[0].x, bay2[0].y - 2.4 * CELL, 2, 2, 1.2, 0.96, 1.6 * CELL, true);
          tryPlaceDecor('urn_cluster', bay2[1].x, bay2[1].y - 2.4 * CELL, 2, 2, -1.2, 0.96, 1.6 * CELL, true);
        }
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[4, 0], [5, 0], [4, -1]], 1, 1, 0, 0, 1.0, 0);
        break;
      }

      // 10. RITUAL AMPHITHEATER: giant 10x10 glowing ritual seal arena completely open in center + wide perimeter ring!
      case 'ritual_amphitheater': {
        tryAddFloorZone('mosaic', rcx, rcy, 14, 14, 0);
        tryAddFloorZone('ritual_seal', rcx, rcy, 10, 10, 0);
        // Wide open 14x14 combat ring surrounded by symmetrical outer obelisks, pillars & braziers!
        tryMirrorXList('rune_obelisk', 'rune_obelisk', rcx, rcy, [[10, -8], [11, -8], [9, -9], [10, -7]], 2, 2, 0, 0, 1.06, 1);
        tryMirrorXList('rune_obelisk', 'rune_obelisk', rcx, rcy, [[10, 8], [11, 8], [9, 9], [10, 7]], 2, 2, 0, 0, 1.06, 1);
        tryMirrorXList('standing_brazier', 'standing_brazier', rcx, rcy, [[11, 0], [10, 0], [12, 0]], 1, 1, 0, 0, 1.05, 0);
        tryMirrorYList('standing_brazier', 'standing_brazier', rcx, rcy, [[0, 10], [0, 11], [0, 9]], 1, 1, 0, 0, 1.05, 0);
        break;
      }
    }
  }

  // ============================================================================
  // 3. STATELY ARCHITECTURAL WALL RHYTHM (Clean spacing, zero wall spam!)
  // ============================================================================
  activeMood = 'torch_amber';
  for (let y = 2; y < h - 2; y++) {
    let runStart = -1;
    for (let x = 2; x <= w - 2; x++) {
      const isNorthEdge =
        x < w - 2 &&
        baseFloor[y * w + x] === 1 &&
        baseFloor[(y - 1) * w + x] === 0 &&
        baseFloor[(y + 1) * w + x] === 1;
      if (isNorthEdge) {
        if (runStart < 0) runStart = x;
      } else if (runStart >= 0) {
        const runLen = x - runStart;
        if (runLen >= 9) {
          for (let bx = runStart + 2; bx <= x - 3; bx += 9) {
            tryPlaceDecor('wall_buttress', (bx + 0.5) * CELL, (y + 0.42) * CELL, 2, 1, 0, 1.0, 2.5 * CELL);
            const bannerX = bx + 4.5;
            if (bannerX <= x - 2.5) {
              tryPlaceDecor('occult_banner', bannerX * CELL, (y + 0.12) * CELL, 1, 1, 0, 1.0, 2.0 * CELL);
            }
          }
        }
        runStart = -1;
      }
    }
  }

  for (let x = 2; x < w - 2; x++) {
    for (const side of [-1, 1] as const) {
      let runStart = -1;
      for (let y = 2; y <= h - 2; y++) {
        const isSideEdge =
          y < h - 2 &&
          baseFloor[y * w + x] === 1 &&
          baseFloor[y * w + (x + side)] === 0 &&
          baseFloor[y * w + (x - side)] === 1;
        if (isSideEdge) {
          if (runStart < 0) runStart = y;
        } else if (runStart >= 0) {
          const runLen = y - runStart;
          if (runLen >= 10) {
            const yaw = side === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
            const xOff = side === -1 ? 0.42 : 0.58;
            const bOff = side === -1 ? 0.12 : 0.88;
            for (let by = runStart + 3; by <= y - 3; by += 10) {
              tryPlaceDecor('wall_buttress', (x + xOff) * CELL, (by + 0.5) * CELL, 1, 2, yaw, 1.0, 2.6 * CELL);
              const bannerY = by + 5.0;
              if (bannerY <= y - 2.5) {
                tryPlaceDecor('occult_banner', (x + bOff) * CELL, bannerY * CELL, 1, 1, yaw, 1.0, 2.0 * CELL);
              }
            }
          }
          runStart = -1;
        }
      }
    }
  }

  // Concave wall corners & Boss Arena perimeter (ZERO blocking in Boss!)
  const cornerCells: { gx: number; gy: number; inBoss: boolean }[] = [];
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      if (baseFloor[y * w + x] !== 1) continue;
      const nW = baseFloor[(y - 1) * w + x] === 0;
      const sW = baseFloor[(y + 1) * w + x] === 0;
      const wW = baseFloor[y * w + (x - 1)] === 0;
      const eW = baseFloor[y * w + (x + 1)] === 0;
      if ((nW || sW) && (wW || eW)) {
        const ix = x + (wW ? 1 : -1);
        const iy = y + (nW ? 1 : -1);
        if (isFloor(open, w, h, ix, iy)) {
          cornerCells.push({ gx: ix, gy: iy, inBoss: isBossInteriorOnly(layout, ix, iy) });
        }
      }
    }
  }
  rng.shuffle(cornerCells);

  for (let i = 0; i < cornerCells.length; i++) {
    const c = cornerCells[i];
    const wx = (c.gx + 0.5) * CELL;
    const wy = (c.gy + 0.5) * CELL;
    const yaw = randFloat() * Math.PI * 2;
    if (c.inBoss) {
      activeMood = 'sanctum_cyan';
      const roll = randFloat();
      const kind: EnvPropKind = roll < 0.45 ? 'rune_obelisk' : roll < 0.8 ? 'standing_brazier' : 'urn_cluster';
      tryPlaceDecor(kind, wx, wy, 2, 2, yaw, 1.04, 4.5 * CELL);
    } else {
      activeMood = 'torch_amber';
      const kind: EnvPropKind = randFloat() < 0.5 ? 'urn_cluster' : 'rubble_cluster';
      tryPlaceDecor(kind, wx, wy, 2, 2, yaw, 0.96, 5.5 * CELL);
    }
  }

  // Boss Arena grand central glowing ritual seal + outer mosaic border (non-blocking!)
  const bossGx = Math.floor(layout.boss.x / CELL);
  const bossGy = Math.floor(layout.boss.y / CELL);
  tryAddFloorZone('mosaic', bossGx, bossGy, 12, 12, 0);
  tryAddFloorZone('ritual_seal', bossGx, bossGy, 8, 8, 0);

  return { props, blockingCells, floorZones, roomArchetypes };
}
