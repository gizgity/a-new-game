# PLAN — CURSEBREAK HD-2D Redesign (`hd2d-redesign`)

- **Branch:** `spike/hd2d-redesign` *(cách ly khỏi `main`, không đụng `docs/dungeon-redesign/`)*
- **Baseline Approval:** User `"duyệt"` (`2026-11-29`) · **P0 Roadmap Approval:** User `"duyệt"` (`2026-11-29`)
- **Active Milestone:** Toàn bộ roadmap `H-P1`..`H-P7` + Rework 3D GPU VFX skill 4 Boss đã **`DONE` / `ACCEPTED`** (`2026-12-03`)
- **Tài liệu tham chiếu sâu (giữ nguyên làm nguồn chi tiết khi cần):**
  - Brainstorm & Audit gốc: [SPIKE.md](../spikes/hd2d-redesign/SPIKE.md) · [BASELINE.md](../spikes/hd2d-redesign/BASELINE.md)
  - Spec kỹ thuật `H-P1` & `H-P2` rev1: [H-P1_RENDER_ADAPTER.md](planning/specs/H-P1_RENDER_ADAPTER.md) · [H-P1_THREE_PIPELINE.md](planning/specs/H-P1_THREE_PIPELINE.md) · [H-P2_ENV_PBR_SPEC.md](planning/specs/H-P2_ENV_PBR_SPEC.md) · [H-P2_ACTORS_ATLAS_SPEC.md](planning/specs/H-P2_ACTORS_ATLAS_SPEC.md)
  - Playtest Feedback `H-P2` (`2026-11-30`): [PLAYTEST_FEEDBACK_2026-11-30.md](evidence/H-P2-VERIFY-01/PLAYTEST_FEEDBACK_2026-11-30.md)

---

## 1. Mục tiêu & Quyết định Brainstorm đã chốt (KHÔNG ĐƯỢC LÀM MẤT)

Thiết kế lại toàn diện lớp đồ họa, VFX, nhân vật, môi trường, HUD và UX của **CURSEBREAK** sang phong cách **HD-2D Pixel (2.5D) — Fractured Geometry / Neon Occult** thống nhất một style duy nhất trên nền **Three.js (`WebGPURenderer` + fallback `WebGL2`)**, giữ nguyên 100% lõi mô phỏng và cân bằng gameplay hiện có, đồng thời hỗ trợ xuất song song **Web (Vite)** và **PC Desktop** từ cùng một codebase TypeScript.

### 6 Quyết định cốt lõi đã chốt
1. **Chủ đề & Art Direction:** Nâng cấp **Neon Occult / Fractured Geometry** lên **HD-2D Pixel** (đá obsidian tối, ấn chú phát sáng cyan/violet/amber, kiến trúc hình học gãy).
2. **Chất liệu 2.5D & Pixel:** Sàn/tường/trụ/cổng 3D dán pixel-PBR texture (`diffuse` + `normal` + `roughness` + `emissive`) + nhân vật/quái/Boss là crisp 2D pixel billboard (`NearestFilter`, không baked shadow/VFX, nhận ánh sáng động & đổ bóng đúng silhouette). *(Bổ sung từ Playtest `H-P2` `2026-11-30`: đồng bộ toàn diện 1 chuẩn Pixel Art sắc nét cho nhân vật, quái, môi trường, UI/UX; tăng cảm giác chiều sâu 2.5D cho actor tránh phẳng; giảm Bloom, chỉ ưu tiên Bloom có chủ đích cho skill lúc bùng nổ.)*
3. **Camera & Input Mapping:** Perspective nhẹ (**FOV ~35°, góc nghiêng ~50°**) + `CameraProjection` raycast mặt phẳng sàn `Y = 0` (`screenToWorld` / `worldToScreen`) để giữ aiming chuột/phím desktop và touch mobile chính xác 100%, không che 4 góc biên.
4. **Gameplay & Simulation Invariance:** Giữ nguyên **100% lõi mô phỏng thuần TS** trong `src/game/dungeon/` (`WorldSession`, `ExpeditionController`, `DungeonP2Run`, `packAi`, `packCombat`, `damageResolver`, `build`, `rewards`, `expeditionTree`, `queries`) — không đổi công thức sát thương, RNG, cooldown, i-frame, AI quái/Boss hay save schema `cursebreak.dungeon.profile.v1`.
5. **HUD & UX:** **Fractured Occult Crisp UI** — khung vát góc obsidian mảnh, viền phát sáng cyan/amber, pixel skill icons sắc nét, font hiện đại dễ đọc tiếng Việt (`vi`/`en` qua `t()`/`tf()`), tối ưu đồng thời Mobile (320/390/844) và Desktop/PC (1440+ resize).
6. **Kiến trúc kỹ thuật & Dual-Target Web/PC:**
   - Tách `DungeonRendererAdapter` tại `src/render/` chạy song song Phaser mặc định và Three.js (`?renderer=three`) cho tới `H-P6`; ưu tiên `WebGPURenderer` + fallback tường minh `THREE.WebGLRenderer` (WebGL2); mục tiêu **60 FPS** (InstancedMesh/merged geometry, pool `PointLight`, 1 directional shadow caster bám khung hình, giới hạn DPR).
   - `vite.config.ts` mặc định `base: '/a-new-game/'` cho Web GitHub Pages, chuyển `base: './'` cho PC bundle. Wrapper PC (**Electron** hoặc **Tauri v2**) do **User chốt trước `H-P6`**, không tự chọn.

### Đối chiếu 3 Game tham khảo nền tảng
- **Octopath Traveler:** 3D PBR pixel environment + 2D pixel billboard (`NearestFilter`) + Selective Bloom + Depth Fog nhẹ + Crisp UI. *Tránh:* Depth-of-Field blur nền mạnh làm mờ đạn/telegraph ở rìa.
- **Children of Morta:** Top-down 3/4 action roguelike pixel trong hầm ngục tối, ánh sáng điểm từ kỹ năng hắt lên sàn đá, silhouette nhân vật/quái tách bạch khi đông quái. *Tránh:* hạt/ánh sáng phủ kín telegraph hoặc làm mất dấu Player.
- **Dead Cells / Curse of the Dead Gods:** Cảm giác combat sắc (hitstop, recoil, shader vết chém nguyên tố), telegraph đọc tức thì trong môi trường tối, HUD vát góc gọn không che mobile portrait 320/390.

### Phạm vi IN / OUT & 10 Yêu cầu nền (`H01–H10`)
- **IN:** `H01` Simulation & core test invariance · `H02` `DungeonRendererAdapter` & `?renderer=three` · `H03` WebGPU + WebGL2 fallback + 60 FPS · `H04` Perspective camera (~35°/50°) + raycast `Y=0` + 4 góc · `H05` 3D Obsidian PBR Environment, props, cổng 4 trạng thái (`locked`/`open`/`engaged`/`cleared`), ánh sáng/shadow/fog/selective bloom · `H06` Unified HD-2D Pixel Actors (Player, 4 Pack roles: Grunt/Archer/Volatile/Bulwark + escort/leader/rarity, 4 Bosses: Chain Warden/Void Archer/Seal Binder/Abyss Regent) · `H07` GPU VFX, custom shaders & P0 telegraph readability (`prepare`/`imminent`/`active`) trong đám đông + grayscale · `H08` Fractured Occult Crisp HUD & full Expedition UX (`vi`/`en`) · `H09` Gỡ bỏ hoàn toàn `phaser` (11 file import Phaser + dependency) & cập nhật `ART_BIBLE.md`/DDR · `H10` Dual-target Web + PC packaging.
- **OUT:** Không đổi luật gameplay/balance/RNG/save; không thêm Boss/skill/mode mới ngoài danh sách hiện có; không đụng `docs/dungeon-redesign/`; không tự merge/push `main`.

---

## 2. Hợp đồng kỹ thuật xuyên Milestone (`K-*`)

