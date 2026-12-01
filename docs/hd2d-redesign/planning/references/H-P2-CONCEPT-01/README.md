# H-P2-CONCEPT-01 — Environment PBR Kit Concept Board & Runtime Mockup

- **Ticket:** [H-P2-CONCEPT-01.md](../../tickets/H-P2-CONCEPT-01.md)
- **Spec nền:** [H-P2_ENV_PBR_SPEC.md](../../specs/H-P2_ENV_PBR_SPEC.md) rev1 (`K-A1`, QA `PASS`)
- **Version:** `v1` (`2026-11-29`)
- **Trạng thái:** `ACCEPTED` (**User Visual Approval:** `"AWAITING VISUAL APPROVAL - approved"`, 2026-11-29)
- **Nhãn bắt buộc:** **COMPOSITE CONCEPT (NOT LIVE RENDERER)** — phần concept bên trái là composite mockup, chỉ khung góc trên phải là ảnh chụp renderer thật `H-P1` (`?renderer=three`) để đối chiếu trực tiếp. Chưa chạm production assets hay code.

---

## 1. Artifacts & SHA-256 Provenance

| File | Vai trò | SHA-256 (`bytes`) |
| --- | --- | --- |
| [env-concept-v1.png](env-concept-v1.png) | Concept Board 5 nhóm tài nguyên PBR (Obsidian Floor + Diffuse/Normal/Roughness swatches, Fractured Walls & Cutaway South Wall, 4-State Occult Gates, Ritual Circle Decal, 3D Pillar Brazier Prop) | `8f6b43d9c66da6a34b68ddbeede7dc58a1887169e33f20358ff37dfb88e81b32` |
| [runtime-three-d1440-baseline.png](runtime-three-d1440-baseline.png) | Screenshot runtime thật `H-P1` (`?renderer=three`, viewport `1440×900`, phòng D1 kèm HUD thật) làm baseline đối chiếu | `ffc088d5d62f89ef9705b9a7c94f0c28bd89ada20e792e3beff6de82e8a3dcdd` |
| [env-runtime-mockup-v1.png](env-runtime-mockup-v1.png) | Bảng ghép `1920×1080` bằng `System.Drawing`: khung trái HD-2D Environment Concept (`NOT LIVE RENDERER`), góc trên phải ảnh runtime thật `runtime-three-d1440-baseline.png`, góc dưới phải **True Luminance Grayscale** (`0.299R + 0.587G + 0.114B`) tính toán học từ khung trái | `7b13c5897b25cb77ac4709a9b8ca9617171f10cf3d29c55bbfff95ffc3bd0d86` |

### Reference Inputs thực tế đã truyền vào ImageGen
- `docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-01/D1440-baseline.webp` (sha256: `66312fd09402cb8a1921db967d5ad5e9e727a28cee7dfe86994fad27f3c7ce78`) — Approved arena/palette baseline.
- `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/env-concept-v1.png` — truyền trực tiếp làm input cho phần concept phòng 3/4 của `env-runtime-mockup-v1.png`.
- `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/runtime-three-d1440-baseline.png` — chụp trực tiếp từ `http://127.0.0.1:5175/a-new-game/?renderer=three` (D1, `1440×900`, branch `spike/hd2d-redesign`) và ghép nguyên bản vào góc trên phải của `env-runtime-mockup-v1.png`.

### Provenance, Exact Prompts & Giới hạn sử dụng
- **Công cụ:** Antigravity `image-generator` subagent (seed/model nội bộ: không được cung cấp) + Windows `.NET System.Drawing` cho bước ghép bảng đối chiếu & chuyển đổi luminance grayscale toán học (`Rec.601`: `0.299R + 0.587G + 0.114B`).
- **Quyền sử dụng & giới hạn:** Chỉ dùng làm tài liệu concept/reference nội bộ để duyệt Art Direction cho `H-P2`; **KHÔNG** cắt trực tiếp concept board thành texture runtime (production textures sẽ được tạo riêng trong `H-P2-ART-01` tại `public/assets/hd2d/env/`).

#### Exact Prompt 1 (`env-concept-v1.png`)
```text
Generate a high-craft HD-2D Pixel Art Environment PBR Kit Concept Board for the game CURSEBREAK (Fractured Geometry / Neon Occult dark action roguelike, inspired by Octopath Traveler II + Hades II + Hyper Light Drifter).
Reference Image Input: docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-01/D1440-baseline.webp.
Layout (16:9 dark charcoal presentation sheet with clean labels):
1. Top-Left — Obsidian Floor Tile (256x256 seamless crisp pixel-art PBR): Fractured angular basalt/obsidian stone slabs (#090D19, #111925, #202D3A), subtle beveled edges, matte rough stone (roughness 0.80–0.95), very dim cool-cyan/teal micro-runes (#2A4452) recessed in mortar cracks. Show a small 3-channel inset swatch (Diffuse / Normal / Roughness).
2. Top-Right — Fractured Walls, Pillars & Hades-Style Cutaway South Wall: Tall beveled obsidian north/side walls & square chamfered corner pillars with subtle metallic trim, plus a low cutaway south wall (0.85 height) showing the dark fractured cross-section top cap.
3. Bottom-Left — 4-State Occult Gates: Beveled obsidian gate arch pillars with crisp geometric energy barriers for all 4 states side-by-side: LOCKED (#FF4E50), OPEN (#6BF3D0 low threshold), ENGAGED (#B86BFF full seal), CLEARED (#63D9F5 dormant floor sigil).
4. Bottom-Center — Ritual Circle Decal: Concentric fractured geometric rings and occult runes on dark obsidian stone, crisp pixel-art emissive accents (#63D9F5 / #B86BFF) without blurry fog.
5. Bottom-Right — 3D Pillar Brazier Prop: Low-poly angular obsidian/dark-iron fire bowl sitting flush on a chamfered pillar top, containing a crisp stylized geometric occult flame (warm amber #FFB347 / cyan-teal core) casting controlled local rim light.
Negative Constraints: NO wet mirror reflections, NO glossy plastic, NO washed-out neon fog, NO blurry bloom haze covering the floor, NO photorealistic noise, NO painterly brush strokes, NO medieval wood/brick/moss.
```

