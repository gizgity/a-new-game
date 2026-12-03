import {
  BASE_BOSS_POINTS,
  BASE_CLEAR_BONUS,
  HIGH_STAKES_BOSS_BONUS_SHARDS,
  INITIAL_ACTIVE_IDS,
  INITIAL_SUPPORT_IDS,
  rollBossShardReward,
} from '../config/dungeonExpedition.js';
import type { SkillId, SupportId } from '../config/dungeonResolution.js';
import { checkBossEntry, type BossEntryVerdict } from './bossEntry.js';
import type { BossProfileId } from './bossProfile.js';
import {
  editDungeonBuild,
  type DungeonBuild,
  type DungeonBuildCommand,
  type DungeonBuildContext,
  type DungeonBuildReject,
} from './build.js';
import {
  classifyNodeModifiers,
  computeModifierSnapshotId,
  computeModifierTotals,
  previewNodeModifiers,
  type ModifierPreview,
} from './expeditionModifiers.js';
import {
  computeAdaptivePowerScale,
  computeCombatPower,
  type AdaptivePowerScale,
} from './expeditionPower.js';
import {
  collectPathModifiers,
  generateExpeditionTree,
  getSelectableNodes,
  type ExpeditionNode,
} from './expeditionTree.js';
import {
  buildCatalogFromUnlocks,
  buyUnlockInProfile,
  defaultStorageAccess,
  loadDungeonProfile,
  pointsForAscension,
  resetCorruptDungeonProfile,
  saveDungeonProfileAtomic,
  validateDungeonSettings,
  type AscensionLevel,
  type BuyUnlockRejectReason,
  type DungeonProfileV1,
  type DungeonSettings,
  type ExpeditionEntrySnapshot,
  type ExpeditionPhase,
  type ExpeditionRunRecord,
  type StorageAccess,
} from './expeditionProfile.js';
import {
  claimDungeonReward,
  rollDungeonStarter,
  triggerDungeonReward,
  type DungeonRewardReceipt,
  type DungeonRewardRun,
  type DungeonRewardState,
} from './rewards.js';
import type { Modifier } from './roster.js';
import { resolveDungeonNodeStats } from './skillStats.js';

export type ScreenState = 'corrupt' | 'menu' | ExpeditionPhase;

export type CorruptState = Readonly<{
  rawBackedUp: boolean;
  error: string;
}>;

export type NodeOutcomeEnvelope =
  | Readonly<{
      kind: 'normal-clear';
      outcomeId: string;
      runId: string;
      nodeId: string;
      depth: number;
      playerAlive: true;
      build: DungeonBuild;
    }>
  | Readonly<{
      kind: 'final-clear';
      outcomeId: string;
      runId: string;
      nodeId: string;
      depth: 9;
      playerAlive: true;
      build: DungeonBuild;
    }>
  | Readonly<{
      kind: 'defeat';
      outcomeId: string;
      runId: string;
      nodeId: string;
      depth: number;
      playerAlive: false;
    }>;

export type CommitResult =
  | Readonly<{ ok: true; profile: DungeonProfileV1 }>
  | Readonly<{ ok: false; reason: 'storage-write-failed'; error: string }>;

export type PreviewNodeResult =
  | Readonly<{
      ok: true;
      node: ExpeditionNode;
      modifierPreviews: readonly ModifierPreview[];
      combinedModifiers: readonly Modifier[];
      modifierSnapshotId: string;
      powerRating: number;
      adaptiveScale: AdaptivePowerScale;
      previousBossProfile: BossProfileId | null;
    }>
  | Readonly<{ ok: false; reason: 'corrupt-profile' | 'no-active-run' | 'wrong-phase' | 'node-not-selectable' }>;

export type MutationFailureReason =
  | 'corrupt-profile'
  | 'pending-commit'
  | 'storage-write-failed';

