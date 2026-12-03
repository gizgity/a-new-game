import {
  ASCENSION_POINT_PERCENT,
  INITIAL_ACTIVE_IDS,
  INITIAL_SUPPORT_IDS,
  UNLOCK_CATALOG,
  UNLOCK_ITEM_IDS,
  type UnlockItemId,
} from '../config/dungeonExpedition.js';
import { DUNGEON_EFFECTS, DUNGEON_SUPPORT, LEGACY_INITIAL_SUPPORT_IDS, type SkillId, type SupportId } from '../config/dungeonResolution.js';
import { isBossProfileId, type BossProfileId } from './bossProfile.js';
import type { DungeonBuild } from './build.js';
import type { AdaptivePowerScale } from './expeditionPower.js';
import type { ExpeditionTree } from './expeditionTree.js';
import type { DungeonRewardReceipt, DungeonRewardState } from './rewards.js';
import { validModifiers, type Modifier } from './roster.js';

export type { UnlockItemId };

export const DUNGEON_PROFILE_KEY = 'cursebreak.dungeon.profile.v1';
export const DUNGEON_PROFILE_CORRUPT_KEY = 'cursebreak.dungeon.profile.corrupt.v1';

export interface StorageAccess {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export function defaultStorageAccess(): StorageAccess {
  const storage = (globalThis as { localStorage?: Storage }).localStorage;
  return {
    getItem(key: string): string | null {
      if (!storage) return null;
      try {
        return storage.getItem(key);
      } catch {
        return null;
      }
    },
    setItem(key: string, value: string): void {
      if (!storage) {
        throw new Error('localStorage unavailable');
      }
      storage.setItem(key, value);
    },
    removeItem(key: string): void {
      storage?.removeItem(key);
    },
  };
}

export type DungeonLocale = 'vi' | 'en';
export type AscensionLevel = 0 | 1 | 2 | 3 | 4;
export type ExpeditionPhase =
  | 'prep'
  | 'inNode'
  | 'postBossPending'
  | 'postBossTree'
  | 'finalVictory'
  | 'defeat'
  | 'abandoned';

export type DungeonSettings = Readonly<{
  locale: DungeonLocale;
  autoMain: boolean;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  reduceCameraShake: boolean;
  tutorialDismissed?: boolean;
}>;

export type DungeonProfileStats = Readonly<{
  runsStarted: number;
  runsCleared: number;
  bossesDefeated: number;
  highestDepth: number;
}>;

export type CatalogSnapshot = Readonly<{
  actives: readonly SkillId[];
  supports: readonly SupportId[];
}>;

export type ExpeditionEntrySnapshot = Readonly<{
  nodeId: string;
  depth: number;
  mapSeed: number;
  bossProfile: BossProfileId;
  previousBossProfile: BossProfileId | null;
  modifierSnapshotId: string;
  modifiers: readonly Modifier[];
  build: DungeonBuild;
  powerRating: number;
  adaptiveScale: AdaptivePowerScale;
}>;

export type ExpeditionRunRecord = Readonly<{
  runId: string;
  expeditionSeed: number;
  rewardSeed: number;
  ascension: AscensionLevel;
  catalogSnapshot: CatalogSnapshot;
  phase: ExpeditionPhase;
  tree: ExpeditionTree;
  selectedPath: readonly string[];
  currentNodeId: string | null;
  build: DungeonBuild;
  entrySnapshot: ExpeditionEntrySnapshot | null;
  pendingBossReward: DungeonRewardState | null;
  lastClaimedBossReward: DungeonRewardReceipt | null;
  lastBossShardsEarned?: number | null;
  bankedOutcomeIds: readonly string[];
  runMetaEarned: number;
  unlockedAscensionDelta: number | null;
}>;

export type DungeonProfileV1 = Readonly<{
  schemaVersion: 1;
  nextRunSeq: number;
  metaPoints: number;
  maxUnlockedAscension: AscensionLevel;
  unlocks: readonly UnlockItemId[];
  settings: DungeonSettings;
  stats: DungeonProfileStats;
  activeRun: ExpeditionRunRecord | null;
}>;

export type LoadDungeonProfileResult =
  | Readonly<{ status: 'ok'; profile: DungeonProfileV1; isNew: boolean }>
  | Readonly<{ status: 'corrupt'; rawBackedUp: boolean; error: string }>;

export type SaveDungeonProfileResult =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; reason: 'storage-write-failed'; error: string }>;

export type ResetCorruptProfileResult =
  | Readonly<{ ok: true; profile: DungeonProfileV1 }>
  | Readonly<{ ok: false; reason: 'storage-write-failed'; error: string }>;

