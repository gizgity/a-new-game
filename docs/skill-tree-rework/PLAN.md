# PLAN — Skill, Support Combo & Expedition Tree Rework (`skill-tree-rework`)

## 1. Mục tiêu & Quyết định đã chốt (Locked Decisions & Contracts)

- **Mục tiêu tổng thể:** Nâng chiều sâu chiến thuật và giá trị chơi lại của CURSEBREAK thông qua:
  1. Cân bằng lại **Expedition Tree** để không còn đường đi thuần Buff miễn phí (mọi đường từ Depth 2+ đều đan xen Buff & Debuff theo mô hình Risk–Reward).
  2. Cho phép **nâng cấp cả Hỗ trợ (Support Lv1..Lv5)** song song với Active Skill và tái cân bằng **kinh tế Shard** (phương án A: `+1` mảnh giữa tầng + `+1` mảnh Boss node Mạo hiểm, giữ chuẩn Roguelite reset cấp/mảnh khi chết).
  3. Nâng cấp **tương tác Skill ↔ Support & Combo 2 nút kiểu Path of Exile** (trạng thái tương tác dùng chung + 6 Support biến hình hành vi chiêu `P10..P15`).
  4. Mở rộng bộ **Active Skill (+4 → tổng 12)** và chạy Full Balance Pass cuối bằng `balance-check` + `rpg` + `game-balance-analysis`.
- **Đối chiếu 3 game đã chốt:** Path of Exile (PoE 1 & 2 — Support Gem lên cấp + giảm penalty, tag synergy, biến hình đạn/kỹ năng, combo Prime→Detonate & Conduit), Hades (nâng cấp diminishing returns, cộng hưởng trạng thái), Slay the Spire (Risk–Reward trên DAG map, không tồn tại path toàn thưởng miễn phí).
- **Skill agent áp dụng:** `balance-check`, `rpg`, `game-balance-analysis`, `design-system`, `roguelike`, `game-feel`.
- **Ràng buộc bất biến (Contracts):**
  - Mọi text UI đi qua `t(key)` / `tf(key, vars)` trong `src/i18n.ts` (đủ cả `vi` và `en`).
  - Save backward-compatible: run cũ lưu trước bản cập nhật không bị đánh dấu corrupt.
  - Mobile-first + Desktop-equivalent: mọi UI mới đều gọn, không che canvas và dễ bấm bằng cảm ứng lẫn chuột.
  - Chỉ viết automated test cho **core gameplay/simulation/tree/build logic**; không viết unit test DOM/CSS/layout.
- **Anti-scope:** Không làm lại hệ thống Boss AI, không đổi renderer 3D hay sinh lại art/environment props kit, không thêm hệ thống trang bị gear/inventory ngoài hệ thống Active + Support + Shard hiện tại.

---

## 2. Roadmap (`M1..M4`)

| ID | Milestone | Phạm vi chính | Phụ thuộc | Trạng thái |
|---|---|---|---|---|
| **M1** | Expedition Tree Risk–Reward (Buff/Debuff đan xen) | Chặn path thuần Buff từ Depth 2+, cặp đánh đổi An toàn (`1B+1D`) vs Mạo hiểm (`2B+2D`), badge `+B / -D` trên Tree UI, test bất biến 250 seed (`b1caa51`) | — | `DONE` *(User accepted `2026-12-03`)* |
| **M2** | Nâng cấp Hỗ trợ (`Support Lv1..5`) & Kinh tế Shard | `DungeonSupportCopy.level`, lệnh `upgradeSupport`, scale `P1..P9` Lv1..5 + `P5` echoDamage, hoàn trả salvage chống exploit, `+1` mảnh giữa tầng & `+1` mảnh Boss Mạo hiểm, Build Panel UI (`eef93c3`) | M1 | `DONE` *(User accepted `2026-12-03`)* |
| **M3** | Hệ thống Combo kiểu PoE & +6 Support mới (`P10..P15`) | 3 trạng thái tương tác (**Ấn Nứt / Fracture**, **Hàn Băng / Shatter**, **Sốc Điện / Shock + Conduct**) + 6 Support biến hình (`P10..P15` có đủ Lv1..5) + 3D VFX + SVG glyphs + unlock catalog (`b45e4d8`) | M2 | `DONE` *(User accepted `2026-12-03`)* |
| **M4** | Mở rộng Active Skill (+4: `A9..A12`) & Full Balance Pass | +2 Main (*Lưỡi Xoáy*, *Cầu Lôi*), +2 Aux (*Nguyền Lây Lan*, *Lôi Ấn Bẫy*), Channeling đứng yên `A4/A9` (`1.0×→1.8×`), 3D VFX, SVG glyphs, unlock catalog, Full Balance Pass (`3b1f12f`, `df81c9c`) | M3 | `DONE` *(User accepted `2026-12-03`)* |

