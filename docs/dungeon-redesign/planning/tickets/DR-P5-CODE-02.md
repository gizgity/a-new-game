# DR-P5-CODE-02 — Profile Rework, Meta/Ascension, State Machine & Atomic Persistence

Parent milestone: DR-P5
Kind: CODE
Status: DONE
Revision: 1
Session assignment: 2026-11-28 (Orchestrator → Coder → Reviewer/QA)
Source: [K-X §4–5](../specs/DR-P5_EXPEDITION.md), [DR-P5-SPEC-02](DR-P5-SPEC-02.md), [R04/R10](../../REVIEW_V1.md#r04).
Lock binding: DR-P5_LOCK.json rev1 (LOCKED 2026-11-28)
Execution card: docs/combat-v2/tasks/DR-P5-CODE-02.md

## Intent và scope
- **Vấn đề / before:** Chưa có lớp profile/persistence riêng cho dungeon rework; hành trình chỉ chạy trong RAM 1 map (`p2Run.ts`), chưa có banking meta, mở khóa 9 mục, Ascension 0–4, checkpoint reload hay xử lý lỗi storage/corrupt.
- **Outcome / after:** Có `expeditionProfile.ts` và `expeditionRun.ts` chạy đầy đủ state machine 12 trạng thái, atomic save trên namespace tách biệt production, idempotency banking/claim, xử lý storage fail retry và corrupt backup/reset; vượt qua toàn bộ test vector `X-01..X-15`.
- **IN:** `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/expeditionRun.ts`, unit tests `tests/dungeon-expedition-profile.test.mjs`.
- **OUT:** chưa nối DOM/CSS (`CODE-03`), chưa nối Phaser/entry (`CODE-04`), tuyệt đối không chạm `src/game/progression.ts` hay key `cursebreak.save.v1` / `cursebreak.pending.v2`.

## Dependencies và thứ tự
- **Spec dependencies:** `K-X §4–5` (khóa tại `DR-P5_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P5-SPEC-02`, `DR-P5-CODE-01` + lock DR-P5 rev1.
- **Output artifacts dự kiến:** các file `src/` & `tests/` trên, báo cáo `docs/dungeon-redesign/evidence/DR-P5-CODE-02/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-CODE-02.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5-CODE-03`, `DR-P5-CODE-04`.

## Việc cần làm cụ thể
1. Tạo `src/game/dungeon/expeditionProfile.ts`: load/save atomic qua `StorageAccess` injectable, namespace `cursebreak.dungeon.profile.v1`, backup corrupt 1 lần vào key riêng + hàm reset profile rework, settings defaults R10, banking meta (`Math.ceil` theo A0–A4), mua 9 unlock (365 điểm) chỉ giữa các lượt, mở cấp Ascension 0–4.
2. Tạo `src/game/dungeon/expeditionRun.ts`: state machine hành trình (`menu`, `prep`, `confirmNode`, `inNode`, `postBossPending`, `postBossTree`, `finalVictory`, `defeat`, `abandoned`), quản lý catalog snapshot, entry snapshot cố định seed/mod/build kèm `powerRating` & `adaptiveScale` (`K-X rev4 §4.3 & §5.2`), settlement từ envelope K-E/K-B (`normal-clear`, `final-clear`, `defeat`), idempotency `outcomeId`/`claimId`, giữ màn hình khi storage ghi lỗi để retry.
3. Viết focused tests trong `tests/dungeon-expedition-profile.test.mjs` phủ đủ bộ vector `X-01..X-15` (gồm reload ở từng trạng thái, simultaneous death, storage quota error retry, corrupt JSON recovery, và test khẳng định `cursebreak.save.v1`/`pending.v2` hoàn toàn không bị đọc/ghi).
4. Chạy `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings
N/A — logic dữ liệu và state machine thuần TS.

## Acceptance và evidence
- [ ] AC1: Vượt qua 100% vector `X-01..X-15` (banking 108/128/144/161/175, 9 unlock = 365, mở Ascension, reload mọi checkpoint không dupe/không undo).
- [ ] AC2: Khi giả lập `setItem` ném lỗi, state trong bộ nhớ và màn hình chờ retry được giữ nguyên, không mất reward hay nhảy node.
- [ ] AC3: Khi nạp JSON/schema hỏng, lưu raw backup đúng 1 lần và không tự xóa dữ liệu lỗi trước khi người dùng xác nhận reset.
- [ ] AC4: Save production (`cursebreak.save.v1`, `cursebreak.pending.v2`) hoàn toàn bất biến; toàn bộ test cũ PASS.

## Readiness và approval
- **Milestone lock status:** NOT_LOCKED (bắt buộc có `DR-P5_LOCK.json` rev1).
- **Execution authorized:** NO.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/expeditionRun.ts`, `tests/dungeon-expedition-profile.test.mjs`, `package.json`, `docs/dungeon-redesign/evidence/DR-P5-CODE-02/README.md`, `docs/combat-v2/tasks/DR-P5-CODE-02.md`.
- Technical / visual / user playtest: Technical PASS (typecheck, build, 502/502 tests gồm X-01..X-15, Reviewer/QA độc lập PASS); Visual N/A; User playtest chờ VERIFY-01.
- NEXT ACTION: Chuyển sang `DR-P5-CODE-03`.
