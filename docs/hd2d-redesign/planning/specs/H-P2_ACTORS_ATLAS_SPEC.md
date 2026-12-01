# H-P2 Core Actors HD-2D Atlas, Silhouette Shadow & Smooth Occlusion (`K-A2`)

- **Milestone:** `H-P2`
- **Ticket:** `H-P2-SPEC-02`
- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `READY_FOR_REVIEW`
- **Contracts Owned:** `K-A2`
- **Baseline Coverage:** `H06` (phần 1: Player + Turret + 4 Pack roles), `H01` (simulation & Phaser invariance)
- **Dependencies:**
  - [BASELINE.md](../../../spikes/hd2d-redesign/BASELINE.md) (`APPROVED`)
  - [P0_PLAN.md](../P0_PLAN.md) rev1 (`APPROVED`)
  - [H-P1_THREE_PIPELINE.md](H-P1_THREE_PIPELINE.md) rev1 (`K-R3`, `ACCEPTED`)
  - [H-P2_ENV_PBR_SPEC.md](H-P2_ENV_PBR_SPEC.md) rev1 (`K-A1`, `READY_FOR_REVIEW`)
  - [ART_BIBLE.md](../../../../ART_BIBLE.md)
- **Codebase Verified Against:**
  - `src/render/three/ThreeActorLayer.ts`
  - `src/render/three/ThreeAtlasLoader.ts`
  - `src/render/three/ThreeCameraRig.ts`
  - `src/game/ActorArt.ts`
  - `src/game/ActorPose.ts`
  - `src/game/movement.ts`
  - `src/game/config/dungeonEncounters.ts`
  - `src/game/dungeon/skillView.ts`
  - `src/game/dungeon/skillCueArt.ts`
  - `src/game/dungeon/p4BossArt.ts`
  - `docs/dungeon-redesign/art/DR-P2-ART-01/bindings-v1.json`
  - `docs/dungeon-redesign/art/DR-P2-ART-02/bindings-v1.json`

---

## §1. Phạm vi & Hợp đồng `K-A2` (Kế thừa `K-A1`)

### 1.1. Phạm vi & Bất biến
- **Trong phạm vi (`IN`):** Bộ sprite atlas HD-2D mới cho **Player + Turret** (`public/assets/hd2d/actors/player-hd2d.{png,json}`) và **4 Pack roles** (`public/assets/hd2d/actors/pack-actors-hd2d.{png,json}` — đủ 17 biến thể), schema `bindings-v1.json` tại `docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json`, cơ chế bóng đổ silhouette đồng nhất trên cả **`WebGPU`** và **`WebGL2`**, cơ chế **smooth occlusion fade** zero-allocation, và quy trình nạp/fallback trong `ThreeAtlasLoader.ts` + `ThreeActorLayer.ts`.
- **Ngoài phạm vi (`OUT`):** 4 Boss HD-2D (`H-P4` sẽ dùng lại cùng chuẩn schema `K-A2`), GPU combat VFX (`H-P3`), HUD (`H-P5`), thay đổi gameplay/hitbox/AI, hoặc chỉnh sửa bộ atlas Phaser mặc định (`public/assets/actors/occult-actors.*`, `public/assets/dungeon/p3/skills-v1.*`, `public/assets/dungeon/p2/pack-actors-v1.*`).

### 1.2. Chuẩn Pixel Scale, Hệ tọa độ `SCALE` & `ART_PPU` (Chống phình 1.5×–2×)
1. **Hệ tọa độ thế giới bất biến (`ThreeCameraRig.ts`, `geometry.ts`):**
   - `CELL = 16` simulation px = `1.0` world unit → **`SCALE = 1 / 16`**.
   - Vị trí mọi thực thể đặt trên mặt sàn `Y = 0` qua `x3d = x * SCALE`, `z3d = y * SCALE`.
   - Góc nghiêng billboard giữ nguyên **`BILLBOARD_TILT_RAD = -0.35`** rad (`flat = false`), và `flat = true` đặt phẳng `-Math.PI / 2` cho projectile/decal nằm sàn.
2. **Quy chuẩn Pixel Art HD-2D (kế thừa `K-A1`):**
   - Toàn bộ atlas nhân vật sử dụng: `magFilter = THREE.NearestFilter`, `minFilter = THREE.NearestFilter`, `generateMipmaps = false`, `colorSpace = THREE.SRGBColorSpace`, `flipY = true`.
   - **Tuyệt đối không bake** ground shadow, vòng chọn chân, aura/halo rộng, hoặc slash trail/VFX vào sprite body (khớp `ART_BIBLE.md`).
   - Mật độ tham chiếu mỹ thuật của `K-A1`: **`ART_PPU = 48` art px / world unit** (ngưỡng trần chi tiết pixel so với sàn `64 texels / world unit`), kết hợp **chiều cao thân nhân vật chuẩn `~48–64px`**.
3. **Kiểm chứng tỷ lệ hiển thị thế giới (`width3d = w * SCALE` vs `pixelsPerWorldUnit`):**
   - Trong `H-P1` (`ThreeAtlasLoader.ts`), `parseAtlasFrames()` đang tính `width3d = w * SCALE` (`= w / 16`, tương ứng `16 px / world unit`). Vì atlas Phaser cũ vẽ ở tỷ lệ 1:1 với simulation px (`Player = 40px` → `2.50` units; `Grunt/Volatile = 36px` → `2.25` units; `Archer = 38px` → `2.375` units; `Bulwark = 50px` → `3.125` units; `Turret = 48×40px` → `3.00 × 2.50` units), kích thước này khớp hoàn hảo với `PLAYER_RADIUS = 16` (đường kính `2.0` units), `WALL_HEIGHT = 3.2` units, `SOUTH_WALL_HEIGHT = 0.85` units và `BODY_OCCLUSION`.
   - **Nguy cơ phình to / thu nhỏ nếu không có hệ số quy đổi:**
     - Nếu vẽ thân nhân vật HD-2D ở **`~48–64px`** (ví dụ Player `60px`, Grunt `54px`, Bulwark `75px`) mà vẫn giữ `w * SCALE` (`16 px / world unit`), nhân vật sẽ **phình to 1.50×–1.78×** ngoài ý muốn (Player lên `3.75` units > `WALL_HEIGHT = 3.2`, Bulwark `leader-amber` lên `~6.25` units!).
     - Ngược lại, nếu ép thân `60px` chia trực tiếp cho `ART_PPU = 48`, Player chỉ còn `1.25` world units (bằng **0.5×** kích thước gốc, nhỏ hơn cả đường kính collider `2.0` units và chỉ cao ~13 screen px trên Mobile 390px).
   - **Chốt hợp đồng `K-A2` cho hệ số quy đổi (`pixelsPerWorldUnit` / `worldScale`):**
     - `parseAtlasFrames(json, pixelsPerWorldUnit = 16)` sử dụng hệ số quy đổi:
       $$\text{effectiveScale} = \frac{1}{\text{pixelsPerWorldUnit}} = \text{SCALE} \times \text{worldScale}, \quad \text{với } \text{worldScale} = \frac{16}{\text{pixelsPerWorldUnit}}$$
     - **Legacy & 4 Boss hiện tại (`H-P1` / fallback):** mặc định **`pixelsPerWorldUnit = 16`** (`worldScale = 1.0`), bảo toàn **100% tương thích ngược** cho `chain-warden-v1`, `archer-v1`, `binder-v1`, `regent-v1`, `occult-actors`, `pack-actors-v1`, `dungeon-p3-skills`.
     - **Bộ Core Actors HD-2D (`player-hd2d`, `pack-actors-hd2d`):** chốt **`pixelsPerWorldUnit = 24`** (`worldScale = 16 / 24 = 2 / 3 ≈ 0.66666667`):
       - Thân nhân vật tiêu chuẩn đạt đúng **`54–60px`** (nằm gọn trong chuẩn `~48–64px`), mật độ chi tiết gấp `1.5×` Phaser cũ, đồng thời kích thước hiển thị 3D **khớp 1:1** với world unit chuẩn gameplay (không phình `1.5×–2×`, không teo `0.5×`).
       - Khi `H-P4` nâng cấp 4 Boss lên HD-2D (ví dụ ở `pixelsPerWorldUnit = 24` hoặc `ART_PPU = 48`), chỉ cần khai báo đúng `pixelsPerWorldUnit` / `worldScale` trong `bindings-v1.json` của Boss theo cùng schema `K-A2`.

