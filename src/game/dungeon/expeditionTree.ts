import type { BossProfileId } from './bossProfile.js';
import { rollTreeModifiers } from './expeditionModifiers.js';
import { WorldRandom, streamSeed } from './random.js';
import type { Modifier } from './roster.js';

const NORMAL_BOSSES = ['warden', 'archer', 'binder'] as const satisfies readonly BossProfileId[];
const TOTAL_DEPTHS = 9;

export type ExpeditionNode = Readonly<{
  nodeId: string;
  depth: number;
  col: number;
  mapSeed: number;
  bossProfile: BossProfileId;
  parents: readonly string[];
  children: readonly string[];
  modifiers: readonly Modifier[];
}>;

export type ExpeditionEdge = Readonly<{
  from: string;
  to: string;
}>;

export type ExpeditionTree = Readonly<{
  expeditionSeed: number;
  rewardSeed: number;
  nodes: readonly ExpeditionNode[];
  layers: readonly (readonly ExpeditionNode[])[];
  edges: readonly ExpeditionEdge[];
  nodesById: Readonly<Record<string, ExpeditionNode>>;
}>;

type MutableNode = {
  nodeId: string;
  depth: number;
  col: number;
  mapSeed: number;
  bossProfile: BossProfileId;
  parents: string[];
  children: string[];
  modifiers: Modifier[];
};

export function generateExpeditionTree(expeditionSeed: number): ExpeditionTree {
  if (!Number.isInteger(expeditionSeed) || expeditionSeed < 1 || expeditionSeed > 0xffffffff) {
    throw new RangeError(`Invalid expeditionSeed: ${expeditionSeed}`);
  }

  const shapeRng = new WorldRandom(streamSeed(expeditionSeed, 'p5-v1/tree/shape'));
  const bossRng = new WorldRandom(streamSeed(expeditionSeed, 'p5-v1/tree/boss'));
  const modsRng = new WorldRandom(streamSeed(expeditionSeed, 'p5-v1/tree/mods'));
  const rewardSeed = new WorldRandom(streamSeed(expeditionSeed, 'p5-v1/reward')).integer(1, 0xffffffff);

  // 1. Node counts per depth (K-X §2.1).
  const mutableLayers: MutableNode[][] = [];
  const byId = new Map<string, MutableNode>();

  for (let depth = 1; depth <= TOTAL_DEPTHS; depth++) {
    const count = depth === 1 ? 3 : depth === TOTAL_DEPTHS ? 1 : shapeRng.integer(2, 3);
    const layer: MutableNode[] = [];
    for (let col = 0; col < count; col++) {
      const nodeId = `d${depth}-${col}`;
      const mapSeed = new WorldRandom(streamSeed(expeditionSeed, `p5-v1/map/${nodeId}`)).integer(1, 0xffffffff);
      const node: MutableNode = {
        nodeId,
        depth,
        col,
        mapSeed,
        bossProfile: depth === TOTAL_DEPTHS ? 'regent' : 'warden',
        parents: [],
        children: [],
        modifiers: [],
      };
      layer.push(node);
      byId.set(nodeId, node);
    }
    mutableLayers.push(layer);
  }

  // 2. Planar edges with inDegree <= 2 for depths 2..8 (K-X §2.1 #3).
  const edges: ExpeditionEdge[] = [];
  const connect = (from: MutableNode, to: MutableNode) => {
    if (!from.children.includes(to.nodeId)) from.children.push(to.nodeId);
    if (!to.parents.includes(from.nodeId)) to.parents.push(from.nodeId);
    edges.push({ from: from.nodeId, to: to.nodeId });
  };

  for (let depth = 1; depth < TOTAL_DEPTHS; depth++) {
    const cur = mutableLayers[depth - 1];
    const nxt = mutableLayers[depth];
    const m = cur.length;
    const n = nxt.length;

    if (depth === 8) {
      for (const u of cur) connect(u, nxt[0]);
      continue;
    }

    if (m === n) {
      for (let i = 0; i < m; i++) connect(cur[i], nxt[i]);
      for (let i = 0; i < m - 1; i++) {
        const canAddBack = nxt[i].parents.length < 2;
        const mode = canAddBack ? shapeRng.integer(0, 2) : shapeRng.integer(0, 1);
        if (mode === 1) connect(cur[i], nxt[i + 1]);
        else if (mode === 2) connect(cur[i + 1], nxt[i]);
      }
    } else if (m < n) {
      // 2 -> 3
      connect(cur[0], nxt[0]);
      connect(cur[1], nxt[2]);
      const mid = shapeRng.integer(0, 2);
      if (mid === 0 || mid === 2) connect(cur[0], nxt[1]);
      if (mid === 1 || mid === 2) connect(cur[1], nxt[1]);
    } else {
      // 3 -> 2
      connect(cur[0], nxt[0]);
      connect(cur[2], nxt[1]);
      const mid = shapeRng.integer(0, 2);
      if (mid === 0 || mid === 2) connect(cur[1], nxt[0]);
      if (mid === 1 || mid === 2) connect(cur[1], nxt[1]);
    }
  }

  // 3. Boss assignment without adjacent repeats (K-X §2.2).
  const depth1Bosses = bossRng.shuffle([...NORMAL_BOSSES]);
  for (let i = 0; i < mutableLayers[0].length; i++) {
    mutableLayers[0][i].bossProfile = depth1Bosses[i];
  }

  for (let depth = 2; depth <= 8; depth++) {
    for (const node of mutableLayers[depth - 1]) {
      const forbidden = new Set(node.parents.map(pid => byId.get(pid)!.bossProfile));
      const candidates = NORMAL_BOSSES.filter(boss => !forbidden.has(boss));
      node.bossProfile = candidates[bossRng.integer(0, candidates.length - 1)];
    }
  }
  mutableLayers[8][0].bossProfile = 'regent';

  // 4. Roll 22 modifiers with DP +0 filter and depth 1 buff guarantee (K-X §3.1–3.2).
  const rolledMods = rollTreeModifiers(mutableLayers, modsRng);
  for (const node of byId.values()) {
    node.modifiers = rolledMods.get(node.nodeId) ?? [];
  }

  // Freeze into plain JSON-serializable structures.
  const layers: ExpeditionNode[][] = mutableLayers.map(layer =>
    layer.map(node => ({
      nodeId: node.nodeId,
      depth: node.depth,
      col: node.col,
      mapSeed: node.mapSeed,
      bossProfile: node.bossProfile,
      parents: [...node.parents],
      children: [...node.children],
      modifiers: [...node.modifiers],
    })),
  );
  const nodes: ExpeditionNode[] = layers.flat();
  const nodesById: Record<string, ExpeditionNode> = {};
  for (const node of nodes) nodesById[node.nodeId] = node;

  return {
    expeditionSeed,
    rewardSeed,
    nodes,
    layers,
    edges,
    nodesById,
  };
}

