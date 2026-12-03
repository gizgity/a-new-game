# PLAN — Skill, Support Combo & Expedition Tree Rework (`skill-tree-rework`)

## 1. Mục tiêu & Quyết định đã chốt (Locked Decisions & Contracts)

- **Mục tiêu tổng thể:** Nâng chiều sâu chiến thuật và giá trị chơi lại của CURSEBREAK thông qua:
  1. Cân bằng lại **Expedition Tree** để không còn đường đi thuần Buff miễn phí (mọi đường từ Depth 2+ đều đan xen Buff & Debuff theo mô hình Risk–Reward).
  2. Cho phép **nâng cấp cả Hỗ trợ (Support Lv1..Lv5)** song song với Active Skill và tái cân bằng **kinh tế Shard**.
  3. Nâng cấp **tương tác Skill ↔ Support & Combo 2 nút kiểu Path of Exile** (trạng thái tương tác dùng chung + Support biến hình hành vi chiêu).
  4. Mở rộng bộ **Active Skill (+4 → tổng 12)** và **Support (+6 → tổng 15)**, đồng bộ VFX 3D, UI/i18n (`vi`/`en`) và cân bằng số liệu bằng `balance-check` + `rpg` + `game-balance-analysis`.
- **Đối chiếu 3 game đã chốt:** Path of Exile (PoE 1 & 2 — Support Gem lên cấp + giảm penalty, tag synergy, biến hình đạn/kỹ năng, combo Prime→Detonate & Conduit), Hades (nâng cấp diminishing returns, cộng hưởng trạng thái), Slay the Spire (Risk–Reward trên DAG map, không tồn tại path toàn thưởng miễn phí).
- **Skill agent áp dụng:** `balance-check`, `rpg`, `game-balance-analysis`, `design-system`, `roguelike`, `game-feel`.
- **Ràng buộc bất biến (Contracts):**
  - Mọi text UI đi qua `t(key)` / `tf(key, vars)` trong `src/i18n.ts` (đủ cả `vi` và `en`).
  - Save backward-compatible: dữ liệu lưu cũ không có trường mới (như `DungeonSupportCopy.level`) phải tự chuẩn hóa an toàn về giá trị mặc định (`level = 1`).
  - Mobile-first + Desktop-equivalent: mọi UI mới đều gọn, không che canvas và dễ bấm bằng cảm ứng lẫn chuột.
  - Chỉ viết automated test cho **core gameplay/simulation/tree/build logic**; không viết unit test DOM/CSS/layout.
- **Anti-scope:** Không làm lại hệ thống Boss AI, không đổi renderer 3D hay sinh lại art/environment props kit, không thêm hệ thống trang bị gear/inventory ngoài hệ thống Active + Support + Shard hiện tại.

---

## 2. Roadmap (`M1..M4`)

| ID | Milestone | Phạm vi chính | Phụ thuộc | Trạng thái |
|---|---|---|---|---|
| **M1** | Expedition Tree Risk–Reward (Buff/Debuff đan xen) | Chặn path thuần Buff từ Depth 2+, cặp đánh đổi An toàn (`1B+1D`) vs Mạo hiểm (`2B+2D`), badge `+B / -D` trên Tree UI, test bất biến 250 seed (`b1caa51`) | — | `DONE` *(User accepted `2026-12-03`)* |
| **M2** | Nâng cấp Hỗ trợ (`Support Lv1..5`) & Kinh tế Shard | Thêm `level` cho `DungeonSupportCopy`, lệnh `upgradeSupport`, bảng scale cấp giảm penalty cho `P1..P9`, hoàn trả Shard theo cấp khi salvage, +1 Shard mid-clear & +1 Shard Boss node Mạo hiểm, cập nhật Build/Draft/PostBoss UI | M1 | `IN_PROGRESS` |
| **M3** | Hệ thống Combo kiểu PoE & +6 Support mới (`P10..P15`) | 3 trạng thái tương tác (**Ấn Nứt / Fracture**, **Hàn Băng / Shatter**, **Sốc Điện / Shock**) + 6 Support biến hình (*Phân Tách / Fork*, *Hồi Đạn / Return*, *Vòng Đạn / Nova*, *Ấn Nứt*, *Hàn Băng*, *Khuếch Đại Vùng / Conduct*) + VFX & cân bằng | M2 | `TODO` |
| **M4** | Mở rộng Active Skill (+4: `A9..A12`) & Full Balance Pass | +2 Main (*Lưỡi Xoáy*, *Cầu Lôi*), +2 Aux (*Nguyền Lây Lan*, *Lôi Ấn Bẫy*), VFX 3D, unlock catalog, mô phỏng DPS/TTK toàn hệ thống (`balance-check` + `game-balance-analysis`) | M3 | `TODO` |

