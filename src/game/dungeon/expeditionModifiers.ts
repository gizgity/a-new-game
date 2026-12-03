import {
  EXPEDITION_MODIFIERS,
  EXPEDITION_MODIFIER_IDS,
  EXPEDITION_NODE_QUOTAS,
  FORBIDDEN_NODE_TRIPLE,
  getExpeditionTier,
  type ExpeditionModifierId,
  type ExpeditionModifierKind,
  type ExpeditionNodeQuota,
  type ExpeditionNodeRisk,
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

export type NodeModifierSummary = Readonly<{
  risk: ExpeditionNodeRisk;
  buffs: number;
  debuffs: number;
}>;

export function classifyNodeModifiers(depth: number, modifiers: readonly Modifier[]): NodeModifierSummary {
  let buffs = 0;
  let debuffs = 0;
  for (const mod of modifiers) {
    if (!isExpeditionModifierId(mod.id)) continue;
    if (EXPEDITION_MODIFIERS[mod.id].kind === 'buff') buffs++;
    else debuffs++;
  }
  let risk: ExpeditionNodeRisk;
  if (depth === 9 || debuffs > buffs) risk = 'climax';
  else if (debuffs === 0) risk = 'opener';
  else if (buffs >= 2 && debuffs >= 2) risk = 'highStakes';
  else risk = 'balanced';
  return { risk, buffs, debuffs };
}

/**
 * Roll non-duplicate modifiers for one node matching its Risk-Reward quota
 * (Buffs first, then Debuffs), filtering out modifiers guaranteed to yield +0
 * on every path (`minIncoming >= cap`) and blocking the D04+D05+D12 triple.
 */
export function rollNodeModifiers(
  depth: number,
  minIncoming: ModifierTotals,
  rng: WorldRandom,
  quota: ExpeditionNodeQuota = depth === 1
    ? EXPEDITION_NODE_QUOTAS.opener
    : depth === 9
      ? EXPEDITION_NODE_QUOTAS.climax
      : EXPEDITION_NODE_QUOTAS.balanced,
  preferredExclude?: ReadonlySet<ExpeditionModifierId>,
): Modifier[] {
  const mods: Modifier[] = [];
  const chosen = new Set<ExpeditionModifierId>();

  const candidates = (kind: ExpeditionModifierKind, applyExclude: boolean) =>
    EXPEDITION_MODIFIER_IDS.filter(id => {
      const spec = EXPEDITION_MODIFIERS[id];
      if (spec.kind !== kind || depth < spec.minDepth || chosen.has(id)) return false;
      if (applyExclude && preferredExclude?.has(id)) return false;
      if ((minIncoming[id] ?? 0) >= spec.cap - EPS) return false;
      if (wouldCompleteForbiddenTriple(chosen, id)) return false;
      return true;
    });

  const pickKind = (kind: ExpeditionModifierKind, targetCount: number) => {
    for (let slot = 0; slot < targetCount; slot++) {
      let pool = candidates(kind, true);
      if (pool.length === 0 && preferredExclude && preferredExclude.size > 0) {
        pool = candidates(kind, false);
      }
      if (pool.length === 0) break;
      const picked = pool[rng.integer(0, pool.length - 1)];
      chosen.add(picked);
      mods.push(rollSingleModifier(picked, depth, rng));
    }
  };

  pickKind('buff', quota.buffs);
  pickKind('debuff', quota.debuffs);
  return mods;
}

export type TreeModifierNodeInput = Readonly<{
  nodeId: string;
  depth: number;
  parents: readonly string[];
}>;

/**
 * Roll Risk-Reward modifiers for all layers 1..9 of an expedition DAG:
 * - Depth 1: 3 distinct Buff openers (1B+0D).
 * - Depth 2: Balanced tradeoff on every node (1B+1D).
 * - Depth 3..8: Shuffled mix guaranteed to include >=1 Balanced (1B+1D) and >=1 High-Stakes (2B+2D) per layer.
 * - Depth 9: Climax final boss node (1B+2D).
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

    let layerQuotas: ExpeditionNodeQuota[];
    if (depth === 1) {
      layerQuotas = layer.map(() => EXPEDITION_NODE_QUOTAS.opener);
    } else if (depth === 2) {
      layerQuotas = layer.map(() => EXPEDITION_NODE_QUOTAS.balanced);
    } else if (depth === 9) {
      layerQuotas = layer.map(() => EXPEDITION_NODE_QUOTAS.climax);
    } else if (layer.length === 1) {
      layerQuotas = [EXPEDITION_NODE_QUOTAS.balanced];
    } else {
      const quotas: ExpeditionNodeQuota[] = [
        EXPEDITION_NODE_QUOTAS.balanced,
        EXPEDITION_NODE_QUOTAS.highStakes,
      ];
      for (let extra = 2; extra < layer.length; extra++) {
        quotas.push(
          rng.integer(0, 1) === 0 ? EXPEDITION_NODE_QUOTAS.balanced : EXPEDITION_NODE_QUOTAS.highStakes,
        );
      }
      layerQuotas = rng.shuffle(quotas);
    }

    const usedDepth1Buffs = depth === 1 ? new Set<ExpeditionModifierId>() : undefined;

    for (let i = 0; i < layer.length; i++) {
      const node = layer[i];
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
      const rolled = rollNodeModifiers(depth, minIncoming, rng, layerQuotas[i], usedDepth1Buffs);
      if (usedDepth1Buffs) {
        for (const mod of rolled) {
          if (isExpeditionModifierId(mod.id)) usedDepth1Buffs.add(mod.id);
        }
      }
      result.set(node.nodeId, rolled);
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
