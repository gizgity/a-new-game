# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Thực hiện initiative **`skill-tree-rework`**: mở rộng & cân bằng toàn diện hệ thống Skill/Support Combo kiểu PoE (nâng cấp được Support Lv1..5, +6 Support biến hình/combo, +4 Active mới) và cân bằng **Expedition Tree** (chặn path thuần Buff, đánh đổi Buff/Debuff đan xen) theo lộ trình `M1..M4`.

## CURRENT — `skill-tree-rework` (`M2 IMPLEMENTED — AWAITING USER PLAYTEST`) · 2026-12-03

- **Source of Truth của initiative:** [docs/skill-tree-rework/PLAN.md](docs/skill-tree-rework/PLAN.md).
- **Hoàn thành & User nghiệm thu (`2026-12-03`):**
  - `hd2d-redesign` (`H-P1..H-P7`): `DONE / ACCEPTED`.
  - Solid Enemy Occlusion (`ee5dc25`) + Combat Speed & A1 Nerf (`PLAYER_SPEED = 120`, `A1: 58 dmg / 0.60s / 2.4D / 104°`, `1b7af9d`): `DONE`.
  - **`M1` — Expedition Tree Risk–Reward (`b1caa51`):** `DONE / ACCEPTED`.
- **Trạng thái `M2` (Nâng cấp Hỗ trợ `Lv1..5` & Kinh tế Shard — chờ User playtest nghiệm thu):**
  - Đã triển khai hoàn chỉnh `M2` (User approved `2026-12-03`): Support nâng được `Lv1..Lv5` (`[1,2,4,6]` mảnh), bảng scale PoE giảm penalty & tăng hiệu ứng cho `P1..P9` (kể cả `P5` echoDamage `40%→65%`), hoàn trả phân giải chống exploit (`2/3/4/6/9`), `+1` Shard khi nhận thưởng giữa tầng, `+1` Shard thưởng Boss trên node Mạo hiểm (`2B+2D`), tương thích ngược save cũ không có `copy.level`.
  - UI `DungeonP3Panel` hiển thị `Lv.N` trên socket/picker/túi, cho phép nâng cấp trực tiếp ngay khi bấm Support đang lắp hoặc trong tab Nâng cấp (kèm preview diff chỉ số thực tế).
  - Kiểm tự động PASS: `npm run typecheck`, `npm test` (**265/265 PASS**), `npm run build`.
  - Dev server: `http://localhost:5173/a-new-game/` · GitHub Pages: `https://gizgity.github.io/a-new-game/`.

## NEXT ACTION
User playtest `M2` (nâng cấp Support trực tiếp từ socket & từ tab Nâng cấp, kiểm tra thưởng `+1` mảnh giữa tầng & `+1` mảnh Boss Mạo hiểm, hoàn trả phân giải); sau khi User nghiệm thu `M2`, lập đặc tả chi tiết và xin duyệt **`M3` (Hệ thống Combo PoE & +6 Support biến hình mới)**.
