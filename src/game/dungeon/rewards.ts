import { DUNGEON_AUX, DUNGEON_MAIN } from '../config/dungeonActions.js';
import { DUNGEON_BUILD, DUNGEON_EFFECTS, DUNGEON_REWARDS, DUNGEON_SUPPORT, LEGACY_INITIAL_SUPPORT_IDS, type SkillId, type SupportId } from '../config/dungeonResolution.js';
import type { DungeonBuild, DungeonBuildContext } from './build.js';
import { WorldRandom, streamSeed } from './random.js';
import { supportsDungeonSkill } from './skillStats.js';

type RewardId = SkillId | SupportId;
type RewardKind = 'mid' | 'boss';
type NodeIdentity = Readonly<{ runId: string; nodeId: string }>;

export type DungeonRewardRun = Readonly<{
  schemaVersion: 1;
  runId: string;
  rewardSeed: number;
  catalog: Readonly<{ actives: readonly SkillId[]; supports: readonly SupportId[] }>;
}>;
export type DungeonPendingReward = Readonly<NodeIdentity & {
  depth: number;
  kind: RewardKind;
  claimId: string;
  offers: readonly RewardId[];
}>;
export type DungeonRewardReceipt = Readonly<{ claimId: string; selectedId: RewardId; resultBuildRev: number }>;
export type DungeonRewardState = Readonly<NodeIdentity & {
  depth: number;
  build: DungeonBuild;
  pending: DungeonPendingReward | null;
  receipts: Readonly<Partial<Record<RewardKind, DungeonRewardReceipt>>>;
}>;
export type DungeonRewardTrigger = NodeIdentity & Readonly<
  { kind: 'mid' } | { kind: 'boss'; playerAlive: boolean }
>;
export type DungeonRewardCommand = Readonly<NodeIdentity & {
  token: string;
  window: 'draft' | 'postBoss';
  expectedBuildRev: number;
  claimId: string;
  selectedId: RewardId;
}>;

type StarterResult = Readonly<{ ok: true; build: DungeonBuild } | { ok: false; reason: 'invalid-reward-run' }>;
type TriggerResult = Readonly<
  | { ok: true; outcome: 'pending'; changed: boolean; state: DungeonRewardState; pending: DungeonPendingReward }
  | { ok: true; outcome: 'claimed'; changed: false; state: DungeonRewardState; receipt: DungeonRewardReceipt }
  | { ok: true; outcome: 'skipped'; changed: false; state: DungeonRewardState; reason: 'final-boss' | 'defeat' }
  | { ok: false; state: DungeonRewardState; reason: 'wrong-node' | 'invalid-reward-run' | 'invalid-node' |
      'other-pending' | 'boss-claimed' | 'empty-pool' }
>;
type ClaimResult = Readonly<
  | { ok: true; changed: boolean; state: DungeonRewardState; receipt: DungeonRewardReceipt }
  | { ok: false; state: DungeonRewardState; reason: 'wrong-session' | 'wrong-claim' | 'already-claimed' |
      'wrong-window' | 'stale-revision' | 'not-offered' | 'already-owned' }
>;

function validRewardRun({ schemaVersion, runId, rewardSeed, catalog }: DungeonRewardRun): boolean {
  if (schemaVersion !== 1 || typeof runId !== 'string' || !runId || !Number.isInteger(rewardSeed) || rewardSeed < 0 || rewardSeed > 0xffffffff ||
    !Array.isArray(catalog?.actives) || !Array.isArray(catalog?.supports)) return false;
  const { actives, supports } = catalog;
  return new Set(actives).size === actives.length && new Set(supports).size === supports.length &&
    actives.every(id => Object.hasOwn(DUNGEON_EFFECTS, id)) && supports.every(id => Object.hasOwn(DUNGEON_SUPPORT, id)) &&
    DUNGEON_REWARDS.initialActives.every(id => actives.includes(id)) &&
    LEGACY_INITIAL_SUPPORT_IDS.every(id => supports.includes(id));
}

/** Called at run creation. On reload, restore the saved build instead. */
export function rollDungeonStarter(run: DungeonRewardRun): StarterResult {
  if (!validRewardRun(run)) return { ok: false, reason: 'invalid-reward-run' };
  const random = new WorldRandom(streamSeed(run.rewardSeed, 'p3-v1/starter'));
  const actives = [...run.catalog.actives].sort();
  const mains = actives.filter(id => Object.hasOwn(DUNGEON_MAIN, id));
  const auxiliaries = actives.filter(id => Object.hasOwn(DUNGEON_AUX, id));
  const main = mains[random.integer(0, mains.length - 1)];
  const sub = auxiliaries[random.integer(0, auxiliaries.length - 1)];
  const supports = run.catalog.supports.filter(id => supportsDungeonSkill(main, id)).sort();
  const supportId = supports[random.integer(0, supports.length - 1)];
  const starterId = JSON.stringify([run.runId, 'starter']);
  return { ok: true, build: {
    buildRev: 0,
    ownedActives: [main, sub],
    copies: [{ copyId: JSON.stringify([starterId, supportId]), supportId, location: { slotId: 'main', socketIndex: 0 }, level: 1 }],
    slots: [
      { slotId: 'main', activeId: main, level: 1 },
      { slotId: 'sub1', activeId: sub, level: 1 },
      { slotId: 'sub2', activeId: null, level: 1 },
    ],
    shards: 0,
  } };
}

