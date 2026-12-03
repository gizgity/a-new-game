# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Hoàn tất initiative `hd2d-redesign` trên `main`: chuyển toàn bộ CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Blender 3D Props)** theo roadmap `H-P1`..`H-P7`.

## CURRENT — `hd2d-redesign` (`ALL MILESTONES H-P1..H-P7 DONE / ACCEPTED`) · 2026-12-03

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **Hoàn thành & User nghiệm thu 100% (`2026-12-03`):**
  - `H-P1`..`H-P6` + Rework 3D GPU VFX skill 4 Boss: `DONE` / `ACCEPTED`.
  - **`H-P7` — Random Environment Props (rev4 — Blender 5.3 3D Kit + 10 Non-Repeating Room Blueprints):** User nghiệm thu (`"ok duyeejt"`, `2026-12-03`):
    - 14 props 3D Pixel-PBR dựng trong Blender 5.3 (`tools/blender/` → `public/assets/hd2d/props/dungeon-props-kit.glb`), batch `InstancedMesh` + Bayer dither cutaway + bóng tiếp sàn mềm.
    - 10 mẫu phòng riêng không lặp (Bag/Deck shuffle), 4 kiểu sàn kiến trúc (`carpet`, `mosaic`, `ritual_seal`, `cracked_stone`), 3 tông ánh sáng (`sanctum_cyan`, `torch_amber`, `crypt_violet`), cổng vòm hành lang nối kín tường 2 bên, 0 blocking trong phòng Boss.
    - Đã cài 3 skill từ `gamedev-skills/awesome-gamedev-agent-skills` vào `.agents/skills/` (`level-design`, `procedural-gen`, `threejs-materials-lighting`).
    - Kiểm tự động: `npm run typecheck`, `npm test` (**263/263 PASS**), `npm run build` PASS.

- **Polish & Combat Balance sau H-P7 (`2026-12-03`):**
  - **Solid Enemy Occlusion (giống Boss):** bỏ occlusion fade trên quái thường (pack actors, Boss adds và static preview) trong `src/render/three/ThreeActorLayer.ts`, giữ alpha `1.0` (`normalBuckets[0]`, `depthWrite: true`, `transparent: false`) để khi nhân vật đứng sau quái thì nhân vật bị che bởi quái theo depth buffer và quái không bị mờ/mất visibility.
  - **Cài 3 skill cân bằng game vào `.agents/skills/`:** `balance-check` (`Donchitos/Claude-Code-Game-Studios` ★41.8k), `rpg` (`gamedev-skills/awesome-gamedev-agent-skills` ★13k), `game-balance-analysis` (`Yuki001/game-dev-skills`).
  - **Cân bằng tốc độ di chuyển & A1 (Liềm quét) vs A2 (Đạn tinh thạch):**
    - `PLAYER_SPEED`: `260` → **`120 px/s`** (chỉ nhỉnh nhẹ hơn Grunt `100` / Volatile `110`, bằng Warden/Binder `120`, chậm hơn đạn địch `224 px/s` → bắt buộc dùng Dash khi né đòn rộng/bị áp sát); tách `BOSS_DODGE_WITNESS_SPEED = 260` cho chứng minh admission của 4 Boss để giữ nguyên timing gió đòn sắc bén mà Boss không bị kẹt `WAIT`; chỉnh nhịp frame bước chân `playerAnim` (`0.52 → 0.95`) để không bị slow-mo.
    - **A1 (Liềm quét):** `damage: 80 → 58`, `interval: 0.55s → 0.60s` (`145.5 → 96.7` ST DPS, bằng 52% A2), `radius: 3.2D → 2.4D` (ngắn hơn Bulwark `2.8D`), `sweepHalfAngle: 75° → 52°` (góc quét `150° → 104°`, diện tích quét `-61%`), giữ nguyên A2 (`75 dmg / 0.40s = 187.5` ST DPS) để không gây power creep.
  - Kiểm tự động: `npm run typecheck`, `npm test` (**263/263 PASS**), `npm run build` PASS.

## NEXT ACTION
User playtest kiểm tra cảm nhận tốc độ chạy mới (`120 px/s`, cần dùng Dash để né), độ mạnh/tầm quét A1 (Liềm quét) so với A2 (Đạn tinh thạch) trên dev server (`http://localhost:5173/a-new-game/`) hoặc GitHub Pages; chờ phản hồi để tinh chỉnh tiếp nếu cần.
