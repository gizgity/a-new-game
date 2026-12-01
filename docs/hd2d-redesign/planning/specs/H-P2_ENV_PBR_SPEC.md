# H-P2 Environment PBR Kit, HD-2D Art Direction & Readability (`K-A1`)

- **Milestone:** `H-P2`
- **Ticket:** `H-P2-SPEC-01`
- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `READY_FOR_REVIEW`
- **Contracts Owned:** `K-A1`
- **Baseline Coverage:** `H05` (final), `H01` (simulation & Phaser invariance)
- **Dependencies:**
  - [BASELINE.md](../../../spikes/hd2d-redesign/BASELINE.md) (`APPROVED`)
  - [P0_PLAN.md](../P0_PLAN.md) rev1 (`APPROVED`)
  - [H-P1_THREE_PIPELINE.md](H-P1_THREE_PIPELINE.md) rev1 (`K-R3`, `ACCEPTED`)
  - [ART_BIBLE.md](../../../../ART_BIBLE.md)
- **Codebase Verified Against:**
  - `src/render/three/ThreeDungeonEnvironment.ts`
  - `src/render/three/ThreeLightingAndPost.ts`
  - `src/render/three/ThreeCameraRig.ts`
  - `src/render/three/ThreeDungeonAdapter.ts`
  - `src/render/three/ThreeAtlasLoader.ts`
  - `src/game/dungeon/geometry.ts`

---

## §1. Nghiên cứu đối chiếu 3 game tham khảo (3-Game Reference Study)

Để giải quyết bài toán cốt lõi của `hd2d-redesign` — kết hợp **môi trường 3D PBR tối lạnh**, **pixel-art sprites 2.5D sắc nét**, **ánh sáng động + Selective Bloom**, và **độ rõ ràng chiến thuật cao (Action Roguelike readability)** trên cả Desktop và Mobile — đặc tả đối chiếu trực tiếp 3 tựa game tham khảo sát vấn đề nhất:

| Tiêu chí | 1. *Octopath Traveler II* (Square Enix) | 2. *Hades II* (Supergiant Games) | 3. *Hyper Light Drifter* (Heart Machine) | Nguyên tắc chốt cho **CURSEBREAK (`K-A1`)** |
| --- | --- | --- | --- | --- |
| **Chiều sâu 3D vs Pixel Sprite sắc nét** | Môi trường 3D chi tiết dùng PBR normal/roughness + depth fog, trong khi nhân vật giữ sprite pixel `NearestFilter` không mipmap đặt dựng trong không gian 3D. | Camera góc cao cố định (~45°–55°), thân nhân vật tách khỏi mặt sàn nhờ độ tương phản sáng tối và silhouette rõ ngay cả khi nhiều hiệu ứng nổ chồng lớp. | Pixel art hình học tối giản, mảng khối sạch, ít chi tiết nhiễu trên sàn để đường nét kiếm/đạn/dash nổi bật ngay lập tức. | **Sàn & tường là 3D PBR nhám lạnh; nhân vật là pixel billboard `NearestFilter` (`generateMipmaps = false`) không pha trộn filter; tỷ lệ texel sàn (`64 px/cell`) không bao giờ thô hơn pixel nhân vật (`48 px/cell`).** |
| **Che khuất tường Nam & Góc khuất** | Dùng chiều cao tường phía trước thấp hơn hoặc ẩn mượt vùng cản tầm nhìn quanh nhân vật. | Tường biên phía dưới (hướng về camera) được hạ thấp kiểu *cutaway rim* để không bao giờ che mất chân nhân vật hay đạn đang bay tới từ phía Nam. | Không để kiến trúc rìa dưới che hitbox; viền phòng chỉ đóng vai trò khung bao thị giác. | **Giữ nguyên mô hình 8-neighbor của `ThreeDungeonEnvironment.ts`: tường/trụ phía Nam hạ cutaway (`SOUTH_WALL_HEIGHT = 0.85`, `SOUTH_PILLAR_HEIGHT = 1.05` so với `3.2` / `3.6`) kết hợp Bayer 4×4 screen-door dither cho vật cản còn lại.** |
| **Tách tầng sáng/tối P3 vs P0–P1** | Nền đá/gỗ có độ bão hòa thấp và tối hơn rõ rệt so với nhân vật; nguồn sáng điểm (đèn lồng, lửa) tạo vầng ấm cục bộ dẫn hướng mắt. | Sàn hầm ngục giữ luminance thấp và ít chi tiết tương phản gắt; đòn đánh và telegraph dùng màu nóng/sáng gắt tách hẳn khỏi nền lạnh. | Nền xanh-tím đen sâu (`#0B0D1A`), điểm nhấn neon (cyan/magenta/amber) chỉ dành cho thực thể tương tác, cổng và đòn đánh. | **Tách cứng dải luminance CIE `L*`: P3 Sàn/Tường khóa ở `L* 10–30`, P1 Quái `L* 45–75`, P0 Player & Telegraphs `L* 78–98`. Tuyệt đối không đặt hoa văn tương phản cao hay rune màu threat lên sàn walkable.** |
| **Kiểm soát Selective Bloom & ACES** | Bloom chỉ kích hoạt ở điểm sáng HDR vượt ngưỡng (lửa, pha lê, ánh phép), tránh làm nhòe pixel mặt nhân vật. | VFX đòn đánh rực nhưng có lõi rõ và tắt nhanh, không để quầng sáng kéo dài che mất telegraph kế tiếp. | Hào quang neon tập trung vào cạnh sắc và tâm nguồn phát, nền không phát sáng tràn lan. | **Môi trường P3 không vượt `BLOOM_THRESHOLD = 1.35` (`emissiveIntensity <= 0.45` cho mạch đá). Chỉ Cổng Boss, Vòng nghi lễ, Lõi lửa đài lửa (`>= 1.5`) và VFX/Telegraph combat mới kích hoạt Selective Bloom.** |