### 1.3. Chuẩn Luminance `L*` & Màu sắc (Khớp `K-A1` §3.2)
- **P0 — Player:** `#9DFFE2` / `#E9FFF0` ở mặt nạ/lõi/cạnh vũ khí, mục tiêu hiển thị sau ACES (`exposure = 1.08`): **`L* = 78–98`**, luôn vượt sàn P3 (`L* 10–22`) tối thiểu `ΔL* >= 55` và vượt quái P1 tối thiểu `ΔL* >= 15`.
- **P1 — Pack Roles:** Giáp/áo choàng tối lạnh `#151824` – `#2A3346` làm thân khối trung tính, kết hợp mảng accent/lõi đặc trưng theo role (`Grunt #FF6F87`, `Archer #C399FF`, `Volatile #FFCC80`, `Bulwark #63D9F5`) đạt **`L* = 45–75`** (`ΔL* >= 25` so với sàn P3).
- **Emissive bình thường:** Không gán `emissive` tự phát sáng liên tục cho billboard actor (`emissiveIntensity = 0`); chỉ bật flash đỏ-san hô `emissive: 0xff5544, emissiveIntensity: 1.2` trong `HIT_TICKS = 6` khi trúng đòn.

---

## §2. Đặc tả Atlas Player + Turret (`public/assets/hd2d/actors/player-hd2d.{png,json}`)

### 2.1. Danh mục 92 Frames Bắt buộc (`76 Player + 16 Turret`)
Gộp chung **Player** (cả 15 pose `occult-actors` lẫn 4 pose kỹ năng `+deploy/+pulse/+channel/+cast` từ `dungeon-p3-skills`) và **Turret** vào một atlas duy nhất `player-hd2d` để `playerCard` không phải chuyển đổi `atlasKey` / material giữa combat thường và kỹ năng:

| Nhóm | Nguồn sử dụng trong code | Số hướng / góc | Danh sách Frame Key (`player-hd2d.json`) | Tổng |
| --- | --- | --- | --- | --- |
| **Player — Base & Combat (15 pose)** | `ActorArt.ts` (`actorFrame`), `ActorPose.ts`, `skillView.ts` (`dungeonPoseFrame` cho `A1/A2/A4/A7`) | 4 hướng: `south`, `east`, `north`, `west` | `player/<dir>/<pose>` với `<pose>` ∈ `{idle, move, light1, light2, light3, heavy, shoot, charged, windup, attack, recovery, dash, dash-exit, hit, death}` | **`60`** |
| **Player — Active Skills (4 pose)** | `skillView.ts` (`dungeonPoseFrame` cho `A3/A4/A5/A6/A8`) | 4 hướng: `south`, `east`, `north`, `west` | `player/<dir>/<pose>` với `<pose>` ∈ `{pulse, channel, cast, deploy}` | **`16`** |
| **Turret (`A8`)** | `skillCueArt.ts` (`turretArtFrame(angle)`), `ThreeActorLayer.ts` (`renderTurret`) | 16 góc xoay đều $22.5^\circ$ (`0` = Đông $+X$, tăng theo chiều góc lượng giác) | `turret/0` .. `turret/15` | **`16`** |
| **Tổng cộng** | — | — | — | **`92`** |

> **Mapping pose kỹ năng kiểm chứng từ `src/game/dungeon/skillView.ts`:**
> - `A1`: `prepare -> windup`, `commit -> attack`
> - `A2`: `prepare -> shoot`, `commit -> shoot`
> - `A3`: `prepare -> deploy`, `commit -> pulse`
> - `A4`: `prepare -> shoot`, `channel -> channel`
> - `A5`: `prepare -> deploy`, `commit -> cast`
> - `A6`: `prepare -> idle`, `commit -> deploy`
> - `A7`: `commit -> recovery`
> - `A8`: `prepare -> idle`, `commit -> deploy`
> - Fallback stage khác: `recovery`

### 2.2. Thiết kế Silhouette & Chi tiết P0
- **Nhận diện hình khối (khớp `ART_BIBLE.md`):**
  - **Mặt nạ Ivory nhọn gãy:** 2–3 mảnh sừng/góc nhọn bất đối xứng (`#F4F7EE` sáng, `#BFCBBF` tối khối), khe mắt phát sáng `#E9FFF0` giúp đọc rõ hướng nhìn (`south/east/north/west`) ở mọi góc camera.
  - **Lõi ngực & lưng (`Core`):** tinh thể cyan-mint **`#9DFFE2` / `#E9FFF0`** lộ giữa khe giáp (không bị che hoàn toàn ở góc `north` để giữ độ sáng P0 ngay cả khi quay lưng về camera).
  - **Giáp Jade bất đối xứng:** các tấm vai/váy xẻ góc cạnh màu ngọc trầm `#2C6E63` – `#49A690`, viền cạnh sáng `#9DFFE2`, khớp tay/chân tối `#141C28` để tách khối rõ.
  - **Vũ khí phân tay cố định:** **Blade năng lượng tay phải** (kiếm gãy hình học `#E9FFF0` / `#6BF3D0`, vung rộng ở `light1/2/3`, `heavy`, `attack`) và **Gun/Caster tay trái** (nòng lục giác hướng thẳng theo góc ngắm ở `shoot`, `charged`, `channel`, `cast`).
  - **4 Pose kỹ năng (`pulse`, `channel`, `cast`, `deploy`):** giữ cùng bộ giáp/tỷ lệ đầu-thân của 15 pose cơ bản (tuyệt đối không đổi tỷ lệ nhân vật khi cast skill); khác biệt rõ qua thế tay: `pulse` (hai tay thu vào ngực rồi bung mở ngang), `channel` (tay trái giương thẳng súng ổn định kết nối `beam`), `cast` (giơ cao tay trái triệu hồi xuống mục tiêu), `deploy` (khuỵu gối nhẹ đặt thiết bị/turret xuống mặt sàn).
  - **Turret (`turret/0..15`):** trụ 3 chân obsidian tối (`#1B2433`) gắn đầu xoay 16 hướng có nòng sáng `#9DFFE2` / `#FFCD8A` đồng nhất tỷ lệ pixel với Player.

