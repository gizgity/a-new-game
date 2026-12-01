# H-P2-CONCEPT-02 — HD-2D Actors Concept Sheet & Crowd/Grayscale Runtime Mockup

- **Ticket:** [H-P2-CONCEPT-02.md](../../tickets/H-P2-CONCEPT-02.md)
- **Spec nền:** [H-P2_ACTORS_ATLAS_SPEC.md](../../specs/H-P2_ACTORS_ATLAS_SPEC.md) rev1 (`K-A2`, QA `PASS`) & [H-P2_ENV_PBR_SPEC.md](../../specs/H-P2_ENV_PBR_SPEC.md) rev1 (`K-A1`, QA `PASS`)
- **Version:** `v1` (`2026-11-30`)
- **Trạng thái:** `ACCEPTED` (**User Visual Approval:** `"lgtm"`, 2026-11-30)
- **Nhãn bắt buộc:** **COMPOSITE CONCEPT (NOT LIVE RENDERER)** — khung trái trong `actors-crowd-mockup-v1.png` ghép trực tiếp các sprite concept HD-2D từ `actors-concept-v1.png` ở đúng tỷ lệ 1:1 (`K-A2`, `pixelsPerWorldUnit = 24`) lên ảnh chụp runtime thật `H-P1` (`?renderer=three`, `runtime-three-d1440-baseline.png` kèm HUD thật). Chưa chạm production assets hay code.

---

## 1. Artifacts & SHA-256 Provenance

| File | Vai trò | SHA-256 (`bytes`) |
| --- | --- | --- |
| [actors-concept-v1.png](actors-concept-v1.png) | Concept Sheet HD-2D (`1376×768`) gồm 3 hàng: P0 Player (`south`/`east`/`north`/`west` + Combat Pose) & Turret (`A8`); P1 4 Pack Roles tách biệt silhouette (`Grunt`, `Archer`, `Volatile`, `Bulwark`); Thang bậc `Escort vs Leader` & `Rarity` (`1.00×`–`1.34×`) | `3c3ab802beeab38457f1f67b8583fb6f5b2b5989a0939c3f99eaaa1b03527f4c` |
| [actors-crowd-mockup-v1.png](actors-crowd-mockup-v1.png) | Bảng ghép đối chiếu `1920×1080` bằng `.NET System.Drawing`: khung trái ghép crowd 11 quái + Player + Turret từ `actors-concept-v1.png` ở đúng tỷ lệ thế giới 1:1 `K-A2` (`Player = 59 px` trên canvas gốc `915×782`, khớp pixel-for-pixel với Player gốc `H-P1`, kèm bóng silhouette đổ sàn) lên screenshot runtime thật `?renderer=three` + HUD thật; góc trên phải ảnh baseline `H-P1` nguyên bản; góc dưới phải **True Luminance Grayscale** (`0.299R + 0.587G + 0.114B`) tính toán học từ khung trái | `5c9d3c50da2e7ee78377f10c8d6eeb8b8f205b8cfc3a4301efaa7ffb723c6c80` |

### Reference Inputs thực tế đã truyền vào ImageGen & Composite
- `public/assets/actors/occult-actors.png` (sha256: `e5c40ac0851be3f1147719c79eed3e574a6664510406a5de7eb7cb83f4542a71`) — Approved Player & base actor reference (`ART_BIBLE.md`).
- `public/assets/dungeon/p2/pack-actors-v1.png` (sha256: `a93623a0608fc3ea14083a1694bcc296edb9340f7f3b8c0a07ae1ae505014f09`) — Approved 4 Pack roles + Escort/Leader/Rarity reference (`DR-P2`).
- `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/env-concept-v1.png` (sha256: `8f6b43d9c66da6a34b68ddbeede7dc58a1887169e33f20358ff37dfb88e81b32`) — Approved HD-2D obsidian environment style (`H-P2-CONCEPT-01`, `ACCEPTED` 2026-11-29).
- `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/runtime-three-d1440-baseline.png` (sha256: `ffc088d5d62f89ef9705b9a7c94f0c28bd89ada20e792e3beff6de82e8a3dcdd`) — Ảnh chụp runtime thật `H-P1` (`?renderer=three`, D1 kèm HUD thật, `915×782`) làm nền trực tiếp cho crowd composite và bảng đối chiếu nguyên bản.

