# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Thực hiện initiative **`skill-tree-rework`**: mở rộng & cân bằng toàn diện hệ thống Skill/Support Combo kiểu PoE (nâng cấp được Support Lv1..5, +6 Support biến hình/combo, +4 Active mới) và cân bằng **Expedition Tree** (chặn path thuần Buff, đánh đổi Buff/Debuff đan xen) theo lộ trình `M1..M4`.

## CURRENT — `skill-tree-rework` (`M1 IMPLEMENTED — AWAITING USER PLAYTEST`) · 2026-12-03

- **Source of Truth của initiative:** [docs/skill-tree-rework/PLAN.md](docs/skill-tree-rework/PLAN.md).
- **Hoàn thành trước đó (`2026-12-03`):**
  - `hd2d-redesign` (`H-P1..H-P7`): `DONE / ACCEPTED`.
  - Solid Enemy Occlusion (`ee5dc25`) + Combat Speed & A1 Nerf (`PLAYER_SPEED = 120`, `A1: 58 dmg / 0.60s / 2.4D / 104°`, giữ nguyên `A2`, `1b7af9d`): `DONE`.
  - Đã cài đủ 6 skill thiết kế & cân bằng vào `.agents/skills/`: `balance-check`, `rpg`, `game-balance-analysis`, `design-system`, `roguelike`, `game-feel`.
- **Trạng thái `M1` (Expedition Tree Risk–Reward — chờ User playtest nghiệm thu):**
  - Đã triển khai hoàn chỉnh `M1` (User approved `2026-12-03`): Depth 1 = 3 Buff khác nhau (`1B+0D`); Depth 2 = `1B+1D`; Depth 3..8 = bắt buộc có cả An toàn (`1B+1D`) và Mạo hiểm (`2B+2D`); Depth 9 = Cao trào (`1B+2D`). Mọi path 1→9 đều có `9..15` Buff và `9..15` Debuff (0% path né Debuff).
  - Đã thêm badge màu `+B / -D` trên từng node cây và nhãn mức rủi ro (*Khởi đầu / Cân bằng / Mạo hiểm / Cao trào*) trong Preview (`vi` & `en`).
  - Kiểm tự động PASS: `npm run typecheck`, `npm test` (**263/263 PASS**, bao gồm kiểm tra DAG 250 seed), `npm run build`.
  - Dev server: `http://localhost:5173/a-new-game/` · GitHub Pages: `https://gizgity.github.io/a-new-game/`.

## NEXT ACTION
User playtest `M1` (tạo run mới trên Expedition Tree, kiểm tra phân bổ `+1`, `+1 / -1`, `+2 / -2`, `+1 / -2` và preview mobile/desktop); sau khi User nghiệm thu `M1`, lập đặc tả chi tiết và xin duyệt **`M2` (Nâng cấp Hỗ trợ Lv1..5 & Kinh tế Shard)**.
