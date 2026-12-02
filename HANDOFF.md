# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · `H-P4` rev4 (`BOSS ART/ANIM ACCEPTED` · `VFX REWORK DEFERRED`) · 2026-12-02

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P3` (`DONE` / `ACCEPTED`):** Render Adapter, Three.js WebGPU/WebGL2, 60 FPS crowd 200 quái, PBR env + Tường Nam cutaway, Dev Panel `F9`, Player 116-frame sprite sheet + normal map + nội suy mượt 120/144Hz.
- **`H-P4` rev4 (Đã hoàn tất & User chốt phần image/animation Boss đạt `2026-12-02`; VFX skill Boss để rework sau):**
  - **4 Boss 2.5D HD-2D & Animation:**
    - **Seal Binder:** 2.5D trích trực tiếp 4 tranh concept đã duyệt (`build-binder-concept-hd2d.mjs`, 23 frame sắc nét) + normal/height displacement map + chuyển động bay/nâng/giáng/mở cánh/kẹt/vỡ mượt; đã xóa `ThreeBinderModel.ts`.
    - **Warden (`169`f), Archer (`214`f), Regent (`325`f):** nâng độ nổi khối 2.5D đồng bộ (`displacementScale: 0.92`, `normalScale: 2.8`, 2 lớp lưng obsidian `-0.22`/`-0.44`, đổ bóng khối trụ 3/4 vào diffuse), sửa bước chân luân phiên (`flipLower`) + `bossStride` đơn điệu không bị kéo lùi khi Player & Warden cùng di chuyển, thêm animation **Regent Void Blink** 3 nhịp (thu gọn tan mờ → chớp → hiện hình đáp xuống).
  - **Sửa lỗi Boss biến mất khi Player đứng khuất sau Boss (`ThreeActorLayer.ts`):** tắt occlusion fade trên cả 4 Boss → Boss luôn hiển thị 100%, chỉ nhân vật bị che khuất phía sau.
  - **Dev Panel (`DungeonDevPanel.ts` & `expeditionApp.ts`):** thêm nút **`DEV`** trên điện thoại, khóa chặt chỉ bật trong `import.meta.env.DEV` (production/GitHub Pages bị disable hoàn toàn), sửa lỗi `ADJACENT_REPEAT` / `PROFILE_DEPTH` khi chuyển Boss trong Dev Panel.
  - **Verify:** `npm run typecheck`, `npm test` (`261/261` PASS), `npm run build` PASS.

## NEXT ACTION
Chờ User kiểm nhanh lại lỗi Boss không còn biến mất khi Player đứng phía sau, sau đó chốt chuyển sang **`H-P5` (Fractured Occult Crisp HUD & Full Expedition UX)** (ghi chú: rework VFX skill của 4 Boss sẽ làm ở lượt sau theo yêu cầu User).