### Provenance, Exact Prompt & Giới hạn sử dụng
- **Công cụ:** Antigravity `image-generator` subagent (seed/model nội bộ: không được cung cấp) cho `actors-concept-v1.png` + Windows `.NET System.Drawing` cho bước tách sprite, ghép đúng tỷ lệ 1:1 `K-A2` lên nền runtime thật `?renderer=three`, đổ bóng silhouette giả lập và tính **True Luminance Grayscale** toán học (`Rec.601`: `0.299R + 0.587G + 0.114B`).
- **Quyền sử dụng & giới hạn:** Chỉ dùng làm tài liệu concept/reference nội bộ để duyệt Art Direction cho `H-P2`; **KHÔNG** cắt trực tiếp concept sheet thành sprite runtime production (toàn bộ 92 frame `player-hd2d` và 500+ frame `pack-actors-hd2d` sẽ được sản xuất riêng với source tách lớp trong `H-P2-ART-02` tại `docs/hd2d-redesign/art/H-P2-ART-02/` và đóng gói vào `public/assets/hd2d/actors/`).

#### Exact Prompt (`actors-concept-v1.png`)
```text
Generate a 16:9 high-craft HD-2D Pixel Art Actors Concept Sheet for the game CURSEBREAK (H-P2-CONCEPT-02).
Reference Image Inputs:
1. public/assets/actors/occult-actors.png (approved Player & base actor reference)
2. public/assets/dungeon/p2/pack-actors-v1.png (approved 4 Pack roles + rarity/leader reference)
3. docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/env-concept-v1.png (approved HD-2D obsidian environment style)
Art Style: Crisp HD-2D pixel art (~54–75px sprite detail density, sharp pixel clusters like Octopath Traveler II + Hyper Light Drifter, top-down 3/4 view), Fractured Geometry / Neon Occult dark action roguelike. Presentation on a dark charcoal sheet (#0B101B) with clean section labels.
ROW 1 — P0: PLAYER (CURSEBREAKER) & TURRET: 4 facings (South, East, North, West) + 1 combat pose + Turret. Jagged fractured ivory mask (#F4F7EE/#BFCBBF) with glowing eye slit (#E9FFF0), bright mint-cyan chest & back crystal core (#9DFFE2/#E9FFF0) readable even from North facing, asymmetric fractured jade armor plates (#2C6E63–#49A690) over dark obsidian joints (#141C28), strict handedness: energy BLADE in RIGHT hand (#E9FFF0/#6BF3D0), hexagonal occult GUN/CASTER in LEFT hand. Turret: dark obsidian tripod (#1B2433) with rotating geometric barrel (#9DFFE2/#FFCD8A).
ROW 2 — P1: 4 PACK ROLES (DISTINCT SILHOUETTES): dark cold armor (#151824–#2A3346) + role accent: GRUNT (#FF6F87 Crimson-Coral, ~54px hunched predator, jagged shoulder spikes, curved claws), ARCHER (#C399FF Neon Violet, ~57px taller slender silhouette, fractured pointed hood, large crescent energy bow), VOLATILE (#FFCC80 Amber Flare, ~54px hunched bulbous cracked obsidian shell exposing huge glowing amber core, short gnarled arms), BULWARK (#63D9F5 Frost Cyan, ~75px massive wide heavy juggernaut ~1.4x wider than Grunt with beveled hexagonal obsidian tower shield with cyan rune core).
ROW 3 — ESCORT vs LEADER & RARITY ESCALATION (SCALE + SILHOUETTE + LUMINANCE): 5 tiers left-to-right: escort-white (1.00x base compact), escort-blue (1.00x + asymmetric shoulder spike & #7BE8FF trim), leader-white (1.12x + twin-horn crest & hip armor), leader-blue (1.22x + 3-pronged crown, elevated double shoulder plates, glowing #42D9FF chest core), leader-amber (1.34x + tall 4-horned crown, split tattered cape, 2 floating amber occult orbs #FFBE55/#FFF0B8 beside shoulders).
Negative Constraints: NO baked ground shadows under feet, NO selection rings, NO wide blurry aura or bloom fog, NO slash VFX trails baked onto sprites, NO smooth painterly airbrush strokes, NO photorealistic noise, NO glossy plastic, NO chibi proportions.
```

---

## 2. Checklist Consistency (`$game-art` — `K-A2`)

