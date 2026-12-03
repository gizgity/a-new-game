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
  - Mọi modifier sinh trên cây phải vượt qua `validModifiers()` trong `src/game/dungeon/roster.ts`, không lặp ID trong cùng node, không vi phạm `FORBIDDEN_NODE_TRIPLE` (`D04+D05+D12`), không chứa mod chắc chắn `+0` (`DP minIncoming >= cap`), và **100% deterministic** theo `expeditionSeed`.
  - Mobile-first + Desktop-equivalent: mọi UI mới (badge Buff/Debuff trên Tree, nâng cấp Support trong Build Panel, tooltip combo) đều phải gọn, không che canvas và dễ bấm bằng cảm ứng lẫn chuột.
  - Chỉ viết automated test cho **core gameplay/simulation/tree/build logic**; không viết unit test DOM/CSS/layout.
- **Anti-scope:** Không làm lại hệ thống Boss AI, không đổi renderer 3D hay sinh lại art/environment props kit, không thêm hệ thống trang bị gear/inventory ngoài hệ thống Active + Support + Shard hiện tại.

---

## 2. Roadmap (`M1..M4`)

| ID | Milestone | Phạm vi chính | Phụ thuộc | Trạng thái |
|---|---|---|---|---|
| **M1** | Expedition Tree Risk–Reward (Buff/Debuff đan xen) | Chặn path thuần Buff từ Depth 2+, cặp đánh đổi An toàn (`1B+1D`) vs Mạo hiểm (`2B+2D`), badge `+B / -D` trên Tree UI, test bất biến trên 250+ seed | — | `IN_PROGRESS` |
| **M2** | Nâng cấp Hỗ trợ (`Support Lv1..5`) & Kinh tế Shard | Thêm `level` cho `DungeonSupportCopy`, lệnh `upgradeSupport`, bảng scale cấp giảm penalty cho `P1..P9`, hoàn trả Shard theo cấp khi salvage, cập nhật Build/Draft/PostBoss UI | M1 | `TODO` |
| **M3** | Hệ thống Combo kiểu PoE & +6 Support mới (`P10..P15`) | 3 trạng thái tương tác (**Ấn Nứt / Fracture**, **Hàn Băng / Shatter**, **Sốc Điện / Shock**) + 6 Support biến hình (*Phân Tách / Fork*, *Hồi Đạn / Return*, *Vòng Đạn / Nova*, *Ấn Nứt*, *Hàn Băng*, *Khuếch Đại Vùng / Conduct*) + VFX & cân bằng | M2 | `TODO` |
| **M4** | Mở rộng Active Skill (+4: `A9..A12`) & Full Balance Pass | +2 Main (*Lưỡi Xoáy*, *Cầu Lôi*), +2 Aux (*Nguyền Lây Lan*, *Lôi Ấn Bẫy*), VFX 3D, unlock catalog, mô phỏng DPS/TTK toàn hệ thống (`balance-check` + `game-balance-analysis`) | M3 | `TODO` |

---

## 3. Active Milestone: `M1` — Expedition Tree Risk–Reward (Buff & Debuff đan xen)

- **User approved:** `2026-12-03` (`"duyệt"`)

### 3.1. Vấn đề hiện tại
Trong `src/game/config/dungeonExpedition.ts` và `src/game/dungeon/expeditionModifiers.ts`, `EXPEDITION_TIERS` dùng `buffProb` (`75% → 50%`) và roll độc lập từng slot với `minMods = 1`. Kết quả là gần như mọi tầng đều có node **thuần Buff (0 Debuff)**, khiến người chơi dễ dàng đi trọn 9 tầng mà né sạch Debuff.

### 3.2. Đặc tả thiết kế `M1` (PoE Map Risk–Reward)
1. **Cấu trúc phân bổ Buff / Debuff theo tầng (`EXPEDITION_TIERS` & `rollNodeModifiers`):**
   - **Depth 1 (Khởi động — 3 node):** mỗi node có **`1 Buff + 0 Debuff`** (`1 mod`, scale `35%`). Đảm bảo 3 node Depth 1 có **3 Buff ID khác nhau** để người chơi chọn hướng build mở đầu rõ ràng.
   - **Depth 2 (Đánh đổi đầu tiên — 2–3 node):** mọi node có **`1 Buff + 1 Debuff`** (`2 mods`, scale `35%`).
   - **Depth 3–8 (Phân nhánh An toàn vs Mạo hiểm — 2–3 node mỗi tầng):**
     - **Profile An toàn (Balanced):** `1 Buff + 1 Debuff` (`2 mods`).
     - **Profile Mạo hiểm (High-Stakes / Juiced):** `2 Buff + 2 Debuff` (`4 mods`).
     - **Bất biến tầng (Layer diversity):** trên mỗi tầng Depth `3..8` có `>= 2` node, bắt buộc có **ít nhất 1 node An toàn (`1B+1D`)** và **ít nhất 1 node Mạo hiểm (`2B+2D`)** (trộn vị trí cột ngẫu nhiên theo `modsRng`, không cố định cột trái/phải).
     - Không sinh node `1B+2D` song song với `2B+2D` ở cùng tầng để tránh lựa chọn bị *strictly dominated*.
   - **Depth 9 (Trùm cuối Abyss Regent — 1 node `d9-0`):** **`1 Buff + 2 Debuff`** (`3 mods`, scale `100%`) tạo áp lực cao trào trước trận cuối.