---

## §2. Hợp đồng `K-A1` — Chuẩn HD-2D Pixel Scale & Texel Density

### 2.1. Hệ quy chiếu kép Simulation vs Art (`SCALE` & `ART_PPU`)

1. **Simulation Scale (bất biến `K-R2` trong `ThreeCameraRig.ts` & `geometry.ts`):**
   - `CELL = 16` (16 simulation px = 1 ô lưới).
   - `SCALE = 1 / CELL = 1 / 16` — dùng để quy đổi tọa độ mô phỏng `(x, y)` sang đơn vị thế giới 3D (`1 ô lưới = 1.0 world unit`). Không được thay đổi hằng số này để bảo toàn 100% logic va chạm, camera `visibleRect` và `hd2d-render-adapter.test.mjs`.
2. **HD-2D Art Pixel Scale (chuẩn `K-A1` cho toàn bộ `H-P2..H-P6`):**
   - Quy ước mật độ pixel mỹ thuật chuẩn cho nhân vật & props: **`ART_PPU = 48` art px / world unit** (tương đương hệ quy chiếu **`ART_SCALE = 1 / 48` world units / art pixel**, tức `1 cell = 1.0 world unit = 48 art px`).
   - Nhân vật chuẩn HD-2D (Player & Pack roles tiêu chuẩn) có **chiều cao thân chuẩn `~48–64px`** (`1.00 – 1.33` world units khi hiển thị trên billboard card; khung đóng gói có thêm khoảng trống cho vũ khí/pose chém mà không bóp méo thân). Chi tiết từng box/pivot nhân vật được quy định cụ thể tại `H-P2-SPEC-02` (`K-A2`).
   - Quy chuẩn texture cho toàn bộ Sprite Atlas nhân vật & UI pixel icons:
     - `magFilter = THREE.NearestFilter`
     - `minFilter = THREE.NearestFilter`
     - `generateMipmaps = false`
     - `colorSpace = THREE.SRGBColorSpace`

### 2.2. Texel Density cho Environment PBR Kit (Chốt dứt điểm)

- **Lựa chọn chốt:** **`256 × 256 px` phủ `4 × 4` world cells** (`uv = worldPos * 0.25`), đạt mật độ **`64 texels / world unit`** (`1 texel = 0.015625` world units).
- **Lý do chọn `256×256` (`4×4` cells) thay vì `128×128` (`2×2` cells):**
  1. Cả hai phương án đều cho `64 px/cell`, tương thích mượt với chuẩn `48 px/cell` của nhân vật (tỷ lệ `1.33 : 1` — pixel của sàn chi tiết ngang hoặc nhỉnh hơn pixel nhân vật, không bao giờ xảy ra hiện tượng gạch sàn bị phóng đại thô hơn sprite).
  2. Chu kỳ lặp `4×4` cells (16 ô lưới/tile) giảm **4 lần** tần suất lặp lại họa tiết đá nứt trên các phòng Boss rộng so với `2×2` cells, tránh cảm giác "bàn cờ lặp" dưới góc camera `PITCH_DEG = 50°`.
  3. Toàn bộ bộ kit `256×256` vẫn giữ tổng VRAM chỉ **~2.95 MB** (xem §6), thấp hơn rất nhiều so với trần `< 8 MB`.
- **Đồng bộ UV trong `H-P2-CODE-01`:**
  - Sàn (`buildGreedyFloorGeometry`): đổi hệ số UV từ `0.5` sang **`0.25`** (`x0 * 0.25, z0 * 0.25 ...`) để 1 tile `256×256` phủ đúng `4 × 4` cells.
  - Tường & Trụ: `BoxGeometry` / `CylinderGeometry` chuẩn hóa hoặc nhân hệ số lặp texture `repeat` tương ứng để đạt cùng mật độ `64 px / world unit` (chi tiết quy đổi theo kích thước box ở §4.2).

### 2.3. Quy tắc Texture Filtering cho PBR Maps (Chống Aliasing & Shimmering)

Áp dụng tách bạch 2 nhóm map trong `ThreeDungeonEnvironment.ts` trên cả `WebGPURenderer` và `WebGL2`:

| Nhóm Texture | Maps áp dụng | `magFilter` | `minFilter` | `generateMipmaps` | `anisotropy` | Lý do kỹ thuật |
| --- | --- | --- | --- | --- | --- | --- |
| **Pixel-Art Color / Glow** | `floor-diffuse`, `floor-emissive`, `wall-diffuse`, `wall-emissive`, `ritual-emissive`, `gate-barrier-*`, `brazier-diffuse`, `brazier-flame-emissive` | `THREE.NearestFilter` | `THREE.NearestFilter` | `false` | `1` | Giữ nguyên cạnh pixel sắc nét đặc trưng HD-2D ở mọi góc gần/trung bình; không làm bết màu hay bleeding viền alpha. |
| **Surface Micro-Detail PBR** | `floor-normal`, `floor-roughness`, `wall-normal`, `wall-roughness`, `brazier-normal`, `brazier-roughness` | `THREE.LinearFilter` | `THREE.LinearMipmapLinearFilter` | `true` | `Math.min(4, maxAnisotropy)` | **Bắt buộc** để triệt tiêu specular aliasing / shimmering ("đom đóm" nhấp nháy trên cạnh vát đá) khi camera di chuyển dưới `DirectionalLight` và `PointLight` động mà vẫn giữ màu `diffuse` sắc nét kiểu pixel art. |

