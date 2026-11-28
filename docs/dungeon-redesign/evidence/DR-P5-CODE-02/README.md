# DR-P5-CODE-02 — Bằng chứng triển khai Profile Rework, Meta/Ascension, State Machine & Atomic Persistence

Ngày chạy: 2026-11-28 · Spec: [K-X rev4 §4–5](../../planning/specs/DR-P5_EXPEDITION.md) · Lock: [DR-P5_LOCK.json rev1](../../planning/locks/DR-P5_LOCK.json) · Ticket: [DR-P5-CODE-02](../../planning/tickets/DR-P5-CODE-02.md) · Card A-H2: [DR-P5-CODE-02](../../../combat-v2/tasks/DR-P5-CODE-02.md).

## 1. Các module đã tạo / cập nhật
- `src/game/dungeon/expeditionProfile.ts`:
  - Namespace riêng `DUNGEON_PROFILE_KEY = 'cursebreak.dungeon.profile.v1'` và `DUNGEON_PROFILE_CORRUPT_KEY = 'cursebreak.dungeon.profile.corrupt.v1'`; tuyệt đối không đọc/ghi/xóa `cursebreak.save.v1`/`cursebreak.pending.v2` và không import `src/game/progression.ts`.
  - `StorageAccess` injectable + `defaultStorageAccess()`, `defaultDungeonSettings()` đúng R10, `defaultDungeonProfile()`, `validateDungeonProfile(raw)` kiểm tra chặt chẽ toàn bộ schema `DungeonProfileV1` & `ExpeditionRunRecord`.
  - `loadDungeonProfile(storage)` sao lưu raw corrupt đúng 1 lần khi `CORRUPT_KEY` trống và không xóa/ghi đè key chính; `resetCorruptDungeonProfile(storage)` chỉ reset khi user xác nhận mà giữ nguyên backup corrupt.
  - `saveDungeonProfileAtomic(storage, nextProfile)`, `pointsForAscension`, `buildCatalogFromUnlocks`, `buyUnlockInProfile`.
- `src/game/dungeon/expeditionRun.ts`:
  - `ExpeditionController` quản lý state machine hành trình (`menu`, `prep`, `confirmNode` preview read-only, `inNode`, `postBossPending`, `postBossTree`, `finalVictory`, `defeat`, `abandoned`, `corrupt`), `pendingCommit` + `retryCommit()` khi `storage.setItem` ném lỗi, `resetCorruptProfile()`, `updateSettings()`, `buyUnlock()`, `startRun()`, `previewNode()`, `confirmNode()`, `editBuild()`, `settleNodeOutcome()` (`normal-clear`, `final-clear`, `defeat`), `claimBossReward()`, `abandonRun()`, `leaveSummary()`.
  - Idempotency banking theo `bankedOutcomeIds` và claim thưởng Boss theo `lastClaimedBossReward` (`claimId` + `selectedId`), đồng thời tính và khóa `powerRating` + `adaptiveScale` trong `entrySnapshot` khi vào node.
- `tests/dungeon-expedition-profile.test.mjs` & `package.json`: thêm `expeditionProfile.ts` và `expeditionRun.ts` vào script `test`, bổ sung đủ 15 ca test phủ bảng điểm R04 (`108/128/144/161/175`, 9 unlock = `365`) và trọn bộ 15 vector `X-01..X-15`.

## 2. Kết quả kiểm tra kỹ thuật
- `npm run typecheck`: PASS (`0` lỗi).
- `tests/dungeon-expedition-profile.test.mjs`: `15/15` PASS (phủ đủ `X-01..X-15` và bảng điểm A0–A4 / 9 unlock = 365).
- Toàn bộ `node --test tests/*.test.mjs` (sau bước biên dịch `.test-build`): `502/502` PASS (`0` fail).
- `npm run build`: PASS (`tsc --noEmit` + `vite build`).