---

## 3. Active Milestone: `M3` — Hệ thống Combo kiểu PoE & +6 Hỗ trợ biến hình mới (`P10..P15`)

- **User approved:** `2026-12-03` (`yes`)

### 3.1. Ba cơ chế Trạng thái & Combo dùng chung (trong `DungeonDamageResolver`)
Thiết kế hoàn toàn deterministic, có giới hạn chống vòng lặp vô hạn và hiển thị VFX 3D rõ ràng:

1. **Ấn Nứt (Fracture — Prime & Detonate):**
   - Đòn đánh từ kỹ năng gắn **`P13` (Ấn Nứt)** tích **`+1` tầng Ấn Nứt** lên mục tiêu (tối đa `3` tầng, tồn tại `5.0s = 300 ticks`).
   - **Kích nổ tự động** khi đạt tầng `3`, HOẶC **kích nổ combo 2-nút sớm** khi bất kỳ kỹ năng Aux sát thương (`A5 Chấn nổ`, `A6 Vùng trì hãm`, `A8 Trụ`) đánh trúng mục tiêu đang mang `>= 1` tầng Ấn Nứt!
   - Khi nổ: xóa toàn bộ tầng (`stacks ∈ 1..3`), nổ AoE bán kính **`2.4D`** tại vị trí mục tiêu gây sát thương **`sourceDamage × fractureScale(level) × (stacks / 3)`** (`fractureScale = [0.75, 0.85, 0.95, 1.05, 1.15]`).
   - *Chống vòng lặp:* vụ nổ Ấn Nứt đánh dấu `comboProc = true`, không tự tích thêm Ấn Nứt.

2. **Hàn Lạnh → Vỡ Băng (Chill → Shatter):**
   - Kẻ địch đang bị làm chậm bởi **`A6 Vùng trì hãm`** HOẶC trúng đòn có **`P14` (Hàn Băng)** nhận trạng thái **Hàn Lạnh** (`slow = 20%..30%` trên quái thường, cap `20%` trên Boss, tồn tại `2.5s = 150 ticks`).
   - Kỹ năng gắn **`P14`** gây thêm **`+12%..+24%` sát thương** lên mục tiêu đang Hàn Lạnh (cộng hưởng trực tiếp với `A6 Vùng trì hãm`!).
   - Khi mục tiêu bị tiêu diệt lúc đang **Hàn Lạnh** bởi kỹ năng có `P14` (hoặc đang trong `A6` gắn `P14`): kích nổ **Vỡ Băng (Shatter)** bán kính **`2.6D`** gây sát thương **`min(180, target.maxHP × shatterPct(level))`** (`28%..44%` Max HP mục tiêu; cap `180` tránh 1-shot Boss từ add chết cạnh).
   - *Chống vòng lặp:* cho phép nổ dây chuyền *Herald of Ice* giữa các quái đang Hàn Lạnh nhưng giới hạn tối đa **`maxShatterDepth = 2`** trong cùng 1 tick.

