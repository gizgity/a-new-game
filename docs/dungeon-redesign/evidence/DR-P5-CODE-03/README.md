# DR-P5-CODE-03 — Bằng chứng triển khai UI Cây hành trình, Menu Unlock/Ascension, Result & i18n (`vi`/`en`)

Ngày chạy: 2026-11-28 · Spec: [K-X rev4 §6](../../planning/specs/DR-P5_EXPEDITION.md) · Target: [DR-P5-UI-T01 rev1](../../planning/references/DR-P5-CONCEPT-01/rev1/README.md) · Lock: [DR-P5_LOCK.json rev1](../../planning/locks/DR-P5_LOCK.json) · Ticket: [DR-P5-CODE-03](../../planning/tickets/DR-P5-CODE-03.md) · Card A-H2: [DR-P5-CODE-03](../../../combat-v2/tasks/DR-P5-CODE-03.md).

## 1. Các module đã tạo / cập nhật
- `src/i18n.ts`:
  - Bổ sung trọn bộ key song ngữ `vi` / `en` (khớp 100% tập key & placeholder) cho Menu chính, Continue run, Ascension `A0–A4`, Unlock Catalog 9 mục (`A3/A4/A6/A8`, `P1/P2/P3/P5/P6`), Cây hành trình 9 nấc + Node Preview + cảnh báo `CAP +0`, đủ 22 modifier (`B01–B10`, `D01–D12`), tên 4 Boss (`warden`, `archer`, `binder`, `regent`), Result Summary (`finalVictory`, `defeat`, `abandoned`), và hộp thoại lỗi `Storage Retry` / `Corrupt Reset`.
  - Bổ sung guard `typeof document !== 'undefined'` trong `setLocale` và export `getLocale()`.
- `src/ui/dungeonP5.css`:
  - Đồng bộ hoàn toàn với target `DR-P5-UI-T01 rev1` và bảng màu tối/đá khắc/vàng đồng–ngọc bích–san hô của `dungeonP3.css`; toàn bộ class dùng tiền tố `.p5-*`.
  - Hỗ trợ responsive `320px`, `390px`, `844px` ngang và `1440px` desktop (2 cột Tree + Preview từ `≥820px`, 1 cột dưới `820px`, `overflow-x: hidden`), nút tương tác tối thiểu `44×44 CSS px`, phân biệt trạng thái bằng hình dạng viền + nhãn chữ + gạch ngang trong thang xám, không thêm 22 icon mod trang trí (R11), chặn click-through (`pointer-events: auto` trên `.p5-shell`).
- `src/ui/DungeonExpeditionUi.ts`:
  - Component DOM thuần TypeScript điều khiển bởi `ExpeditionController`, render đúng dữ liệu thật cho mọi trạng thái (`menu`, `unlock`, `prep`, `confirmNode`, `postBossTree`, `finalVictory`, `defeat`, `abandoned`, `storage-write-failed`, `corrupt`).
  - Toàn bộ text qua `t()` / `tf()`; chặn lan truyền sự kiện (`pointerdown`, `pointerup`, `mousedown`, `mouseup`, `click`, `wheel`, `touchstart`, `touchend`, `keydown`, `keyup`) xuống canvas phía sau; nút `abandonRun()` chỉ hiển thị ở `postBossTree`.
- `tests/dungeon-p5-i18n.test.mjs` & `tests/dungeon-p5-ui.test.mjs` & `package.json`:
  - Giữ nguyên `rootDir = src/game/` cho lệnh `tsc` đầu tiên và bổ sung lệnh `tsc` riêng cho `src/ui/DungeonExpeditionUi.ts src/i18n.ts` ra `--outDir .test-build/p5-ui` trong `package.json`.
  - Kiểm chứng 100% độ khớp key & placeholder `vi`/`en`, đủ 22 mod/4 Boss/9 unlock, `tf()`, và vòng đời UI + retry storage (gồm đồng bộ locale khi retry) + corrupt reset + chặn click-through.

## 2. Kết quả kiểm tra kỹ thuật
- Xóa sạch `.test-build/` trước khi chạy lại toàn bộ các bước biên dịch `tsc` trong `package.json`: PASS (`0` lỗi).
- `npm run typecheck`: PASS (`0` lỗi).
- Biên dịch `.test-build` + `.test-build/p5-ui` + `.test-build/hud` + `.test-build/touch` + `node --test tests/*.test.mjs`: `507/507` PASS (`0` fail, bao gồm `3/3` tại `tests/dungeon-p5-i18n.test.mjs` và `2/2` tại `tests/dungeon-p5-ui.test.mjs`).
- `npm run build`: PASS (`tsc --noEmit` + `vite build`).
- Lưu ý môi trường: kiểm tra layout/chạm thật trên trình duyệt/thiết bị thực và nối vào runtime Phaser sẽ thực hiện ở `DR-P5-CODE-04` và `DR-P5-VERIFY-01`.