export function getSelectableNodes(tree: ExpeditionTree, selectedPath: readonly string[]): ExpeditionNode[] {
  if (selectedPath.length === 0) return [...(tree.layers[0] ?? [])];
  const lastNode = tree.nodesById[selectedPath[selectedPath.length - 1]];
  if (!lastNode) return [];
  return lastNode.children
    .map(id => tree.nodesById[id])
    .filter((node): node is ExpeditionNode => Boolean(node));
}

export function getReachableNodes(tree: ExpeditionTree, selectedPath: readonly string[]): ExpeditionNode[] {
  if (selectedPath.length === 0) return [...tree.nodes];
  const startNode = tree.nodesById[selectedPath[selectedPath.length - 1]];
  if (!startNode) return [];
  const visited = new Set<string>();
  const queue = [...startNode.children];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    const node = tree.nodesById[id];
    if (!node) continue;
    visited.add(id);
    for (const childId of node.children) {
      if (!visited.has(childId)) queue.push(childId);
    }
  }
  return tree.nodes.filter(node => visited.has(node.nodeId));
}

export function getLockedSiblingNodes(tree: ExpeditionTree, selectedPath: readonly string[]): ExpeditionNode[] {
  const locked: ExpeditionNode[] = [];
  for (const selectedId of selectedPath) {
    const selected = tree.nodesById[selectedId];
    if (!selected) continue;
    const layer = tree.layers[selected.depth - 1];
    if (!layer) continue;
    for (const node of layer) {
      if (node.nodeId !== selectedId) locked.push(node);
    }
  }
  return locked;
}

export function collectPathModifiers(tree: ExpeditionTree, pathNodeIds: readonly string[]): Modifier[] {
  const modifiers: Modifier[] = [];
  for (const nodeId of pathNodeIds) {
    const node = tree.nodesById[nodeId];
    if (node) modifiers.push(...node.modifiers);
  }
  return modifiers;
}