2. **Bất biến kiểm chứng toàn đường đi (Path-level Guarantee):**
   - Trên mọi đường đi hợp lệ từ Depth 1 → Depth 9:
     - Tổng Debuff tích lũy tối thiểu **`>= 9`** (đường An toàn: `9 Buff / 9 Debuff`; đường Mạo hiểm tối đa: `15 Buff / 15 Debuff`).
     - **0% path** nào từ Depth 2 trở đi có node 0 Debuff.
   - Giữ nguyên toàn bộ ràng buộc an toàn hiện có:
     - Lọc DP `minIncoming >= cap` (không xuất hiện mod chắc chắn `+0`).
     - Chặn bộ ba cấm `FORBIDDEN_NODE_TRIPLE` (`D04 + D05 + D12`) trong cùng 1 node.
     - Vượt qua `validModifiers(node.depth, node.modifiers)` ở 100% node.
     - Fallback an toàn: nếu pool 1 phía (Buff hoặc Debuff) bị cạn do cap ở tầng sâu, lấy tối đa số lượng khả dụng trong pool đó mà vẫn ưu tiên giữ ít nhất 1 Debuff trên mọi node Depth 2+ (chỉ rơi về phía còn lại khi toàn bộ 12 Debuff đã chạm cap trên mọi path vào node).
3. **Cập nhật hiển thị trên Expedition Tree UI (`src/ui/DungeonExpeditionUi.ts` & `src/i18n.ts`):**
   - Trên thẻ từng node của cây, thay nhãn chung `"N hiệu ứng"` bằng badge tách rõ **Buff / Debuff** (VD: `+1 / -1` hoặc `+2 / -2`, Depth 1 giữ `+1 Lợi`), màu phân biệt rõ (xanh/vàng cho Buff, đỏ/hồng cho Debuff) để người chơi nhìn cây là phân biệt ngay nhánh **An toàn** vs **Mạo hiểm** trên cả mobile và desktop.
   - Trong khung Preview bên cạnh / modal mobile, hiển thị nhãn mức rủi ro của node (*Khởi đầu* / *Cân bằng* / *Mạo hiểm* / *Cao trào*) qua i18n `vi` & `en`.
   - Không đổi cấu trúc lưu `ExpeditionRunState` hay phá hỏng save đang dở (các node đã lưu vẫn đọc bình thường từ `node.modifiers`).

### 3.3. Checklist thực hiện `M1`
- [x] Cập nhật `EXPEDITION_TIERS` / metadata tier trong `src/game/config/dungeonExpedition.ts` (khai báo profile Safe/Risky hoặc `buffs`/`debuffs` rõ ràng thay vì `buffProb` độc lập).
- [x] Cập nhật `rollNodeModifiers` & `rollTreeModifiers` trong `src/game/dungeon/expeditionModifiers.ts` (Depth 1 = 3 Buff khác nhau; Depth 2 = `1B+1D`; Depth 3..8 = bắt buộc có cả `1B+1D` và `2B+2D`; Depth 9 = `1B+2D`; giữ DP `+0` filter & forbidden triple).
- [x] Cập nhật `src/ui/DungeonExpeditionUi.ts`, `src/ui/dungeonP5.css` và `src/i18n.ts` (`vi` + `en`) để hiển thị badge `+B / -D` trực quan và nhãn mức rủi ro trong preview.
- [x] Cập nhật & bổ sung test core logic trong `tests/dungeon-expedition-tree.test.mjs`: kiểm tra 250+ seed rằng 100% node Depth 2+ có `>= 1` Debuff, 100% tầng Depth 3..8 có cả node An toàn & Mạo hiểm, mọi path 1→9 đều có `>= 9` Debuff và `>= 9` Buff, vẫn PASS `validModifiers` & DP `+0` filter & deterministic.
- [x] Chạy `npm run typecheck`, `npm test`, `npm run build` đều PASS; deploy & bàn giao playtest cho User.

### 3.4. Checklist Playtest `M1` (dành cho User sau khi hoàn tất code)
1. Mở **Expedition Tree** (mới hoặc bấm tạo run mới) trên Desktop và Mobile:
   - Kiểm tra **Depth 1**: cả 3 node đều có `+1` Buff khác nhau (không Debuff).
   - Kiểm tra **Depth 2**: tất cả node đều là `+1 / -1` (1 Buff + 1 Debuff).
   - Kiểm tra **Depth 3–8**: mỗi tầng đều có lựa chọn **An toàn (`+1 / -1`)** và **Mạo hiểm (`+2 / -2`)**, không có node nào chỉ có Buff mà không có Debuff.
   - Kiểm tra **Depth 9 (`d9-0`)**: có `+1 / -2` (1 Buff + 2 Debuff).
2. Bấm vào từng node xem Preview: danh sách Buff/Debuff hiển thị đúng, tách màu rõ ràng, không tràn chữ hay vỡ layout trên màn hình dọc mobile.
3. Chơi thử 2–3 tầng đi theo nhánh An toàn vs Mạo hiểm để cảm nhận sự khác biệt rõ rệt về áp lực và phần thưởng.