export type SettleOutcomeResult =
  | Readonly<{
      ok: true;
      idempotent: boolean;
      changed: boolean;
      profile: DungeonProfileV1;
      pendingBossReward: DungeonRewardState | null;
      shardsEarned?: number;
    }>
  | Readonly<{
      ok: false;
      reason:
        | MutationFailureReason
        | 'no-active-run'
        | 'wrong-run'
        | 'wrong-node'
        | 'wrong-phase'
        | 'invalid-outcome'
        | 'invalid-depth'
        | 'reward-trigger-failed';
      error?: string;
    }>;

export type ClaimBossRewardResult =
  | Readonly<{
      ok: true;
      changed: boolean;
      profile: DungeonProfileV1;
      receipt: DungeonRewardReceipt;
    }>
  | Readonly<{
      ok: false;
      reason:
        | MutationFailureReason
        | 'no-active-run'
        | 'wrong-phase'
        | 'wrong-session'
        | 'wrong-claim'
        | 'already-claimed'
        | 'wrong-window'
        | 'stale-revision'
        | 'not-offered'
        | 'already-owned';
      error?: string;
    }>;

function randomExpeditionSeed(): number {
  const buf = new Uint32Array(1);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
    return (buf[0] % 0xffffffff) + 1;
  }
  return Math.floor(Math.random() * 0xffffffff) + 1;
}

function countUnlockedCatalogItems(run: ExpeditionRunRecord): number {
  return (
    run.catalogSnapshot.actives.length -
    INITIAL_ACTIVE_IDS.length +
    (run.catalogSnapshot.supports.length - INITIAL_SUPPORT_IDS.length)
  );
}

/**
 * Manages expedition profile state machine, meta progression, atomic persistence,
 * storage-write retry and corrupt recovery (K-X §4–5).
 */
export class ExpeditionController {
  private readonly storage: StorageAccess;
  private profile: DungeonProfileV1 | null = null;
  private corruptState: CorruptState | null = null;
  private pendingCommit: DungeonProfileV1 | null = null;
  private lastStorageError: string | null = null;
  readonly isNewProfile: boolean;

  constructor(storage: StorageAccess = defaultStorageAccess()) {
    this.storage = storage;
    const loaded = loadDungeonProfile(this.storage);
    if (loaded.status === 'ok') {
      this.profile = loaded.profile;
      this.isNewProfile = loaded.isNew;
    } else {
      this.corruptState = { rawBackedUp: loaded.rawBackedUp, error: loaded.error };
      this.isNewProfile = false;
    }
  }

  getStatus(): 'ok' | 'corrupt' {
    return this.corruptState ? 'corrupt' : 'ok';
  }

  getScreenState(): ScreenState {
    if (this.corruptState !== null || this.profile === null) return 'corrupt';
    if (this.profile.activeRun === null) return 'menu';
    return this.profile.activeRun.phase;
  }

  getProfile(): DungeonProfileV1 | null {
    return this.profile;
  }

  getActiveRun(): ExpeditionRunRecord | null {
    return this.profile?.activeRun ?? null;
  }

  getCorruptState(): CorruptState | null {
    return this.corruptState;
  }

  getPendingCommit(): DungeonProfileV1 | null {
    return this.pendingCommit;
  }

  hasPendingCommit(): boolean {
    return this.pendingCommit !== null;
  }

  getLastStorageError(): string | null {
    return this.lastStorageError;
  }

  getBuildContext(): DungeonBuildContext | null {
    const run = this.profile?.activeRun;
    if (!run) return null;
    const window =
      run.phase === 'prep'
        ? 'prepare'
        : run.phase === 'postBossTree' || run.phase === 'postBossPending'
          ? 'postBoss'
          : null;
    return {
      token: run.runId,
      runId: run.runId,
      nodeId: run.currentNodeId,
      window,
    };
  }

  getSelectableNodes(): ExpeditionNode[] {
    const run = this.profile?.activeRun;
    if (!run || (run.phase !== 'prep' && run.phase !== 'postBossTree')) return [];
    return getSelectableNodes(run.tree, run.selectedPath);
  }

  private requireWritable():
    | Readonly<{ ok: true; profile: DungeonProfileV1 }>
    | Readonly<{ ok: false; reason: 'corrupt-profile' | 'pending-commit' }> {
    if (this.corruptState !== null || this.profile === null) {
      return { ok: false, reason: 'corrupt-profile' };
    }
    if (this.pendingCommit !== null) {
      return { ok: false, reason: 'pending-commit' };
    }
    return { ok: true, profile: this.profile };
  }

