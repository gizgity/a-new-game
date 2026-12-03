# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · `H-P6` (`AWAITING PLAYTEST`) · 2026-12-03

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P5` (`DONE` / `ACCEPTED`):** Three.js WebGPU/WebGL2 HD-2D renderer, PBR env + Tường Nam cutaway, Dev Panel `F9` + mobile `DEV` (dev-only), Player 116-frame + GPU Combat VFX, 4 Boss 2.5D HD-2D (`H-P4`), Fractured Occult Crisp HUD + Boss Health Bar + Slay-the-Spire animated Expedition Tree (`H-P5`).
- **`H-P6` — Gỡ bỏ hoàn toàn Phaser & Three.js làm renderer mặc định duy nhất cho Web (chốt User `2026-12-03`: tạm bỏ qua PC wrapper packaging):**
  - Đã xóa sạch **9 file Phaser-only** (`src/render/phaser/PhaserDungeonAdapter.ts`, `environment.ts`, `gateClosing.ts`, `p2HitView.ts`, `p2SkillVfxView.ts`, `p2ThreatView.ts`, `p2View.ts`, `p4BossVfxView.ts`, `view.ts`) và gỡ sạch import Phaser khỏi `ActorArt.ts`, `skillView.ts`.
  - Đã gỡ package `phaser` khỏi `package.json` (`npm uninstall phaser`), xóa chunk ~1.2 MB `PhaserDungeonAdapter` khỏi `dist/`.
  - `resolveRendererKind()` & `createDungeonRendererAdapter()` luôn dùng **Three.js HD-2D** mặc định — mở trực tiếp URL gốc (`/` hoặc `/a-new-game/`) là vào thẳng HD-2D không cần `?renderer=three`.
  - **Verify:** `npm run typecheck`, `npm test` (`261/261` PASS), `npm run build` PASS.

## NEXT ACTION
**Chờ User playtest nhanh URL gốc (không cần `?renderer=three`)** trên Desktop (`http://localhost:5173/a-new-game/`) và Mobile (`http://192.168.1.9:5173/a-new-game/`) để xác nhận `H-P6` DONE. Sau đó chuyển sang **rework VFX skill 4 Boss** hoặc **`H-P7` (Random Environment Props)** theo thứ tự User chọn.