---

## §3. Bảng màu Neon Occult HD-2D & Ngưỡng tương phản P0–P3 (Màu + Grayscale)

### 3.1. Thông số Môi trường HDR & Post-Processing tham chiếu (`ThreeLightingAndPost.ts`)

Mọi màu sắc và giá trị luminance trong `K-A1` được hiệu chỉnh trực tiếp cho cấu hình đang khóa trong `src/render/three/ThreeLightingAndPost.ts`:
- `scene.background` & `FogExp2`: `#070B14` (`0x070b14`), mật độ fog `0.16 / Math.max(1, cameraDistance)`
- `HemisphereLight`: sky `#6480B0` (`0x6480b0`), ground `#1C263B` (`0x1c263b`), `intensity = 1.5`
- `DirectionalLight`: `#C2D8FF` (`0xc2d8ff`), `intensity = 2.2`, `castShadow = true`
- `Player Aura Light` (slot 0): `#9DFFE2` (`0x9dffe2`), `intensity = 8.5`, `distance = 18.0`, `decay = 1.4`, `Y = 3.8`
- `Room Brazier Lights` (tối đa `MAX_ROOM_LIGHTS = 6`): `intensity = 13.0 * flicker`, `distance = 26.0`, `decay = 1.2`, `Y = 3.8`
- `Tone Mapping`: `THREE.ACESFilmicToneMapping`, `toneMappingExposure = 1.08`, `outputColorSpace = THREE.SRGBColorSpace`
- `Selective Bloom`: `BLOOM_THRESHOLD = 1.35`, `BLOOM_STRENGTH = 0.42`, `BLOOM_RADIUS = 0.32`

### 3.2. Bảng màu HEX & Ngưỡng Luminance P0–P3 (sRGB + CIE L\* Grayscale)

| Tầng ưu tiên | Thành phần | Bảng màu HEX chuẩn (`ART_BIBLE.md` + `H-P1`) | Mục tiêu Luminance hiển thị (`CIE L*` sau ACES) | Ngưỡng HDR / `emissiveIntensity` | Quy tắc Readability & Anti-Bleed |
| --- | --- | --- | --- | --- | --- |
| **P3 — Environment (Nền)** | **Floor Obsidian** | Khe nứt sâu `#090D19` · Phiến chính `#111925` · Cạnh vát `#202D3A` · Rune chìm `#35474D` | **`L* = 10 – 22`** | Diffuse albedo tối lạnh; `floor-emissive`: **`<= 0.35`** (HDR hiệu dụng `< 0.70`) | Tuyệt đối không vượt `BLOOM_THRESHOLD = 1.35`; không dùng sắc đỏ/vàng/cam threat trên sàn walkable. |
| **P3 — Environment (Khung)** | **Walls & Pillars** | Thân đá `#111925` – `#202D3A` · Đỉnh mặt cắt tường Nam `#283748` · Mạch khắc `#35474D` | **`L* = 14 – 30`** (mặt đỉnh tường sáng hơn mặt đứng +6..8 `L*`) | `wall-emissive`: **`<= 0.45`** (HDR hiệu dụng `< 0.85`) | Mặt cắt trên của tường Nam cutaway (`Y = 0.775`) cần viền sáng mảnh `#2E3E52` để tách biên phòng rõ trên grayscale mà không chói. |
| **P3.5 — Landmarks** | **Gate, Rituals, Braziers** | Gate: `locked #FF4E50`, `open #6BF3D0`, `engaged #B86BFF`, `cleared #63D9F5` · Rituals: `#63D9F5`, `#B86BFF`, `#FF9F43` · Brazier: `#FFA448`, `#5CE8FF`, `#B874FF` | **`L* = 60 – 92`** (cục bộ tại nét/lõi) | Rituals: `1.5 – 2.0` · Gate: `1.4 – 2.4` · Brazier Flame: `1.6 – 2.1` | Là nhóm kiến trúc **duy nhất** được phép vượt `1.35` để kích hoạt Selective Bloom; diện tích nét mảnh/nhỏ để không nuốt actor đi ngang qua. |
| **P2 — Combat VFX** | **Skills & Boss Marks** | Theo hệ kỹ năng (cyan `#6BF3D0`, violet `#B86BFF`, amber `#FF9F43`) | **`L* = 55 – 82`** | `1.35 – 1.80` (cục bộ tia/vòng; fill nền `opacity 0.12–0.22`) | Không phủ kín trên Player hoặc vùng telegraph `imminent`. |
| **P1 — Enemies** | **Pack Roles & Bosses** | Grunt `#FF6F87` · Archer `#C399FF` · Volatile `#FFCC80` · Bulwark `#63D9F5` · 4 Boss theo profile | **`L* = 45 – 75`** (cách sàn P3 tối thiểu **`ΔL* >= 25`**) | `emissiveIntensity = 0` bình thường (`1.2` chỉ khi hit flash 6 ticks) | Giáp tối lạnh + mảng accent/lõi P1 rõ trên cả màu lẫn grayscale; phân biệt role bằng silhouette trước rồi mới đến màu. |
| **P0 — Player & Threats** | **Player & Telegraphs** | Player: `#9DFFE2` / `#E9FFF0` · `prepare`: `#FF6F87` (nét đứt) · `imminent`: `#FFE599` (nét liền + chevrons) · `active`: `#FFEDCE` | **`L* = 78 – 98`** (cách sàn P3 **`ΔL* >= 55`**, cách P1 **`ΔL* >= 15`**) | Telegraphs: `prepare 1.1`, `imminent 1.35`, `active 1.6` | Player & telegraph luôn đọc được ngay lập tức trong crowd đông quái khi chuyển toàn khung hình sang grayscale. |

