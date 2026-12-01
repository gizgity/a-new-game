# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · `H-P4` rev3 (`AWAITING PLAYTEST`) · 2026-12-01

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P3` (`DONE` / `ACCEPTED`):** Render Adapter, Three.js WebGPU/WebGL2, 60 FPS crowd 200 quái, PBR env + Tường Nam cutaway, Dev Panel `F9`, Player 116-frame sprite sheet + normal map + nội suy mượt 120/144Hz.
- **`H-P4` rev3 (Làm lại toàn bộ độ nổi 2.5D & Animation 4 Boss — kỹ thuật PASS, chờ User playtest `2026-12-01`):**
  - **Seal Binder 3D Pixel Mesh (`src/render/three/ThreeBinderModel.ts`):** dựng 3D trực tiếp đúng concept Ấn Truy (giếng obsidian + lõi kim cương hổ phách xoay/phát sáng + chóp dưới viền đồng + 3 phiến đá vát cạnh + sọc đỏ + ấn 4 ô + nắp sau) với texture đá pixel `NearestFilter` + normal map, đổ bóng 3D thật, animation khớp mượt 60fps (`idle` bay thở, `rise`, `slam`, `open`/`open_active` mở 2 cánh 90°, `stuck` cắm nghiêng rung, `hit` giật + flash không đơ, `death` vỡ 3 mảnh).
  - **Mở rộng sprite & 2.5D Volumetric Relief cho 3 Boss (Warden, Archer, Regent):**
    - Mở rộng số frame tương đương/vượt Player (`116`f): **Warden `169`f**, **Archer `214`f**, **Regent `325`f** (`idle_0..3`, `walk_0..3`, `windup/active/recovery` 2 nhịp, `death_0..2`, khóa `footY` chống nhảy dọc).
    - Sinh bộ **sculpted multi-part 2.5D normal map (`normalScale 2.4`) + height/displacement map (`displacementScale 0.62`)** qua `build-boss-relief.mjs`, nối vào `PlaneGeometry(1,1,24,24)` trên cả WebGPU & WebGL2 (`ThreeAtlasLoader.ts`) + **rear dark-obsidian thickness shell** (`bossBackCard`) tạo bề dày khối thật ở góc nhìn nghiêng.
  - **Sửa triệt để lỗi Warden di chuyển & animation cả 4 Boss (`src/game/bossAnim.ts` + `ThreeActorLayer.ts`):** thêm `movingHoldSec = 0.22s` hysteresis chống hủy chu kỳ đi khi `replanTicks` dừng 6 tick, `stableFacing` cho mọi Boss, không cho `isHit` cắt ngang chu kỳ đi/đánh; giữ nguyên 100% lõi mô phỏng & digest.
  - **Verify:** `npm run typecheck`, `npm test` (`261/261` PASS), `npm run build` PASS.

## NEXT ACTION
**Chờ User playtest/duyệt `H-P4` rev3** (chạy `npm run dev` hoặc bản deploy GitHub Pages → mở `?renderer=three`, bấm `F9` vào phòng Boss và đổi từng Boss):
1. **Seal Binder:** kiểm tra khối 3D pixel + bóng đổ thật, đứng yên bay thở mượt, lên trời/giáng xuống, mở cánh 90° phát sáng lõi, kẹt đất, chết vỡ mảnh.
2. **Chain Warden:** chạy vòng quanh để kiểm tra Warden bước đi liên tục 4 nhịp không còn đơ/giật/cancel animation, độ nổi khối 2.5D + chiều dày lưng khi camera di chuyển, ra đòn `sweep`/`slam`/`hook` nhiều nhịp.
3. **Void Archer & Abyss Regent:** kiểm tra khối 2.5D nổi rõ, `idle`/`walk` 4 nhịp mượt, chuyển pha & đòn đánh rõ ràng.
Sau khi User duyệt `H-P4`, chuyển sang **`H-P5` (Fractured Occult Crisp HUD & Full Expedition UX)**.
