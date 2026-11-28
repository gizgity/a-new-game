# DR-P5-CODE-03 — UI Cây hành trình, Menu Unlock/Ascension, Result & i18n (vi/en)

Parent milestone: DR-P5
Kind: CODE
Status: DONE
Revision: 1
Session assignment: 2026-11-28 (Orchestrator → Coder → Reviewer/QA)
Source: [K-X §6](../specs/DR-P5_EXPEDITION.md), [DR-P5-CONCEPT-01](DR-P5-CONCEPT-01.md), [R10/R11/R12](../../REVIEW_V1.md#r10).
Lock binding: DR-P5_LOCK.json rev1 (LOCKED 2026-11-28) + target DR-P5-UI-T01 rev1
Execution card: docs/combat-v2/tasks/DR-P5-CODE-03.md

## Intent và scope
- **Vấn đề / before:** Chưa có giao diện DOM/CSS và từ điển `vi`/`en` cho vòng lặp ngoài trận (Menu/Ascension/Continue, Unlock Catalog 9 mục, Tree 9 nấc + Preview mod/delta `+0` + Confirm, Victory/Defeat Summary, Storage retry & Corrupt reset).
- **Outcome / after:** Có `src/ui/DungeonExpeditionUi.ts`, `src/ui/dungeonP5.css` và đủ key `vi`/`en` trong `src/i18n.ts` khớp đúng target `DR-P5-UI-T01` đã duyệt, hỗ trợ cả touch (≥44 CSS px) và keyboard/mouse, không click-through.
- **IN:** DOM/CSS UI ngoài trận DR-P5, toàn bộ key `vi`/`en` (gồm tên & mô tả 22 modifier `B01–B10`, `D01–D12`, 4 Boss, Ascension 0–4, thông báo lỗi storage/corrupt), unit test kiểm độ phủ key `vi`/`en`.
- **OUT:** chưa nối vào vòng lặp combat Phaser (`CODE-04`), không thay đổi HUD trong trận P2/P3, không thêm 22 icon mod trang trí, không làm tutorial/audio P6.

## Dependencies và thứ tự
- **Spec dependencies:** `K-X §6`, target `DR-P5-UI-T01` (khóa tại `DR-P5_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P5-CODE-02`, `DR-P5-CONCEPT-01` + lock DR-P5 rev1.
- **Output artifacts dự kiến:** `src/ui/DungeonExpeditionUi.ts`, `src/ui/dungeonP5.css`, cập nhật `src/i18n.ts`, báo cáo `docs/dungeon-redesign/evidence/DR-P5-CODE-03/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-CODE-03.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5-CODE-04`, `DR-P5-VERIFY-01`.

## Việc cần làm cụ thể
1. Bổ sung toàn bộ key `vi` và `en` vào `src/i18n.ts` (dùng `t(key)` và `tf(key, vars)`, không hardcode text trong UI).
2. Triển khai `src/ui/DungeonExpeditionUi.ts` và `src/ui/dungeonP5.css` theo đúng target `DR-P5-UI-T01`:
   - Menu chính: Continue lượt đang đi (nếu có), chọn Ascension đã mở (0–4), nút mở Unlock Catalog, nút bắt đầu lượt mới, chuyển ngôn ngữ `vi`/`en`.
   - Unlock Catalog: danh sách 9 mục (365 điểm), hiển thị đã mở / đủ điểm / thiếu điểm, thông báo "áp dụng cho hành trình sau", trạng thái full catalog giữ điểm dư.
   - Tree 9 nấc: vẽ đường nối SVG/CSS sạch, phân biệt node đã đi / có thể chọn / bị khóa sibling / final Regent; bấm node mở preview (mod riêng, tổng mod sau khi chọn, đánh dấu rõ `+0` khi chạm cap), nút Xác nhận vào node / Hủy preview, nút Chủ động kết thúc (ở `postBossTree`).
   - Result Summary (Victory / Defeat / Abandoned): thống kê node đã vượt, điểm meta đã bank, cấp Ascension mới mở (nếu có), nút về Menu / Unlock.
   - Hộp thoại lỗi Storage retry (giữ nguyên trạng thái hiện tại) và Corrupt reset (xác nhận reset profile rework, không đụng save cũ).
3. Kiểm tra nút tương tác ≥44 CSS px, chặn click-through xuống canvas, `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings
- **Target:** `DR-P5-UI-T01` (từ `DR-P5-CONCEPT-01`, đã duyệt).
- **UI vi/en:** 100% qua `t()` / `tf()`, kiểm không thiếu key giữa `vi` và `en`.

## Acceptance và evidence
- [ ] AC1: Mọi chuỗi hiển thị dùng `t()` / `tf()`, `vi` và `en` khớp 100% tập key.
- [ ] AC2: Bố cục khớp `DR-P5-UI-T01` ở 320/390/844/1440, không tràn chữ, touch target ≥44 CSS px, không thêm 22 icon mod.
- [ ] AC3: Mọi trạng thái (`menu`, `prep`, `confirmNode`, `postBossTree`, `finalVictory`, `defeat`, `storageError`, `corrupt`) hiển thị đúng dữ liệu thật từ `ExpeditionRun`.
- [ ] AC4: Typecheck, unit tests và build PASS; không hồi quy `DungeonP3Panel` / `CombatHUD`.

## Readiness và approval
- **Milestone lock status:** NOT_LOCKED (bắt buộc có `DR-P5_LOCK.json` rev1 và target `DR-P5-UI-T01`).
- **Execution authorized:** NO.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: `src/i18n.ts`, `src/ui/dungeonP5.css`, `src/ui/DungeonExpeditionUi.ts`, `tests/dungeon-p5-i18n.test.mjs`, `tests/dungeon-p5-ui.test.mjs`, `package.json`, `docs/dungeon-redesign/evidence/DR-P5-CODE-03/README.md`, `docs/combat-v2/tasks/DR-P5-CODE-03.md`.
- Technical / visual / user playtest: Technical PASS (typecheck, build, 507/507 tests trên `.test-build/` sạch, Reviewer/QA độc lập PASS sau vòng fix 1); Visual & User playtest chờ VERIFY-01.
- NEXT ACTION: Chuyển sang `DR-P5-CODE-04`.