### 3.3. Quy tắc tính Albedo PBR cho Sàn & Tường (Tránh tối bệt hoặc quá sáng dưới ACES)

- Vì vật liệu sử dụng `MeshStandardMaterial` (hoặc `MeshStandardNodeMaterial` trên WebGPU) chịu chiếu sáng bởi `DirectionalLight(2.2)` + `HemisphereLight(1.5)` + `PlayerLight(8.5)` + `RoomLight(13.0)`, nếu đặt giá trị pixel của `diffuse` quá tối sát `#090D19` mà đồng thời dùng `color: 0x121826` thì màn hình sẽ bị tối bệt mất chi tiết normal map.
- Do đó trong `K-A1`:
  - **Vật liệu PBR (`floorMaterial`, `wallMaterial`, `gatePillarMaterial`):** giữ hệ số tint `color` ở dải sáng trung tính lạnh **`0xD0DCFF`** (hoặc `0xC2D0F4` cho trụ cổng, khớp giá trị đang hiệu chỉnh trong `ThreeDungeonEnvironment.ts`), để sắc độ thực tế được quyết định bởi chính pixel của `*-diffuse.png`.
  - **Pixel sRGB trong `floor-diffuse.png` & `wall-diffuse.png`:** thiết kế ở vùng RGB tuyến tính tương ứng **sRGB `[20..78]`** cho sàn (`#141B29` khe nứt tối, `#202B3D` nền phiến chính, `#3B4D66` cạnh vát bắt sáng) và **sRGB `[24..88]`** cho tường/trụ (khối đá vát cạnh sáng hơn sàn một bậc để tách biên), để sau khi nhân ánh sáng phòng và đi qua ACES (`exposure = 1.08`), kết quả hiển thị trên màn hình khớp đúng bảng màu mục tiêu `#090D19` – `#202D3A` (`L* 10–30`).

---

## §4. Đặc tả Bộ PBR Texture Kit (`public/assets/hd2d/env/`)

Tất cả runtime textures môi trường đặt tại `public/assets/hd2d/env/`. Toàn bộ đều dùng `flipY = true` (mặc định Three.js cho `Image`/`ImageBitmap`).

### 4.1. Bảng Danh mục & Thông số Kỹ thuật Bộ Asset

| Tên file (`public/assets/hd2d/env/`) | Kích thước (px) | `colorSpace` | `wrapS` / `wrapT` | Filter (`mag`/`min`/mipmap) | Kênh & Dải giá trị PBR |
| --- | --- | --- | --- | --- | --- |
| `floor-diffuse.png` | `256 × 256` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | RGB: phiến đá obsidian phân mảnh (`4×4` cells), sRGB `[20..78]`; Alpha = `255`. |
| `floor-normal.png` | `256 × 256` | `NoColorSpace` | `RepeatWrapping` | `Linear` / `LinearMipmapLinear` / `true` | Tangent-space OpenGL (`+Y` up), nền phẳng `(128, 128, 255)`, rãnh nứt/cạnh vát sắc nét; `normalScale = (0.70, 0.70)`. |
| `floor-roughness.png` | `256 × 256` | `NoColorSpace` | `RepeatWrapping` | `Linear` / `LinearMipmapLinear` / `true` | Grayscale `[204 .. 242]` (**roughness `0.80 – 0.95`**) — đá nhám lì không phản gương làm lóa telegraph; `metalness = 0.04`. |
| `floor-emissive.png` | `256 × 256` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | Nền đen `#000000`; chỉ 3–5% diện tích là mạch rune/rạn nứt mờ `#244852` với `emissiveIntensity = 0.35` (không kích bloom). |
| `wall-diffuse.png` | `256 × 256` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | Khối đá xây hình học vát cạnh (gồm dải gạch phiến xếp lớp & viền góc tối trên/dưới), sRGB `[24..88]`. |
| `wall-normal.png` | `256 × 256` | `NoColorSpace` | `RepeatWrapping` | `Linear` / `LinearMipmapLinear` / `true` | Tangent-space OpenGL (`+Y` up), khắc sâu mạch ghép khối đá; `normalScale = (0.75, 0.75)`. |
| `wall-roughness.png` | `256 × 256` | `NoColorSpace` | `RepeatWrapping` | `Linear` / `LinearMipmapLinear` / `true` | Grayscale `[199 .. 235]` (**roughness `0.78 – 0.92`**); `metalness = 0.05` (trụ cổng `0.08`). |
| `wall-emissive.png` | `256 × 256` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | Nền đen `#000000`; mạch khắc rune dọc/ngang rời rạc `#2B5460`, `emissiveIntensity = 0.40` (luôn `< 1.35`). |
| `gate-barrier-diffuse.png` | `128 × 128` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | RGBA: họa tiết song chắn năng lượng & rune phong ấn trắng xám trung tính (`#FFFFFF` ở vạch chính, alpha `0..255`) để tint màu động theo 4 `GateState`. |
| `gate-barrier-emissive.png` | `128 × 128` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | RGB: mặt nạ phát sáng vạch năng lượng sắc nét để nhận màu `emissive` + `emissiveIntensity` của từng trạng thái cổng. |
| `ritual-emissive.png` | `256 × 256` | `SRGBColorSpace` | `ClampToEdgeWrapping` | `Nearest` / `Nearest` / `false` | RGBA (texture đơn duy nhất): gộp sẵn vành đá khắc tối dịu (`alpha <= 0.22`) và nét ấn chú hình học phân mảnh trắng `#FFFFFF` (`alpha = 255`) để nhân `instanceColor` HDR (`1.5–2.0`). |
| `brazier-diffuse.png` | `128 × 128` | `SRGBColorSpace` | `RepeatWrapping` | `Nearest` / `Nearest` / `false` | Thân chậu đài lửa obsidian/kim loại đen vát 8 cạnh (`#1A2332` – `#36465C`), viền miệng chậu bắt sáng nhẹ. |
| `brazier-normal.png` | `128 × 128` | `NoColorSpace` | `RepeatWrapping` | `Linear` / `LinearMipmapLinear` / `true` | Tangent-space normal chạm khắc gờ vát thân chậu; `normalScale = (0.75, 0.75)`. |
| `brazier-roughness.png` | `128 × 128` | `NoColorSpace` | `RepeatWrapping` | `Linear` / `LinearMipmapLinear` / `true` | Grayscale `[199 .. 230]` (**roughness `0.78 – 0.90`**); `metalness = 0.15` cho ánh kim loại đen quanh miệng đài. |
| `brazier-flame-emissive.png` | `64 × 64` | `SRGBColorSpace` | `ClampToEdgeWrapping` | `Nearest` / `Nearest` / `false` | RGBA / RGB lõi tinh thể lửa pixel-art phân mảnh trắng sáng ở tâm, chuyển dần về biên để nhân `instanceColor` HDR (`1.6–2.1`). |