| Contract | Producer | Consumer | Nội dung bắt buộc giữ vững |
| --- | --- | --- | --- |
| **K-R1** | `H-P1` | `H-P2..H-P6` | `DungeonRendererAdapter`, `DungeonRenderFrame`, lifecycle mount/resize/render/destroy, `?renderer=three`. |
| **K-R2** | `H-P1` | `H-P2..H-P5` | Hệ tọa độ 2D→3D (`SCALE = 1 / CELL`), `ThreeCameraRig` (FOV ~35°, pitch ~50°), `CameraProjection` (`screenToWorld` raycast `Y=0`, `worldToScreen`). |
| **K-R3** | `H-P1` | `H-P2..H-P4, H-P6` | `WebGPURenderer` + fallback `WebGL2`, directional shadow frustum, pool `PointLight`, `FogExp2`, Selective HDR Bloom (`threshold >= 1.0`) & ACES Tonemapping, 60 FPS. |
| **K-A1** | `H-P2` | `H-P3..H-P6` | Chuẩn Pixel Art đồng bộ, bảng màu Neon Occult, PBR normal/roughness, tương phản tầng đọc P0–P3, kiểm soát Bloom (chủ yếu cho skill bùng nổ). *(Đang cập nhật rev2 theo feedback `2026-11-30`.)* |
| **K-A2** | `H-P2` | `H-P4` | Format atlas 4 hướng (`south`/`east`/`north`/`west`) + pose mapping + custom depth material đổ bóng silhouette & chiều sâu 2.5D. *(Đang cập nhật rev2.)* |
| **K-V1** | `H-P3` | `H-P4, H-P6` | GPU Particle / Custom Shader Pool, liên kết `PointLight` động theo đòn đánh, chuẩn P0 Telegraph Readability (crowd + grayscale). |
| **K-B1** | `H-P4` | `H-P6` | Bộ atlas 4 Boss HD-2D + Boss phase/prop/death VFX cho D1–D9. |
| **K-U1** | `H-P5` | `H-P6` | Design tokens Fractured Occult Crisp UI, responsive Mobile (320/390/844) + Desktop (1440+), khóa i18n `vi`/`en` qua `t()`/`tf()`. |
| **K-D1** | `H-P6` | Release | Vite dual-base (`/a-new-game/` vs `./`), script build PC độc lập, gỡ sạch `phaser`. |

---

## 3. Roadmap 7 Milestone