### 2.3. Source Box, Pivot & Kiểm chứng Tỷ lệ Thế giới (`pixelsPerWorldUnit = 24`)
- **Player (`player/<dir>/<pose>`):**
  - `sourceSize`: **`144 × 144 px`** (tăng `1.5×` so với `96 × 96 px` của `occult-actors` / `skills-v1`). Khung `144×144` chứa trọn sải tay chém rộng nhất của `heavy`/`light3`/`attack` mà không cần cắt vũ khí hay thay đổi `sourceSize` giữa các pose.
  - Chiều cao thân đứng (`idle`): **`60 px`** (từ đế chân tới đỉnh mặt nạ, nằm giữa dải chuẩn `~48–64px`).
  - `pivotPx`: **`[72, 90]`** → `pivotNormalized`: **`[0.5, 0.625]`** (`90 / 144 = 0.625`, giữ nguyên tỷ lệ `60 / 96` của `PLAYER_PIVOT` trong `ThreeActorLayer.ts`).
  - **Foot / Sole Alignment trên sàn `Y = 0`:** Đế hai bàn chân ở các pose đứng (`idle`, `move`, `windup`, `recovery`, `shoot`, `cast`, `deploy`) phải chạm đường chân chuẩn **`y = 90..92 px`** (trục X căn giữa tâm thân tại `x = 72 px`). Khi `ThreeActorLayer` đặt `anchor.position.y = 0` (hoặc `-walk.bob * SCALE`) và tính `frameOffsetY3d(entry, 0.625, 1)`, bàn chân bám khít mặt sàn `Y = 0` tại điểm tiếp xúc bóng đổ.
- **Turret (`turret/0..15`):**
  - `sourceSize`: **`72 × 60 px`** (tăng `1.5×` so với `48 × 40 px` của `skills-v1`).
  - `pivotPx`: **`[36, 42]`** → `pivotNormalized`: **`[0.5, 0.7]`** (`42 / 60 = 0.7 = 28 / 40`, giữ đúng `TURRET_PIVOT`).
- **Bảng kiểm chứng kích thước hiển thị 3D (so sánh với `width3d = w * SCALE` cũ):**

| Thực thể | Legacy (`16 px/unit`) | HD-2D nếu giữ `w * SCALE` (**LỖI**) | HD-2D theo `K-A2` (`pixelsPerWorldUnit = 24`, `worldScale = 2/3`) | Kích thước 3D thực tế trên sàn |
| --- | --- | --- | --- | --- |
| **Player (`idle` body)** | `40 px` → `2.50 u` | `60 px` → `3.75 u` (**phình 1.50×**, cao hơn tường `3.2 u`!) | `60 px / 24` = **`2.50 u`** | Khớp **100%** `H-P1` / Phaser (`~26.4 px` Mobile 390, `~58 px` Desktop 1440) |
| **Player (`sourceSize`)** | `96 × 96` → `6.00 u` | `144 × 144` → `9.00 u` | `144 / 24` = **`6.00 u`** | `frameOffsetY3d` & `walk.bob` khớp **100%** |
| **Turret (`turret/0..15`)** | `48 × 40` → `3.00 × 2.50 u` | `72 × 60` → `4.50 × 3.75 u` (**phình 1.50×**) | `72 / 24 × 60 / 24` = **`3.00 × 2.50 u`** | Khớp **100%** `dropY` & `kick` recoil |

---

## §3. Đặc tả Atlas 4 Pack Roles (`public/assets/hd2d/actors/pack-actors-hd2d.{png,json}`)

### 3.1. Silhouette Riêng Biệt cho 4 Role (Không Palette-Swap Chung Body)
Mỗi role phải sở hữu bộ khung xương, tỷ lệ vai/đầu/chi, vũ khí và nhịp pose riêng biệt để nhận diện tức thì ngay cả khi tắt toàn bộ màu (grayscale):

| Role | Màu P1 chuẩn | Chiều cao thân (`idleHeight` HD-2D) | Chiều cao 3D (`÷ 24`) | `soleOffset` (art px) | Silhouette & Dấu hiệu nhận diện hình khối |
| --- | --- | --- | --- | --- | --- |
| **Grunt** | `#FF6F87` (Crimson-Coral) | **`54 px`** (`add`: `60 px` với `reinforcementScale = 1.1111111111111112`) | **`2.25 u`** (`add`: `2.50 u`) | `20.25 px` (`13.5 × 1.5`) | Dáng thấp chồm lao về trước; vai nhọn bất đối xứng; hai vuốt/lưỡi dao găm gãy góc đưa rộng sang ngang khi `windup`/`attack`. |
| **Archer** | `#C399FF` (Neon Violet) | **`57 px`** | **`2.375 u`** | `21.375 px` (`14.25 × 1.5`) | Dáng mảnh cao hơn Grunt; mũ trùm/khăn choàng đỉnh nhọn gãy; cung năng lượng hình bán nguyệt lớn tách khỏi thân khi giương dây (`windup`/`attack`). |
| **Volatile** | `#FFCC80` (Amber Flare) | **`54 px`** | **`2.25 u`** | `20.25 px` (`13.5 × 1.5`) | Thân gù tròn bất ổn; lồng ngực/bụng nứt toác lộ **lõi cầu năng lượng sáng rực** lớn hơn đầu; tay ngắn co quắp, `windup` phồng thân chuẩn bị nổ. |
| **Bulwark** | `#63D9F5` (Frost Cyan) | **`75 px`** | **`3.125 u`** | `28.125 px` (`18.75 × 1.5`) | Khối vai rộng bè gấp ~1.4× Grunt; mang **khiên đại hình lục giác/chữ nhật vát** che nửa thân trước (thể hiện `directionalGuard` giảm 50% sát thương phía trước). |

### 3.2. Bảng Đủ 17 Biến thể, `activeAffix`, `terminal` & `reinforcementScale`
Khớp 100% logic của `artForPackActor()`, `packFrameName()` trong `ThreeActorLayer.ts` và cấu trúc `DR-P2-ART-01/bindings-v1.json`:

1. **Source Box & Pivot chuẩn cho `pack-actors-hd2d`:**
   - `sourceSize`: **`216 × 216 px`** (`144 × 1.5`).
   - `pivotPx`: **`[108, 144]`** → `pivotNormalized`: **`[0.5, 0.6666666666666666]`** (`144 / 216 = 2 / 3`, khớp **100%** `packPivot = [0.5, 0.6666666666666666]` trong `DR-P2-ART-01`).
   - Với `pixelsPerWorldUnit = 24`: `sourceH3d = 216 / 24 = 9.0` world units; đế chân mọi biến thể đặt sát mốc `y = 144 px` (tâm X = `108 px`).
2. **Danh sách 17 biến thể (`variants`) & chiều cao tương ứng:**

| # | `id` | `role` | `variant` | `idleHeight` (HD-2D px) | Chiều cao 3D (`÷ 24`) | Poses cơ bản (4 hướng) | Trường đặc biệt |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `grunt/escort-white` | `grunt` | `escort-white` | `54` | `2.25 u` | 7 poses (`idle..death`) | **`reinforcementScale: 1.1111111111111112`** (`60px = 2.50 u` cho Boss adds) |
| 2 | `grunt/escort-blue` | `grunt` | `escort-blue` | `54` | `2.25 u` | 7 poses | — |
| 3 | `grunt/leader-white` | `grunt` | `leader-white` | `60.5` | `2.52 u` | 7 poses | — |
| 4 | `grunt/leader-blue` | `grunt` | `leader-blue` | `66` | `2.75 u` | 7 poses | **`activeAffix`**: `spines`, `delayedMarks`, `snareLine` |
| 5 | `grunt/leader-amber` | `grunt` | `leader-amber` | `72` | `3.00 u` | 7 poses | **`activeAffix`**: `spines`, `delayedMarks`, `snareLine` |
| 6 | `archer/escort-white` | `archer` | `escort-white` | `57` | `2.375 u` | 7 poses | — |
| 7 | `archer/escort-blue` | `archer` | `escort-blue` | `57` | `2.375 u` | 7 poses | — |
| 8 | `archer/leader-white` | `archer` | `leader-white` | `64` | `2.67 u` | 7 poses | — |
| 9 | `archer/leader-blue` | `archer` | `leader-blue` | `69.5` | `2.90 u` | 7 poses | **`activeAffix`**: `spines`, `delayedMarks`, `snareLine` |
| 10 | `archer/leader-amber` | `archer` | `leader-amber` | `76.5` | `3.19 u` | 7 poses | **`activeAffix`**: `spines`, `delayedMarks`, `snareLine` |
| 11 | `bulwark/escort-white` | `bulwark` | `escort-white` | `75` | `3.125 u` | 7 poses | — |
| 12 | `bulwark/escort-blue` | `bulwark` | `escort-blue` | `75` | `3.125 u` | 7 poses | — |
| 13 | `bulwark/leader-white` | `bulwark` | `leader-white` | `84` | `3.50 u` | 7 poses | — |
| 14 | `bulwark/leader-blue` | `bulwark` | `leader-blue` | `91.5` | `3.81 u` | 7 poses | **`activeAffix`**: `spines`, `delayedMarks`, `snareLine` |
| 15 | `bulwark/leader-amber` | `bulwark` | `leader-amber` | `100.5` | `4.19 u` | 7 poses | **`activeAffix`**: `spines`, `delayedMarks`, `snareLine` |
| 16 | `volatile/escort-white` | `volatile` | `escort-white` | `54` | `2.25 u` | 6 poses (`recovery: null`) | **`terminal`**: `{ selfDetonated, killed }` |
| 17 | `volatile/escort-blue` | `volatile` | `escort-blue` | `54` | `2.25 u` | 6 poses (`recovery: null`) | **`terminal`**: `{ selfDetonated, killed }` |

3. **Quy ước Frame `activeAffix` & `terminal.selfDetonated`:**
   - **7 poses cơ bản (`grunt`, `archer`, `bulwark`):** `idle`, `move`, `windup`, `attack`, `recovery`, `hit`, `death` (`<role>/<variant>/<dir>/<pose>`).
   - **`activeAffix` (6 biến thể `leader-blue` & `leader-amber`):** mỗi hướng có 3 key chính xác khớp `DUNGEON_ACTIVE_AFFIXES`: `spines`, `delayedMarks`, `snareLine`. Mỗi key chứa `{ windup, commit }`. Trong `pack-actors-hd2d`, mỗi hướng có thêm frame `<role>/<variant>/<dir>/affixWindup` (tư thế tụ ấn chú đặc trưng để nhận biết trước đòn affix) gán cho `windup` và `commit` (tổng `+24 frames`), hoặc tách `affixCommit` riêng nếu họa sĩ vẽ động tác vung tay phát ấn (`+24 frames`).
   - **`volatile` (`escort-white`, `escort-blue`):** `recovery: null`. Mục `terminal` ánh xạ `killed -> volatile/<variant>/<dir>/death` và **`selfDetonated -> volatile/<variant>/<dir>/selfDetonated`** (frame lõi nứt vỡ bùng sáng tách biệt khỏi cú vồ `attack`, hoặc fallback hợp lệ về `attack` nếu trùng; khuyến nghị vẽ frame `selfDetonated` riêng để đọc rõ pha tự hủy trong crowd).
   - **Tổng frame tối đa của `pack-actors-hd2d.json`:** `15 × 4 × 7 (420) + 6 × 4 × 1 (24) + 2 × 4 × 7 (56) =` **`500 frames`** (nếu có thêm `affixCommit` riêng là `524 frames`).

### 3.3. Quy tắc Phân biệt `Escort vs Leader` và `Rarity (white / blue / amber)` trong Crowd & Grayscale
Tuyệt đối **không** phân biệt bậc quái chỉ bằng cách đổi màu phẳng trên cùng một sprite; phải kết hợp **tăng tỷ lệ hình khối + phụ kiện silhouette + phân bậc luminance `L*`**:

| Phân loại | Tỷ lệ chiều cao (`idleHeight`) | Phụ kiện / Silhouette bắt buộc | Phân tách màu & Grayscale (`L*`) |
| --- | --- | --- | --- |
| **`escort-white`** | `1.00×` chuẩn role | Thân giáp chuẩn gọn, không mũ/áo choàng phụ, ít mảnh nổi. | Giáp tối lạnh `L* 22–35`, accent role tiết chế `L* 45–58`. |
| **`escort-blue`** | `1.00×` chuẩn role | Thêm **giáp vai gãy 1 bên / đinh gai lưng nhỏ** và viền core sáng hơn `escort-white`. | Điểm nhấn lam-trắng `#7BE8FF` ở vai/vũ khí, `L*` mảng sáng tăng lên `58–68` (đọc rõ trên grayscale). |
| **`leader-white`** | **`1.12×`** (`+12%`) | Thêm **sừng / mào đầu gãy đôi (crest)** và mảnh giáp hông; tư thế đứng oai hơn escort. | Đường viền sáng mảnh quanh mặt nạ/crest (`L* 62–70`), dễ tách khỏi đàn escort đứng cạnh. |
| **`leader-blue`** | **`1.22×`** (`+22%`) | **Vương miện 3 mũi nhọn + vai giáp kép gãy góc** nhô cao qua đầu + **lõi ngực phát sáng** kích hoạt khi `affixWindup`. | Mảng lam điện `#42D9FF` / lõi sáng `L* 68–76` ở vai & mũ, tách biệt rõ dưới ánh đèn phòng. |
| **`leader-amber`** | **`1.34×`** (`+34%`) | **Vương miện 4 sừng cao + áo choàng mảnh xẻ tà bay phía sau + 2 cầu ấn chú lơ lửng ngang vai** (đọc rõ silhouette từ cả 4 hướng kể cả khi bị che một phần trong crowd). | Mảng hổ phách-vàng rực `#FFBE55` / `#FFF0B8` đạt **`L* 75–84`** ở vương miện/cầu vai (nhưng vẫn tách khỏi Player `L* 78–98` nhờ giáp thân tối và hình khối vai bè lớn). |