  private commit(nextProfile: DungeonProfileV1): CommitResult {
    const saved = saveDungeonProfileAtomic(this.storage, nextProfile);
    if (!saved.ok) {
      this.pendingCommit = nextProfile;
      this.lastStorageError = saved.error;
      return saved;
    }
    this.profile = nextProfile;
    this.pendingCommit = null;
    this.lastStorageError = null;
    return { ok: true, profile: nextProfile };
  }

  retryCommit(): CommitResult | Readonly<{ ok: false; reason: 'no-pending-commit' }> {
    if (!this.pendingCommit) {
      return { ok: false, reason: 'no-pending-commit' };
    }
    return this.commit(this.pendingCommit);
  }

  resetCorruptProfile():
    | Readonly<{ ok: true; profile: DungeonProfileV1 }>
    | Readonly<{ ok: false; reason: 'not-corrupt' | 'storage-write-failed'; error?: string }> {
    if (this.corruptState === null) {
      return { ok: false, reason: 'not-corrupt' };
    }
    const res = resetCorruptDungeonProfile(this.storage);
    if (!res.ok) {
      this.lastStorageError = res.error;
      return res;
    }
    this.profile = res.profile;
    this.corruptState = null;
    this.pendingCommit = null;
    this.lastStorageError = null;
    return { ok: true, profile: res.profile };
  }

