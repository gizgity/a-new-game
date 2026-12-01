# H-P2 Milestone Review & Playtest Handover — Unified HD-2D Environment PBR Kit & Core Actors (`?renderer=three`)

- **Milestone:** `H-P2` — Unified HD-2D Environment Kit (`K-A1`) & Core Actors: Player + Turret + 4 Pack Roles (`K-A2`)
- **Branch:** `spike/hd2d-redesign` (không chạm `main`)
- **Lock:** [H-P2_LOCK.json](../../planning/locks/H-P2_LOCK.json) (`LOCKED`, rev1, `"lgtm"`, 2026-11-30)
- **Date:** `2026-11-30`
- **Status:** `READY_FOR_USER_PLAYTEST_ACCEPTANCE` (`Technical PASS` ≠ `User Playtest Acceptance`)

---

## 1. Phần đã kiểm chứng tự động (Technical PASS)

### 1.1. Build, Typecheck & Unit Tests
- **`npm run typecheck`:** **PASS** (`tsc --noEmit`, 0 lỗi).
- **`npm test`:** **PASS** (**261 / 261** tests, 0 fail, 0 skipped):
  - `246 / 246` unit tests lõi Dungeon/Simulation/Audio/HUD hiện hữu (bảo toàn 100% bất biến `H01`).
  - `3 / 3` tests trong `tests/hd2d-render-adapter.test.mjs` (`resolveRendererKind` mặc định `'phaser'`, `WorldCamera.setProjection`, `ThreeCameraRig` roundtrip `< 0.5` world px).
  - `5 / 5` tests mới trong `tests/hd2d-env-pbr.test.mjs` (`loadThreeEnvironmentAssets` đủ 15 maps đúng `colorSpace`/`NearestFilter` vs `LinearMipmapLinearFilter`/`anisotropy`, fallback procedural an toàn khi lỗi ảnh, `AbortSignal`, `disposeThreeEnvironmentAssets` idempotent, UV `0.25` của `4×4` cells, cao độ đài lửa `3.40`/`3.59`/`3.90`, `materialFactory` WebGPU).
  - `7 / 7` tests mới trong `tests/hd2d-actors-atlas.test.mjs` (`parseAtlasFrames` 24 PPU khớp 1:1 world units & 16 PPU cho 4 Boss/legacy, độ phủ `92` Player+Turret + `500` Pack frames & 17 biến thể `bindings-v1.json`, `quantizeFadeBucket` 5 bậc + `stepOcclusionFade` hysteresis `0.08s` zero-allocation, parallel load + fallback có chọn lọc + `AbortSignal`, bóng silhouette WebGPU `maskShadowNode` + WebGL2 `MeshDepthMaterial`, `ThreeAtlasRegistry.dispose()` & `ThreeActorLayer.dispose()` idempotent).
- **`npm run build`:** **PASS** (`tsc --noEmit && vite build`, `122 modules transformed`, built in `8.97s`; giữ tách chunk `PhaserDungeonAdapter` và `ThreeDungeonAdapter`).

### 1.2. Tài sản Production & Kiểm định Độc lập (Reviewer/QA `PASS` 100%)
- **`H-P2-ART-01` (QA độc lập `PASS`, vòng 1):** Đủ **15 runtime PBR PNG** tại `public/assets/hd2d/env/` (`~2.95 MB < 8.00 MB` VRAM RGBA8 + mipmaps), đúng dải sRGB/roughness/emissive `K-A1`, nguồn tách biệt tại [H-P2-ART-01/MANIFEST.md](../../art/H-P2-ART-01/MANIFEST.md), không chạm `public/assets/dungeon/`.
- **`H-P2-ART-02` (QA độc lập `PASS`, vòng 1):** Đủ **2 runtime HD-2D Atlases** tại `public/assets/hd2d/actors/` (`player-hd2d`: `768×480`, `92` frames, `1.41 MB`; `pack-actors-hd2d`: `2048×1344`, `500` frames, `10.50 MB`; tổng **`11.91 MB < 12.00 MB`** VRAM, `0` pixel bán trong suốt `alpha ∈ [1..254]`), kèm [bindings-v1.json](../../art/H-P2-ART-02/bindings-v1.json) schema v2 và [MANIFEST.md](../../art/H-P2-ART-02/MANIFEST.md), không chạm atlas Phaser legacy.
- **`H-P2-CODE-01` (QA độc lập `PASS`, vòng 1):** `ThreeEnvironmentAssets.ts`, `ThreeDungeonEnvironment.ts`, `ThreeDungeonAdapter.ts` (PBR 15 maps, đồng bộ WebGPU/WebGL2, đài lửa 3D 2 phần `brazierBowlMesh` + `brazierFlameMesh` flicker `4.5 rad/s` zero-alloc, fallback & `dispose()` sạch).
- **`H-P2-CODE-02` (QA độc lập `PASS`, vòng 1):** `ThreeAtlasLoader.ts`, `ThreeActorLayer.ts`, `ThreeDungeonAdapter.ts` (atlas HD-2D 24 PPU 1:1 scale, bóng silhouette WebGPU `maskShadowNode` + WebGL2 `customDepthMaterial`, smooth occlusion fade 5 buckets zero-alloc trên `MotionState`, giữ nguyên 4 Boss & Phaser mặc định).

---