#### Exact Prompt 2 (khung trái HD-2D room trong `env-runtime-mockup-v1.png`)
```text
Generate a 16:9 HD-2D Environment Runtime Composite Concept Mockup for CURSEBREAK (H-P2-CONCEPT-01), clearly labeled: COMPOSITE CONCEPT — HD-2D ENVIRONMENT PBR MOCKUP (NOT LIVE RENDERER).
Reference Image Inputs: env-concept-v1.png + DR-P2-CONCEPT-01/D1440-baseline.webp.
Main 3/4 Perspective HD-2D Room Mockup (50° pitch, 35° FOV): dark obsidian dungeon room using matte fractured basalt floor slabs, tall beveled north/side walls, low Hades-style cutaway south wall at the bottom edge, 2 glowing corner pillar braziers casting warm amber pools of light across matte stone, central fractured ritual circle (#63D9F5/#B86BFF), OPEN mint-cyan gate on north wall, crisp pixel-art Player silhouette (#9DFFE2 mint-cyan core) near center with distant enemies.
Negative Constraints: No glossy/wet mirror floor reflections, no blinding neon bloom fog washing out the room, no photorealistic noise, no UI covering arena corners.
(Sau đó dùng .NET System.Drawing cắt khung phòng HD-2D bên trái và ghép cạnh ảnh runtime thật runtime-three-d1440-baseline.png cùng bản True Luminance Grayscale toán học 0.299R + 0.587G + 0.114B để tạo env-runtime-mockup-v1.png.)
```

---

## 2. Checklist Consistency (`$game-art` — `K-A1`)

| Hạng mục | Kết quả | Evidence |
| --- | --- | --- |
| **HEX palette & P3 luminance (`#090D19` / `#111925` / `#202D3A`)** | **PASS** | Sàn/tường trong `env-concept-v1.png` và `env-runtime-mockup-v1.png` giữ tông đá obsidian xanh-xám tối, không lấn màu threat P0/P1. |
| **Chất liệu matte obsidian (`roughness 0.78–0.95`)** | **PASS** | Bề mặt đá nhám có vát cạnh bắt sáng cục bộ từ đài lửa, không có phản chiếu gương ướt hay nhựa bóng. |
| **Tường Nam cutaway & khớp cột góc** | **PASS** | Cạnh dưới mockup thể hiện tường Nam cắt thấp kiểu *Hades*; lưu ý khi sản xuất `H-P2-ART-01` giữ đỉnh tường cutaway phẳng đều `0.85` và trụ góc bát giác (`CylinderGeometry(..., 8)`) khớp đúng collider runtime. |
| **Cổng 4 trạng thái (`locked`/`open`/`engaged`/`cleared`)** | **PASS** | Cả 4 trạng thái phân biệt rõ cả hình khối năng lượng lẫn màu semantic (`#FF4E50`, `#6BF3D0`, `#B86BFF`, `#63D9F5`). |
| **Vòng nghi lễ & Đài lửa 3D** | **PASS** | Vòng nghi lễ sắc nét không tạo halo mờ phủ sàn; chậu đài lửa tựa khít đỉnh trụ, ánh lửa ấm cục bộ không rửa trôi tương phản. |
| **Đối chiếu ảnh runtime thật `?renderer=three`** | **PASS** | Khung trên phải của `env-runtime-mockup-v1.png` là screenshot nguyên bản `runtime-three-d1440-baseline.png` (`1440×900`, D1 kèm HUD thật), cho thấy rõ bước nhảy từ procedural Voronoi sang HD-2D PBR kit. |
| **True Luminance Grayscale Readability** | **PASS** | Khung dưới phải tính bằng ma trận `0.299R + 0.587G + 0.114B` từ ảnh concept chứng minh sàn/tường P3 tối đồng đều trong khi Player P0, cổng và đài lửa tách bật rõ ràng. |
| **Crowd readability** | **UNKNOWN** | Mockup môi trường chỉ đặt 4 quái thưa để lấy tỷ lệ; Crowd readability sẽ được kiểm chuyên biệt trong `H-P2-CONCEPT-02` và `H-P2-VERIFY-01`. |
| **4 góc biên & HUD không che canvas (Mobile 320/390/844 & Desktop 1440)** | **UNKNOWN** | Khung concept bên trái không ghép lớp HUD đè lên; kiểm chứng 4 góc HUD thực tế trên Desktop 1440 và Mobile 320/390/844 sẽ thực hiện trên renderer thật tại `H-P2-VERIFY-01`. |

---

## 3. Scope cần User Visual Approval

User duyệt `H-P2-CONCEPT-01` rev1 (`env-concept-v1.png` + `env-runtime-mockup-v1.png`) xác nhận:
1. Chất liệu, màu sắc và mức độ chi tiết của **sàn obsidian PBR, tường/trụ vát & tường Nam cutaway**.
2. Thiết kế **4 trạng thái cổng**, **vòng nghi lễ emissive** và **đài lửa 3D trên đỉnh trụ**.
3. Tỷ lệ tương phản sáng/tối giữa nền P3 và Player/combat (kể cả trên bản grayscale toán học) khi so với runtime `H-P1` thật.