### 4.2. Quy chuẩn Hình học Tường Nam Cutaway, Khớp góc 8-Neighbor & UV

`H-P2` giữ nguyên logic topology đã kiểm chứng trong `ThreeDungeonEnvironment.ts`:
1. **Phân loại 8-neighbor (`wallKind`):**
   - Mỗi ô không đi được liền kề vùng walkable `'1'` (kiểm tra đủ 8 hướng `n, s, w, e, nw, ne, sw, se`) được phân loại:
     - `kind = 2` (**South Cutaway Rim**): khi `(n && !s && !w && !e) || (!n && !s && !w && !e && (nw || ne) && !sw && !se)`.
     - `kind = 1` (**Full-Height Wall**): các ô tường Bắc/Đông/Tây và tường giao góc còn lại.
2. **Kích thước & Cao độ 3D chuẩn (`ThreeDungeonEnvironment.ts`):**
   - **Tường Bắc/Đông/Tây (`kind = 1`):** `WALL_HEIGHT = 3.2`, `WALL_CENTER_Y = 1.4` (đáy `-0.2`, đỉnh `+3.0`).
   - **Tường Nam Cutaway (`kind = 2`):** `SOUTH_WALL_HEIGHT = 0.85`, `SOUTH_WALL_CENTER_Y = 0.35` (đáy `-0.075`, đỉnh `+0.775` — thấp hơn tầm thân nhân vật để giữ tầm nhìn sạch phía Nam).
   - **Trụ góc (`pillarPoints`):** đặt tại mọi góc 90° (`isInnerCorner || isOuterCorner`), `CylinderGeometry(0.58, 0.66, PILLAR_HEIGHT, 8)` xoay `Math.PI / 8`:
     - Trụ cao (`fullHeight = true`): `PILLAR_HEIGHT = 3.6`, `PILLAR_CENTER_Y = 1.6`.
     - Trụ Nam cutaway (`fullHeight = false`): `SOUTH_PILLAR_HEIGHT = 1.05`, `SOUTH_PILLAR_CENTER_Y = 0.45`.
3. **Chống méo UV khi Greedy-Merge & Scale tường Nam:**
   - Vì `wallsMesh` dùng chung `BoxGeometry(1, WALL_HEIGHT, 1)` được scale theo `(sx, sy, sz)` trên từng instance, trong `H-P2-CODE-01` hoặc giữ tỷ lệ UV tường đồng đều `uv * 0.25` trên `BoxGeometry` chuẩn (hoặc nhân UV theo kích thước box đơn vị `1×3.2×1` với `repeat(1, 0.8)` cho mặt đứng và tách mặt đỉnh của South Cutaway thông qua shader/UV hoặc giữ họa tiết đá `wall-diffuse.png` dạng phiến vát không định hướng mạnh để khi `sy = 0.85 / 3.2 ≈ 0.265` tường Nam không bị bẹt lộ liễu).
   - Cụ thể: thiết kế **`wall-diffuse.png` & `wall-normal.png` theo cấu trúc 2 dải ngang trên 1 tile `256×256`**: nửa trên/viền gạch đá phiến trung tính kết hợp mặt cắt vát cạnh trên/dưới rõ ràng, hạn chế chữ viết/họa tiết tròn trên mặt tường để cả tường cao `3.2` lẫn tường Nam cutaway `0.85` đều sắc nét, không méo hình.

### 4.3. Đặc tả Cổng Boss 4 Trạng thái (`BossGate`)

- Hai trụ cổng: `CylinderGeometry(0.65, 0.78, GATE_PILLAR_HEIGHT, 8)` với `GATE_PILLAR_HEIGHT = 3.8`, dùng bộ texture `wall-*` (`roughness: 0.88`, `metalness: 0.08`).
- Màn chắn năng lượng: `BoxGeometry(span, GATE_BARRIER_HEIGHT, 0.26)` với `GATE_BARRIER_HEIGHT = 3.0`, `span = Math.max(2, Math.hypot(dx, dz))`. Dùng `gate-barrier-diffuse.png` + `gate-barrier-emissive.png` (`RepeatWrapping`, `repeat.set(Math.max(1, Math.round(span * 0.5)), 1)`), `roughness: 0.2`, `metalness: 0.1`, `transparent: true`, `depthWrite: false`, `side: THREE.DoubleSide`.
- Bảng 4 trạng thái `GATE_STYLES` (khớp 100% `ThreeDungeonEnvironment.ts`):