export function sampleDungeonOffers(random: WorldRandom, activePool: readonly SkillId[], supportPool: readonly SupportId[],
  preferAux: boolean): readonly RewardId[] {
  const actives = random.shuffle([...activePool].sort());
  const supports = random.shuffle([...supportPool].sort());
  const auxIndex = preferAux ? actives.findIndex(id => Object.hasOwn(DUNGEON_AUX, id)) : -1;
  const chosenActive = actives.splice(Math.max(auxIndex, 0), 1);
  const offers = [...supports.splice(0, 2), ...chosenActive, ...supports, ...actives].slice(0, 3);
  return Object.freeze(random.shuffle(offers));
}

export function triggerDungeonReward(run: DungeonRewardRun, state: DungeonRewardState, event: DungeonRewardTrigger): TriggerResult {
  const { kind } = event;
  const { runId, nodeId, depth, build } = state;
  if (event.runId !== runId || event.nodeId !== nodeId || run.runId !== runId) return { ok: false, reason: 'wrong-node', state };
  if (!nodeId || nodeId.includes('/') || !Number.isInteger(depth) || depth < 1 || depth > DUNGEON_REWARDS.finalDepth) {
    return { ok: false, reason: 'invalid-node', state };
  }
  if (kind === 'boss') {
    if (!event.playerAlive) return { ok: true, outcome: 'skipped', changed: false, reason: 'defeat', state };
    if (depth === DUNGEON_REWARDS.finalDepth) return { ok: true, outcome: 'skipped', changed: false, reason: 'final-boss', state };
  }

  const receipt = state.receipts[kind];
  if (receipt) return { ok: true, outcome: 'claimed', changed: false, receipt, state };
  if (state.pending?.kind === kind) return { ok: true, outcome: 'pending', changed: false, pending: state.pending, state };
  if (state.pending) return { ok: false, reason: 'other-pending', state };
  if (state.receipts.boss) return { ok: false, reason: 'boss-claimed', state };
  if (!validRewardRun(run)) return { ok: false, reason: 'invalid-reward-run', state };

  const random = new WorldRandom(streamSeed(run.rewardSeed, `p3-v1/${nodeId}/${kind}`));
  const actives = run.catalog.actives.filter(id => !build.ownedActives.includes(id));
  const supports = run.catalog.supports.filter(id => build.ownedActives.some(active => supportsDungeonSkill(active, id)));
  const preferAux = kind === 'boss' && depth === 1 && build.slots.some(slot => slot.slotId === 'sub2' && slot.activeId === null);
  const offers = sampleDungeonOffers(random, actives, supports, preferAux);
  if (!offers.length) return { ok: false, reason: 'empty-pool', state };
  const pending = Object.freeze({ runId, nodeId, depth, kind, claimId: JSON.stringify([runId, nodeId, kind]), offers });
  // A Boss checkpoint keeps the build earned in the node and ends the mid claim's lifetime.
  const receipts = kind === 'boss' ? {} : state.receipts;
  return { ok: true, outcome: 'pending', changed: true, pending, state: { ...state, pending, receipts } };
}

/** The owner serializes commands with build edits. At a checkpoint, persist the
 * returned state before publishing it; a failed write leaves the input pending. */
export function claimDungeonReward(state: DungeonRewardState, context: DungeonBuildContext,
  command: DungeonRewardCommand): ClaimResult {
  const reject = (reason: Extract<ClaimResult, { ok: false }>['reason']): ClaimResult => ({ ok: false, reason, state });
  if (command.token !== context.token || command.runId !== context.runId || command.nodeId !== context.nodeId ||
    command.runId !== state.runId || command.nodeId !== state.nodeId) return reject('wrong-session');

  const { claimId, selectedId } = command;
  const prior = Object.values(state.receipts).find(receipt => receipt.claimId === claimId);
  if (prior) {
    if (prior.selectedId !== selectedId) return reject('already-claimed');
    return { ok: true, changed: false, receipt: prior, state };
  }

  const { pending, build } = state;
  if (!pending || pending.claimId !== claimId || pending.runId !== state.runId || pending.nodeId !== state.nodeId) {
    return reject('wrong-claim');
  }
  const window = pending.kind === 'mid' ? 'draft' : 'postBoss';
  if (command.window !== window || context.window !== window) return reject('wrong-window');
  if (command.expectedBuildRev !== build.buildRev) return reject('stale-revision');
  if (!pending.offers.includes(selectedId)) return reject('not-offered');

  const buildRev = build.buildRev + 1;
  const bonusShards = pending.kind === 'mid' ? DUNGEON_BUILD.midClearShards : 0;
  const nextShards = build.shards + bonusShards;
  let nextBuild: DungeonBuild;
  if (isSupport(selectedId)) {
    const copyId = JSON.stringify([claimId, selectedId]);
    if (build.copies.some(copy => copy.copyId === copyId)) return reject('already-owned');
    nextBuild = {
      ...build, buildRev, shards: nextShards,
      copies: [...build.copies, { copyId, supportId: selectedId, location: 'bag', level: 1 }],
    };
  } else {
    if (build.ownedActives.includes(selectedId)) return reject('already-owned');
    nextBuild = { ...build, buildRev, shards: nextShards, ownedActives: [...build.ownedActives, selectedId] };
  }
  const receipt = { claimId, selectedId, resultBuildRev: buildRev };
  return { ok: true, changed: true, receipt, state: {
    ...state, build: nextBuild, pending: null, receipts: { ...state.receipts, [pending.kind]: receipt },
  } };
}

function isSupport(id: RewardId): id is SupportId {
  return Object.hasOwn(DUNGEON_SUPPORT, id);
}
