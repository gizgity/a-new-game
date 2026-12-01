# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · `H-P4` rev2 (`AWAITING PLAYTEST`) · 2026-12-01

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P3` (`DONE` / `ACCEPTED`):** Render Adapter, Three.js WebGPU/WebGL2, 60 FPS crowd 200 quái, PBR env + Tường Nam cutaway, Dev Panel `F9`, Player 116-frame sprite sheet + normal map + nội suy mượt 120/144Hz.
- **`H-P4` rev2 (Hoàn tất Nhóm 1 + Nhóm 2, kỹ thuật PASS — chờ User playtest `2026-12-01`):**
  - **Nhóm 1 — Làm lại toàn bộ hệ VFX tách biệt bản sắc (`ThreeVfxMasks.ts` 16 mask riêng + `ThreeSkillVfx.ts` nối trực tiếp `BossVfxPresentation`):**
    - Đủ 100% 6 loại VFX quái thường (`Grunt` cào đỏ `claw`, `Bulwark` nứt xanh `crack`+`hex`, `Volatile` nổ lửa `flame`+`crack`, `Affix` cột vàng `pillar` / tia `beam`, đạn `Archer`/`Spines`), đủ 30 loại VFX + trạng thái liên tục của 4 Boss từ `p4BossVfxView.ts`, và tách riêng hình dạng `A1..A8` cho Player (`A3` lục giác `hex`, `A5` trụ lửa + `crack`, `A7` khiên bát giác `octa`).
  - **Nhóm 2 — Sửa Warden & dựng Seal Binder 3D bằng Blender 5.3.0:**
    - **Warden:** khóa `footY = 198` cho mọi pose (`build-boss-hd2d.mjs`), thêm `stableFacing` hysteresis chống lật hướng 45° khi đi vòng quanh Player, không cắt ngang chu kỳ đi sang `frames.hit` khi bị đánh (giữ white hit-flash shader), và nhịp bước nặng `stride / 22`.
    - **Seal Binder (Blender 5.3.0 local đã cài sẵn!):** dựng 3D đá vát cạnh đúng 100% silhouette gốc (`docs/hd2d-redesign/art/H-P4-ART-02/scripts/bake_binder_blender.py` + `pack-binder-blender.mjs`), bake đủ 10 pose + `binder/seal` sang [boss-binder-hd2d.png](public/assets/hd2d/actors/boss-binder-hd2d.png) (`1280×479`) và **true 3D tangent-space normal map** [boss-binder-hd2d-normal.png](public/assets/hd2d/actors/boss-binder-hd2d-normal.png) (xóa bản primitive `ThreeBinderMonolith.ts`).
  - **Verify:** `npm run typecheck`, `npm test` (`261/261` PASS), `npm run build` PASS.

## NEXT ACTION
**Chờ User playtest/duyệt `H-P4` rev2** (chạy `npm run dev` → mở `?renderer=three`, bật `F9` kiểm tra): (1) Seal Binder bản Blender 3D + normal map thật; (2) Warden đi vòng & ra đòn không còn giật/cancel animation; (3) VFX quái thường & 4 Boss đã hiện đầy đủ, hết trùng lặp. Sau khi duyệt, chốt chuyển sang `H-P5` (hoặc dùng Blender đã cài sẵn làm thêm frame đi bộ quái/Boss nếu User muốn).