3. **Sốc Điện & Khuếch Đại Vùng (Shock + Conduct — Conduit 2-nút):**
   - Đòn đánh gắn **`P15` (Khuếch Đại)** gây trạng thái **Sốc Điện** (`+15%..+27%` sát thương nhận vào từ **MỌI nguồn** trong `3.0s = 180 ticks`, không cộng dồn chồng nhau mà giữ mức cao nhất, cap `+30%`).
   - **Tương tác 2-nút kiểu PoE (*Conduct*):** khi nhân vật đứng trong hoặc bắn đạn/tia cắt ngang **`A6 Vùng trì hãm`** hoặc đứng trong bán kính `3.5D` quanh **`A8 Trụ xuyên kích`**, đòn đánh có `P15` phóng thêm **tia sét cộng hưởng** nhảy trúng tối đa `2` mục tiêu gần điểm trúng (`40%..60%` sát thương nguồn; cooldown nội bộ **`0.5s = 30 ticks`** để `A4` beam không spam mỗi tick).

### 3.2. Sáu Hỗ trợ biến hình & combo mới (`P10..P15`, đủ `Lv1..Lv5`)

| ID | Tên (`vi` / `en`) | Tương thích | Biến hình cơ chế | Lv1 | Lv2 | Lv3 | Lv4 | Lv5 |
|---|---|---|---|---|---|---|---|---|
| **P10** | **Phân Tách** *(Fork)* | `A2, A8` | Đạn trúng mục tiêu đầu tiên tách thành **2 đạn con góc ±35°** bay tiếp `5D` (mỗi đạn gốc chỉ tách 1 lần; phối hợp được với `P1`, `P2`, `P3`). | `-20%` dmg, con `65%` | `-16%` dmg, con `70%` | `-12%` dmg, con `75%` | `-8%` dmg, con `80%` | `-4%` dmg, con `85%` |
| **P11** | **Hồi Đạn** *(Return)* | `A2, A8` | Đạn bay hết tầm hoặc chạm tường **quay ngược về nguồn bắn** (reset `visited` 1 lần để trúng lại mục tiêu trên đường về). | `-15%` dmg, về `60%` | `-11%` dmg, về `66%` | `-8%` dmg, về `72%` | `-4%` dmg, về `78%` | `0%` dmg, về `85%` |
| **P12** | **Vòng Đạn** *(Nova)* | `A2, A8` | Chuyển bắn thẳng thành **vòng tròn 360°** quanh người/trụ (nâng cap đạn riêng cho Nova lên `8` viên). | `+4` đạn 360°, `-45%` dmg | `+4` đạn 360°, `-41%` dmg | `+5` đạn 360°, `-38%` dmg | `+5` đạn 360°, `-34%` dmg | `+6` đạn 360°, `-30%` dmg |
| **P13** | **Ấn Nứt** *(Fracture)* | `A1, A2, A3, A4, A5` | Tích `+1` tầng Ấn Nứt (max 3); đạt 3 tầng hoặc bị `A5/A6/A8` đánh trúng sẽ **kích nổ AoE `2.4D`**. | Nổ `75%`, `-10%` nhịp | Nổ `85%`, `-8%` nhịp | Nổ `95%`, `-6%` nhịp | Nổ `105%`, `-4%` nhịp | Nổ `115%`, `-2%` nhịp |
| **P14** | **Hàn Băng** *(Shatter)* | `A1, A2, A3, A4, A5, A6` | Gây **Hàn Lạnh** (`20%..30%` slow `2.5s`), tăng dmg lên quái chậm và **nổ Vỡ Băng AoE `2.6D`** khi giết quái chậm. | `+12%` vs chậm, nổ `28%`, `-8%` dmg | `+15%` vs chậm, nổ `32%`, `-6%` dmg | `+18%` vs chậm, nổ `36%`, `-4%` dmg | `+21%` vs chậm, nổ `40%`, `-2%` dmg | `+24%` vs chậm, nổ `44%`, `0%` dmg |
| **P15** | **Khuếch Đại** *(Conduct)* | `A1, A2, A3, A4, A5, A6, A8` | Gây **Sốc Điện** (`+15%..+27%` dmg nhận `3s`); kích hoạt **tia sét cộng hưởng** (ICD `0.5s`) khi phối hợp với `A6` hoặc `A8`. | Sốc `+15%`, sét `40%`, `-10%` dmg | Sốc `+18%`, sét `45%`, `-8%` dmg | Sốc `+21%`, sét `50%`, `-5%` dmg | Sốc `+24%`, sét `55%`, `-2%` dmg | Sốc `+27%`, sét `60%`, `0%` dmg |