export type BuyUnlockRejectReason =
  | 'run-active'
  | 'invalid-unlock'
  | 'already-unlocked'
  | 'insufficient-points';

export type BuyUnlockInProfileResult =
  | Readonly<{ ok: true; profile: DungeonProfileV1; cost: number }>
  | Readonly<{ ok: false; reason: BuyUnlockRejectReason }>;

const EXPEDITION_PHASES: readonly ExpeditionPhase[] = [
  'prep',
  'inNode',
  'postBossPending',
  'postBossTree',
  'finalVictory',
  'defeat',
  'abandoned',
];

const SLOT_IDS = ['main', 'sub1', 'sub2'] as const;

export function defaultDungeonSettings(): DungeonSettings {
  return {
    locale: 'vi',
    autoMain: true,
    masterVolume: 0.8,
    musicVolume: 0.45,
    sfxVolume: 0.8,
    muted: false,
    reduceCameraShake: false,
    tutorialDismissed: false,
  };
}

export function isTutorialDismissed(settings: DungeonSettings): boolean {
  return settings.tutorialDismissed === true;
}

export function defaultDungeonProfile(): DungeonProfileV1 {
  return {
    schemaVersion: 1,
    nextRunSeq: 1,
    metaPoints: 0,
    maxUnlockedAscension: 0,
    unlocks: [],
    settings: defaultDungeonSettings(),
    stats: {
      runsStarted: 0,
      runsCleared: 0,
      bossesDefeated: 0,
      highestDepth: 0,
    },
    activeRun: null,
  };
}

export function isUnlockItemId(id: string): id is UnlockItemId {
  return Object.hasOwn(UNLOCK_CATALOG, id);
}

export function pointsForAscension(basePoints: number, ascension: AscensionLevel): number {
  const percent = ASCENSION_POINT_PERCENT[ascension];
  return Math.floor((basePoints * percent + 99) / 100);
}

export function buildCatalogFromUnlocks(unlocks: readonly UnlockItemId[]): CatalogSnapshot {
  const unlockedSet = new Set(unlocks);
  const extraActives = UNLOCK_ITEM_IDS.filter(
    (id): id is UnlockItemId & SkillId => unlockedSet.has(id) && Object.hasOwn(DUNGEON_EFFECTS, id),
  );
  const extraSupports = UNLOCK_ITEM_IDS.filter(
    (id): id is UnlockItemId & SupportId => unlockedSet.has(id) && Object.hasOwn(DUNGEON_SUPPORT, id),
  );
  return {
    actives: [...INITIAL_ACTIVE_IDS, ...extraActives],
    supports: [...INITIAL_SUPPORT_IDS, ...extraSupports],
  };
}