---

## §4. Schema `bindings-v1.json` & TexturePacker JSON Hash chuẩn (Tái sử dụng cho `H-P4`)

### 4.1. TexturePacker JSON Hash chuẩn (`player-hd2d.json`, `pack-actors-hd2d.json`)
Tuân thủ tuyệt đối giao diện `RawAtlasJson` của `ThreeAtlasLoader.ts` (`parseAtlasFrames`):
- Format: **JSON Hash** (dictionary `frames[frameName]`), `trimmed: true`, `rotated: false` (bắt buộc `rotated: false` vì `parseAtlasFrames()` tính UV trục thẳng đứng không xoay `90°`), `padding: 2` px giữa các frame để tránh bleeding khi zoom/transform.
- Mỗi frame chứa đầy đủ:
  - `frame: { x, y, w, h }`
  - `spriteSourceSize: { x, y, w, h }`
  - `sourceSize: { w, h }`
- `meta`: `{ image, format: "RGBA8888", size: { w, h }, scale: "1" }`.

### 4.2. Schema `docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json` (Hợp đồng `K-A2` cho cả `H-P2` và `H-P4`)
Tài liệu binding chuẩn cho một atlas actor HD-2D (hoặc mảng `atlases` nếu gộp mô tả) sử dụng cấu trúc thống nhất để `ThreeAtlasLoader.ts` và `H-P4` (4 Boss) tái sử dụng mà không cần viết parser riêng:

```json
{
  "schemaVersion": 2,
  "revision": 1,
  "contract": "K-A2",
  "atlases": {
    "player": {
      "atlas": "player-hd2d",
      "imagePath": "assets/hd2d/actors/player-hd2d.png",
      "jsonPath": "assets/hd2d/actors/player-hd2d.json",
      "pixelsPerWorldUnit": 24,
      "worldScale": 0.6666666666666666,
      "artPpuRef": 48,
      "player": {
        "sourceSizePx": [144, 144],
        "pivotPx": [72, 90],
        "pivotNormalized": [0.5, 0.625],
        "idleHeightPx": 60,
        "directions": ["south", "east", "north", "west"],
        "poses": [
          "idle", "move", "light1", "light2", "light3", "heavy",
          "shoot", "charged", "windup", "attack", "recovery",
          "dash", "dash-exit", "hit", "death",
          "pulse", "channel", "cast", "deploy"
        ],
        "frameTemplate": "player/{dir}/{pose}"
      },
      "turret": {
        "sourceSizePx": [72, 60],
        "pivotPx": [36, 42],
        "pivotNormalized": [0.5, 0.7],
        "frameCount": 16,
        "frameTemplate": "turret/{index}"
      }
    },
    "pack": {
      "atlas": "pack-actors-hd2d",
      "imagePath": "assets/hd2d/actors/pack-actors-hd2d.png",
      "jsonPath": "assets/hd2d/actors/pack-actors-hd2d.json",
      "pixelsPerWorldUnit": 24,
      "worldScale": 0.6666666666666666,
      "artPpuRef": 48,
      "sourceSizePx": [216, 216],
      "pivotPx": [108, 144],
      "pivotNormalized": [0.5, 0.6666666666666666],
      "variants": [
        {
          "id": "grunt/escort-white",
          "role": "grunt",
          "variant": "escort-white",
          "idleHeight": 54,
          "soleOffset": 20.25,
          "reinforcementScale": 1.1111111111111112,
          "directions": {
            "south": {
              "idle": "grunt/escort-white/south/idle",
              "move": "grunt/escort-white/south/move",
              "windup": "grunt/escort-white/south/windup",
              "attack": "grunt/escort-white/south/attack",
              "recovery": "grunt/escort-white/south/recovery",
              "hit": "grunt/escort-white/south/hit",
              "death": "grunt/escort-white/south/death"
            }
          }
        },
        {
          "id": "grunt/leader-amber",
          "role": "grunt",
          "variant": "leader-amber",
          "idleHeight": 72,
          "soleOffset": 20.25,
          "directions": {
            "south": {
              "idle": "grunt/leader-amber/south/idle",
              "move": "grunt/leader-amber/south/move",
              "windup": "grunt/leader-amber/south/windup",
              "attack": "grunt/leader-amber/south/attack",
              "recovery": "grunt/leader-amber/south/recovery",
              "hit": "grunt/leader-amber/south/hit",
              "death": "grunt/leader-amber/south/death",
              "activeAffix": {
                "spines": { "windup": "grunt/leader-amber/south/affixWindup", "commit": "grunt/leader-amber/south/affixWindup" },
                "delayedMarks": { "windup": "grunt/leader-amber/south/affixWindup", "commit": "grunt/leader-amber/south/affixWindup" },
                "snareLine": { "windup": "grunt/leader-amber/south/affixWindup", "commit": "grunt/leader-amber/south/affixWindup" }
              }
            }
          }
        },
        {
          "id": "volatile/escort-white",
          "role": "volatile",
          "variant": "escort-white",
          "idleHeight": 54,
          "soleOffset": 20.25,
          "directions": {
            "south": {
              "idle": "volatile/escort-white/south/idle",
              "move": "volatile/escort-white/south/move",
              "windup": "volatile/escort-white/south/windup",
              "attack": "volatile/escort-white/south/attack",
              "hit": "volatile/escort-white/south/hit",
              "death": "volatile/escort-white/south/death",
              "recovery": null,
              "terminal": {
                "selfDetonated": "volatile/escort-white/south/selfDetonated",
                "killed": "volatile/escort-white/south/death"
              }
            }
          }
        }
      ]
    }
  }
}
```