  updateSettings(partial: Partial<DungeonSettings>):
    | Readonly<{ ok: true; profile: DungeonProfileV1 }>
    | Readonly<{ ok: false; reason: MutationFailureReason | 'invalid-settings'; error?: string }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const nextSettings: DungeonSettings = { ...ready.profile.settings, ...partial };
    if (!validateDungeonSettings(nextSettings)) {
      return { ok: false, reason: 'invalid-settings' };
    }
    return this.commit({ ...ready.profile, settings: nextSettings });
  }

  buyUnlock(unlockId: string):
    | Readonly<{ ok: true; profile: DungeonProfileV1; cost: number }>
    | Readonly<{ ok: false; reason: MutationFailureReason | BuyUnlockRejectReason; error?: string }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const bought = buyUnlockInProfile(ready.profile, unlockId);
    if (!bought.ok) return bought;
    const committed = this.commit(bought.profile);
    if (!committed.ok) return committed;
    return { ok: true, profile: committed.profile, cost: bought.cost };
  }

  startRun(ascension: number, seed?: number):
    | Readonly<{ ok: true; profile: DungeonProfileV1; run: ExpeditionRunRecord }>
    | Readonly<{
        ok: false;
        reason: MutationFailureReason | 'run-active' | 'ascension-locked' | 'invalid-seed' | 'starter-failed';
        error?: string;
      }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    if (profile.activeRun !== null) {
      return { ok: false, reason: 'run-active' };
    }
    if (!Number.isInteger(ascension) || ascension < 0 || ascension > profile.maxUnlockedAscension || ascension > 4) {
      return { ok: false, reason: 'ascension-locked' };
    }
    const expeditionSeed = seed ?? randomExpeditionSeed();
    if (!Number.isInteger(expeditionSeed) || expeditionSeed < 1 || expeditionSeed > 0xffffffff) {
      return { ok: false, reason: 'invalid-seed' };
    }

    const seq = profile.nextRunSeq;
    const runId = `dr-run-${seq}`;
    const catalogSnapshot = buildCatalogFromUnlocks(profile.unlocks);
    const tree = generateExpeditionTree(expeditionSeed);
    const rewardRun: DungeonRewardRun = {
      schemaVersion: 1,
      runId,
      rewardSeed: tree.rewardSeed,
      catalog: catalogSnapshot,
    };
    const starter = rollDungeonStarter(rewardRun);
    if (!starter.ok) {
      return { ok: false, reason: 'starter-failed' };
    }

    const activeRun: ExpeditionRunRecord = {
      runId,
      expeditionSeed,
      rewardSeed: tree.rewardSeed,
      ascension: ascension as AscensionLevel,
      catalogSnapshot,
      phase: 'prep',
      tree,
      selectedPath: [],
      currentNodeId: null,
      build: starter.build,
      entrySnapshot: null,
      pendingBossReward: null,
      lastClaimedBossReward: null,
      bankedOutcomeIds: [],
      runMetaEarned: 0,
      unlockedAscensionDelta: null,
    };

    const nextProfile: DungeonProfileV1 = {
      ...profile,
      nextRunSeq: seq + 1,
      stats: {
        ...profile.stats,
        runsStarted: profile.stats.runsStarted + 1,
      },
      activeRun,
    };
    const committed = this.commit(nextProfile);
    if (!committed.ok) return committed;
    return { ok: true, profile: committed.profile, run: activeRun };
  }

  /** Read-only node preview (K-X §3.2 & §5.3): never mutates profile or writes storage. */
  previewNode(nodeId: string): PreviewNodeResult {
    if (this.corruptState !== null || this.profile === null) {
      return { ok: false, reason: 'corrupt-profile' };
    }
    const run = this.profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };
    if (run.phase !== 'prep' && run.phase !== 'postBossTree') {
      return { ok: false, reason: 'wrong-phase' };
    }
    const selectable = getSelectableNodes(run.tree, run.selectedPath);
    const node = selectable.find(entry => entry.nodeId === nodeId);
    if (!node) return { ok: false, reason: 'node-not-selectable' };

    const currentModifiers = collectPathModifiers(run.tree, run.selectedPath);
    const currentTotals = computeModifierTotals(currentModifiers);
    const modifierPreviews = previewNodeModifiers(currentTotals, node.modifiers);
    const combinedModifiers = [...currentModifiers, ...node.modifiers];
    const modifierSnapshotId = computeModifierSnapshotId(combinedModifiers);
    const nodeStats = resolveDungeonNodeStats(combinedModifiers);
    const powerRating = computeCombatPower(run.build, nodeStats, countUnlockedCatalogItems(run));
    const adaptiveScale = computeAdaptivePowerScale(powerRating, node.depth, run.ascension);
    const prevNodeId = run.selectedPath.length > 0 ? run.selectedPath[run.selectedPath.length - 1] : null;
    const previousBossProfile = prevNodeId ? run.tree.nodesById[prevNodeId]?.bossProfile ?? null : null;

    return {
      ok: true,
      node,
      modifierPreviews,
      combinedModifiers,
      modifierSnapshotId,
      powerRating,
      adaptiveScale,
      previousBossProfile,
    };
  }

  confirmNode(nodeId: string):
    | Readonly<{ ok: true; profile: DungeonProfileV1; entrySnapshot: ExpeditionEntrySnapshot }>
    | Readonly<{
        ok: false;
        reason: MutationFailureReason | 'no-active-run' | 'wrong-phase' | 'node-not-selectable' | 'illegal-boss-entry';
        error?: string;
        verdict?: BossEntryVerdict;
      }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    const run = profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };
    if (run.phase !== 'prep' && run.phase !== 'postBossTree') {
      return { ok: false, reason: 'wrong-phase' };
    }
    const selectable = getSelectableNodes(run.tree, run.selectedPath);
    const node = selectable.find(entry => entry.nodeId === nodeId);
    if (!node) return { ok: false, reason: 'node-not-selectable' };

    const nextSelectedPath = [...run.selectedPath, node.nodeId];
    const pathModifiers = collectPathModifiers(run.tree, nextSelectedPath);
    const modifierSnapshotId = computeModifierSnapshotId(pathModifiers);
    const prevNodeId = run.selectedPath.length > 0 ? run.selectedPath[run.selectedPath.length - 1] : null;
    const previousBossProfile = prevNodeId ? run.tree.nodesById[prevNodeId]?.bossProfile ?? null : null;

    const verdict = checkBossEntry({
      version: 1,
      identity: {
        worldSpecVersion: 1,
        generatorVersion: 3,
        mapSeed: node.mapSeed,
        nodeId: node.nodeId,
        depth: node.depth,
        ascension: run.ascension,
        modifierSnapshotId,
      },
      modifiers: pathModifiers,
      profile: node.bossProfile,
      previousProfile: previousBossProfile,
      injected: [],
    });
    if (verdict.result !== 'LEGAL') {
      return { ok: false, reason: 'illegal-boss-entry', verdict };
    }

    const nodeStats = resolveDungeonNodeStats(pathModifiers);
    const powerRating = computeCombatPower(run.build, nodeStats, countUnlockedCatalogItems(run));
    const adaptiveScale = computeAdaptivePowerScale(powerRating, node.depth, run.ascension);
    const entrySnapshot: ExpeditionEntrySnapshot = {
      nodeId: node.nodeId,
      depth: node.depth,
      mapSeed: node.mapSeed,
      bossProfile: node.bossProfile,
      previousBossProfile,
      modifierSnapshotId,
      modifiers: pathModifiers,
      build: run.build,
      powerRating,
      adaptiveScale,
    };

    const nextRun: ExpeditionRunRecord = {
      ...run,
      phase: 'inNode',
      selectedPath: nextSelectedPath,
      currentNodeId: node.nodeId,
      entrySnapshot,
      lastBossShardsEarned: null,
    };
    const committed = this.commit({ ...profile, activeRun: nextRun });
    if (!committed.ok) return committed;
    return { ok: true, profile: committed.profile, entrySnapshot };
  }

  editBuild(command: DungeonBuildCommand):
    | Readonly<{ ok: true; changed: boolean; profile: DungeonProfileV1; build: DungeonBuild }>
    | Readonly<{
        ok: false;
        reason: MutationFailureReason | 'no-active-run' | 'wrong-phase' | DungeonBuildReject;
        error?: string;
      }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    const run = profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };
    if (run.phase !== 'prep' && run.phase !== 'postBossTree') {
      return { ok: false, reason: 'wrong-phase' };
    }
    const context = this.getBuildContext()!;
    const edited = editDungeonBuild(run.build, context, command);
    if (!edited.ok) {
      return { ok: false, reason: edited.reason };
    }
    if (!edited.changed) {
      return { ok: true, changed: false, profile, build: run.build };
    }
    const nextRun: ExpeditionRunRecord = {
      ...run,
      build: edited.build,
    };
    const committed = this.commit({ ...profile, activeRun: nextRun });
    if (!committed.ok) return committed;
    return { ok: true, changed: true, profile: committed.profile, build: edited.build };
  }

  settleNodeOutcome(envelope: NodeOutcomeEnvelope): SettleOutcomeResult {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    const run = profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };
    if (envelope.runId !== run.runId) return { ok: false, reason: 'wrong-run' };
    if (!envelope.outcomeId) return { ok: false, reason: 'invalid-outcome' };

    if (
      envelope.kind === 'normal-clear' &&
      envelope.playerAlive &&
      run.phase === 'postBossPending' &&
      run.bankedOutcomeIds.includes(envelope.outcomeId) &&
      envelope.nodeId === run.currentNodeId
    ) {
      return {
        ok: true,
        idempotent: true,
        changed: false,
        profile,
        pendingBossReward: run.pendingBossReward,
        shardsEarned: run.lastBossShardsEarned ?? 0,
      };
    }

    if (
      envelope.kind === 'final-clear' &&
      envelope.playerAlive &&
      run.phase === 'finalVictory' &&
      run.bankedOutcomeIds.includes(envelope.outcomeId) &&
      envelope.nodeId === run.currentNodeId
    ) {
      return {
        ok: true,
        idempotent: true,
        changed: false,
        profile,
        pendingBossReward: null,
        shardsEarned: 0,
      };
    }

    if (run.phase !== 'inNode' || run.entrySnapshot === null) {
      return { ok: false, reason: 'wrong-phase' };
    }
    if (envelope.nodeId !== run.currentNodeId || envelope.nodeId !== run.entrySnapshot.nodeId) {
      return { ok: false, reason: 'wrong-node' };
    }
    if (envelope.depth !== run.entrySnapshot.depth) {
      return { ok: false, reason: 'invalid-depth' };
    }

    if (!envelope.playerAlive) {
      const nextRun: ExpeditionRunRecord = {
        ...run,
        phase: 'defeat',
        entrySnapshot: null,
        pendingBossReward: null,
        lastBossShardsEarned: null,
      };
      const committed = this.commit({ ...profile, activeRun: nextRun });
      if (!committed.ok) return committed;
      return {
        ok: true,
        idempotent: false,
        changed: true,
        profile: committed.profile,
        pendingBossReward: null,
        shardsEarned: 0,
      };
    }

    if (run.bankedOutcomeIds.includes(envelope.outcomeId)) {
      return { ok: false, reason: 'invalid-outcome' };
    }

    if (envelope.kind === 'normal-clear') {
      if (!Number.isInteger(envelope.depth) || envelope.depth < 1 || envelope.depth > 8) {
        return { ok: false, reason: 'invalid-depth' };
      }
      const earned = pointsForAscension(BASE_BOSS_POINTS[envelope.depth - 1], run.ascension);
      const clearedNode = run.tree.nodesById[envelope.nodeId];
      const highStakesBonus =
        clearedNode && classifyNodeModifiers(clearedNode.depth, clearedNode.modifiers).risk === 'highStakes'
          ? HIGH_STAKES_BOSS_BONUS_SHARDS
          : 0;
      const shardsEarned =
        rollBossShardReward(run.rewardSeed, envelope.outcomeId, envelope.depth) + highStakesBonus;
      const rewardedBuild = {
        ...envelope.build,
        shards: envelope.build.shards + shardsEarned,
      };
      const rewardRun: DungeonRewardRun = {
        schemaVersion: 1,
        runId: run.runId,
        rewardSeed: run.rewardSeed,
        catalog: run.catalogSnapshot,
      };
      const rewardInput: DungeonRewardState = {
        runId: run.runId,
        nodeId: envelope.nodeId,
        depth: envelope.depth,
        build: rewardedBuild,
        pending: null,
        receipts: {},
      };
      const triggered = triggerDungeonReward(rewardRun, rewardInput, {
        runId: run.runId,
        nodeId: envelope.nodeId,
        kind: 'boss',
        playerAlive: true,
      });
      if (!triggered.ok || triggered.outcome !== 'pending') {
        return { ok: false, reason: 'reward-trigger-failed' };
      }

      const nextRun: ExpeditionRunRecord = {
        ...run,
        phase: 'postBossPending',
        build: rewardedBuild,
        entrySnapshot: null,
        pendingBossReward: triggered.state,
        lastBossShardsEarned: shardsEarned,
        bankedOutcomeIds: [...run.bankedOutcomeIds, envelope.outcomeId],
        runMetaEarned: run.runMetaEarned + earned,
      };
      const nextProfile: DungeonProfileV1 = {
        ...profile,
        metaPoints: profile.metaPoints + earned,
        stats: {
          ...profile.stats,
          bossesDefeated: profile.stats.bossesDefeated + 1,
          highestDepth: Math.max(profile.stats.highestDepth, envelope.depth),
        },
        activeRun: nextRun,
      };
      const committed = this.commit(nextProfile);
      if (!committed.ok) return committed;
      return {
        ok: true,
        idempotent: false,
        changed: true,
        profile: committed.profile,
        pendingBossReward: triggered.state,
        shardsEarned,
      };
    }

    // final-clear (depth === 9)
    if (envelope.depth !== 9) {
      return { ok: false, reason: 'invalid-depth' };
    }
    const bossPoints = pointsForAscension(BASE_BOSS_POINTS[8], run.ascension);
    const clearPoints = pointsForAscension(BASE_CLEAR_BONUS, run.ascension);
    const earned = bossPoints + clearPoints;

    const unlockedAscensionDelta =
      run.ascension === profile.maxUnlockedAscension && run.ascension < 4
        ? ((run.ascension + 1) as AscensionLevel)
        : null;
    const maxUnlockedAscension = unlockedAscensionDelta ?? profile.maxUnlockedAscension;

    const nextRun: ExpeditionRunRecord = {
      ...run,
      phase: 'finalVictory',
      build: envelope.build,
      entrySnapshot: null,
      pendingBossReward: null,
      lastBossShardsEarned: null,
      bankedOutcomeIds: [...run.bankedOutcomeIds, envelope.outcomeId],
      runMetaEarned: run.runMetaEarned + earned,
      unlockedAscensionDelta,
    };
    const nextProfile: DungeonProfileV1 = {
      ...profile,
      metaPoints: profile.metaPoints + earned,
      maxUnlockedAscension,
      stats: {
        ...profile.stats,
        runsCleared: profile.stats.runsCleared + 1,
        bossesDefeated: profile.stats.bossesDefeated + 1,
        highestDepth: Math.max(profile.stats.highestDepth, 9),
      },
      activeRun: nextRun,
    };
    const committed = this.commit(nextProfile);
    if (!committed.ok) return committed;
    return {
      ok: true,
      idempotent: false,
      changed: true,
      profile: committed.profile,
      pendingBossReward: null,
      shardsEarned: 0,
    };
  }

  claimBossReward(claimId: string, selectedId: SkillId | SupportId): ClaimBossRewardResult {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    const run = profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };

    if (run.phase === 'postBossTree' && run.lastClaimedBossReward?.claimId === claimId) {
      if (run.lastClaimedBossReward.selectedId === selectedId) {
        return {
          ok: true,
          changed: false,
          profile,
          receipt: run.lastClaimedBossReward,
        };
      }
      return { ok: false, reason: 'already-claimed' };
    }

    if (run.phase !== 'postBossPending' || run.pendingBossReward === null) {
      return { ok: false, reason: 'wrong-phase' };
    }

    const pendingState = run.pendingBossReward;
    const context: DungeonBuildContext = {
      token: run.runId,
      runId: run.runId,
      nodeId: pendingState.nodeId,
      window: 'postBoss',
    };
    const claimed = claimDungeonReward(pendingState, context, {
      token: run.runId,
      runId: run.runId,
      nodeId: pendingState.nodeId,
      window: 'postBoss',
      expectedBuildRev: pendingState.build.buildRev,
      claimId,
      selectedId,
    });
    if (!claimed.ok) {
      return { ok: false, reason: claimed.reason };
    }

    const nextRun: ExpeditionRunRecord = {
      ...run,
      phase: 'postBossTree',
      build: claimed.state.build,
      pendingBossReward: null,
      lastClaimedBossReward: claimed.receipt,
    };
    const committed = this.commit({ ...profile, activeRun: nextRun });
    if (!committed.ok) return committed;
    return {
      ok: true,
      changed: claimed.changed,
      profile: committed.profile,
      receipt: claimed.receipt,
    };
  }

  abandonRun():
    | Readonly<{ ok: true; profile: DungeonProfileV1 }>
    | Readonly<{ ok: false; reason: MutationFailureReason | 'no-active-run' | 'wrong-phase'; error?: string }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    const run = profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };
    if (run.phase !== 'postBossTree') {
      return { ok: false, reason: 'wrong-phase' };
    }
    const nextRun: ExpeditionRunRecord = {
      ...run,
      phase: 'abandoned',
      entrySnapshot: null,
      pendingBossReward: null,
    };
    return this.commit({ ...profile, activeRun: nextRun });
  }

  leaveSummary():
    | Readonly<{ ok: true; profile: DungeonProfileV1 }>
    | Readonly<{ ok: false; reason: MutationFailureReason | 'no-active-run' | 'wrong-phase'; error?: string }> {
    const ready = this.requireWritable();
    if (!ready.ok) return ready;
    const { profile } = ready;
    const run = profile.activeRun;
    if (!run) return { ok: false, reason: 'no-active-run' };
    if (run.phase !== 'finalVictory' && run.phase !== 'defeat' && run.phase !== 'abandoned') {
      return { ok: false, reason: 'wrong-phase' };
    }
    return this.commit({ ...profile, activeRun: null });
  }
}