| `GateState` | Màu HEX | `emissiveIntensity` | `targetScaleY` | `targetOpacity` | `hideWhenOpen` |
| --- | --- | --- | --- | --- | --- |
| `'locked'` | `#FF4E50` (`0xff4e50`) | `1.6` | `1.0` | `0.72` | `false` |
| `'open'` | `#6BF3D0` (`0x6bf3d0`) | `2.2` | `0.12` | `0.85` | `false` |
| `'engaged'` | `#B86BFF` (`0xb86bff`) | `2.4` | `1.0` | `0.85` | `false` |
| `'cleared'` | `#63D9F5` (`0x63d9f5`) | `1.4` | `0.02` | `0.0` | `true` |

### 4.4. Đặc tả Vòng nghi lễ (`RitualCircles`)

- Render bằng 1 `InstancedMesh` (`PlaneGeometry(1, 1)` xoay `-Math.PI / 2`, đặt tại `Y = 0.02`), `transparent: true`, `blending: THREE.AdditiveBlending`, `depthWrite: false`.
- **Chốt sử dụng duy nhất 1 texture `ritual-emissive.png`** (`256 × 256` RGBA, đã gộp sẵn nền khắc tối dịu và nét ấn chú hình học phát sáng trắng `#FFFFFF`; **không dùng `ritual-diffuse.png` riêng** ở runtime để giữ đúng 1 material + 1 draw call và không tốn thêm VRAM):
  - **Entry circle** (`layout.entry + layout.entryHeading * 128`): `scale = 5.0`, `#63D9F5` (`0x63d9f5`), HDR multiplier **`1.8`**.
  - **Boss circle** (`layout.boss`): `scale = 8.0`, `#B86BFF` (`0xb86bff`), HDR multiplier **`2.0`**.
  - **Giao lộ (`degree >= 3`)**: `scale = 4.5`, `#FF9F43` (`0xff9f43`), HDR multiplier **`1.5`**.

### 4.5. Đặc tả Đài lửa / Brazier Props 3D tại `RoomLightAnchor`

- **Điểm đặt (`lightAnchors`):** chỉ đặt trên trụ cao đầy đủ (`pt.fullHeight === true`), giãn cách tối thiểu `minBrazierDistSq = 9.5 * 9.5` (khớp `ThreeDungeonEnvironment.ts`). Trong `ThreeDungeonEnvironment.ts`, trụ cao có `PILLAR_HEIGHT = 3.6`, `PILLAR_CENTER_Y = 1.6` nên cao độ mặt đỉnh trụ thực tế là **`PILLAR_TOP_Y = PILLAR_CENTER_Y + PILLAR_HEIGHT * 0.5 = 3.40`**. `ThreeLightingAndPost.ts` tự động gắn tối đa **`MAX_ROOM_LIGHTS = 6`** đèn `PointLight` gần Player nhất (trong bán kính `44` units, `Y = 3.8`, `distance = 26.0`, `decay = 1.2`).
- **Nâng cấp từ khối tinh thể `H-P1` sang Prop Đài lửa 3D gồm 2 phần tách biệt:**
  1. **Chậu đài lửa vát hình học (`brazierBowlMesh`, `InstancedMesh`):**
     - Hình khối low-poly 8 cạnh dạng chậu bát giác loe miệng + đế vát (`CylinderGeometry(0.46, 0.30, 0.42, 8)` hoặc `LatheGeometry` 8 segments ≤ 64 triangles/instance, cao `0.42`), đặt tâm tại **`Y = PILLAR_TOP_Y + 0.19 = 3.59`** (đáy chậu ở `3.38`, bám chặt xuống đỉnh trụ `3.40` không lơ lửng; miệng chậu ở `3.80`), xoay `Math.PI / 8` đồng trục với trụ 8 cạnh.
     - Vật liệu `MeshStandardMaterial` dùng `brazier-diffuse.png`, `brazier-normal.png`, `brazier-roughness.png` (`roughness: 1.0`, `metalness: 0.15`), `castShadow = false`, `receiveShadow = true`.
  2. **Lõi lửa / tinh thể dẫn lửa (`brazierFlameMesh`, `InstancedMesh`):**
     - Hình khối `OctahedronGeometry(0.30, 0)` đặt nhô tự nhiên từ lòng chậu tại **`Y = 3.90`**, scale `(0.78, 1.35, 0.78)`.
     - Vật liệu `MeshBasicMaterial({ map: brazierFlameEmissive, color: 0xffffff, transparent: true, alphaTest: 0.15 })` với `instanceColor` theo `brazierPalette = [0xffa448, 0x5ce8ff, 0xffa448, 0xb874ff]`, nhân HDR **`1.6 – 2.1`** (chốt mặc định **`1.85`** cho ánh cam/tím và **`1.75`** cho cyan, đảm bảo `>= 1.5` > `BLOOM_THRESHOLD = 1.35` mà không cháy trắng).
- **Đồng bộ nhịp nhấp nháy với `ThreeLightingAndPost.ts`:**
  - `ThreeLightingAndPost.updateRoomLights` đang dùng:
    `flicker = 1 + 0.07 * Math.sin(this.roomTimeSec * 4.5 + bestIdx * 1.9)` → `intensity = 13.0 * flicker`.
  - Trong `H-P2-CODE-01`, `ThreeDungeonEnvironment.update(...)` cập nhật nhẹ độ sáng `instanceColor` (hoặc scale Y ±6%) của các `brazierFlameMesh` bằng cùng chu kỳ `4.5 rad/s` (lưu ý chỉ cập nhật các anchor đang nằm gần Player để tránh ghi buffer dư thừa mỗi frame hoặc cập nhật một mảng cố định rất nhỏ `lightAnchors.length` với zero heap allocation).