---

## 3. Active Milestone: `M2` — Nâng cấp Hỗ trợ (`Support Lv1..Lv5`) & Kinh tế Shard

- **User approved:** `2026-12-03` (`"làm theo recommend, duyệt"` — chốt phương án A cho kinh tế Shard: `+1` Shard khi nhận thưởng giữa tầng + `+1` Shard thưởng Boss trên node Mạo hiểm `2B+2D`, giữ chuẩn Roguelite reset cấp/shard khi chết hoặc bắt đầu hành trình mới).

### 3.1. Mô hình dữ liệu & Tương thích ngược
1. **`DungeonSupportCopy`** (`src/game/dungeon/build.ts`):
   - Thêm thuộc tính `level?: number` (`1..5`, mặc định `1` qua helper `supportCopyLevel(copy)`).
   - Mọi viên Support mới sinh từ `rollDungeonStarter` / `claimDungeonReward` đều khởi tạo `level: 1`.
   - `validateDungeonBuild` trong `src/game/dungeon/expeditionProfile.ts` chấp nhận cả `level === undefined` (save cũ) lẫn số nguyên `1..5` → **không làm hỏng save đang chạy**.
2. **Lệnh mới trong `DungeonBuildCommand`:**
   - `{ kind: 'upgradeSupport'; copyId: string }`
   - Cho phép nâng cấp cả Support **đang gắn trong socket** lẫn **trong túi** (kiểm tra `not-owned`, `max-level` ở Lv5, `insufficient-shards`).
3. **API `resolveDungeonSkill` (`src/game/dungeon/skillStats.ts`):**
   - Chấp nhận đầu vào hỗ trợ kiểu `readonly (SupportId | { supportId: SupportId; level?: number })[]` để 100% test/caller cũ dùng `SupportId[]` tiếp tục hoạt động (mặc định `level = 1`).
   - `resolveDungeonSlotStats` truyền đầy đủ `{ supportId, level }` của từng bản sao đang lắp vào slot.
   - Bổ sung `echoDamage: number` trên `DungeonSkillStats` (`0` khi không có `P5`, `0.40..0.65` theo cấp `P5`), truyền qua `DungeonMainAttacks` / `DungeonAuxSkills` → `DungeonDamageResolver` và `computeCombatPower`.

### 3.2. Kinh tế Shard (Faucet / Sink & Chống Infinite Loop)
- **Nguồn thu dự kiến 1 run 9 tầng:** `16–28` mảnh từ 8 Boss (`avg ~22`) + `8–12` mảnh từ phân giải Support dư → tổng **`~26–38` mảnh**.
- **Chi phí nâng cấp Active (`DUNGEON_BUILD.upgradeCosts` — giữ nguyên):** `[2, 4, 6, 8]` (tổng `20` mảnh lên Lv5).
- **Chi phí nâng cấp Support (`DUNGEON_BUILD.supportUpgradeCosts`):** **`[1, 2, 4, 6]`** (Lv1→2: `1`, Lv2→3: `2`, Lv3→4: `4`, Lv4→5: `6`; tổng `13` mảnh lên Lv5).
  - Tạo quyết định thật ngay từ Depth 1–2: bỏ `1` mảnh nâng Support hay tích `2` mảnh nâng Active?
- **Hoàn trả khi phân giải Support (`supportSalvageShards(level)`):**
  - Công thức: `DUNGEON_BUILD.salvageShards + Math.ceil(investedShards(level) * 0.5)`:
    - Lv1 (`đã đầu tư 0`): **`2`** mảnh *(giữ nguyên 100% hành vi cũ)*
    - Lv2 (`đã đầu tư 1`): **`3`** mảnh *(lãi ròng `0`, đổi build sớm không bị phạt)*
    - Lv3 (`đã đầu tư 3`): **`4`** mảnh *(lãi ròng `-1`)*
    - Lv4 (`đã đầu tư 7`): **`6`** mảnh *(lãi ròng `-3`)*
    - Lv5 (`đã đầu tư 13`): **`9`** mảnh *(lãi ròng `-6`)*
  - **Kiểm chứng chống exploit:** `salvage(L) - invested(L) <= salvage(1)` với mọi `L ∈ [1..5]` → tuyệt đối không tồn tại vòng lặp sinh mảnh vô hạn.