## 2. Phần chưa kiểm tự động / Cần trình duyệt & thiết bị thật (`NOT CHECKED`)

- **Chụp ảnh renderer trực tiếp đa độ phân giải (`Desktop 1440`, `Mobile 390×844`, `844×390`, `4 góc`, `crowd` & `grayscale` trực tiếp trên live canvas):** Không kết nối được Google Chrome Remote Debugging trong phiên tự động (`DevToolsActivePort ENOENT`), nên chưa chụp trực tiếp trên live browser; cần User xác nhận trực tiếp khi chạy dev server.
- **Cảm nhận thị giác & 60 FPS thực tế** trên trình duyệt thật (WebGPU và fallback WebGL2), điện thoại thật / DevTools Mobile emulation, đối chiếu với 2 concept đã duyệt:
  - Environment PBR Kit: [H-P2-CONCEPT-01](../../planning/references/H-P2-CONCEPT-01/README.md) (`ACCEPTED`, 2026-11-29)
  - Core Actors & Crowd: [H-P2-CONCEPT-02](../../planning/references/H-P2-CONCEPT-02/README.md) (`ACCEPTED`, 2026-11-30)
- **User Playtest Acceptance `H-P2`** (bắt buộc trước khi chuyển sang `H-P3`).

---

## 3. Cách chạy kiểm thử trực tiếp (`Phaser` vs `Three.js HD-2D`)

Chạy dev server local:
```powershell
npm run dev
```

Mở song song 3 URL trên trình duyệt (hoặc qua IP LAN trên điện thoại):
1. **Bản Phaser mặc định (kiểm chứng bất biến `H01`):** `http://localhost:5173/a-new-game/`
2. **Bản Three.js HD-2D (WebGPU mặc định, tự fallback WebGL2):** `http://localhost:5173/a-new-game/?renderer=three`
3. **Ép test fallback WebGL2:** `http://localhost:5173/a-new-game/?renderer=three&gpu=webgl2`

*(Kiểm tra DevTools Network & Console: toàn bộ 15 file `assets/hd2d/env/*.png` + `assets/hd2d/actors/player-hd2d.{json,png}` + `pack-actors-hd2d.{json,png}` trả `HTTP 200`, không có cảnh báo fallback hay lỗi đỏ.)*

---

## 4. Checklist Playtest ngắn cho `H-P2` (Desktop + Mobile)

| # | Tình huống & Thao tác | Kết quả mong đợi (Đạt) |
| --- | --- | --- |
| 1 | **Môi trường PBR & Đài lửa 3D:** Vào phòng đầu trên `?renderer=three`, quan sát sàn, tường Bắc/Đông/Tây, tường Nam cutaway, cổng Boss và đỉnh các trụ góc | Sàn obsidian phân mảnh vát cạnh rõ `4×4` cells không lặp thô, nhám lì không phản chiếu gương chói; tường Nam cutaway thấp không che nhân vật; trên các trụ cao có **chậu đài lửa 3D 8 cạnh bám khít đỉnh trụ** cùng lõi lửa nhấp nháy ấm đồng bộ ánh sáng; vòng nghi lễ sắc nét. |
| 2 | **Player HD-2D & Kỹ năng (`92` frames):** Di chuyển 4 hướng (WASD / Joystick), chém combo, bắn, Dash, dùng kỹ năng `Q`/`E` và đặt **Turret (`A8`)** | Player sắc nét `NearestFilter`, đúng tỷ lệ 1:1 (không phình to hơn tường `3.2 u`), rõ mặt nạ ivory + lõi ngực/lưng `#9DFFE2` + blade tay phải / gun tay trái; chuyển giữa pose thường và pose skill (`pulse`/`channel`/`cast`/`deploy`) mượt, không nháy hay đổi tỷ lệ; Turret xoay 16 hướng khớp góc bắn. |
| 3 | **4 Pack Roles, Leader & Crowd Readability:** Giao chiến phòng đông quái (Grunt, Archer, Volatile, Bulwark, Leader-Blue, Leader-Amber) | Từng role tách biệt hình khối rõ ràng; `Leader-Amber` nổi bật với vương miện/2 cầu ấn chú ngang vai; `affixWindup` có ấn chú tụ năng lượng; `Volatile` nổ có frame `selfDetonated` bùng sáng; Player P0 luôn dễ tìm nhất trong đám đông. |
| 4 | **Bóng Silhouette (WebGPU & WebGL2) & Smooth Occlusion Fade:** So sánh `?renderer=three` và `?renderer=three&gpu=webgl2`; chạy lướt sau tường hoặc sau quái to (Bulwark/Boss) | Bóng đổ trên sàn khớp đúng **silhouette nhân vật theo từng frame** (không bị bóng hình chữ nhật đặc trên cả WebGPU lẫn WebGL2); khi bị quái che, quái mờ dần mượt mà qua 5 bậc không nhấp nháy cứng ở biên. |
| 5 | **4 góc biên, Mobile & Phaser mặc định:** Di chuyển Player tới cả 4 góc phòng trên Desktop `1440` và Mobile (`390×844`, `844×390`); mở lại bản mặc định không có `?renderer=three` | HUD không che Player/nút combat ở 4 góc; khung hình giữ ổn định ~60 FPS; bản Phaser mặc định chạy nguyên vẹn như trước không bị ảnh hưởng. |