| ID | Tên & Phạm vi chính | Phụ thuộc | Cổng duyệt | Trạng thái |
| --- | --- | --- | --- | --- |
| **H-P1** | Render Adapter (`src/render/`), Three.js WebGPU/WebGL2 Foundation, Camera raycast `Y=0`, Vertical Slice phòng 1 (`?renderer=three`) | — | User Playtest | `DONE` (`ACCEPTED` 2026-11-29) |
| **H-P2** | Unified HD-2D Environment Kit (PBR sàn/tường/trụ/cổng/nghi lễ/đài lửa) + Core Actors (Player + 4 Pack roles + 2.5D Normal Maps + Ground Contact Shadows) + Performance 60 FPS + Dev Control Panel (`F9`) | `H-P1` | Visual Approval + Playtest | `DONE` (`ACCEPTED` 2026-12-01) |
| **H-P3** | Mở rộng khung hình animation Player hiện tại (`Idle 4f`, `Walk 4f`, combo `light1..3/heavy/attack`, `shoot/cast/dash` + afterimage + nội suy mượt 60/120/144Hz) + GPU Combat VFX (`A1..A8`, Support/Dash/Flask, đòn quái) + Combat Feel + P0 Telegraph Readability | `H-P1`, `H-P2` | Plan duyệt + Visual Approval + Playtest | `DONE` (`ACCEPTED` 2026-12-01) |
| **H-P4** | 4 Bosses HD-2D Art (Chain Warden, Void Archer, Seal Binder, Abyss Regent) + Signature Boss VFX / arena props / phase transitions cho D1–D9 + Mở rộng khung hình animation cho 4 loại quái thường (`Grunt`/`Archer`/`Volatile`/`Bulwark`) | `H-P2`, `H-P3` | Visual Approval (4 Boss + Pack anim) + Playtest D1–D9 | `DONE` (`ACCEPTED` 2026-12-02; VFX skill Boss để rework sau) |
| **H-P5** | Fractured Occult Crisp HUD (vitals, skill bar, boss bar, minimap, mobile touch) & Full Expedition UX (menu, cây 9 nấc, reward/build, pause, settings, tutorial) `vi`/`en` | `H-P1`, `H-P2` | Visual Approval (Mobile + Desktop 4 góc) + Playtest | `DONE` (`ACCEPTED` 2026-12-03) |
| **H-P6** | Gỡ bỏ hoàn toàn `phaser` (9 file Phaser-only + strip 2 helper + gỡ pkg `phaser`), chuyển Three.js HD-2D làm renderer mặc định duy nhất cho Web *(PC wrapper bỏ qua theo chốt User `2026-12-03`)* | `H-P3..H-P5` | Verify + Nghiệm thu Web | `DONE` (`ACCEPTED` 2026-12-03) |
| **H-P7** | Random Environment Props (14 Blender 5.3 3D Pixel-PBR props `.glb` `InstancedMesh` + 10 Room Blueprints không lặp + 4 Floor Zones + 3 Lighting Moods + dynamic cutaway) — xem [mục 6](#6-milestone-h-p7--random-environment-props-rev4--blender-53-3d-kit--10-room-blueprints) | `H-P6` | Visual Gate + User Playtest | `DONE` (`ACCEPTED` `2026-12-03`) |

---

## 4. Active Milestone: `H-P2` (rev2 — Xử lý Playtest Feedback `2026-11-30`)

### Hiện trạng đã có từ rev1 & Chẩn đoán gốc (Audit `2026-12-01`)
- Đã triển khai `ThreeDungeonEnvironment.ts`, `ThreeAtlasLoader.ts`, `ThreeActorLayer.ts` với bộ PBR env rev1 (`public/assets/hd2d/env/*`) và bộ atlas Player + 4 Pack roles (17 biến thể `escort`/`leader` × `white`/`blue`/`amber`, `public/assets/hd2d/actors/*`), shadow silhouette & occlusion.
- Kết quả User Playtest thật (`2026-11-30`): **`CHANGES_REQUESTED`** — 5 điểm bắt buộc xử lý ở rev2, đã audit ra nguyên nhân gốc:
  1. **Sàn (Floor):** Ổn → giữ làm điểm neo.
  2. **Tường & Tường Nam:**
     - *Root cause chắp vá:* `ThreeDungeonEnvironment.ts` dùng 1 `BoxGeometry(1, H, 1)` trên `InstancedMesh` rồi **scale `sx/sz` theo greedy-merge** → UV bị kéo giãn 1×–12× khác nhau giữa các đoạn tường; mặt đứng và mặt đỉnh dùng chung 1 texture.
     - *Root cause Tường Nam:* Đang ép `SOUTH_WALL_HEIGHT = 0.85` cố định; shader cutaway dither hiện chỉ có ở WebGPU và không có trên WebGL2.
  3. **Đồng bộ Pixel Art, Chiều sâu 2.5D & Kiểm soát Bloom:**
     - *Root cause lệch sắc nét:* Sàn (`256×256`, `FLOOR_UV_SCALE=0.25`) = **64 texels/unit**, trong khi Actor HD-2D = **24 px/unit** và Legacy Boss = **16 px/unit** → lệch mật độ pixel **2.67×**.
     - *Root cause nhân vật phẳng:* `PlaneGeometry` không có normal map, không có ground contact shadow tiếp sàn → bị phẳng và cảm giác nổi trên sàn.
     - *Root cause lạm dụng Bloom:* `BLOOM_STRENGTH=0.42`, `BLOOM_THRESHOLD=1.35` chạy full-res mọi frame, kết hợp emissive sàn/tường/nghi lễ/đài lửa vượt ngưỡng → bloom tràn lan.
  4. **Dev Control Panel (phím tắt):** Cần bảng điều khiển Dev mở bằng phím tắt để đổi skill, bật/tắt AI quái, vào/ra phòng Boss và chỉnh config test ngay trong game.
  5. **Hiệu năng (Performance — thường xuyên giật lag):**
     - *Root cause 1 (GPU Lighting):* **14 `PointLight`s** hoạt động đồng thời (`8` combat + `6` room) trong forward PBR shader cho mọi pixel sàn/tường/actor.
     - *Root cause 2 (GPU Fillrate):* Full-res HalfFloat multi-pass Bloom ở DPR tới `2.0` chạy mọi frame.
     - *Root cause 3 (Shadow Pass):* Shadow map `2048×2048` `PCFSoftShadowMap` render lại mỗi frame (không texel-snap) + tới 160 `ActorCard` mesh riêng lẻ có `alphaTest` `castShadow=true`.
     - *Root cause 4 (CPU/GPU Churn):* `updateRoomLights` cấp phát mảng `picked` mỗi frame; `brazierFlameMesh.instanceColor.needsUpdate = true` upload GPU ở 60Hz; `pack-actors-hd2d.png` nặng `2048×1344` (~3.33 MB, không mipmap) gây cache thrashing.

### Đối chiếu 3 Game tham khảo cho `H-P2` rev2
- **Octopath Traveler II:** Tường chia 3 tầng cấu trúc dọc rõ ràng (plinth chân tường + thân đá đều UV + đỉnh tường tách màu); actor 2.5D có ground contact shadow + bắt sáng môi trường đồng bộ texel với nền; Bloom cực kỳ tiết chế chỉ dành cho nguồn năng lượng/skill mạnh.
- **Enter the Gungeon / Children of Morta:** Tường Bắc/Đông/Tây hiện rõ mặt đứng + nắp tường sắc nét; đồng bộ 1 chuẩn Pixel Art thống nhất giữa sàn, tường, nhân vật, quái và HUD.
- **Hades / Curse of the Dead Gods:** Tường Nam giữ chiều cao kiến trúc đầy đủ nhưng **ẩn/cắt mờ động (dynamic cutaway)** theo vị trí Player phía sau để không che tầm nhìn; tách biệt hoàn toàn môi trường tĩnh (gần như 0 bloom) với combat burst VFX.

### Phương án đề xuất `H-P2` rev2 (4 Nhóm việc — Chờ User duyệt)
1. **Nhóm 1 — Xử lý dứt điểm Hiệu năng (60 FPS ổn định):**
   - Rút `PointLight` trong forward shader từ **14 → 6** (Desktop) / **4** (Mobile): 1 Player, 1 Boss, 2 Room Braziers gần nhất, 2 Dynamic Combat Lights; loại bỏ allocation mỗi frame trong `updateRoomLights`.
   - Hạ shadow map `2048 → 1024` + texel-snapping chống rung bóng; thay shadow của đám đông quái bằng **1 `InstancedMesh` Ground Contact Shadow** + giữ directional shadow cho Player/Boss/quái gần.
   - Chuyển Bloom sang half-res (hoặc bypass khi không có burst HDR); khóa DPR tối đa `1.5` (tối ưu cho pixel art `NearestFilter`); throttle flicker đài lửa từ 60Hz → 15Hz.
   - Tích hợp đồng hồ đo live `FPS / frameMs / p95 / drawCalls` trong Dev Panel để kiểm chứng trước/sau.
2. **Nhóm 2 — Dev Control Panel (Phím tắt `F9`):**
   - Mở/đóng bằng phím **`F9`** (không trùng phím gameplay), không ảnh hưởng gameplay/save bình thường.
   - Tính năng: (a) Đổi tức thì **Main Skill (`A1..A8`)**, **Sub1/Sub2**, **Supports**, toggle **0 Cooldown**; (b) Bật/tắt **AI Quái/Boss** (freeze/unfreeze), **God Mode**, hồi đầy HP/Flask, clear quái phòng; (c) **Vào phòng Boss ngay** / **Ra khỏi phòng Boss** & chuyển nhanh 4 Boss Profile (`warden`/`archer`/`binder`/`regent`); (d) Chỉnh live Bloom, South Wall Cutaway, xem **FPS / p95 / Draw Calls / Backend**.
3. **Nhóm 3 — Redesign Tường, Tường Nam Ẩn Động & Giảm Bloom *(qua `$game-art` Visual Approval)*:**
   - Thay `InstancedMesh` bị kéo giãn UV bằng **Merged World-Space UV Wall Geometry** (giữ ≤ 2 draw calls: mặt đứng tường + nắp đỉnh tường tách biệt), UV đồng đều 100% không chắp vá.
   - Xây Tường Nam **đúng chiều cao tường bình thường** + **Dynamic Cutaway Shader** chạy đồng bộ trên cả WebGPU (TSL) & WebGL2 (`onBeforeCompile`), tự cắt mờ mượt phần tường chắn trước Player.
   - Nâng `BLOOM_THRESHOLD >= 1.85`, hạ `BLOOM_STRENGTH` xuống `~0.18–0.22`; hạ emissive môi trường tĩnh dưới ngưỡng Bloom để **chỉ skill lúc bùng nổ mới kích hoạt Bloom**.
4. **Nhóm 4 — Đồng bộ 1 Chuẩn Pixel Art & Tăng Chiều Sâu 2.5D cho Player + 4 Pack Roles *(qua `$game-art` Visual Approval)*:**
   - Đồng bộ chuẩn Pixel Art sắc nét (`K-A1` rev2): giữ sàn rev1 làm điểm neo, căn **Wall + Player + 4 Pack Roles** khớp mật độ pixel sắc nét (~32 px/unit), tối ưu lại kích thước atlas gọn nhẹ.
   - Tăng cảm giác 2.5D cho actor: thêm **Ground Contact Shadow** tiếp đất + **Normal Map pixel** cho billboard để nhận ánh sáng động/rim-light có khối 3D thật, kết hợp nâng cấp volume shading & outline sắc nét.

### Checklist `H-P2` rev2
- [x] **Bước 1a — Profile hiệu năng & Nghiên cứu 3 game tham khảo:** Hoàn tất audit root cause giật lag, phân tích tường/tường Nam/pixel density/2.5D depth và lập phương án 4 nhóm việc (`2026-12-01`).
- [x] **Bước 1b — User duyệt phương án `H-P2` rev2:** `User approved rev2: 2026-12-01`.
- [x] **Bước 2 — Sửa dứt điểm hiệu năng giật lag:** Rút `PointLight` 14 → 6 Desktop / 4 Mobile, xóa alloc `updateRoomLights`, hạ shadow map `2048 → 1024/768` + texel-snap + `PCFShadowMap`, thêm Ground Contact Shadow `InstancedMesh` (1 draw call) + giới hạn directional shadow 12 quái gần + tắt `receiveShadow` trên billboard quái, Bloom half-res (threshold `1.85`, strength `0.20`, bypass khi tắt), DPR cap `1.5/1.25`, throttle flicker đài lửa 15Hz; tối ưu sâu crowd gom quái (user đã duyệt tối ưu `PackNavigation` + cập nhật digest `V-06`): Lazy Goal-Rooted Reverse BFS + `isBlocked()` early-exit + row-clamped `sweepDisc` (`queries.ts`), `PackNavigation` 1-path + hysteresis + stagger 12-tick (`packNavigation.ts`), `peekState` không clone (`packAi.ts`) & cap `elapsed <= 0.05s` → 200 quái gom chỉ còn `1.83ms/tick`, 261 tests chạy trong `6.3s` (`2026-12-01`).
- [x] **Bước 3 — Xây Dev Control Panel phím tắt (`F9`):** Tạo `src/ui/DungeonDevPanel.ts` + hooks sạch trong `session.ts`/`packCombat.ts`/`encounterProgress.ts`/`p2Run.ts`/`expeditionApp.ts` (đổi Main/Sub1/Sub2/Supports, 0 Cooldown, Freeze AI, God Mode, hồi đầy HP/Flask, dọn quái, Vào/Ra phòng Boss + 4 Boss Profile, chỉnh live Bloom, bảng đo FPS/Avg/P95/DrawCalls/Lights/Backend) (`2026-12-01`).
- [x] **Bước 4 — Redesign Tường, Tường Nam ẩn động & Giảm Bloom:** User Visual Approved (`approve` `2026-12-01`) cho concept tường 3 tầng + nắp đỉnh + Tường Nam ẩn động; sinh bộ PBR production `wall-diffuse/normal/roughness/emissive.png` (`build-wall-rev2.mjs`), chuyển `ThreeDungeonEnvironment.ts` sang **Merged World-Space UV Wall Geometry** (mặt đứng + nắp đỉnh tối tách biệt, 0 kéo giãn UV), Tường Nam full-height + **Dynamic Bayer 4×4 Cutaway** đồng bộ cả WebGPU (TSL) & WebGL2 (`onBeforeCompile`) kèm nút bật/tắt trong `F9`, hạ emissive môi trường tĩnh (`floor 0.12`, `wall 0.15`, `ritual 0.80–0.95`, `brazier 1.15–1.20`) dưới ngưỡng Bloom `1.85` (`2026-12-01`).
- [x] **Bước 5 — Đồng bộ chuẩn Pixel Art & tăng chiều sâu 2.5D cho Player + 4 Pack roles:** Sinh bộ **2.5D Volumetric Pixel Normal Maps** (`player-hd2d-normal.png` 92 frames + `pack-actors-hd2d-normal.png` 500 frames qua `build-actor-normals.mjs`, kết hợp pillowed silhouette SDF + top-down crown bias + armor/mask luminance relief), nối `normalMap` (`normalScale 1.25`, `roughness 0.58`, `metalness 0.12`) cho cả WebGPU & WebGL2 trong `ThreeAtlasLoader.ts`, và bổ sung **Ground Contact Shadow** đậm nét cho toàn bộ Player, Pack, Turret và cả 4 Boss trong `ThreeActorLayer.ts` (`2026-12-01`).
- [x] **Bước 6 — Verify & Nghiệm thu `H-P2` rev2:** Đã PASS `npm run typecheck`, `npm test` (261/261), `npm run build`; sửa xong Dev Panel Sub1/Sub2 swap + Mobile portrait camera zoom. **User chốt `H-P2` (`ACCEPTED` `2026-12-01`)** và thống nhất gộp phần bổ sung khung hình animation cho Player hiện tại sang **`H-P3`** cùng toàn bộ Combat/Skill VFX.

---

## 4A. Active Milestone: `H-P4` — 4 Boss HD-2D + Boss VFX + Animation quái thường (`PLANNING` — chờ User duyệt)

### Hiện trạng (Audit `2026-12-01`)
- **Boss vẫn là art legacy 16 px/unit** (Phaser-era), chưa có normal map, chưa đồng bộ mật độ pixel với Player/Pack (24 px/unit) → lệch 1.5× (đã ghi ở `H-P2`). Atlas: `chain-warden-v1` 53 frame (1024²) · `archer-v1` 74 frame · `regent-v1` 105 frame · `binder-v1` 11 frame (+ **ngoại lệ DD-0004: Seal Binder vẽ bằng code**). Pose theo đòn: `windup/active/recovery` cho `slam/sweep/hook/nail/beak/fan/lance…`, 4 hướng.
- **Pack (Grunt/Archer/Volatile/Bulwark, 17 biến thể):** 1 frame/pose (`idle/move/windup/attack/recovery/hit/death`, Volatile có `selfDetonated`) → đi bộ chỉ lật `idle`/`move` như Player cũ.
- **Boss VFX** hiện chỉ là line/fill CPU trong `ThreeCombatOverlay` (telegraph `p4Cues`, hook, nail, seal decal…); chưa có VFX riêng từng Boss, chưa có phase-transition/death VFX 3D.
- **Chuyển động quái/Boss chưa nội suy:** sim 60Hz, camera đã mượt theo `renderP` (H-P3) → quái/Boss có thể giật nhẹ so với nền trên màn 120/144Hz.

### Bài học `H-P3` áp dụng bắt buộc (contract `K-V2`)
1. **Không dịch/cắt pixel bằng script để "giả" animation** (gây lắc ngang/nhòe). Frame mới = art thật (AI `image-generator` từ ảnh tham chiếu thật → trích 1:1, khóa palette, căn foot baseline, JPEG-defringe) hoặc nâng 1.5× nearest nguyên bản.
2. **Pose phải đọc được:** pose ngắn hơn ~0.2s phải được **giữ ở lớp render** (không đổi timing/hitbox), đổi frame ≤ ~7–8 FPS cho chu kỳ đi.
3. **Nội suy render** `prev→cur` cho Pack/Boss/projectile (cosmetic, digest sim không đổi).
4. **Kiểm runtime thật** (browser, WebGPU) trước khi báo; `inspect sheet` phóng to từng frame trước khi tích hợp.
5. Quota `image-generator` có thể 429/503 → xử lý tuần tự từng hướng, có retry theo thời gian reset; nếu bí thì dùng phương án nâng 1.5× giữ art cũ (không tự bịa art).

### Đối chiếu 3 game
- **Hades / Curse of the Dead Gods:** Boss có signature VFX riêng từng đòn (telegraph sàn rõ → burst), phase transition có khoảng dừng cinematic + flash/rung; arena prop đổi theo pha.
- **Dead Cells / Children of Morta:** Boss silhouette lớn khác hẳn quái thường, hit-flash + particle theo vật liệu (xích, đá, ấn), death có chuỗi nổ chậm.
- **Octopath Traveler II:** boss pixel billboard ở cùng mật độ pixel với party + normal-lit, bloom chỉ ở đòn tuyệt chiêu.

### Phạm vi
- **IN:**
  1. **4a — Nền tảng:** nâng 4 Boss atlas lên **24 px/unit** (nâng 1.5× nearest nguyên bản, giữ nguyên thiết kế đã duyệt DR-P2/P4; **Seal Binder giữ ngoại lệ DD-0004** nhưng đồng bộ scale/normal), sinh **normal map** cho Boss, chuẩn hóa pivot/contact shadow; **nội suy render** Pack/Boss/projectile (`DungeonRenderFrame.alpha`).
  2. **4b — Pack animation (4 role):** `idle` 2–4f nhẹ + `walk` 4f (4 hướng, ưu tiên `south/east/west` như Player, `north` nếu quota cho phép), màu biến thể (escort/leader × white/blue/amber) tái dùng bằng remap palette từ biến thể gốc; khớp foot baseline & pose hold; Volatile/Bulwark/Archer giữ `windup/attack/recovery/death` hiện có (hiển thị đủ thời lượng).
  3. **4c — Boss animation:** mỗi Boss thêm `idle` + (nếu di chuyển) `walk/move` thật 4f theo quy trình bài học; telegraph pose `windup/active/recovery` hiển thị đủ, `hit`/`death` rõ ràng.
  4. **4d — Boss VFX + arena props 3D (`ThreeBossVfx.ts`, dùng lại pool/ texture từ `ThreeSkillVfx`):** Warden (xích/hook/slam shockwave + vụn đá), Archer (nail ghim sàn + beak/sweep + mũi tên), Binder (seal decal xoay + slam + mở chuông), Regent (fan/lance/slam theo `p2/p3/p4`, hào quang pha), + **phase transition** (flash + rung + khoảng dừng cosmetic) + **death VFX** nhiều nhịp; Bloom chỉ đỉnh đòn.
  5. **4e — Quái thường VFX nhỏ:** Volatile tự nổ (vòng + mảnh), Bulwark chặn (flash khiên), Archer mũi tên (bolt shader), death dissolve.
- **OUT:** đổi luật/AI/damage/timing/hitbox/RNG/save; Boss/skill mới; HUD Boss bar (`H-P5`); xóa Phaser (`H-P6`); props môi trường ngẫu nhiên (`H-P7`).
- **Ràng buộc:** 60 FPS Desktop + mobile; crowd 200 quái + Boss vẫn đạt; không alloc hot path; digest sim bit-identical.

### Quyết định cần User chốt TRƯỚC khi làm
1. **Art Boss:** (Đề xuất) **giữ thiết kế đã duyệt, nâng 1.5× + normal map + thêm frame `idle/walk` AI-sheet**; hay vẽ lại Boss mới hoàn toàn bằng AI (rủi ro lệch thiết kế đã duyệt, tốn quota, cần duyệt concept từng Boss)?
2. **Cổng duyệt:** làm liền 4a→4e và **User duyệt 1 lần cuối** như `H-P3` (đề xuất), hay duyệt từng bước (4 Boss art trước, rồi VFX)?
3. **Hướng `north` của Player/Pack/Boss** (quota AI từng lỗi): chấp nhận **thử sinh khi quota cho phép, nếu không giữ frame gốc**, hay bắt buộc đủ `north`?

### Checklist `H-P4` (chốt sau khi User duyệt)
- [x] **Bước 0 — User duyệt plan & trả lời 3 câu hỏi trên:** `User approved: 2026-12-01` — (1) giữ thiết kế Boss (nâng 1.5× + normal + frame mới); (2) làm hết 4a→4e rồi duyệt 1 lần cuối; (3) `north`: thử khi quota cho phép, không thì giữ frame gốc.
- [x] **4a** Boss 24 px/unit + normal map + pivot/shadow + nội suy render Pack/Boss/projectile (`renderAlpha` trong `expeditionApp.ts` + `ThreeActorLayer.ts`; `boss-{warden,archer,binder,regent}-hd2d.{png,json}` & `*-normal.png`)
- [x] **4b** Pack animation 4 role (calm stride 7.5 FPS + pure-vertical idle breathing + `renderAlpha` mượt + giữ dáng ra đòn rõ `RELEASE_TICKS=14`; giữ nguyên 500 frame HD-2D sạch không bóp méo)
- [x] **4c** Boss animation (4 Boss 24 px/unit + 2.5D normal maps + `renderAlpha` mượt + subtle vertical breathing + đầy đủ pose windup/active/recovery/transform/hit/death)
- [x] **4d** Boss Signature VFX + arena props + phase transitions + multi-beat death sequence cho cả 4 Boss (Warden chain beam/slam, Archer nail runes, Binder seal runes & stuck halo, Regent phase-2 crimson aura/embers/transform) trong `ThreeSkillVfx.ts` (dùng chung GPU InstancedMesh pool, 0 draw call thêm)
- [x] **4e** VFX quái thường (Volatile tự nổ lửa + shockwave, Bulwark shield deflect glint, hostile bolts cho Archer/Boss, role-colored death dissolves)
- [x] **Verify kỹ thuật:** `typecheck` · `npm test` 261/261 · `build` PASS + smoke browser D1–D9 (Dev Panel `F9` vào từng Boss). **Chờ User visual + playtest acceptance.**

### `H-P4` rev3 — Làm lại hoàn toàn độ nổi 2.5D & Animation cho 4 Boss (`User approved: 2026-12-01`)
- **Feedback User (`2026-12-01`):** Dàn Boss HD-2D quá phẳng/lép do thân hình lớn hơn Player/Quái nhiều lần; Warden không di chuyển bình thường (đơ/giật như bị cancel animation liên tục); Binder tạm ra hình concept nhưng phẳng và đơ; mật độ sprite Boss cần tăng tương đương Player (`~116+` frame).
- **3 Quyết định User đã chốt (`2026-12-01`):**
  1. **Độ nổi 2.5D kết hợp:** **Seal Binder** dùng **3D Pixel-Art Mesh thật trong Three.js** (`NearestFilter` pixel PBR textures, khớp 100% concept Ấn Truy, animation 60fps mượt); **Warden, Archer, Regent** dùng **2.5D Volumetric Relief (`displacementMap` + sculpted multi-part height/normal maps + rear thickness shell + rim-light/AO)**.
  2. **Mở rộng đầy đủ sprite & animation ngang Player:** `idle_0..3` (4f), `walk_0..3` (4f), đòn đánh nhiều nhịp (`windup_0..1`, `active_0..1`, `recovery_0..1`), `death_0..2` cho cả 4 hướng; sửa triệt để lỗi Warden di chuyển (thêm `movingHoldSec` hysteresis ở render layer chống hủy `walk` khi `replanTicks`, `stableFacing` cho mọi Boss, không để `isHit` cắt ngang chu kỳ đi/đánh; giữ nguyên 100% lõi mô phỏng & digest).
  3. **Trình tự duyệt:** Làm trọn bộ cả 4 Boss 1 lượt rồi bàn giao User playtest & duyệt cùng lúc.
- **Checklist `H-P4` rev3:**
  - [x] **R3-1 — Seal Binder 3D Pixel Mesh (`ThreeBinderModel.ts`):** dựng đầy đủ khối 3D đúng concept (lõi kim cương, giếng obsidian, chóp dưới viền đồng, 3 phiến đá vát cạnh + sọc đỏ + ấn 4 ô + nắp sau), dán pixel texture `NearestFilter` + normal/roughness, animation mượt 60fps cho mọi pha (`idle`, `rise`, `slam`, `open`, `open_active`, `stuck`, `hit`, `death`) (`2026-12-01`).
  - [x] **R3-2 — Mở rộng sprite & 2.5D Relief Maps cho Warden, Archer, Regent (`build-boss-hd2d.mjs` + `build-boss-relief.mjs`):** mở rộng lên **169f (Warden) / 214f (Archer) / 325f (Regent)** (`idle_0..3`, `walk_0..3`, `windup/active/recovery` 2 nhịp, `death_0..2`), khóa foot baseline chống nhảy dọc, sinh bộ **sculpted multi-part 2.5D normal map + height/displacement map** tạo khối giáp/chi rõ nét (`2026-12-01`).
  - [x] **R3-3 — Nâng cấp `ThreeAtlasLoader.ts` & `ThreeActorLayer.ts`:** hỗ trợ `displacementMap` (`PlaneGeometry(1,1,24,24)` cho Boss, `displacementScale 0.62`, `normalScale 2.4`), rear dark-obsidian thickness shell (`bossBackCard`), Boss animation state machine (`src/game/bossAnim.ts`) + sửa dứt điểm lỗi giật/cancel animation của Warden (`movingHoldSec = 0.22s` + `stableFacing` cho mọi Boss, giữ nguyên sim digest) (`2026-12-01`).
  - [x] **R3-4 — Verify & Bàn giao Playtest:** `npm run typecheck`, `npm test` (261/261 PASS), `npm run build` PASS, cập nhật `HANDOFF.md` kèm checklist playtest 4 Boss (`2026-12-01`).
- **Nghiệm thu `H-P4` (`2026-12-02`):** Hoàn tất rev4 (Seal Binder 2.5D từ 4 tranh concept gốc, nâng độ nổi 2.5D & 2 lớp lưng obsidian cho cả 4 Boss, sửa `bossStride` đơn điệu cho Warden, thêm Regent Void Blink 3 nhịp, tắt occlusion fade làm biến mất Boss, thêm nút `DEV` mobile chỉ mở trong `import.meta.env.DEV`). **User duyệt `H-P4` (`ACCEPTED` `2026-12-02`)**; ghi nhận phần rework VFX skill Boss sẽ làm ở lượt sau.

---

## 4B. Active Milestone: `H-P5` — Fractured Occult Crisp HUD & Full Expedition UX (`PLANNING` — chờ User duyệt)

### Hiện trạng (Audit `2026-12-02`)
- Toàn bộ UI hiện tại (`src/ui/dungeon.css`, `dungeonP3.css`, `dungeonP5.css`, `DungeonP3Hud.ts`, `DungeonP3Panel.ts`, `DungeonExpeditionUi.ts`, `DungeonMinimap.ts`, `DungeonSettingsView.ts`) vẫn đang dùng **bảng màu nâu-vàng cổ điển của bản DR-P3/DR-P5 cũ** (`#201922`, `#796049`, `#dcb377`, `#81333c`, `Georgia, serif`, nút tròn đá `petrified-button-v1.webp`) → **lạc tông hoàn toàn** với thế giới HD-2D Obsidian / Neon Occult (`#070B14`, cyan `#63D9F5`, mint `#9DFFE2`, violet `#B86BFF`, amber `#FFB84D`, crimson `#FF4D6D`).
- Chưa có hệ design tokens thống nhất (`K-U1`) dùng chung giữa Combat HUD và Expedition UX; các nút combat tròn đá và thanh máu Boss chưa có tạo hình khung vát góc obsidian mảnh & tín hiệu trạng thái sắc nét.
- Toàn bộ logic/i18n `vi`/`en` (`t()`/`tf()`), touch target ≥ `44px`, `data-input-block`, safe-area insets và luồng 9 nấc D1–D9 đã chạy ổn định → **`H-P5` chỉ nâng cấp lớp visual/layout/UX, không đụng lõi gameplay/save**.

### Đối chiếu 3 Game tham khảo
- **Octopath Traveler II:** Khung đen obsidian bán trong suốt, viền mảnh phát sáng tiết chế, góc vát tinh tế, chữ rõ nét trên nền 3D tối mà không che cảnh chiến đấu.
- **Hades:** Thanh máu Boss nổi bật có vạch chia mốc pha (75%/50%/25%) và màu bản sắc từng Boss; thẻ chọn Reward/Skill vát góc sắc cạnh, phân tầng thông tin rõ ràng.
- **Curse of the Dead Gods / Dead Cells:** HUD chiến đấu tối giản bám gọn 4 biên (không che nhân vật ở 4 góc trên mobile portrait 320/390, landscape 844 và desktop 1440+), minimap độ tương phản cao, cooldown đọc được cả khi grayscale.

### Contract `K-U1` (Design Tokens Fractured Occult Crisp UI)
- **Palette đồng bộ HD-2D:**
  - Nền kính obsidian: `--hd-bg: rgba(8, 12, 22, 0.90)` · `--hd-surface: #0d1424` · `--hd-surface-hi: #141f35`
  - Viền & nhấn: `--hd-border: rgba(99, 217, 245, 0.30)` · `--hd-cyan: #63d9f5` · `--hd-mint: #9dffe2` · `--hd-violet: #b86bff` · `--hd-amber: #ffcf66` · `--hd-crimson: #ff5c77`
  - Chữ: `--hd-text: #eaf3ff` · `--hd-muted: #93a8c7` (font không chân hiện đại hỗ trợ dấu tiếng Việt sắc nét, `tabular-nums` cho mọi chỉ số).
- **Hình học:** Khung vát góc obsidian (`clip-path` chamfer `6–10px`), viền sáng mảnh `1px`, đỉnh khung nhấn vạch sáng `2px` theo vai trò (Player Mint, Boss Crimson/Violet, Reward Amber).

### Phạm vi
- **IN (4 nhóm việc):**
  1. **5a — Design Tokens & Unified Theme (`src/ui/hd2dTokens.css` + đồng bộ `dungeon.css` / `dungeonP3.css` / `dungeonP5.css`):** thiết lập hệ token `K-U1` Fractured Occult Obsidian, font tiếng Việt sắc nét, kiểu nút/thẻ/khung vát góc dùng chung toàn app.
  2. **5b — Combat HUD (`DungeonP3Hud.ts`, `DungeonActionControls.ts`, `DungeonMinimap.ts`, `dungeonP3.css`):**
     - **Vitals:** khung HP obsidian vát góc, thanh máu có hiệu ứng trượt trễ sát thương (damage-drain bar), chỉ báo máu thấp rõ, cụm Flask/Hot-heal gọn.
     - **Boss Health Bar:** nâng cấp thanh máu Boss vát góc có tên Boss, vạch chia mốc pha (`75% / 50% / 25%`), viền phát sáng theo màu bản sắc 4 Boss (Warden/Archer/Binder/Regent).
     - **Skill Bar & Mobile Touch Controls:** nút vát góc bát giác/obsidian mảnh thay nút đá tròn cũ, cooldown sweep sắc nét + số giây đọc rõ cả grayscale, phím tắt desktop (`LMB / Q / E / Space / F`), cụm chạm mobile giữ nguyên vùng an toàn 4 góc.
     - **Minimap:** khung vát góc obsidian đồng bộ, tương phản rõ phòng/cổng/người chơi.
  3. **5c — Full Expedition UX (`DungeonExpeditionUi.ts`, `DungeonP3Panel.ts`, `DungeonSettingsView.ts`, `dungeonP5.css`):**
     - Đồng bộ giao diện **Menu chính / Hub, Cây hành trình 9 nấc (D1–D9), Chọn thưởng (Reward Draft), Bảng Build/Skill & Support, Pause, Settings, Tutorial banner, Màn kết quả Victory/Defeat**.
     - Đảm bảo 100% i18n `vi`/`en` qua `t()`/`tf()`, touch target ≥ `44px`, không tràn ngang ở `320px / 390px / 844px / 1440px`, focus keyboard đầy đủ.
  4. **5d — Verify kỹ thuật & Bàn giao Playtest:** `npm run typecheck`, `npm test` (261/261 PASS), `npm run build` PASS + kiểm tra responsive Mobile (320/390/844) & Desktop (1440+) 4 góc.
- **OUT:** đổi luật gameplay/balance/save; thêm màn hình/tính năng mới ngoài Expedition hiện có; gỡ Phaser (`H-P6`); rework VFX skill Boss (để lượt riêng).

### Câu hỏi User cần chốt TRƯỚC khi implement `H-P5`
1. **Icon kỹ năng (`A1..A8`, `Dash`, `Flask`):** giữ & làm sắc nét bộ **SVG geometric occult glyphs** hiện có trên khung obsidian vát góc mới (nhanh, sắc nét mọi DPI, 0 rủi ro quota AI), hay tạo bộ **pixel-art skill icons** mới?
2. **Vị trí thanh máu Boss (Boss Bar):** đặt **mép trên giữa** (kiểu Dead Cells/Hades, gọn dưới thanh chapter) hay **mép dưới giữa** (trên desktop phía trên skill bar, mobile mép trên)?
3. **Trình tự duyệt:** làm liền **5a→5d** rồi bàn giao duyệt 1 lượt cuối trên dev server (giống `H-P3`/`H-P4`), hay duyệt Combat HUD trước rồi mới làm Expedition UX?

### Checklist `H-P5` (chốt sau khi User duyệt)
- [x] **Bước 0 — User duyệt plan & 3 câu hỏi `H-P5`:** `User approved: 2026-12-02` — (1) giữ & nâng cấp SVG geometric glyphs trên khung obsidian vát góc; (2) Boss Bar mép trên giữa (Mobile & Desktop); (3) làm liền mạch 5a→5d rồi duyệt 1 lượt.
- [x] **5a** Design Tokens `K-U1` (`src/ui/hd2dTokens.css`) + đồng bộ hệ màu/font tiếng Việt/khung vát góc obsidian (`dungeon.css`, `dungeonP3.css`, `dungeonP5.css`) (`2026-12-02`)
- [x] **5b** Combat HUD: Vitals vát góc obsidian + **Top-Center Boss Health Bar** (`.hd-boss-bar` trong `expeditionApp.ts` + `dungeonP3.css`: tên Boss i18n, HP số, damage-drain trail, vạch chia mốc pha 25%/50%/75%, bảng màu riêng 4 Boss Warden/Archer/Binder/Regent + pha 2) + Skill Bar bát giác obsidian & Mobile Touch/Joystick + Minimap khung cyan obsidian (`2026-12-02`)
- [x] **5c** Full Expedition UX (`dungeonP5.css` + `dungeonP3.css`): đồng bộ Menu chính, Cây 9 nấc D1–D9, Reward Draft, Build Panel, Pause, Settings, Tutorial, Victory/Defeat sang Fractured Occult Obsidian (`vi`/`en`, touch ≥ 44px) (`2026-12-02`)
- [x] **5d** Verify `npm run typecheck` · `npm test` (`261/261` PASS) · `npm run build` PASS (`2026-12-02`).
- **Nghiệm thu `H-P5` (`2026-12-03`):** Hoàn tất rev2 theo feedback playtest (ẩn `.p3-chapter` độ sâu trên mobile, thiết kế lại Cây hành trình kiểu Slay the Spire × Fractured Occult với đường cong Bézier 2 lớp phát sáng, luồng năng lượng chạy dọc tuyến, sigil SVG riêng 4 Boss và nhịp thở node `available`). **User duyệt `H-P5` (`ACCEPTED` `2026-12-03`).**

---

## 5. Milestone `H-P3` — Player Animation + GPU Combat VFX & Telegraphs (`DONE` / `ACCEPTED` `2026-12-01`)

### Hiện trạng (Audit `2026-12-01`)
- **Player atlas** `player-hd2d.json/png` (768×480): mỗi hướng (`south/east/north/west`) chỉ có **1 frame/pose** — `idle move windup attack recovery hit death shoot cast channel charged dash dash-exit deploy heavy pulse light1..3`. Walk hiện giả lập bằng `playerWalkArt(phase)` = lật `idle`/`move` + bob (`ActorPose.ts`) → chưa có animation thật. Normal map `player-hd2d-normal.png` có sẵn (92 frame) và phải được sinh lại cho frame mới (`build-actor-normals.mjs`).
- **Pose map skill** (`skillView.ts`): `A1 windup→attack · A2 shoot · A3 deploy→pulse · A4 shoot→channel · A5 deploy→cast · A6 idle→deploy · A7 recovery · A8 idle→deploy`.
- **`ThreeCombatOverlay.ts` (1118 dòng)** hiện vẽ mọi thứ bằng **line/fill buffer CPU** (≤8192/6144 vertex, ≤128 projectile, màu phẳng, `Y_*` layers): cone A1, vòng A3/A5/A6, chùm A4, tia/đạn A2/A8, telegraph quái `prepare/imminent/active`. Chưa có shader, particle, hit feedback, afterimage dash; dynamic light đã dùng slot `MAX_DYNAMIC_LIGHTS`.
- **Số liệu skill** (không đổi): A1 cone 3.2D · A2 đạn 7D · A3 pulse 3.2D · A4 beam channel 6.5D · A5 nổ 3D (cd 7) · A6 vùng 3.5D 4s (cd 10) · A7 shield (cd 12) · A8 turret 5s (cd 12).

### Đối chiếu 3 game
- **Dead Cells:** hitstop 2–4 frame + slash arc shader dày→mỏng + flash trắng 1 frame trên mục tiêu; telegraph đỏ đặc, đọc ngay.
- **Hades:** mỗi skill có màu/hình riêng, VFX sàn ở alpha thấp, đỉnh chiêu mới bloom; dash có afterimage + vệt.
- **Curse of the Dead Gods / Children of Morta:** telegraph vùng sát thương viền sáng + fill tối giữ đọc được khi crowd; hạt không phủ telegraph/Player.

### Phạm vi
- **IN (3 nhóm):**
  1. **Player animation frames** (qua `$game-art`): giữ nguyên thiết kế Player hiện tại, thêm `idle` 4f, `walk` 6f, `attack/shoot/cast` mỗi pose 3–4f (anticipation→contact→follow-through), `dash` 3f + afterimage runtime; 4 hướng; sinh normal map tương ứng; mật độ ~32 px/unit giữ nguyên K-A1. Chỉ cần thay `playerWalkArt` + `dungeonPoseFrame` chọn frame theo thời gian/tiến độ pose (không đổi timing mô phỏng).
  2. **GPU Combat VFX** (`src/render/three/vfx/`, mới): pool `InstancedMesh` quad + custom shader (WebGPU TSL & WebGL2 `onBeforeCompile`/ShaderMaterial, cùng hành vi): slash arc A1, bolt+muzzle+impact A2, pulse ring A3, beam shader A4, fire burst A5, gale vortex A6, shield/ấn A7, turret A8 + Support/Dash/Flask cue + đòn thường quái (impact/hit spark) + hit feedback (flash mục tiêu, hitstop **chỉ cosmetic** ở render, screen-shake nhẹ). Bloom chỉ bùng ở đỉnh (HDR ≥ 1.85, theo `K-A1`), mỗi skill 1 màu/hình riêng.
  3. **P0 Telegraph Readability** (`prepare/imminent/active`): shader fill + viền + pulse theo phase, đọc được ở crowd 200 quái + grayscale (khác nhau bằng hình/độ sáng, không chỉ màu); VFX skill không che telegraph (Y-layer + alpha cap).
- **OUT:** đổi damage/timing/hitbox/RNG/save; Boss art & VFX riêng (`H-P4`); animation 4 quái thường (`H-P4`); HUD (`H-P5`); xóa Phaser/legacy overlay (`H-P6`); skill mới.
- **Ràng buộc:** 60 FPS Desktop, mobile không tụt (cap hạt: Desktop ≤2000 / Mobile ≤800 sống đồng thời, 1–2 draw call VFX/loại); không alloc trong hot path; Phaser path giữ nguyên; hitstop/shake **không** đổi tick mô phỏng (digest bit-identical); `prefers-reduced-motion`/Dev Panel có công tắc tắt shake.

### Contract `K-V1` (producer của milestone này)
`VfxPool` (spawn theo `SkillEvent`/`frame` đã có trong `DungeonRenderFrame`, không đọc state sim ngoài frame) + `TelegraphMaterial(phase, color, shape)` + bảng `skill → {color, shape, light}`; Dev Panel `F9` thêm: replay VFX từng skill, bật/tắt shake, đếm hạt.

### Chia bước (đề xuất — mỗi bước kết thúc ở cổng duyệt khi có visual)
1. **3a — Player frames:** concept sheet Player anim (từ ảnh Player thật) → **User Visual Approval** → build atlas + normal + tích hợp + dash afterimage.
2. **3b — VFX nền + A1/A2/A3:** `VfxPool`, shader, hit feedback, 3 skill đầu → mockup runtime → User duyệt.
3. **3c — A4..A8 + Support/Dash/Flask + đòn quái:** hoàn thiện.
4. **3d — Telegraph shader & crowd/grayscale + perf:** kiểm 200 quái, 4 góc mobile/desktop, FPS.

### Quyết định User `2026-12-01` (đã chốt)
1. Làm liền mạch 3a→3d, **User duyệt 1 lần duy nhất ở cuối** (visual + playtest + feedback). *(Ngoại lệ có chủ đích với cổng concept-trước-code của `$game-art`.)*
2. Hitstop/screen-shake **bật mặc định** (cosmetic, render-only; tắt được ở `F9`; `prefers-reduced-motion` giảm biên độ).
3. Số frame do agent quyết theo game tham khảo (Dead Cells/Hades): `idle 4 · walk 6 · windup→contact→recover 3 · dash 3 + afterimage`.

### Hiện thực đã chọn (cập nhật rev2 sau feedback `2026-12-01`)
- **Player frames (188 frames thật trong `player-hd2d.png/json` + `player-hd2d-normal.png`):** tạo bằng `docs/hd2d-redesign/art/H-P3-ART-01/scripts/build-player-anim-atlas.mjs` (giữ nguyên 92 frame gốc + sinh thêm **96 frame pixel-art sắc nét** không blur cho đủ 4 hướng: `idle_0..3`, `walk_0..5` luân phiên chân trái/phải + áo choàng, `attack_0..3`, `shoot_0..2`, `cast_0..3`, `dash_0..2` kèm speed streaks), chạy lại `build-actor-normals.mjs` cho toàn bộ 188 frame. `playerAnim.ts` chọn đúng frame thật kết hợp squash/lean nhẹ; Dash afterimage = 4 ghost card (`ThreeActorLayer`, spawn ngay từ đầu dash, rõ nét).
- **VFX (`ThreeSkillVfx.ts`):** InstancedMesh additive HDR, sprite mask procedural (`glow/ring/crescent/spark/swirl/beam/bolt/rune/flame`) + pool 900 hạt (320 mobile) có hỗ trợ hạt bay bổng (buoyant `grav < 0`); 1 draw call/loại; đồng bộ WebGPU & WebGL2. Nâng cấp **`A5` (Chấn nổ)** với trụ lửa + 8 ngọn lửa 3D bùng lên trời + tàn lửa bay lên, và **`A6` (Trường chậm/Lốc xoáy)** với phễu lốc xoáy 3D 4 tầng xoay ngược chiều + 6 dải gió cuốn quanh + hạt gió bay xoáy liên tục.
- **Feel (`ThreeCombatFeel.ts`):** camera shake + hitstop anim clock, cộng dồn theo hit/kill/nổ/player bị đánh.
- **Telegraph (`ThreeCombatOverlay.ts`):** pulse theo phase (early chậm / ready nhanh / active ổn định) + giảm fill khi >10 telegraph (crowd).
- **Nghiệm thu (`2026-12-01`):** `typecheck`, `npm test` (261/261), `npm run build` PASS. User chốt **`ok đạt` (`ACCEPTED` `2026-12-01`)** sau các bản sửa cuối (`A6` dịu sáng, sprite sheet AI 1:1 `116` frame + normal map `896×512`, `TURRET_PIVOT = [0.5, 56/60]`, nội suy mượt `renderP` chống nhòe 120/144Hz, và `heldPose` + xoay vòng combo `light1..3/heavy`).
---

## 6. Milestone `H-P7` — Random Environment Props (rev4 — Blender 5.3 3D Kit + 10 Room Blueprints)

> Trạng thái: **`DONE` (`ACCEPTED` `2026-12-03` — User `"ok duyeejt"`)** · `User scope approved: 2026-12-03` · `User Visual Approval: duyệt (2026-12-03)`

### Quyết định đã chốt (`2026-12-03`)
1. **A1 (Gameplay & Va chạm):** Kết hợp cả **Blocking Obstacles** (va chạm thật chặn di chuyển/đạn & điều hướng quái qua `WorldQueries.setObstacleCells`, bảo đảm mọi `member.radius` & BFS 3×3 liên thông) và **Decorative Props** (kiến trúc ốp tường, cờ rách, cụm bình/đá vỡ, phân vùng sàn).
2. **A2 (Đồ họa Blender 5.3 + Pixel-PBR):** Dựng **14 props 3D** có bevel/silhouette/UV sạch trong **Blender 5.3** (`tools/blender/`), dùng chung **1 trim-sheet 512×512 Pixel-PBR (`NearestFilter`)**, xuất [dungeon-props-kit.glb](../../public/assets/hd2d/props/dungeon-props-kit.glb), render bằng `THREE.InstancedMesh` + **Bayer dither cutaway** cho 6 prop cao phía Nam + bóng tiếp sàn mềm.
3. **A3 (10 Room Blueprints không lặp + Floor Zoning + Lighting Moods):** Áp chuẩn skill `.agents/skills/level-design`, `procedural-gen`, `threejs-materials-lighting`: 10 mẫu phòng riêng biệt rút theo Bag/Deck không lặp (`grand_shrine`, `colonnade_ns`, `crossroads_plaza`, `royal_crypt`, `war_bastion`, `execution_yard`, `collapsed_cloister`, `twin_obelisks_hall`, `reliquary_vault`, `ritual_amphitheater`), **4 kiểu phân vùng sàn** (`carpet`, `mosaic`, `ritual_seal`, `cracked_stone`), **3 tông ánh sáng** (`sanctum_cyan`, `torch_amber`, `crypt_violet`), cổng vòm hành lang nối kín tường 2 bên, và **0 blocking obstacle trong phòng Boss**.

### Hiện thực đã nghiệm thu
- **Blender Pipeline & Visual Gate (`duyệt` `2026-12-03`):** [generate_props_atlas.py](../../tools/blender/generate_props_atlas.py), [build_env_props.py](../../tools/blender/build_env_props.py), source [dungeon-props-kit.blend](art/H-P7-PROPS/dungeon-props-kit.blend), runtime [dungeon-props-kit.glb](../../public/assets/hd2d/props/dungeon-props-kit.glb).
- **Room Blueprint Generator ([src/game/dungeon/envProps.ts](../../src/game/dungeon/envProps.ts)):** deterministic theo `world.decorationSeed`, đối xứng gương + fallback bám trục lưới, kiểm `member.radius + 2` và BFS 3×3 liên thông.
- **Va chạm & Nav ([src/game/dungeon/queries.ts](../../src/game/dungeon/queries.ts), [src/game/dungeon/expeditionApp.ts](../../src/game/dungeon/expeditionApp.ts)):** `WorldQueries.setObstacleCells()` nạp vào `session.queries` khi chơi thật (giữ nguyên 100% `world.digest` & `V-06` baseline digests).
- **Render Three.js GLB + `InstancedMesh` ([src/render/three/ThreeEnvPropsLayer.ts](../../src/render/three/ThreeEnvPropsLayer.ts), [ThreeDungeonEnvironment.ts](../../src/render/three/ThreeDungeonEnvironment.ts), [ThreeDungeonAdapter.ts](../../src/render/three/ThreeDungeonAdapter.ts)):** nạp song song `dungeon-props-kit.glb` qua `GLTFLoader` + `NearestFilter`, 4 kiểu floor zoning, bóng tiếp sàn, dynamic cutaway WebGPU/WebGL2 và room light mood anchors.
- **Core logic tests ([tests/dungeon-env-props.test.mjs](../../tests/dungeon-env-props.test.mjs)):** 263/263 PASS (kiểm 10/10 phòng không lặp, đủ 14 loại prop, 0 blocking Boss/Gate, lối đi cổng vòm, mọi `member.radius` và `queries.path(12)` qua 5 seed D1–D9).

### Checklist `H-P7`
- [x] Chốt phạm vi + hướng Blender 5.3 Pixel-PBR + Room Archetypes (`2026-12-03`).
- [x] Bước 1 Visual Gate: render `contact_sheet.png` + `room_mockup.png` → **User duyệt (`2026-12-03`)**.
- [x] Bước 2 Integration + nâng cấp rev3/rev4 (cài 3 skill `level-design`/`procedural-gen`/`threejs-materials-lighting`, 10 Room Blueprints không lặp, 4 Floor Zones, 3 Lighting Moods, cổng vòm dính tường, bóng tiếp sàn).
- [x] Verify `npm run typecheck`, `npm test` (**263/263 PASS**), `npm run build` PASS.
- [x] User Playtest & nghiệm thu (`ok duyeejt`, `2026-12-03`) → chốt `DONE`, commit & deploy.
