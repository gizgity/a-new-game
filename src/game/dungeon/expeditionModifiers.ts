import {
  EXPEDITION_MODIFIERS,
  EXPEDITION_MODIFIER_IDS,
  FORBIDDEN_NODE_TRIPLE,
  getExpeditionTier,
  type ExpeditionModifierId,
  type ExpeditionModifierKind,
} from '../config/dungeonExpedition.js';
import { WorldRandom, hashSeed } from './random.js';
import { normalizedModifiers, type Modifier } from './roster.js';

const EPS = 1e-9;

export type ModifierTotals = Partial<Record<ExpeditionModifierId, number>>;

export type ModifierPreview = Readonly<{
  modifier: Modifier;
  id: ExpeditionModifierId;
  kind: ExpeditionModifierKind;
  rawValue: number;
  beforeCapped: number;
  afterCapped: number;
  effectiveDelta: number;
  cappedOut: boolean;
}>;

export function isExpeditionModifierId(id: string): id is ExpeditionModifierId {
  return Object.hasOwn(EXPEDITION_MODIFIERS, id);
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function modifierValue(mod: Modifier): number {
  return mod.numerator / mod.denominator;
}

function rollSingleModifier(id: ExpeditionModifierId, depth: number, rng: WorldRandom): Modifier {
  const spec = EXPEDITION_MODIFIERS[id];
  if (spec.discrete) return { id, depth, numerator: 1, denominator: 1 };
  const tier = getExpeditionTier(depth);
  const raw = rng.integer(spec.low, spec.high);
  const numerator = raw * tier.scale;
  const divisor = gcd(numerator, 100);
  return { id, depth, numerator: numerator / divisor, denominator: 100 / divisor };
}

function wouldCompleteForbiddenTriple(chosen: ReadonlySet<ExpeditionModifierId>, candidate: ExpeditionModifierId): boolean {
  if (!FORBIDDEN_NODE_TRIPLE.includes(candidate as (typeof FORBIDDEN_NODE_TRIPLE)[number])) return false;
  let present = 0;
  for (const id of FORBIDDEN_NODE_TRIPLE) {
    if (chosen.has(id)) present++;
  }
  return present >= 2;
}

/**
 * Roll 1..maxMods non-duplicate modifiers for one node, filtering out modifiers
 * guaranteed to yield +0 on every path (`minIncoming >= cap`) and blocking the
 * D04+D05+D12 triple on the same node.
 */
export function rollNodeModifiers(
  depth: number,
  minIncoming: ModifierTotals,
  rng: WorldRandom,
): Modifier[] {
  const tier = getExpeditionTier(depth);
  const count = rng.integer(tier.minMods, tier.maxMods);
  const mods: Modifier[] = [];
  const chosen = new Set<ExpeditionModifierId>();

  const candidates = (kind: ExpeditionModifierKind) =>
    EXPEDITION_MODIFIER_IDS.filter(id => {
      const spec = EXPEDITION_MODIFIERS[id];
      if (spec.kind !== kind || depth < spec.minDepth || chosen.has(id)) return false;
      if ((minIncoming[id] ?? 0) >= spec.cap - EPS) return false;
      if (wouldCompleteForbiddenTriple(chosen, id)) return false;
      return true;
    });

  for (let slot = 0; slot < count; slot++) {
    const wantBuff = rng.integer(1, 100) <= tier.buffProb;
    const primary = candidates(wantBuff ? 'buff' : 'debuff');
    const pool = primary.length > 0 ? primary : candidates(wantBuff ? 'debuff' : 'buff');
    if (pool.length === 0) break;
    const picked = pool[rng.integer(0, pool.length - 1)];
    chosen.add(picked);
    mods.push(rollSingleModifier(picked, depth, rng));
  }

  return mods;
}

export type TreeModifierNodeInput = Readonly<{
  nodeId: string;
  depth: number;
  parents: readonly string[];
}>;

/**
 * Roll modifiers for all layers 1..9 of an expedition DAG using DP `minIncoming`
 * and guaranteeing at least one buff node on depth 1.
 */
export function rollTreeModifiers(
  layers: readonly (readonly TreeModifierNodeInput[])[],
  rng: WorldRandom,
): Map<string, Modifier[]> {
  const result = new Map<string, Modifier[]>();
  const minIncomingByNode = new Map<string, ModifierTotals>();

  const ownValue = (nodeId: string, modId: ExpeditionModifierId): number => {
    const mods = result.get(nodeId);
    if (!mods) return 0;
    const found = mods.find(m => m.id === modId);
    return found ? modifierValue(found) : 0;
  };

  for (let layerIdx = 0; layerIdx < layers.length; layerIdx++) {
    const layer = layers[layerIdx];
    const depth = layerIdx + 1;

    for (const node of layer) {
      const minIncoming: ModifierTotals = {};
      if (depth > 1 && node.parents.length > 0) {
        for (const id of EXPEDITION_MODIFIER_IDS) {
          let best = Infinity;
          for (const parentId of node.parents) {
            const parentIncoming = minIncomingByNode.get(parentId)?.[id] ?? 0;
            const total = parentIncoming + ownValue(parentId, id);
            if (total < best) best = total;
          }
          if (best > 0 && Number.isFinite(best)) {
            minIncoming[id] = best;
          }
        }
      }
      minIncomingByNode.set(node.nodeId, minIncoming);
      result.set(node.nodeId, rollNodeModifiers(depth, minIncoming, rng));
    }

    if (depth === 1 && layer.length > 0) {
      const hasBuff = layer.some(node =>
        (result.get(node.nodeId) ?? []).some(m => isExpeditionModifierId(m.id) && EXPEDITION_MODIFIERS[m.id].kind === 'buff'),
      );
      if (!hasBuff) {
        const target = layer[rng.integer(0, layer.length - 1)];
        const buffPool = EXPEDITION_MODIFIER_IDS.filter(id => {
          const spec = EXPEDITION_MODIFIERS[id];
          return spec.kind === 'buff' && spec.minDepth <= 1;
        });
        const buffId = buffPool[rng.integer(0, buffPool.length - 1)];
        result.set(target.nodeId, [rollSingleModifier(buffId, 1, rng)]);
      }
    }
  }

  return result;
}

export function computeModifierTotals(modifiers: readonly Modifier[]): ModifierTotals {
  const totals: ModifierTotals = {};
  for (const mod of modifiers) {
    if (!isExpeditionModifierId(mod.id)) continue;
    totals[mod.id] = (totals[mod.id] ?? 0) + modifierValue(mod);
  }
  return totals;
}

export function previewNodeModifiers(
  currentTotals: ModifierTotals,
  nodeModifiers: readonly Modifier[],
): ModifierPreview[] {
  const running: ModifierTotals = { ...currentTotals };
  return nodeModifiers.map(modifier => {
    if (!isExpeditionModifierId(modifier.id)) {
      throw new RangeError(`Unknown modifier id: ${modifier.id}`);
    }
    const id = modifier.id;
    const spec = EXPEDITION_MODIFIERS[id];
    const rawValue = modifierValue(modifier);
    const prev = running[id] ?? 0;
    const beforeCapped = Math.min(prev, spec.cap);
    const afterCapped = Math.min(prev + rawValue, spec.cap);
    const rawDelta = afterCapped - beforeCapped;
    const effectiveDelta = Math.abs(rawDelta) <= EPS ? 0 : rawDelta;
    running[id] = prev + rawValue;
    return {
      modifier,
      id,
      kind: spec.kind,
      rawValue,
      beforeCapped,
      afterCapped,
      effectiveDelta,
      cappedOut: effectiveDelta === 0,
    };
  });
}

export function formatModifierValue(numerator: number, denominator: number): string {
  const rounded = Math.round((numerator / denominator) * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function computeModifierSnapshotId(modifiers: readonly Modifier[]): string {
  return 'm1:' + hashSeed(JSON.stringify(normalizedModifiers(modifiers))).toString(16).padStart(8, '0');
}