### 3.3. Pool khởi đầu, Unlock Catalog & Tương thích ngược Save
- **Mở sẵn ngay từ đầu (`INITIAL_SUPPORT_IDS`):** bổ sung **`P10` (Phân Tách)** và **`P13` (Ấn Nứt)** cùng `P4, P7, P8, P9` (`6` Support khởi đầu) để người chơi trải nghiệm ngay combo PoE (cả cận chiến lẫn bắn đạn) từ run đầu tiên!
- **Bổ sung vào Cửa hàng Mở khóa (`UNLOCK_CATALOG`):**
  - `P11` (Hồi Đạn): `35` Meta Points
  - `P12` (Vòng Đạn): `40` Meta Points
  - `P14` (Hàn Băng): `35` Meta Points
  - `P15` (Khuếch Đại): `45` Meta Points
- **Backward Compatibility (`expeditionProfile.ts`):** `validateCatalogSnapshot` kiểm tra subset 4 support gốc `['P4', 'P7', 'P8', 'P9']` để mọi save cũ đang chạy dở vẫn load sạch không bị corrupt; run mới tự động nhận đủ `6` support khởi đầu mới.

### 3.4. VFX 3D, Glyphs & UI
- **`public/assets/dungeon/p3/glyphs-v1.svg`:** thêm 6 biểu tượng vector `#p10`..`#p15` đồng bộ phong cách Fractured Geometry.
- **`src/game/dungeon/p2SkillVfx.ts` & `src/render/three/ThreeSkillVfx.ts`:**
  - Hiệu ứng nổ **Ấn Nứt** (vòng nứt hổ phách-đỏ + tia mảnh vỡ + hitstop nhẹ).
  - Hiệu ứng nổ **Vỡ Băng** (lục giác/vòng băng xanh cyan + mảnh tinh thể tỏa 360°).
  - Hiệu ứng **Sét Cộng Hưởng** (tia chớp tím-trắng nối tới mục tiêu phụ) + đường đạn `Fork` / `Return` / `Nova` hiển thị mượt từ `batch.paths` sẵn có.
- **`src/ui/DungeonP3Panel.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/i18n.ts` (`vi` + `en`):** đủ tên, mô tả rõ combo, hiển thị chỉ số mới trong chi tiết kỹ năng & diff nâng cấp (`Phân tách`, `Hồi đạn`, `Vòng đạn`, `Ấn nứt`, `Vỡ băng`, `Sốc điện`).

### 3.5. Checklist thực hiện `M3`
- [x] Bổ sung `P10..P15` (tương thích, scale Lv1..5, hằng số Fracture/Shatter/Shock/Conduct/Fork/Return/Nova) vào `src/game/config/dungeonResolution.ts` & `src/game/config/dungeonExpedition.ts`.
- [x] Mở rộng `DungeonSkillStats` (`skillStats.ts`), `mainAttacks.ts`, `auxSkills.ts`, `expeditionPower.ts` để truyền đầy đủ metadata combo (`fork`, `return`, `nova`, `fracture`, `shatter`, `conduct`).
- [x] Cài đặt cơ chế `Fork`, `Return`, `Nova`, `Fracture` (tích tầng + nổ tự động/kích nổ bằng Aux), `Chill → Shatter` (slow + bonus dmg + nổ vỡ băng có `maxDepth=2` & cap `180`), `Shock` (`+15..27%` dmg taken, cap `+30%`) và `Conduct` (tia sét cộng hưởng qua `A6`/`A8` có ICD `0.5s`) trong `src/game/dungeon/damageResolver.ts` + nối nguồn `A6`/`A8` trong `p2Run.ts` / `packCombat.ts`.
- [x] Thêm 6 vector glyph `#p10..#p15` vào `public/assets/dungeon/p3/glyphs-v1.svg`, thêm 3D VFX nổ Ấn Nứt / Vỡ Băng (mask tinh thể `frost` 6 cánh) / Sét Cộng Hưởng (tia sét gấp khúc phân nhánh 30 Hz) trong `p2SkillVfx.ts`, `ThreeVfxMasks.ts` & `ThreeSkillVfx.ts`, cập nhật UI & i18n (`vi` + `en`) và tương thích ngược `validateCatalogSnapshot` / `rewards.ts`.
- [x] Viết core unit tests (`tests/dungeon-m3-combos.test.mjs`) cho toàn bộ 6 Support `P10..P15`, 3 cơ chế combo và save backward-compat.
- [x] Chạy `npm run typecheck`, `npm test` (273/273 PASS), `npm run build` PASS; deploy & bàn giao playtest cho User.