### 3.3. Bảng scale cấp độ cho `P1..P9` (Lv1 giữ nguyên 100%, Lv2..Lv5 mạnh hơn + giảm penalty kiểu PoE)

| ID | Tên | Lv1 *(giữ nguyên)* | Lv2 (`+1`) | Lv3 (`+2`) | Lv4 (`+4`) | Lv5 (`+6`) |
|---|---|---|---|---|---|---|
| **P1** | Đa tiễn | `+2` đạn, `-40%` dmg | `+2` đạn, `-35%` dmg | `+2` đạn, `-30%` dmg | **`+3`** đạn, `-28%` dmg | **`+3`** đạn, `-22%` dmg |
| **P2** | Xuyên | `+2` xuyên, `-10%` dmg | `+2` xuyên, `-5%` dmg | **`+3`** xuyên, **`0%`** dmg | `+3` xuyên, `+5%` dmg | **`+4`** xuyên, `+10%` dmg |
| **P3** | Xích | `+2` nảy, `-25%` dmg | `+2` nảy, `-20%` dmg | `+2` nảy, `-15%` dmg | **`+3`** nảy, `-12%` dmg | **`+3`** nảy, `-6%` dmg |
| **P4** | Mở rộng | `+25%` size, `-15%` dmg *(A6 `-5%`)* | `+30%` size, `-11%` dmg *(A6 `-4%`)* | `+35%` size, `-7%` dmg *(A6 `-3%`)* | `+40%` size, `-3%` dmg *(A6 `-2%`)* | `+45%` size, **`0%`** dmg *(A6 `0%`)* |
| **P5** | Dư chấn | Echo `40%`, `-20%` rate / `+20%` CD | Echo `46%`, `-17%` rate / `+17%` CD | Echo `52%`, `-14%` rate / `+14%` CD | Echo `58%`, `-11%` rate / `+11%` CD | Echo **`65%`**, `-8%` rate / `+8%` CD |
| **P6** | Kéo dài | `+50%` dur, `+15%` CD | `+55%` dur, `+11%` CD | `+60%` dur, `+7%` CD | `+60%` dur, `+2%` CD | `+60%` dur, **`-5%`** CD |
| **P7** | Nhanh | `+25%` rate, `-10%` dmg | `+30%` rate, `-8%` dmg | `+35%` rate, `-6%` dmg | `+40%` rate, `-3%` dmg | `+45%` rate, **`0%`** dmg |
| **P8** | Rút hồi chiêu | `-25%` CD, `-10%` dmg *(A6 `-5%`, A7 `-10%`)* | `-28%` CD, `-7%` dmg *(A6 `-4%`, A7 `-7%`)* | `-32%` CD, `-4%` dmg *(A6 `-3%`, A7 `-4%`)* | `-36%` CD, `-2%` dmg *(A6 `-2%`, A7 `-2%`)* | `-40%` CD, **`0%`** dmg *(A6 `0%`, A7 `0%`)* |
| **P9** | Tập trung | `+35%` dmg *(A6 `+15%`, A7 `+25%`)*, `-15%` rate / `+20%` CD | `+42%` dmg *(A6 `+17%`, A7 `+30%`)*, `-13%` rate / `+17%` CD | `+50%` dmg *(A6 `+19%`, A7 `+35%`)*, `-11%` rate / `+14%` CD | `+58%` dmg *(A6 `+21%`, A7 `+40%`)*, `-9%` rate / `+11%` CD | `+66%` dmg *(A6 `+23%`, A7 `+45%`)*, `-7%` rate / `+8%` CD |

*(Mọi giá trị sau khi cộng node modifier vẫn đi qua `DUNGEON_CAPS`: `damage [0.25..3]`, `rate [-0.30..+0.75]`, `size <= +0.60`, `duration <= +0.60`, `cooldown >= 0.50`, `projectiles <= 5`, `pierce <= 5`, `hops <= 3`, `shield <= 0.60`, `slow <= 0.60`.)*