| Hạng mục | Kết quả | Evidence |
| --- | --- | --- |
| **HEX palette & P0–P3 hierarchy** | **PASS** | Player P0 giữ mặt nạ ivory `#F4F7EE`, lõi/kiếm cyan-mint `#9DFFE2`/`#E9FFF0`, giáp jade `#2C6E63`–`#49A690`; 4 Pack roles P1 giữ đúng màu semantic (`Grunt #FF6F87`, `Archer #C399FF`, `Volatile #FFCC80`, `Bulwark #63D9F5`) trên thân giáp obsidian tối lạnh `#151824`–`#2A3346`. |
| **Silhouette tách biệt từng role (không palette-swap)** | **PASS** | Trong cả `actors-concept-v1.png` và `actors-crowd-mockup-v1.png`: Grunt thấp chồm vuốt cong, Archer mảnh cao cầm cung bán nguyệt tách thân, Volatile thân cầu nứt lộ lõi nổ, Bulwark vai bè khiên lục giác lớn — đọc rõ từng role kể cả khi tắt màu. |
| **Top-down ¾, 4 hướng & phân tay cố định (`Handedness`)** | **PASS** | Player thể hiện đủ 4 hướng (`South`, `East`, `North`, `West`) + Combat Pose đúng góc ¾ cao, không xoay phẳng 360°; **Blade luôn ở tay phải, Gun luôn ở tay trái** ở mọi hướng, và lõi lưng sáng vẫn đọc rõ ở hướng `North`. |
| **Thang bậc `Escort vs Leader` & `Rarity`** | **PASS** | Đủ 5 bậc `1.00× → 1.34×` phân biệt đồng thời bằng chiều cao, phụ kiện silhouette (gai vai, mào 2 sừng, vương miện 3 mũi, vương miện 4 sừng + áo choàng xẻ + 2 cầu ấn chú vai) và độ sáng `L*`, không đổi màu phẳng. |
| **Chất liệu & không bake shadow/VFX** | **PASS** | Giáp obsidian/jade/ivory sắc nét pixel cluster, ánh sáng tiết chế, không bake bóng chân/vòng chọn/halo mờ/slash trail vào sprite sheet. |
| **Tỷ lệ thế giới 1:1 (`K-A2`: `pixelsPerWorldUnit = 24`)** | **PASS** | Trong `actors-crowd-mockup-v1.png`, Player HD-2D đặt đúng vị trí Player gốc trên `runtime-three-d1440-baseline.png` khớp kích thước 1:1 (`~2.50 u`), 4 role và Leader-Blue/Leader-Amber đúng tỷ lệ (`0.90×`, `0.95×`, `1.25×`, `1.22×`, `1.34×`), không phình `1.5×–2×`. |
| **Crowd & True Luminance Grayscale Readability** | **PASS** | Khung dưới phải tính bằng ma trận `0.299R + 0.587G + 0.114B` trên tình huống đông 11 quái + Turret chứng minh Player P0 bật sáng nhất tại trung tâm, đồng thời cả 4 role và 2 Leader tách bạch hoàn toàn khỏi nền sàn tối. |
| **4 góc biên & HUD đa độ phân giải (Mobile 320/390/844 & Desktop 1440)** | **UNKNOWN** | Khung trái chứng minh HUD Desktop (`runtime-three-d1440-baseline.png`) không che khu vực giao tranh trung tâm; kiểm chứng đầy đủ 4 góc màn hình trên Mobile `320/390/844` và Desktop `1440` sẽ thực hiện trên renderer thật tại `H-P2-VERIFY-01`. |

---

## 3. Scope cần User Visual Approval

User duyệt `H-P2-CONCEPT-02` rev1 (`actors-concept-v1.png` + `actors-crowd-mockup-v1.png`) xác nhận:
1. Thiết kế HD-2D pixel cho **P0 Player (4 hướng, mặt nạ ivory, lõi cyan-mint, giáp jade, blade tay phải / gun tay trái)** và **Turret (`A8`)**.
2. Silhouette và bảng màu P1 cho **4 Pack roles (Grunt, Archer, Volatile, Bulwark)** và **thang bậc 5 cấp `Escort vs Leader` (`escort-white` → `leader-amber`)**.
3. Khả năng đọc trong **tình huống đông quái (crowd)** và **True Luminance Grayscale** ở đúng tỷ lệ 1:1 `K-A2` trên nền runtime `?renderer=three`.