### 3.6. Checklist Playtest `M3` (dành cho User sau khi hoàn tất code)
1. **Run mới (ngay Depth 1):** kiểm tra trong Draft có thể gặp **`P10 Phân Tách`** (cho `A2`) và **`P13 Ấn Nứt`** (cho `A1/A2/A5`), và cửa hàng Mở khóa có thêm **`P11 Hồi Đạn`, `P12 Vòng Đạn`, `P14 Hàn Băng`, `P15 Khuếch Đại`**.
2. **Thử combo `A2 + P10 (Phân Tách)` / `P11 (Hồi Đạn)` / `P12 (Vòng Đạn)`:** xác nhận đạn tách 2 tia chữ V khi trúng mục tiêu, quay ngược về khi chạm tầm/tường, hoặc bắn tỏa 360° mượt mà.
3. **Thử combo 2-nút `Main + P13 (Ấn Nứt)` → `A5 Chấn nổ`:** đánh tích ấn rồi thả A5 thấy nổ AoE màu hổ phách-đỏ rõ rệt.
4. **Thử combo `A6 Vùng trì hãm` + `P14 (Hàn Băng)` / `P15 (Khuếch Đại)`:** thấy quái chết nổ băng xanh lan ra xung quanh, và đánh/bắn qua vùng `A6` hoặc gần trụ `A8` phóng tia sét cộng hưởng rõ nét.


---

## 4. Active Milestone: `M4` — Mở rộng Active Skill (+4: `A9..A12`), 3D VFX & Full Balance Pass

- **User approved:** `2026-12-03` (`yes`)

### 4.1. Bốn Kỹ năng Chủ động mới (`A9..A12` — nâng tổng Active từ `8 → 12`)