### 4.6. Cấu trúc thư mục Source Artwork tách biệt

Toàn bộ file gốc, prompt, bảng swatch và provenance của kit môi trường phải đặt tách biệt tại `docs/hd2d-redesign/art/H-P2-ART-01/`, tuyệt đối không trộn file nguồn vào `public/assets/hd2d/env/`:

```text
docs/hd2d-redesign/art/H-P2-ART-01/
├── MANIFEST.md          # Nguồn, license/provenance, revision, checklist kích thước & PBR range
├── palette-k-a1.gpl     # Bảng màu Neon Occult HD-2D đồng bộ §3
├── sources/             # File gốc (.aseprite / .png master / heightmap trước khi bake normal & roughness)
└── scripts/             # Script Python/Node xử lý hoặc kiểm định kênh màu/normal/roughness (nếu dùng)
```

---

## §5. Hợp đồng tích hợp `ThreeDungeonEnvironment.ts` & Fallback an toàn

### 5.1. Interface Loader Bất đồng bộ (`AbortSignal`)

Để không chặn quá trình boot game và hỗ trợ hủy sạch khi người dùng thoát/đổi scene giữa chừng, `H-P2-CODE-01` bổ sung loader bất đồng bộ chạy song song trong `Promise.allSettled` tại `ThreeDungeonAdapter.mount(...)`:

```ts
export interface ThreeEnvironmentPbrMaps {
  readonly diffuse: THREE.Texture;
  readonly normal: THREE.Texture;
  readonly roughness: THREE.Texture;
  readonly emissive: THREE.Texture;
}

export interface ThreeEnvironmentAssets {
  readonly floor: ThreeEnvironmentPbrMaps;
  readonly wall: ThreeEnvironmentPbrMaps;
  readonly gateBarrier: {
    readonly diffuse: THREE.Texture;
    readonly emissive: THREE.Texture;
  };
  readonly ritualEmissive: THREE.Texture;
  readonly brazier: {
    readonly diffuse: THREE.Texture;
    readonly normal: THREE.Texture;
    readonly roughness: THREE.Texture;
    readonly flameEmissive: THREE.Texture;
  };
}

export interface ThreeEnvironmentLoadResult {
  readonly assets: ThreeEnvironmentAssets | null;
  readonly usedFallback: boolean;
  readonly failedPaths: readonly string[];
}

export function loadThreeEnvironmentAssets(
  assetUrl: (path: string) => string,
  signal: AbortSignal,
): Promise<ThreeEnvironmentLoadResult>;
```

### 5.2. Quy tắc Fallback An toàn & Xử lý `AbortSignal`

1. **Abort trước hoặc trong khi tải (`signal.aborted === true`):**
   - Hủy toàn bộ `Image` đang tải (`img.src = ''`), gọi `.dispose()` trên mọi `THREE.Texture` đã tạo dở trong lượt tải đó, và reject với `AbortError` (giống `ThreeAtlasLoader.ts`).
2. **Lỗi tải hoặc giải mã ảnh (`404`, network error, corrupt PNG) khi chưa abort:**
   - **KHÔNG làm crash hoặc reject `ThreeDungeonAdapter.mount()`**.
   - `loadThreeEnvironmentAssets` dispose toàn bộ texture đã tạo trong lượt tải lỗi đó, ghi `console.warn` kỹ thuật liệt kê `failedPaths`, và trả về `{ assets: null, usedFallback: true, failedPaths }`.
   - Khi nhận `assets === null`, `ThreeDungeonEnvironment` tự động fallback 100% về cặp hàm procedural Voronoi của `H-P1` (`createObsidianMaps(sessionToken)` + `createRitualTexture()`, và `brazierMaterial` fallback `MeshBasicMaterial` trên `OctahedronGeometry` / chậu không texture) — bảo đảm game vẫn dựng được phòng chơi bình thường.
3. **Nối lại & đồng bộ PBR trên `ThreeEnvironmentMaterialFactory` (WebGPU vs WebGL2):**
   - Sửa dòng `void materialFactory;` hiện có trong `ThreeDungeonEnvironment.ts` để trên backend `WebGPU`, `wallMaterial` sử dụng `materialFactory.createWallMaterial(...)` (mở rộng interface nhận thêm `emissiveMap?: THREE.Texture` và `emissiveIntensity?: number`), giữ nguyên Bayer 4×4 screen-door dither.
   - **Bắt buộc đồng bộ tham số PBR trong `createWebGPUWallMaterialFactory()` (`src/render/three/ThreeDungeonAdapter.ts`, dòng 95–103):** thay các hằng số `H-P1` đang hardcode (`roughness: 0.52`, `metalness: 0.22`, `normalScale: (0.85, 0.85)`) sang **`roughness: 1.0`** (nhân với `wall-roughness.png` để giữ roughness hiệu dụng **`0.78–0.92`** trên tường/trụ, và `0.80–0.95` trên sàn), **`metalness: 0.05`**, **`normalScale: new THREE.Vector2(0.75, 0.75)`**, kèm `emissive: 0xffffff`, `emissiveMap`, `emissiveIntensity: 0.40`.
   - Trên backend `WebGL2`, đặt `roughness: 1.0` khi bind `roughnessMap` cho `floorMaterial` (`metalness: 0.04`, `normalScale: (0.70, 0.70)`, `emissiveIntensity: 0.35`) và `wallMaterial` (`metalness: 0.05`, `normalScale: (0.75, 0.75)`, `emissiveIntensity: 0.40`) để hình ảnh PBR giữa WebGPU và WebGL2 khớp nhau 100% theo §4.1.