### 3.4. Giao diện Build / Draft / PostBoss (`src/ui/DungeonP3Panel.ts` & `src/i18n.ts`)
- Hiển thị `Lv.N` ngay trên mỗi Support trong socket, chi tiết kỹ năng, danh sách chọn lắp và tab Túi.
- **Hai lối nâng cấp tiện tay (Mobile & Desktop):**
  1. Bấm vào **Support đang lắp trong socket** → ngoài nút *Tháo*, có ngay nút **Nâng cấp Lv.N+1 (X mảnh)** kèm preview thay đổi chỉ số thực tế (`renderDelta`).
  2. Trong tab **Nâng cấp (`Upgrades`)** → tách rõ 2 mục: **Kỹ năng đang lắp** (Main/Sub1/Sub2) và **Hỗ trợ sở hữu** (ưu tiên các viên đang lắp lên đầu, có preview thay đổi chỉ số nếu đang gắn).
- **Bảo vệ chống phân giải nhầm:** khi phân giải trong tab Hỗ trợ, luôn chọn bản sao **cấp thấp nhất** trong túi (nếu có nhiều bản), hiển thị chính xác số mảnh hoàn trả (`+X mảnh`), và khi chọn lắp từ túi vào socket thì luôn ưu tiên bản **cấp cao nhất** trong túi.

### 3.5. Checklist thực hiện `M2`
- [x] Bổ sung `supportUpgradeCosts`, `supportSalvageShards`, `DUNGEON_SUPPORT_LEVEL_CHANGES` (`P1..P9`, Lv1..Lv5) và `DUNGEON_SUPPORT_ECHO_DAMAGE` trong `src/game/config/dungeonResolution.ts` (+ `HIGH_STAKES_BOSS_BONUS_SHARDS` trong `dungeonExpedition.ts`).
- [x] Cập nhật `DungeonSupportCopy`, `supportCopyLevel`, lệnh `upgradeSupport` và công thức hoàn trả mảnh trong `src/game/dungeon/build.ts`, `src/game/dungeon/rewards.ts` (+1 Shard mid-clear), `src/game/dungeon/expeditionProfile.ts` và `src/game/dungeon/expeditionRun.ts` (+1 Shard Boss Mạo hiểm).
- [x] Cập nhật `resolveDungeonSkill`, `resolveDungeonSlotStats` (`src/game/dungeon/skillStats.ts`), `mainAttacks.ts`, `auxSkills.ts`, `damageResolver.ts` (`echoDamage` theo cấp `P5`) và `expeditionPower.ts`.
- [x] Cập nhật `src/ui/DungeonP3Panel.ts`, `src/ui/DungeonExpeditionUi.ts` và `src/i18n.ts` (`vi` + `en`) để hiển thị cấp Support, nâng cấp trực tiếp từ socket & tab Nâng cấp, preview diff chỉ số và nhãn thưởng mảnh.
- [x] Bổ sung core unit tests trong `tests/dungeon-build.test.mjs`, `tests/dungeon-rewards.test.mjs` và `tests/dungeon-expedition-profile.test.mjs` (upgrade Support Lv1→5, cap & biên 0/max, salvage anti-exploit, `P5` echoDamage theo cấp, tương thích ngược save cũ không có `level`, +1 Shard mid-clear & High-Stakes Boss).
- [x] Chạy `npm run typecheck`, `npm test`, `npm run build` đều PASS; deploy & bàn giao playtest cho User.

### 3.6. Checklist Playtest `M2` (dành cho User sau khi hoàn tất code)
1. Vào màn **Chuẩn bị / Draft / Sau Boss** (Desktop & Mobile), kiểm tra socket trên ô kỹ năng hiển thị tên Support + `Lv.1`.
2. Sau khi có mảnh (hạ Boss 1 hoặc phân giải 1 Support trong túi), thử nâng cấp Support theo cả 2 cách:
   - Cách 1: bấm trực tiếp vào viên Support đang gắn trên ô Main/Sub → bấm **Nâng cấp Lv.2 (1 mảnh)** → kiểm tra preview diff hiển thị đúng chỉ số tăng (VD: sát thương giảm phạt, tốc đánh/kích thước/số đạn tăng).
   - Cách 2: mở tab **Nâng cấp** → kiểm tra đủ 2 phần **Kỹ năng** và **Hỗ trợ**, bấm nâng cấp và kiểm tra trừ đúng số mảnh.
3. Thử phân giải 1 Support Lv1 (`+2` mảnh) và 1 Support đã nâng Lv2/Lv3 (`+3`/`+4` mảnh) trong túi; xác nhận không có lỗi khi tải lại trang (persistence).