| ID | Tên (`vi` / `en`) | Loại | Cơ chế kiểu PoE & Tương tác Combo | Thông số gốc (`Lv1`) | Hỗ trợ tương thích | Giá Mở khóa |
|---|---|---|---|---|---|---:|
| **A9** | **Lưỡi Xoáy** *(Whirlwind)* | **Chính** *(Channeling đứng yên)* | Đứng yên để gồng xoay lưỡi `360°` quanh thân; giữ càng lâu sát thương càng tăng dần từ **`1.0× → 1.8×` (MAX sau `2.4s`)** rồi giữ ổn định ở MAX (bấm di chuyển sẽ hủy gồng ngay để chạy/né mượt). Áp dụng chung cơ chế Channeling đứng yên cho cả **`A4 Tia hội tụ`**. | `26` dmg / `0.22s` (`118 → 213` DPS ở MAX), bán kính `2.5D`, windup `0.08s` | `P4, P7, P9, P13, P14, P15` | `45` MP |
| **A10** | **Cầu Lôi** *(Ball Lightning)* | **Chính** *(Đạn cầu sét bay chậm)* | Bắn quả cầu sét bay chậm (`4.6D/s`, tầm `7.5D`) **xuyên mọi mục tiêu**, phóng xung sét AoE bán kính `1.8D` mỗi `0.25s` dọc đường bay. Phối cực mạnh với `P11 Hồi đạn` (bay đi & về giật 2 lượt), `P12 Vòng đạn`, `P4 Mở rộng`, `P15 Khuếch đại`. | `34` dmg / xung `0.25s`, chu kỳ bắn `0.72s`, bán kính xung `1.8D`, windup `0.08s` | `P1, P4, P5, P7, P9, P11, P12, P13, P14, P15` | `50` MP |
| **A11** | **Nguyền Lây Lan** *(Contagion Hex)* | **Phụ** *(Vùng nguyền & lây lan)* | Đặt vòng nguyền tầm `6D`, bán kính `3.2D`, gây sát thương đầu + **kích nổ Ấn Nứt** + gắn **Lời Nguyền (Hex)** `5.0s`: tăng **`+20%..+32%` sát thương nhận vào** (`Lv1..5`) & gây DoT mỗi `0.5s`. Khi quái bị nguyền chết, **lây lan Lời Nguyền** sang quái trong `3.0D` (làm mới `3.5s`, chống loop `maxSpreadDepth = 2`). | Nổ đầu `55`, DoT `18/0.5s` (`Lv1..5`), CD `9s`, thời lượng `5s` (cap `8s`), windup `0.18s` | `P4, P5, P6, P8, P9, P13, P14, P15` | `40` MP |
| **A12** | **Lôi Ấn Bẫy** *(Storm Trap)* | **Phụ** *(Bẫy sét đặt đất)* | Đặt bẫy sét tầm `6D` (tối đa `2` bẫy sống đồng thời, chờ tối đa `8s`, kích hoạt sau `0.25s` khi có quái vào bán kính `2.2D`). Khi nổ giáng cột sét AoE `3.2D`, **gây Sốc Điện `+15%` (`3s`)**, **kích nổ Ấn Nứt**, và là nguồn dẫn điện `Conduct` cho `P15`. | Nổ `165` dmg, bán kính kích `2.2D` / nổ `3.2D`, CD `8s`, thời lượng `8s` (cap `12s`), windup `0.15s` | `P4, P5, P6, P8, P9, P13, P14, P15` | `45` MP |

### 4.2. Hiệu ứng 3D VFX, Audio, Glyphs & UI
- **3D VFX (`ThreeSkillVfx.ts`, `p2SkillVfx.ts`, `ThreeCombatOverlay.ts`):**
  - `A9 Lưỡi Xoáy`: 2 vòng lưỡi cong ngọc-trắng quay ngược chiều tốc độ cao quanh nhân vật + tia lửa tiếp tuyến khi chém.
  - `A10 Cầu Lôi`: quả cầu năng lượng lõi trắng-tím churn tại chỗ + vòng điện `1.8D` + tia sét gấp khúc mini giật tới từng kẻ địch trúng xung.
  - `A11 Nguyền Lây Lan`: vòng ấn vuông/lục giác tím-đỏ thẫm trên sàn + dấu nguyền trên quái + tia lây lan tím khi quái bị nguyền gục.
  - `A12 Lôi Ấn Bẫy`: vòng bẫy chờ nhấp nháy rõ ràng dưới sàn → khi kích hoạt: cột sét dọc `pillar` giáng xuống + 4 tia sét gấp khúc đánh tỏa ra viền `3.2D` + hitstop/shake gọn.
- **Audio & Presentation (`p2AudioCues.ts`, `skillPresentation.ts`, `skillView.ts`):** map đủ tiếng cast/hit cho `A9..A12`, vùng preview đặt đất cho `A11/A12`.
- **SVG Glyphs & UI (`public/assets/dungeon/p3/glyphs-v1.svg`, `DungeonExpeditionUi.ts`, `DungeonP3Panel.ts`, `DungeonDevPanel.ts`, `src/i18n.ts`):** thêm `#a9..#a12`, tên/mô tả `vi` + `en`, unlock catalog (`17` mục / `700` MP) và cập nhật `computeCombatPower` (`expeditionPower.ts`).