> **Quy tắc tái sử dụng cho 4 Boss ở `H-P4`:**
> - Mỗi Boss HD-2D (`chain-warden-hd2d`, `archer-hd2d`, `binder-hd2d`, `regent-hd2d`) giữ nguyên top-level fields của `K-A2`: `schemaVersion: 2`, `revision`, `atlas`, `pixelsPerWorldUnit` (hoặc `worldScale = 16 / pixelsPerWorldUnit`), `bodyPivotPx`, `bodyPivotNormalized`, `idleHeightWorldPx`, `facings` / `actions` / `props` tương ứng với `p4BossArt.ts` & `DR-P2-ART-02/bindings-v1.json`.
> - Khi `ThreeAtlasLoader.parseAtlasFrames(json, pixelsPerWorldUnit)` nhận giá trị `pixelsPerWorldUnit` từ cấu hình `AtlasSpec` (hoặc metadata `bindings`), mọi kích thước `width3d`, `height3d`, `trimCenterX3d`, `trimCenterY3d`, `sourceW3d`, `sourceH3d` tự động chia cho `pixelsPerWorldUnit` thay vì cố định `/ 16`.

### 4.3. Cấu trúc Source Artwork Tách biệt (`docs/hd2d-redesign/art/H-P2-ART-02/`)
```text
docs/hd2d-redesign/art/H-P2-ART-02/
├── MANIFEST.md          # Provenance, prompt, license, kiểm định kích thước & frame count (92 + 500)
├── bindings-v1.json     # Hợp đồng frame, pivot, pixelsPerWorldUnit = 24, 17 biến thể Pack
├── sources/             # Master sprites chưa pack/trim (.aseprite / .png tách lớp)
└── scripts/             # Script đóng gói TexturePacker JSON Hash + kiểm định alpha/pivot
```

---

## §5. Bóng đổ Silhouette (WebGPU + WebGL2) & Smooth Occlusion Fade

### 5.1. Bóng đổ Silhouette Đúng Alpha-Cutout trên cả `WebGPU` & `WebGL2`
Kiểm chứng trực tiếp pipeline hiện hành trong `ThreeActorLayer.ts`, `ThreeAtlasLoader.ts` và `node_modules/three/build/three.webgpu.js` (Three.js `^0.187.0`):

1. **Nhánh `WebGL2` (`THREE.WebGLRenderer`):**
   - `WebGL2` sử dụng `mesh.customDepthMaterial = atlas.materials.depth` với:
     ```ts
     new THREE.MeshDepthMaterial({
       depthPacking: THREE.RGBADepthPacking,
       map: texture,
       alphaTest: 0.5,
       side: THREE.DoubleSide,
     })
     ```
   - Vì `PlaneGeometry(1, 1)` giữ `uvAttr` được cập nhật mỗi lần đổi frame trong `applyCard()`, depth pass lấy mẫu đúng vùng UV hiện tại và loại bỏ texel có `alpha < 0.5`.
   - Khi `flat === true` (`hookCard`, `binder/seal`), đặt `mesh.castShadow = false` và `mesh.customDepthMaterial = undefined` để không tạo bóng đè sát sàn.
2. **Nhánh `WebGPU` (`WebGPURenderer` r187):**
   - `WebGPURenderer` **không đọc** `mesh.customDepthMaterial`; trong shadow pass (`scene.overrideMaterial.isShadowPassMaterial`), `_getShadowNodes(material)` đọc `material.map` và gán `overrideMaterial._alphaTest = material.alphaTest`.
   - **Hai lỗ hổng cần vá dứt điểm trong `H-P2-CODE-02` để bóng WebGPU luôn chuẩn silhouette ở mọi trạng thái:**
     1. Khi actor đang ở trạng thái fade (`transparent: true`), `WebGPURenderer` copy `overrideMaterial.transparent = true` và chạy 2 pass `BackSide` + `FrontSide` khi `side === DoubleSide && forceSinglePass === false`, hoặc có thể làm shadow pass xử lý vật liệu trong suốt khác với vật liệu opaque.
     2. Để đảm bảo **100% alpha-cutout silhouette** trong shadow pass trên mọi GPU driver WebGPU (kể cả khi actor đang fade nửa trong suốt), trên backend `webgpu`, `ThreeAtlasLoader` tạo `ActorMaterials` bằng **`MeshStandardNodeMaterial`** (`three/webgpu`) kết hợp `texture` (`three/tsl`):
        - Đặt `alphaTest: 0.5`, `side: THREE.DoubleSide`, `shadowSide: THREE.DoubleSide`, `forceSinglePass: true` trên toàn bộ material buckets.
        - Gán tường minh **`mat.maskShadowNode = texture(map).a.greaterThanEqual(0.5)`** (trong `three.webgpu.js` dòng 25966–25976, `maskShadowNode` thực hiện `maskNode.not().discard()` trực tiếp trong shadow pass bất kể `opacity` hay `transparent`!).
   - **Kết quả kiểm soát đồng nhất 2 backend:**
     - **WebGL2:** `customDepthMaterial` cắt alpha `< 0.5`.
     - **WebGPU:** `maskShadowNode` cắt alpha `< 0.5` + `forceSinglePass: true`.
     - Cả hai backend đều đổ bóng **đúng silhouette nhân vật theo từng frame động**, không bao giờ xuất hiện bóng hình chữ nhật đặc.
   - **Yêu cầu chất lượng Alpha của Asset (`H-P2-ART-02`):** Mọi pixel thân nhân vật/vũ khí phải có `alpha === 255` (hoặc `>= 180` ở anti-alias cạnh có chủ đích nếu có), nền rỗng `alpha === 0`. Tránh dùng pixel bán trong suốt `alpha ∈ [60..127]` ở thân chính để không bị lủng lỗ trên bóng đổ tại ngưỡng `alphaTest = 0.5`.

### 5.2. Smooth Occlusion Fade — Phân tích Trade-off & Chốt Phương án Duy nhất

#### A. Phân tích Trade-off: Per-Card Material vs Quantized Shared Material Buckets

| Tiêu chí | Phương án A: Per-card Material Clone (188+ instances) | Phương án B: **Quantized Shared Material Buckets (5 mức × 2 hit = 10 materials/atlas)** — **CHỐT** |
| --- | --- | --- |
| **Số Material / Shader State** | Tạo 160 (`actorPool`) + 24 (`propPool`) + 4 = **188 material clones cho mỗi atlas** (~376+ objects). | Chỉ **10 shared materials cố định** cho mỗi atlas, cấp phát 1 lần duy nhất lúc load. |
| **Batching & Pipeline WebGPU** | Dễ phá cache key & tăng uniform buffer uploads mỗi frame cho từng card đang fade. | Toàn bộ quái cùng bucket chia sẻ nguyên pipeline state & shader uniform. |
| **Độ mượt thị giác (60 FPS)** | Liên tục (`float` 0.34..1.0). | 5 bậc `1.00 → 0.82 → 0.66 → 0.50 → 0.34` ở tốc độ `11.0 / s` (~60 ms toàn pha): chuyển qua 5 mức trong ~4 frames ở 60Hz, mắt người không thấy nhảy bậc. |
| **Zero-Allocation Hot Path** | Phải quản lý lifecycle & dispose hàng trăm material clone. | **Zero allocation 100%**: chỉ gán con trỏ `card.mesh.material = atlas.buckets[bucketIdx]` và giữ 2 biến số nguyên thủy `fadeAlpha`, `occludedHoldSec`. |
| **DepthWrite & Alpha Sorting** | Vẫn phải bật/tắt `transparent` & `depthWrite` theo ngưỡng `opacity < 0.99`. | Bucket `0` (`opacity = 1.0`) giữ `transparent: false, depthWrite: true`; Buckets `1..4` đặt `transparent: true, depthWrite: false`. |

