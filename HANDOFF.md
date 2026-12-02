# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · `H-P5` (`AWAITING PLAYTEST`) · 2026-12-02

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P4` (`DONE` / `ACCEPTED`):** Render Adapter, Three.js WebGPU/WebGL2, 60 FPS crowd 200 quái, PBR env + Tường Nam cutaway, Dev Panel `F9` + nút `DEV` mobile (dev-only), Player 116-frame sprite sheet + GPU Combat VFX, 4 Boss 2.5D HD-2D (`ACCEPTED 2026-12-02`, rework VFX skill Boss để lượt sau).
- **`H-P5` — Fractured Occult Crisp HUD & Full Expedition UX (Hoàn tất 5a→5d, kỹ thuật PASS — chờ User playtest `2026-12-02`):**
  - **5a — Design Tokens `K-U1` (`src/ui/hd2dTokens.css`):** hệ màu Obsidian / Cyan / Mint / Violet / Amber / Crimson, hình học khung vát góc (`--hd-chamfer-*`, `--hd-octa`), font không chân sắc nét cho tiếng Việt (`vi`/`en`).
  - **5b — Combat HUD (`expeditionApp.ts`, `dungeon.css`, `dungeonP3.css`):**
    - Vitals vát góc obsidian viền Mint + thanh máu rõ trạng thái máu thấp.
    - **Top-Center Boss Health Bar (`.hd-boss-bar`):** tên Boss i18n, HP số (`tabular-nums`), thanh damage-drain trượt trễ, 3 vạch chia mốc pha (`25% / 50% / 75%`), bảng màu bản sắc riêng cho cả 4 Boss (Warden, Archer, Binder, Regent + pha 2) và tự tránh đè HUD trên mobile/desktop.
    - Skill Bar & Mobile Touch Controls: nút bát giác obsidian mảnh giữ SVG geometric glyphs sắc nét, cooldown sweep rõ cả grayscale, joystick obsidian gọn 4 góc.
    - Minimap & Utility Tools: khung vát góc obsidian viền Cyan đồng bộ.
  - **5c — Full Expedition UX (`dungeonP5.css` + `dungeonP3.css`):** đồng bộ toàn bộ Menu chính, Cây 9 nấc D1–D9, Reward Draft, Build/Skill Panel, Pause, Settings, Tutorial, Victory/Defeat sang Fractured Occult Obsidian; giữ 100% i18n `vi`/`en` và touch target ≥ 44px.
  - **Verify:** `npm run typecheck`, `npm test` (`261/261` PASS), `npm run build` PASS.

## NEXT ACTION
**Chờ User playtest & duyệt `H-P5`** trên Mobile (portrait 390 / landscape 844) và Desktop (1440+): (1) Menu chính, Cây 9 nấc, Build/Reward/Settings/Pause đồng bộ Obsidian/Neon Occult; (2) Combat HUD không che 4 góc, nút skill bát giác + cooldown đọc rõ; (3) Vào phòng Boss (`F9` hoặc nút `DEV`) kiểm tra **Boss Health Bar** mép trên giữa cho cả 4 Boss (Warden/Archer/Binder/Regent pha 2). Sau khi User duyệt `H-P5`, chốt wrapper PC (Electron/Tauri v2) và chuyển sang **`H-P6`**.
