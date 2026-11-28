import { FORBIDDEN_NODE_TRIPLE } from '../config/dungeonExpedition.js';
import { isBossProfileId, type BossProfileId } from './bossProfile.js';
import { validIdentity, validModifiers, type MapIdentity, type Modifier } from './roster.js';

/** K-X entry payload, version 1 (K-B rev7 §4.3). The owner of the node tree fills it; this module only checks it. */
export type BossEntryPayload = Readonly<{
  version: 1;
  identity: MapIdentity;
  modifiers: readonly Modifier[];
  profile: BossProfileId;
  /** Boss thường của node liền trước trên tuyến, null ở node đầu. */
  previousProfile: BossProfileId | null;
  /** Trường do fixture đặt tay thay vì lấy từ tree/save; luôn hiển thị để người thử biết. */
  injected: readonly string[];
}>;

export type BossEntryVerdict =
  | Readonly<{ result: 'LEGAL'; profile: BossProfileId; fingerprint: string; injected: readonly string[] }>
  | Readonly<{ result: 'REJECTED'; reason: 'PROFILE_DEPTH' | 'ADJACENT_REPEAT' | 'INVALID_MODS' | 'INVALID_IDENTITY' }>
  | Readonly<{ result: 'UNVERIFIED'; reason: 'DATUM' | 'MODS_UNPROVEN' | 'PROFILE' }>;

export const BOSS_ENTRY_VERSION = 1;
export const FINAL_DEPTH = 9;
/** Datum có proof SPEC-03/04/05: K-W v3 (mọi mapSeed 1..0xffffffff đều tạo cùng hình học phòng Boss). */
export const PROVEN_DATUM = Object.freeze({ generatorVersion: 3 });

const NORMAL: readonly BossProfileId[] = ['warden', 'archer', 'binder'];

function hasForbiddenNodeTriple(modifiers: readonly Modifier[]): boolean {
  const byDepth = new Map<number, Set<string>>();
  for (const mod of modifiers) {
    let ids = byDepth.get(mod.depth);
    if (!ids) {
      ids = new Set<string>();
      byDepth.set(mod.depth, ids);
    }
    ids.add(mod.id);
  }
  for (const ids of byDepth.values()) {
    if (FORBIDDEN_NODE_TRIPLE.every(id => ids.has(id))) return true;
  }
  return false;
}

/** Kiểm điều kiện hợp lệ trước khi entry commit gate; không đổi seed, không reroll. */
export function checkBossEntry(payload: BossEntryPayload): BossEntryVerdict {
  if (!payload || payload.version !== BOSS_ENTRY_VERSION || !Array.isArray(payload.injected)) return { result: 'REJECTED', reason: 'INVALID_IDENTITY' };
  const { identity, modifiers, profile, previousProfile } = payload;
  if (!validIdentity(identity) || !isBossProfileId(profile) || previousProfile !== null && !isBossProfileId(previousProfile)) {
    return { result: 'REJECTED', reason: 'INVALID_IDENTITY' };
  }
  if (!validModifiers(identity.depth, modifiers) || hasForbiddenNodeTriple(modifiers)) return { result: 'REJECTED', reason: 'INVALID_MODS' };
  const final = identity.depth === FINAL_DEPTH;
  if (final ? profile !== 'regent' : !NORMAL.includes(profile)) return { result: 'REJECTED', reason: 'PROFILE_DEPTH' };
  if (identity.depth >= 2 && !final && previousProfile === profile) return { result: 'REJECTED', reason: 'ADJACENT_REPEAT' };
  if (identity.generatorVersion !== PROVEN_DATUM.generatorVersion) {
    return { result: 'UNVERIFIED', reason: 'DATUM' };
  }
  const { mapSeed, generatorVersion, nodeId, depth, ascension, modifierSnapshotId } = identity;
  return { result: 'LEGAL', profile, injected: payload.injected,
    fingerprint: JSON.stringify([BOSS_ENTRY_VERSION, profile, generatorVersion, mapSeed, nodeId, depth, ascension, modifierSnapshotId]) };
}

/** Ca fixture: profile → depth và previousProfile đại diện hợp lệ. Mọi giá trị này là chẩn đoán, không đọc từ tree. */
export const BOSS_ENTRY_CASES: Readonly<Record<BossProfileId, Readonly<{ depth: number; previousProfile: BossProfileId | null }>>> = {
  warden: { depth: 1, previousProfile: null },
  archer: { depth: 2, previousProfile: 'warden' },
  binder: { depth: 2, previousProfile: 'warden' },
  regent: { depth: FINAL_DEPTH, previousProfile: 'binder' },
};