### 5.3. Hợp đồng `dispose()` (Giải phóng 100% GPU Resources)

`ThreeDungeonEnvironment.dispose()` phải bảo đảm idempotent (`if (this.disposed) return; this.disposed = true;`) và giải phóng toàn bộ tài nguyên kể cả khi chạy bằng asset kit hoặc procedural fallback:
1. Gỡ `this.group` khỏi `scene` (`this.group.parent?.remove(this.group)`).
2. Dispose toàn bộ `BufferGeometry` và `InstancedMesh`:
   - `floorMesh.geometry`
   - `wallsMesh.geometry` + `wallsMesh.dispose()`
   - `pillarsMesh.geometry` + `pillarsMesh.dispose()`
   - `gatePillarsMesh.geometry` + `gatePillarsMesh.dispose()`
   - `gateBarrierMesh.geometry`
   - `ritualMesh.geometry` + `ritualMesh.dispose()`
   - `brazierBowlMesh.geometry` + `brazierBowlMesh.dispose()`
   - `brazierFlameMesh.geometry` + `brazierFlameMesh.dispose()`
3. Dispose toàn bộ `Material` (`floorMaterial`, `wallMaterial`, `gatePillarMaterial`, `gateBarrierMat`, `ritualMaterial`, `brazierBowlMaterial`, `brazierFlameMaterial`).
4. Dispose 100% `THREE.Texture` thuộc bộ `ThreeEnvironmentAssets` (15 textures trong kit) hoặc bộ procedural fallback (`diffuseMap`, `roughnessMap`, `normalMap`, `ritualMap`).

---

## §6. Ngân sách hiệu năng 60 FPS & Bất biến kiểm thử

### 6.1. Ngân sách VRAM Environment PBR Kit (`< 8 MB`)

Tính trên bộ nhớ GPU uncompressed RGBA8 (`width × height × 4` bytes, nhân hệ số `1.333` cho các map bật `generateMipmaps = true`):

| Nhóm Asset | Số lượng & Kích thước | Mipmaps | VRAM ước tính (MB) |
| --- | --- | --- | --- |
| `floor-*` (`diffuse`, `emissive`) | `2 × 256×256` | Không | `0.50 MB` |
| `floor-*` (`normal`, `roughness`) | `2 × 256×256` | Có (`×1.333`) | `0.67 MB` |
| `wall-*` (`diffuse`, `emissive`) | `2 × 256×256` | Không | `0.50 MB` |
| `wall-*` (`normal`, `roughness`) | `2 × 256×256` | Có (`×1.333`) | `0.67 MB` |
| `ritual-emissive.png` | `1 × 256×256` | Không | `0.25 MB` |
| `gate-barrier-*` (`diffuse`, `emissive`) | `2 × 128×128` | Không | `0.13 MB` |
| `brazier-*` (`diffuse`, `flame-emissive`) | `1 × 128×128` + `1 × 64×64` | Không | `0.08 MB` |
| `brazier-*` (`normal`, `roughness`) | `2 × 128×128` | Có (`×1.333`) | `0.17 MB` |
| **Tổng VRAM Environment Kit** | **15 textures** | — | **`~2.95 MB`** (trần cho phép: **`< 8.00 MB`**) |

### 6.2. Ngân sách Draw Calls & Hot Path 60 FPS

- **Environment Draw Calls:** giữ nguyên cơ chế gộp greedy-mesh & `InstancedMesh` của `H-P1`:
  - `Floor` (`1`) + `Walls` (`1`) + `Pillars` (`1`) + `GatePillars` (`1`) + `GateBarrier` (`1`) + `RitualCircles` (`1`) + `BrazierBowl` (`1`) + `BrazierFlame` (`1`) = **`<= 8` draw calls** cho toàn bộ kiến trúc phòng (nằm gọn trong trần `<= 65` draw calls/frame của `K-R3`).
- **Ánh sáng & Shadow:** giữ nguyên `1` `DirectionalLight` shadow caster (`1536×1536` Mobile / `2048×2048` Desktop), `MAX_POINT_LIGHTS = 8` và `MAX_ROOM_LIGHTS = 6` không cấp phát mới trong `render()`.
- **Hot Path (`update()`):** zero `new Vector3/Color/Matrix4/Object3D` mỗi frame; tái sử dụng scratch `THREE.Color` nội bộ nếu cập nhật flicker cho lõi lửa đài lửa.

### 6.3. Bất biến kiểm thử & Bảo toàn Phaser (`H01`)

- **Phaser mặc định bất biến:** không sửa đổi `resolveRendererKind` mặc định (`'phaser'`), không chạm 11 file renderer/view Phaser cũ, không đụng bất kỳ file nào trong `src/game/dungeon/`.
- **Simulation invariance:** `CELL = 16`, `SCALE = 1 / 16`, hitbox, collider, RNG, damage và AI không đổi 1 bit.
- **Kiểm tra bắt buộc ở `H-P2-CODE-01` / `H-P2-VERIFY-01`:**
  - `npm run typecheck` PASS.
  - `npm test` (toàn bộ **249+ unit tests** hiện có + focused unit tests mới cho `loadThreeEnvironmentAssets`, fallback procedural khi lỗi mạng, xử lý `AbortSignal`, UV `0.25` của `4×4` cells, và `dispose()` sạch 100%) PASS.
  - `npm run build` PASS.
  - Không còn bất kỳ **Blocking TBD** nào trong đặc tả này.
