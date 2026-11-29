# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Hoàn tất dọn dẹp repository sau release bản Dungeon Rework (DR-P1..DR-P6): gỡ bỏ hoàn toàn phiên bản Arena cũ, gộp entry chính vào `src/main.ts`, và audit lại toàn bộ tài liệu gốc cho khớp thực tế hiện tại.

## CURRENT — REPO CLEANUP & DOCS AUDIT · 2026-11-29

### 1. Dọn dẹp code, assets, tools và tests cũ
- **Entry duy nhất:** `index.html` → [src/main.ts](src/main.ts) bootstrap trực tiếp `mountDungeonExpeditionFixture` (`experienceP6: true`) từ [src/game/dungeon/expeditionApp.ts](src/game/dungeon/expeditionApp.ts) (di chuyển từ `src/playtest/dungeonExpeditionFixture.ts`).
- **UI Controls:** di chuyển `src/playtest/dungeonActionFixture.ts` → [src/ui/DungeonActionControls.ts](src/ui/DungeonActionControls.ts).
- **Xóa bỏ hoàn toàn bản cũ & harness trung gian:**
  - Xóa `audition.html`, `design-harness.html`, `harness-preview.html`, `src/entry.ts`, `src/style.css`, `src/playtest/`, `src/harness/`.
  - Xóa toàn bộ code Arena cũ trong `src/game/`, `src/game/config/`, `src/ui/` và 31 file test Arena cũ trong `tests/` (chỉ giữ `tests/dungeon-*.test.mjs`).
  - Tách sạch [ActorArt.ts](src/game/ActorArt.ts), [ActorPose.ts](src/game/ActorPose.ts), [movement.ts](src/game/movement.ts) khỏi `combat.ts` cũ.
  - Xóa assets thừa (`public/assets/arena/`, `public/assets/vfx/`, 4 file SVG HUD cũ trong `public/assets/ui/`) và `tools/pack-arrival-edge.py`.
  - Cập nhật [vite.config.ts](vite.config.ts) (bỏ multi-page harness) và [package.json](package.json) (`npm test` biên dịch đúng các module Dungeon + chạy `node --test tests/*.test.mjs`).

### 2. Audit tài liệu gốc & `docs/`
- Xóa các thư mục tài liệu lịch sử của bản Arena cũ trong `docs/` (`q1..q13`, `combat-v2`, `art-reference`, `early-run-balance`, v.v.); giữ nguyên [docs/dungeon-redesign/](docs/dungeon-redesign/).
- Viết lại [GAME_BRIEF.md](GAME_BRIEF.md), [ART_BIBLE.md](ART_BIBLE.md), [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md) đúng với kiến trúc và gameplay Dungeon Expedition hiện tại.

### 3. Kiểm chứng kỹ thuật
- `npm run typecheck`: **PASS**.
- `npm test`: **246/246** unit tests Dungeon **PASS** (`0 fail`, đã cập nhật test `V-11` trong [dungeon-crowd-perf.test.mjs](tests/dungeon-crowd-perf.test.mjs) theo `src/main.ts`).
- `npm run build`: **PASS** (`96` modules, `dist/` build sạch).
- **Chưa commit / chưa redeploy bản dọn dẹp.**
- **Phần DR-P6 chưa kiểm (`NOT CHECKED`):** thiết bị Android/iOS vật lý, iOS Safari, Tablet thật, Desktop chuột–phím thật, cảm nhận nghe nhạc & rung thực tế, **Visual Approval (bản tích hợp)** và **User Playtest Acceptance DR-P6**.

## NEXT ACTION
Người dùng kiểm tra diff / playtest bản hiện tại và xác nhận commit + deploy lên `main` (hoặc giao task cân bằng / tính năng tiếp theo). Checklist playtest DR-P6 tham chiếu tại [DR-P6-VERIFY-01/README.md](docs/dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md).