#### B. Thiết kế Chi tiết Phương án Chốt (5 Quantized Buckets + Hysteresis trên `MotionState`)
1. **5 Bậc Alpha (`FADE_BUCKETS`):**
   - `0`: `1.00` (`transparent: false`, `depthWrite: true`)
   - `1`: `0.82` (`transparent: true`, `depthWrite: false`)
   - `2`: `0.66` (`transparent: true`, `depthWrite: false`)
   - `3`: `0.50` (`transparent: true`, `depthWrite: false`)
   - `4`: `0.34` (`transparent: true`, `depthWrite: false`)
   - Kết hợp `isHit` (`false` / `true`) tạo mảng cố định 5 phần tử `normalBuckets` và 5 phần tử `hitBuckets` trong `AtlasMaterials` (giữ thêm getter/field `normal = normalBuckets[0]`, `fade = normalBuckets[4]`, `hit = hitBuckets[0]`, `fadeHit = hitBuckets[4]` để tương thích ngược).
   - Hàm ánh xạ pure helper `quantizeFadeBucket(alpha: number): 0 | 1 | 2 | 3 | 4`:
     - `alpha >= 0.91` → `0` (`1.00`)
     - `alpha >= 0.74` → `1` (`0.82`)
     - `alpha >= 0.58` → `2` (`0.66`)
     - `alpha >= 0.42` → `3` (`0.50`)
     - ngược lại → `4` (`0.34`)
2. **Lưu trạng thái fade theo Entity ID trong `MotionState` (Sửa triệt để lỗi tráo index trong `actorPool`):**
   - Vì `this.actorPool[this.activePoolCount++]` cấp phát tuần tự theo thứ tự duyệt mỗi frame, khi một quái chết hoặc ra khỏi viewport, các chỉ số `actorPool[i]` phía sau bị dịch chuyển. Nếu lưu `fadeAlpha` trên `ActorCard`, quái khác sẽ kế thừa nhầm độ mờ của quái vừa rời pool.
   - **Giải pháp zero-allocation:** `ThreeActorLayer.ts` đã có sẵn `MotionState` được pool hóa và đánh khóa theo `id` ổn định (`actor.id`, `add.id`, `boss.bossSpawnId`). Bổ sung 2 trường nguyên thủy vào `MotionState`:
     - `fadeAlpha: number` (khởi tạo `1.0` khi cấp mới/tái sử dụng từ `motionPool`)
     - `occludedHoldSec: number` (khởi tạo `0`)
     - Với thực thể mới (hoặc vừa reset sau `frame.entry` / `renderStaticPreview`), có thể snap ngay ở frame đầu tiên nếu cần, rồi nội suy mượt từ các frame kế tiếp.
3. **Công thức Hysteresis & Lerp (Zero-Allocation):**
   - Hằng số:
     - `OCCLUDE_MIN_ALPHA = 0.34`
     - `OCCLUDE_FADE_SPEED = 11.0` (đơn vị alpha/giây, chuyển `1.0 ↔ 0.34` trong `0.06 s`)
     - `OCCLUDE_HOLD_SEC = 0.08` (80ms hysteresis chống nhấp nháy ở mép `occludesPlayer`)
   - Trong `render(frame)` (lấy `dtSec = Math.max(0, Math.min(0.05, frame.deltaMs / 1000))`):
     - Nếu `occludesPlayer(...) === true`:
       - Đặt `state.occludedHoldSec = OCCLUDE_HOLD_SEC`
       - `targetAlpha = OCCLUDE_MIN_ALPHA` (`0.34`)
     - Nếu `occludesPlayer(...) === false`:
       - Nếu `state.occludedHoldSec > 0`: giảm `state.occludedHoldSec = Math.max(0, state.occludedHoldSec - dtSec)`, giữ `targetAlpha = OCCLUDE_MIN_ALPHA` (chống flicker khi đi sượt biên).
       - Khi `state.occludedHoldSec === 0`: `targetAlpha = 1.0`.
     - Cập nhật tiến độ mượt:
       - `step = OCCLUDE_FADE_SPEED * dtSec`
       - `if (state.fadeAlpha < targetAlpha) state.fadeAlpha = Math.min(targetAlpha, state.fadeAlpha + step);`
       - `else if (state.fadeAlpha > targetAlpha) state.fadeAlpha = Math.max(targetAlpha, state.fadeAlpha - step);`
   - Đối với fade-out kết thúc sống (`this.ended` với `TERMINAL_TICKS`, Boss chết `p4Alpha`, `nailAlpha`): truyền trực tiếp giá trị `alpha` liên tục vào `quantizeFadeBucket(alpha)` thay vì kiểm tra cứng `alpha < 0.85` → hiệu ứng tan biến qua 5 bậc mượt mắt, không cấp phát object.

---

## §6. Tích hợp `ThreeAtlasLoader.ts` / `ThreeActorLayer.ts`, Fallback & Kiểm thử

### 6.1. Bảo toàn Phaser Mặc định
- Giữ nguyên 100% `resolveRendererKind` mặc định (`'phaser'`).
- **Tuyệt đối không sửa/xóa** `public/assets/actors/occult-actors.*`, `public/assets/dungeon/p3/skills-v1.*`, `public/assets/dungeon/p2/pack-actors-v1.*`, `src/game/ActorArt.ts`, `src/game/ActorPose.ts`, `src/game/dungeon/skillView.ts`, `src/game/dungeon/skillCueArt.ts`.

### 6.2. Chiến lược Nạp Atlas HD-2D, Fallback An toàn & Quản lý VRAM (`< 12 MB`)
1. **Không nạp trùng bộ legacy khi HD-2D tải thành công (tiết kiệm VRAM):**
   - Trong `ThreeAtlasLoader.load(assetUrl, bossProfile, signal, options)`:
     - Mở rộng `AtlasKey` thêm `'player-hd2d'` và `'pack-actors-hd2d'`.
     - **Bước 1 — Nạp song song (`Promise.allSettled`):**
       - 2 atlas HD-2D: `'player-hd2d'` (`assets/hd2d/actors/player-hd2d.{json,png}`, `pixelsPerWorldUnit: 24`) và `'pack-actors-hd2d'` (`assets/hd2d/actors/pack-actors-hd2d.{json,png}`, `pixelsPerWorldUnit: 24`).
       - Boss atlas bắt buộc theo `bossProfile`: `'chain-warden-v1'` (khi `'warden'`) hoặc `P4_ART[bossProfile].key` (`'archer-v1'` / `'binder-v1'` / `'regent-v1'`).
     - **Bước 2 — Kiểm tra lỗi & Fallback có chọn lọc (Không crash boot):**
       - Nếu `signal.aborted`: dispose sạch mọi texture/material vừa tạo, ném `AbortError`.
       - Nếu Boss atlas lỗi: ném lỗi như `H-P1` (vì không có boss fallback).
       - Nếu `'player-hd2d'` lỗi/thiếu: ghi `console.warn`, dispose tài nguyên dở của nó và **nạp fallback** cặp `'occult-actors'` + `'dungeon-p3-skills'` (`pixelsPerWorldUnit: 16`).
       - Nếu `'pack-actors-hd2d'` lỗi/thiếu: ghi `console.warn`, dispose tài nguyên dở của nó và **nạp fallback** `'pack-actors-v1'` (`pixelsPerWorldUnit: 16`).
