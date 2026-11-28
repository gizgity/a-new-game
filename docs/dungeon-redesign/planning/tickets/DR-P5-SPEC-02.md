# DR-P5-SPEC-02 — Meta Unlock, Ascension, Settlement và Lưu trữ (Fresh Profile)

Parent milestone: DR-P5
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: `/dungeon-planning next` · 2026-11-28
Source: [R04](../../REVIEW_V1.md#r04), [R09](../../REVIEW_V1.md#r09), [R10](../../REVIEW_V1.md#r10), [K-B rev7 §3.4](../specs/DR-P4_BOSSES.md#34-kết-quả-và-settlement), [K-X rev3 §4–5](../specs/DR-P5_EXPEDITION.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P5-SPEC-02.md)

## Intent và scope
- **Vấn đề / before:** `src/game/progression.ts` phục vụ arena production (`cursebreak.save.v1`); dungeon hiện chỉ chạy 1 map trong bộ nhớ (`p2Run.ts`), chưa có schema profile rework bền vững, banking meta, mở Ascension, idempotency checkpoint/claim, hay cơ chế xử lý lỗi ghi và dữ liệu hỏng.
- **Outcome / after:** `K-X §4–5` hoàn chỉnh không còn TBD; có schema JSON v1, state machine 12 trạng thái, thứ tự transaction cho mọi mốc (start, confirmNode, entry snapshot, Boss clear/final/defeat, claim, abandon, unlock, reload, storage fail, corrupt reset) và bộ test vector tĩnh.
- **IN:** schema profile rework v1 và namespace tách biệt production, catalog snapshot, bảng điểm/ceil/Ascension 0–4, thứ tự atomic write, idempotency ledger, storage failure retry, corrupt backup & reset UX, settings defaults R10.
- **OUT:** chưa viết code production (`src/`), không migrate save production, không thêm cosmetic/cloud save/sink điểm mới.

## Dependencies và thứ tự
- **Spec dependencies:** `DR-P5-SPEC-01` (tree/mod schema), K-A rev1 (`DungeonRewardState`, `DungeonBuild`), K-B rev7 §3.4 (outcome envelope).
- **Artifact/task dependencies:** `DR-P5-SPEC-01`.
- **Output artifacts dự kiến:** cập nhật `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md` (§4–5), bộ vector kiểm chứng `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-02/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-SPEC-02.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5-CODE-02`, `DR-P5-CODE-04`.

## Việc cần làm cụ thể
1. Chốt schema JSON v1 cho Profile rework (`cursebreak.dungeon.profile.v1`), backup corrupt (`cursebreak.dungeon.profile.corrupt.v1`) và đối chiếu cách ly tuyệt đối với `cursebreak.save.v1` / `cursebreak.pending.v2`.
2. Chốt công thức điểm meta (`Math.ceil(base * ascMult)`), tổng 108/128/144/161/175, luật bank 1 lần theo `outcomeId`, luật mở khóa 9 mục (365 điểm) chỉ áp cho hành trình sau, xử lý điểm dư khi full catalog, và điều kiện mở cấp Ascension `0..4`.
3. Chốt state machine đầy đủ (`menu`, `prep`, `confirmNode`, `inNode`, `postBossPending`, `postBossTree`, `finalVictory`, `defeat`, `abandoned`, `corrupt`) kèm ma trận hành vi khi Reload ở từng trạng thái.
4. Chốt thứ tự giao dịch cho: (a) Confirm node → khóa siblings & lưu entry snapshot; (b) `normal-clear` → xác minh Player sống → bank meta 1 lần → tạo pending offer cố định → refill → ghi atomic; (c) `final-clear` → bank final + bonus → mở Ascension → terminal; (d) `defeat` (kể cả đồng tick Boss chết) → terminal không bank Boss hiện tại, không undo; (e) Storage write fail → giữ nguyên màn hình và payload để retry; (f) Corrupt JSON/schema → lưu raw backup 1 lần và hiển thị lựa chọn reset profile rework.
5. Chốt Settings defaults R10 (vi, auto-main on, 80/45/80%, mute off, reduceCameraShake off) và lập bộ ≥15 vector tĩnh (`X-01..X-15`) bàn giao cho `CODE-02`.

## Visual/audio/UI bindings
N/A — đặc tả dữ liệu/transaction; hiển thị lỗi/summary thuộc `DR-P5-CONCEPT-01`.

## Acceptance và evidence
- [x] AC1: Schema JSON v1 đầy đủ field, version, idempotency keys (`bankedOutcomeIds`, `claimId`) và chứng minh cách ly 100% khỏi save legacy (`cursebreak.save.v1`, `cursebreak.pending.v2`).
- [x] AC2: Worked calculations khớp toàn bộ bảng R04 (9 unlock = 365, A0–A4 full-clear = 108/128/144/161/175 bằng số nguyên chính xác).
- [x] AC3: Bộ vector `X-01..X-15` phủ đủ reload entry/pending/postBoss/terminal, simultaneous death, storage write error retry, và corrupt backup/reset.
- [x] AC4: Không thay đổi baseline R04/R10.

## Readiness và approval
- **Blocking TBD:** `G-P5-03` đã đóng ở K-X rev3.
- **Milestone lock status:** NOT_LOCKED (design-only trước lock).
- **Execution authorized:** `/dungeon-planning next` · 2026-11-28.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: [K-X rev3](../specs/DR-P5_EXPEDITION.md), [Bộ vector X-01..X-15](../evidence/DR-P5-SPEC-02/README.md), [Card A-H2](../../../combat-v2/tasks/DR-P5-SPEC-02.md). Chưa commit.
- Technical / visual / user playtest: Technical (design spec) PASS · Visual/Playtest N/A.
- NEXT ACTION: `DR-P5-CONCEPT-01` khi người dùng gọi `/dungeon-planning next`.