export function buyUnlockInProfile(profile: DungeonProfileV1, unlockId: string): BuyUnlockInProfileResult {
  if (profile.activeRun !== null) {
    return { ok: false, reason: 'run-active' };
  }
  if (!isUnlockItemId(unlockId)) {
    return { ok: false, reason: 'invalid-unlock' };
  }
  if (profile.unlocks.includes(unlockId)) {
    return { ok: false, reason: 'already-unlocked' };
  }
  const cost = UNLOCK_CATALOG[unlockId];
  if (profile.metaPoints < cost) {
    return { ok: false, reason: 'insufficient-points' };
  }
  const unlocks = UNLOCK_ITEM_IDS.filter(id => id === unlockId || profile.unlocks.includes(id));
  return {
    ok: true,
    cost,
    profile: {
      ...profile,
      metaPoints: profile.metaPoints - cost,
      unlocks,
    },
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegSafeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isUint32Pos(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 0xffffffff;
}

function isUnitNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;
}

function isSkillId(value: unknown): value is SkillId {
  return typeof value === 'string' && Object.hasOwn(DUNGEON_EFFECTS, value);
}

function isSupportId(value: unknown): value is SupportId {
  return typeof value === 'string' && Object.hasOwn(DUNGEON_SUPPORT, value);
}

export function validateDungeonSettings(raw: unknown): raw is DungeonSettings {
  if (!isPlainObject(raw)) return false;
  return (
    (raw.locale === 'vi' || raw.locale === 'en') &&
    typeof raw.autoMain === 'boolean' &&
    isUnitNumber(raw.masterVolume) &&
    isUnitNumber(raw.musicVolume) &&
    isUnitNumber(raw.sfxVolume) &&
    typeof raw.muted === 'boolean' &&
    typeof raw.reduceCameraShake === 'boolean' &&
    (raw.tutorialDismissed === undefined || typeof raw.tutorialDismissed === 'boolean')
  );
}

function validateDungeonStats(raw: unknown): raw is DungeonProfileStats {
  if (!isPlainObject(raw)) return false;
  return (
    isNonNegSafeInt(raw.runsStarted) &&
    isNonNegSafeInt(raw.runsCleared) &&
    isNonNegSafeInt(raw.bossesDefeated) &&
    typeof raw.highestDepth === 'number' &&
    Number.isInteger(raw.highestDepth) &&
    raw.highestDepth >= 0 &&
    raw.highestDepth <= 9
  );
}

function validateCopyLocation(raw: unknown): boolean {
  if (raw === 'bag') return true;
  if (!isPlainObject(raw)) return false;
  return (
    (raw.slotId === 'main' || raw.slotId === 'sub1' || raw.slotId === 'sub2') &&
    typeof raw.socketIndex === 'number' &&
    Number.isInteger(raw.socketIndex) &&
    raw.socketIndex >= 0
  );
}

function validateDungeonBuild(raw: unknown): raw is DungeonBuild {
  if (!isPlainObject(raw)) return false;
  if (!isNonNegSafeInt(raw.buildRev) || !isNonNegSafeInt(raw.shards)) return false;
  if (!Array.isArray(raw.ownedActives) || !raw.ownedActives.every(isSkillId)) return false;
  if (new Set(raw.ownedActives).size !== raw.ownedActives.length) return false;
  if (!Array.isArray(raw.copies)) return false;
  for (const copy of raw.copies) {
    if (!isPlainObject(copy)) return false;
    if (typeof copy.copyId !== 'string' || !copy.copyId) return false;
    if (!isSupportId(copy.supportId)) return false;
    if (!validateCopyLocation(copy.location)) return false;
    if (copy.level !== undefined && (typeof copy.level !== 'number' || !Number.isInteger(copy.level) || copy.level < 1 || copy.level > 5)) {
      return false;
    }
  }
  if (!Array.isArray(raw.slots) || raw.slots.length !== 3) return false;
  for (let i = 0; i < 3; i++) {
    const slot = raw.slots[i];
    if (!isPlainObject(slot) || slot.slotId !== SLOT_IDS[i]) return false;
    if (slot.activeId !== null && !isSkillId(slot.activeId)) return false;
    if (typeof slot.level !== 'number' || !Number.isInteger(slot.level) || slot.level < 1 || slot.level > 5) {
      return false;
    }
  }
  return true;
}

function validateCatalogSnapshot(raw: unknown): raw is CatalogSnapshot {
  if (!isPlainObject(raw)) return false;
  if (!Array.isArray(raw.actives) || !Array.isArray(raw.supports)) return false;
  if (!raw.actives.every(isSkillId) || !raw.supports.every(isSupportId)) return false;
  if (new Set(raw.actives).size !== raw.actives.length) return false;
  if (new Set(raw.supports).size !== raw.supports.length) return false;
  return (
    INITIAL_ACTIVE_IDS.every(id => (raw.actives as readonly SkillId[]).includes(id)) &&
    LEGACY_INITIAL_SUPPORT_IDS.every(id => (raw.supports as readonly SupportId[]).includes(id))
  );
}

function validateExpeditionTree(raw: unknown, expeditionSeed: number, rewardSeed: number): raw is ExpeditionTree {
  if (!isPlainObject(raw)) return false;
  if (raw.expeditionSeed !== expeditionSeed || raw.rewardSeed !== rewardSeed) return false;
  if (!Array.isArray(raw.nodes) || !Array.isArray(raw.layers) || raw.layers.length !== 9 || !Array.isArray(raw.edges)) {
    return false;
  }
  if (!isPlainObject(raw.nodesById)) return false;
  for (const node of raw.nodes) {
    if (!isPlainObject(node)) return false;
    if (typeof node.nodeId !== 'string' || !node.nodeId) return false;
    if (typeof node.depth !== 'number' || !Number.isInteger(node.depth) || node.depth < 1 || node.depth > 9) return false;
    if (!isNonNegSafeInt(node.col) || !isUint32Pos(node.mapSeed)) return false;
    if (!isBossProfileId(node.bossProfile)) return false;
    if (!Array.isArray(node.parents) || !node.parents.every(p => typeof p === 'string')) return false;
    if (!Array.isArray(node.children) || !node.children.every(c => typeof c === 'string')) return false;
    if (!validModifiers(node.depth, node.modifiers as Modifier[])) return false;
    if (!Object.hasOwn(raw.nodesById, node.nodeId)) return false;
  }
  return true;
}

function validateAdaptiveScale(raw: unknown): raw is AdaptivePowerScale {
  if (!isPlainObject(raw)) return false;
  return (
    typeof raw.expectedPower === 'number' && Number.isFinite(raw.expectedPower) && raw.expectedPower > 0 &&
    typeof raw.powerRatio === 'number' && Number.isFinite(raw.powerRatio) && raw.powerRatio >= 0 &&
    typeof raw.monsterHp === 'number' && Number.isFinite(raw.monsterHp) && raw.monsterHp >= 1 &&
    typeof raw.bossHp === 'number' && Number.isFinite(raw.bossHp) && raw.bossHp >= 1 &&
    typeof raw.damage === 'number' && Number.isFinite(raw.damage) && raw.damage >= 1
  );
}

function validateEntrySnapshot(raw: unknown, tree: ExpeditionTree): raw is ExpeditionEntrySnapshot {
  if (!isPlainObject(raw)) return false;
  if (typeof raw.nodeId !== 'string' || !Object.hasOwn(tree.nodesById, raw.nodeId)) return false;
  if (typeof raw.depth !== 'number' || !Number.isInteger(raw.depth) || raw.depth < 1 || raw.depth > 9) return false;
  if (!isUint32Pos(raw.mapSeed) || !isBossProfileId(raw.bossProfile)) return false;
  if (raw.previousBossProfile !== null && !isBossProfileId(raw.previousBossProfile)) return false;
  if (typeof raw.modifierSnapshotId !== 'string' || !raw.modifierSnapshotId) return false;
  if (!validModifiers(raw.depth, raw.modifiers as Modifier[])) return false;
  if (!validateDungeonBuild(raw.build)) return false;
  if (typeof raw.powerRating !== 'number' || !Number.isFinite(raw.powerRating) || raw.powerRating < 0) return false;
  return validateAdaptiveScale(raw.adaptiveScale);
}

function validateRewardReceipt(raw: unknown): raw is DungeonRewardReceipt {
  if (!isPlainObject(raw)) return false;
  return (
    typeof raw.claimId === 'string' &&
    raw.claimId.length > 0 &&
    (isSkillId(raw.selectedId) || isSupportId(raw.selectedId)) &&
    isNonNegSafeInt(raw.resultBuildRev)
  );
}

function validatePendingBossReward(raw: unknown, runId: string): raw is DungeonRewardState {
  if (!isPlainObject(raw)) return false;
  if (raw.runId !== runId || typeof raw.nodeId !== 'string' || !raw.nodeId) return false;
  if (typeof raw.depth !== 'number' || !Number.isInteger(raw.depth) || raw.depth < 1 || raw.depth > 8) return false;
  if (!validateDungeonBuild(raw.build)) return false;
  if (!isPlainObject(raw.pending)) return false;
  if (
    raw.pending.runId !== runId ||
    raw.pending.nodeId !== raw.nodeId ||
    raw.pending.depth !== raw.depth ||
    raw.pending.kind !== 'boss' ||
    typeof raw.pending.claimId !== 'string' ||
    !raw.pending.claimId ||
    !Array.isArray(raw.pending.offers) ||
    raw.pending.offers.length === 0 ||
    !raw.pending.offers.every(id => isSkillId(id) || isSupportId(id))
  ) {
    return false;
  }
  return isPlainObject(raw.receipts);
}

function validateActiveRun(raw: unknown, maxUnlockedAscension: number): raw is ExpeditionRunRecord {
  if (!isPlainObject(raw)) return false;
  if (typeof raw.runId !== 'string' || !raw.runId) return false;
  if (!isUint32Pos(raw.expeditionSeed) || !isUint32Pos(raw.rewardSeed)) return false;
  if (
    typeof raw.ascension !== 'number' ||
    !Number.isInteger(raw.ascension) ||
    raw.ascension < 0 ||
    raw.ascension > maxUnlockedAscension ||
    raw.ascension > 4
  ) {
    return false;
  }
  if (!validateCatalogSnapshot(raw.catalogSnapshot)) return false;
  if (!EXPEDITION_PHASES.includes(raw.phase as ExpeditionPhase)) return false;
  if (!validateExpeditionTree(raw.tree, raw.expeditionSeed, raw.rewardSeed)) return false;

  const tree = raw.tree;
  if (!Array.isArray(raw.selectedPath) || !raw.selectedPath.every(id => typeof id === 'string' && Object.hasOwn(tree.nodesById, id))) {
    return false;
  }
  if (raw.currentNodeId !== null && (typeof raw.currentNodeId !== 'string' || !Object.hasOwn(tree.nodesById, raw.currentNodeId))) {
    return false;
  }
  if (!validateDungeonBuild(raw.build)) return false;

  if (raw.phase === 'inNode') {
    if (!validateEntrySnapshot(raw.entrySnapshot, tree)) return false;
  } else if (raw.entrySnapshot !== null) {
    return false;
  }

  if (raw.phase === 'postBossPending') {
    if (!validatePendingBossReward(raw.pendingBossReward, raw.runId)) return false;
  } else if (raw.pendingBossReward !== null) {
    return false;
  }

  if (raw.lastClaimedBossReward !== undefined && raw.lastClaimedBossReward !== null && !validateRewardReceipt(raw.lastClaimedBossReward)) {
    return false;
  }
  if (raw.lastBossShardsEarned !== undefined && raw.lastBossShardsEarned !== null && !isNonNegSafeInt(raw.lastBossShardsEarned)) {
    return false;
  }

  if (!Array.isArray(raw.bankedOutcomeIds) || !raw.bankedOutcomeIds.every(id => typeof id === 'string' && id.length > 0)) {
    return false;
  }
  if (new Set(raw.bankedOutcomeIds).size !== raw.bankedOutcomeIds.length) return false;
  if (!isNonNegSafeInt(raw.runMetaEarned)) return false;
  if (
    raw.unlockedAscensionDelta !== null &&
    (typeof raw.unlockedAscensionDelta !== 'number' ||
      !Number.isInteger(raw.unlockedAscensionDelta) ||
      raw.unlockedAscensionDelta < 1 ||
      raw.unlockedAscensionDelta > 4)
  ) {
    return false;
  }
  return true;
}

export function validateDungeonProfile(raw: unknown): raw is DungeonProfileV1 {
  if (!isPlainObject(raw)) return false;
  if (raw.schemaVersion !== 1) return false;
  if (typeof raw.nextRunSeq !== 'number' || !Number.isSafeInteger(raw.nextRunSeq) || raw.nextRunSeq < 1) return false;
  if (!isNonNegSafeInt(raw.metaPoints)) return false;
  if (
    typeof raw.maxUnlockedAscension !== 'number' ||
    !Number.isInteger(raw.maxUnlockedAscension) ||
    raw.maxUnlockedAscension < 0 ||
    raw.maxUnlockedAscension > 4
  ) {
    return false;
  }
  if (!Array.isArray(raw.unlocks) || !raw.unlocks.every(id => typeof id === 'string' && isUnlockItemId(id))) {
    return false;
  }
  if (new Set(raw.unlocks).size !== raw.unlocks.length) return false;
  if (!validateDungeonSettings(raw.settings)) return false;
  if (!validateDungeonStats(raw.stats)) return false;
  if (raw.activeRun !== null && !validateActiveRun(raw.activeRun, raw.maxUnlockedAscension)) return false;
  return true;
}

function backupCorruptRawOnce(storage: StorageAccess, raw: string): boolean {
  try {
    if (storage.getItem(DUNGEON_PROFILE_CORRUPT_KEY) === null) {
      storage.setItem(DUNGEON_PROFILE_CORRUPT_KEY, raw);
    }
    return true;
  } catch {
    return false;
  }
}

export function loadDungeonProfile(storage: StorageAccess = defaultStorageAccess()): LoadDungeonProfileResult {
  const raw = storage.getItem(DUNGEON_PROFILE_KEY);
  if (raw === null) {
    return { status: 'ok', profile: defaultDungeonProfile(), isNew: true };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const rawBackedUp = backupCorruptRawOnce(storage, raw);
    return {
      status: 'corrupt',
      rawBackedUp,
      error: err instanceof Error ? err.message : String(err),
    };
  }
  if (!validateDungeonProfile(parsed)) {
    const rawBackedUp = backupCorruptRawOnce(storage, raw);
    return {
      status: 'corrupt',
      rawBackedUp,
      error: 'Invalid dungeon profile schema',
    };
  }
  return { status: 'ok', profile: parsed, isNew: false };
}

export function saveDungeonProfileAtomic(
  storage: StorageAccess,
  nextProfile: DungeonProfileV1,
): SaveDungeonProfileResult {
  try {
    const json = JSON.stringify(nextProfile);
    storage.setItem(DUNGEON_PROFILE_KEY, json);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      reason: 'storage-write-failed',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function resetCorruptDungeonProfile(storage: StorageAccess = defaultStorageAccess()): ResetCorruptProfileResult {
  const profile = defaultDungeonProfile();
  const saved = saveDungeonProfileAtomic(storage, profile);
  if (!saved.ok) {
    return saved;
  }
  return { ok: true, profile };
}