2. **Routing trong `ThreeActorLayer.ts`:**
   - Chọn `playerAtlasKey = atlases.get('player-hd2d') ? 'player-hd2d' : ACTOR_TEXTURE` (`'occult-actors'`).
   - Chọn `turretAtlasKey = atlases.get('player-hd2d') ? 'player-hd2d' : 'dungeon-p3-skills'`.
   - Chọn `packAtlasKey = atlases.get('pack-actors-hd2d') ? 'pack-actors-hd2d' : 'pack-actors-v1'`.
   - Trong `renderPlayer(frame)`: khi `playerAtlasKey === 'player-hd2d'`, **mọi pose** (kể cả `pulse`, `channel`, `cast`, `deploy` trả về từ `dungeonPoseFrame(pose)`) đều tra cứu trực tiếp trong atlas `'player-hd2d'` (chỉ lấy `art.frame`), dùng chung `PLAYER_PIVOT = [0.5, 0.625]`. Chỉ khi fallback về legacy mới tách 2 atlas `'occult-actors'` và `'dungeon-p3-skills'`.
   - Trong `renderStaticPreview(frame)`: khi `packAtlasKey === 'pack-actors-hd2d'`, lấy frame `<role>/<leader|escort>-<rarity>/south/idle` trực tiếp từ `'pack-actors-hd2d'` (mỗi `Member` trong `world.packAnchors` đã có `role`, `leader`, `rarity`), tránh phải giữ thêm `'occult-actors'` trong VRAM.
   - Đọc `bindings-v1.json` của `H-P2-ART-02` (khi dùng `pack-actors-hd2d`) hoặc `DR-P2-ART-01` (khi fallback `pack-actors-v1`) để tra `variants`, `pivotNormalized`, `reinforcementScale`, `activeAffix`, `terminal`.
3. **Ngân sách VRAM (`< 12 MB` cho cả 2 atlas HD-2D):**
   - `generateMipmaps = false` → hệ số VRAM = `1.0×` (`width × height × 4` bytes RGBA8):

| Atlas HD-2D | Số frames | Kích thước Texture mục tiêu | VRAM RGBA8 |
| --- | --- | --- | --- |
| `player-hd2d.png` | `92` (`76` Player + `16` Turret) | **`1024 × 512 px`** (`~70%` fill) | **`2.00 MB`** |
| `pack-actors-hd2d.png` | `500` (tối đa `524` nếu tách `affixCommit`) | **`1536 × 1536 px`** (trần tối đa `2048 × 1280` với `player-hd2d` `768×512`) | **`9.00 MB`** (`≤ 10.00 MB`) |
| **Tổng cộng 2 Atlas HD-2D** | **`592+` frames** | — | **`11.00 MB`** (**`< 12.00 MB`**) |

   - Vì `ClampToEdgeWrapping` + `generateMipmaps = false`, kích thước non-PoT (`1536 × 1536`) được hỗ trợ nguyên bản trên cả `WebGPU` lẫn `WebGL2`.
4. **Hợp đồng `dispose()` sạch 100% GPU Resources:**
   - `ThreeAtlasRegistry.dispose()` (idempotent): duyệt toàn bộ `LoadedAtlas` và gọi `.dispose()` trên cả 5 `normalBuckets`, cả 5 `hitBuckets`, `depth` material, và `texture`.
   - `ThreeActorLayer.dispose()` (idempotent): gỡ `group` khỏi `scene`, dispose mọi `PlaneGeometry` của `playerCard`, `turretCard`, `bossCard`, `hookCard`, `actorPool[0..159]`, `propPool[0..23]`, và xóa sạch mọi `Map`/`Set`/pool nội bộ.

### 6.3. Danh sách Focused Unit Tests bắt buộc ở `H-P2-CODE-02`
1. **Scale & Pivot (`ThreeAtlasLoader`):** Kiểm chứng `parseAtlasFrames(json, 24)` cho `player-hd2d` (`144×144`, body `60px`) và `pack-actors-hd2d` (`216×216`, body `54px`) trả về đúng `width3d`/`height3d`/`sourceH3d` khớp 1:1 kích thước thế giới (`Player = 2.50 u`, `Grunt = 2.25 u`, `Turret = 3.00 × 2.50 u`), không phình `1.5×–2×`; đồng thời kiểm chứng mặc định `16` giữ nguyên 100% kích thước 4 Boss hiện tại.
2. **Độ phủ Frame & Bindings (`K-A2`):** Kiểm chứng danh mục frame của `player-hd2d` (đủ `76` frame Player `15 + 4` poses × `4` hướng + `16` Turret) và `pack-actors-hd2d` (đủ `17` biến thể × `4` hướng, `activeAffix` có đủ `spines`/`delayedMarks`/`snareLine`, `volatile` có `recovery: null` và `terminal.selfDetonated`, `grunt/escort-white` có `reinforcementScale`).
3. **Smooth Occlusion Fade & Hysteresis:** Pure unit tests cho `quantizeFadeBucket()` (5 bậc `1.00 / 0.82 / 0.66 / 0.50 / 0.34`) và `stepOcclusionFade()` (tốc độ `11.0 / s`, `OCCLUDE_HOLD_SEC = 0.08` chống nhấp nháy ở biên, không sinh rác heap).
4. **Fallback, `AbortSignal` & `dispose()`:**
   - Mock tải lỗi `player-hd2d` hoặc `pack-actors-hd2d` → `ThreeAtlasLoader` fallback sạch về `occult-actors` + `dungeon-p3-skills` / `pack-actors-v1`, không throw.
   - `AbortSignal` hủy giữa chừng → `AbortError`, toàn bộ texture/material đã tạo dở được `dispose()`.
   - `ThreeAtlasRegistry.dispose()` → gọi `.dispose()` trên tất cả 10 material buckets + `depth` + `texture`, an toàn khi gọi lặp (idempotent).
5. **Bất biến toàn cục:** `npm run typecheck`, `npm test` (toàn bộ 249+ tests hiện có + focused tests mới), và `npm run build` đều `PASS`. Không còn bất kỳ **Blocking TBD** nào trong đặc tả này.