### 4.3. Full Balance Pass (Toàn hệ thống `12 Active × 15 Support × Depth 1..9`)
- Chạy script phân tích số học tạm trong `.tmp/` (xóa sau khi xong) theo quy trình `balance-check` + `game-balance-analysis` + `rpg`:
  - So sánh **Baseline DPS, Effective AoE DPS, TTK Boss/Pack, Peak Combo Multiplier** của cả `6` Main Skill (`A1, A2, A3, A4, A9, A10`) và `6` Aux Skill (`A5, A6, A7, A8, A11, A12`).
  - Xử lý rõ các outlier tồn đọng (đặc biệt độ chênh DPS giữa `A2` `187.5` vs `A1` `96.7` & `A3` `75.0`, và trần cộng dồn debuff `Shock + Hex` để không phá vỡ TTK Boss Depth 5–9).
  - Đưa báo cáo bảng số liệu ngắn gọn + tinh chỉnh đã áp dụng vào phần bàn giao playtest.

### 4.4. Checklist thực hiện `M4`
- [x] Thêm config `A9..A12`, tương thích `P1..P15`, hằng số Hex/Trap/Orb & `UNLOCK_CATALOG` (`17` mục / `700` MP) vào `dungeonActions.ts`, `dungeonResolution.ts`, `dungeonExpedition.ts`.
- [x] Mở rộng `actions.ts`, `skillStats.ts`, `mainAttacks.ts`, `auxSkills.ts`, `damageResolver.ts`, `expeditionPower.ts` hỗ trợ channel spin `A9`, pulsing orb `A10`, spreading Hex `A11`, và armed Storm Trap `A12` (đủ anti-loop & deterministic).
- [x] Thêm 3D VFX (`ThreeSkillVfx.ts`, `p2SkillVfx.ts`, `ThreeCombatOverlay.ts`), audio (`p2AudioCues.ts`), ground preview (`skillPresentation.ts`, `skillView.ts`), SVG glyphs `#a9..#a12`, UI & i18n (`vi` + `en`).
- [x] Chạy **Full Balance Pass** toàn hệ thống (`12 Active × 15 Support`), tinh chỉnh outlier (`A2: 75→64`, `A3: 60→84`, `A4: 16→14`, `A9: 30→26`, `A11 DoT: 18..36→14..29`, `A12: 165→180`) & cap `Shock + Hex <= +55%`, dọn `.tmp/`.
- [x] Viết core unit tests (`tests/dungeon-m4-skills.test.mjs`) cho `A9..A12` & cập nhật test unlock count (`17` / `700`) và reference vectors sau balance pass.
- [x] Chạy `npm run typecheck`, `npm test` (277/277 PASS), `npm run build` PASS; deploy & bàn giao playtest cuối cho User.

### 4.5. Checklist Playtest `M4` (dành cho User sau khi hoàn tất code)
1. **Cửa hàng Mở khóa:** kiểm tra có đủ `17` mục (gồm `Lưỡi Xoáy`, `Cầu Lôi`, `Nguyền Lây Lan`, `Lôi Ấn Bẫy`), save cũ không bị lỗi.
2. **Thử 2 Main mới (`A9` & `A10`):**
   - `A9 Lưỡi Xoáy`: giữ nút đánh vừa di chuyển vừa chém xoay 360° mượt trên cả chuột lẫn cảm ứng; phối `P13 Ấn Nứt` / `P14 Hàn Băng`.
   - `A10 Cầu Lôi`: cầu sét bay chậm xuyên quái giật sét liên tục trong vùng; phối `P11 Hồi đạn` thấy cầu bay ngược về giật lượt 2 cực rõ.
3. **Thử 2 Aux mới (`A11` & `A12`):**
   - `A11 Nguyền Lây Lan`: đặt vòng nguyền lên bầy quái, giết 1 con thấy tia nguyền lan sang con bên cạnh & kích nổ `Ấn Nứt`.
   - `A12 Lôi Ấn Bẫy`: đặt bẫy đón đầu quái (đặt được 2 bẫy nếu hồi kịp), quái chạm vào thấy cột sét giáng xuống kèm tia sét tỏa ra + Sốc Điện.
4. **Cảm nhận cân bằng chung:** so độ mạnh giữa 6 chiêu Chính (`A1/A2/A3/A4/A9/A10`) xem không còn chiêu nào quá yếu hay quá bá.
