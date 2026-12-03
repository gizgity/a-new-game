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

- **Polish sau H-P7 (`2026-12-03`):**
  - **Solid Enemy Occlusion (giống Boss):** bỏ occlusion fade trên quái thường (pack actors, Boss adds và static preview) trong `src/render/three/ThreeActorLayer.ts`, giữ alpha `1.0` (`normalBuckets[0]`, `depthWrite: true`, `transparent: false`) để khi nhân vật đứng sau quái thì nhân vật bị che bởi quái theo depth buffer và quái không bị mờ/mất visibility.
  - Kiểm tự động: `npm run typecheck`, `npm test` (**263/263 PASS**), `npm run build` PASS.

## NEXT ACTION
User playtest kiểm tra hành vi đứng sau quái thường và Boss adds (nhân vật bị che, quái giữ 100% visibility giống Boss) trên bản deploy GitHub Pages; chờ phản hồi hoặc yêu cầu tiếp theo.
