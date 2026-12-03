# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Hoàn tất initiative **`skill-tree-rework`** (`M1..M4`): mở rộng & cân bằng toàn diện hệ thống Skill/Support Combo kiểu PoE (nâng cấp Support `Lv1..5`, +6 Support biến hình/combo, +4 Active mới, Channeling đứng yên tăng lực `A4/A9`, 3D VFX) và cân bằng **Expedition Tree** (Buff/Debuff đan xen theo mô hình Risk–Reward).

## CURRENT — `skill-tree-rework` (`DONE / ACCEPTED`) · 2026-12-03

- **Source of Truth của initiative:** [docs/skill-tree-rework/PLAN.md](docs/skill-tree-rework/PLAN.md).
- **Hoàn thành & User nghiệm thu (`2026-12-03`):**
  - `hd2d-redesign` (`H-P1..H-P7`): `DONE / ACCEPTED`.
  - Solid Enemy Occlusion (`ee5dc25`) + Combat Speed & A1 Nerf (`PLAYER_SPEED = 120`, `A1: 58 dmg / 0.60s / 2.4D / 104°`, `1b7af9d`): `DONE`.
  - **`M1` — Expedition Tree Risk–Reward (`b1caa51`):** `DONE / ACCEPTED` — chặn path thuần Buff từ Depth 2+, đánh đổi Cân bằng (`1B+1D`) vs Mạo hiểm (`2B+2D`), badge `+B/-D`.
  - **`M2` — Support Upgrades Lv1..5 & Shard Economy (`eef93c3`):** `DONE / ACCEPTED` — Support lên cấp `Lv1..5` + giảm penalty, `+1` shard giữa tầng & `+1` shard Boss node Mạo hiểm, hoàn trả salvage chống exploit.
  - **`M3` — PoE Combo System & +6 Supports `P10..P15` (`b45e4d8`):** `DONE / ACCEPTED` — 3 trạng thái tương tác (**Ấn Nứt / Fracture**, **Hàn Băng → Vỡ Băng / Chill → Shatter**, **Sốc Điện + Khuếch Đại / Shock + Conduct**), 6 Support mới (`P10..P15`, `Lv1..5`), 3D VFX + 6 SVG glyphs + tương thích ngược save cũ.
  - **`M4` — +4 Active Skills `A9..A12`, Stationary Channeling `A4/A9` & Full Balance Pass (`3b1f12f`, `df81c9c`):** `DONE / ACCEPTED` (`"duyệt"`) — `A9 Lưỡi xoáy`, `A10 Cầu lôi`, `A11 Nguyền lây lan`, `A12 Lôi ấn bẫy` (tổng `12 Active × 15 Support`, `17` mục mở khóa / `700` MP), Channeling đứng yên `1.0× → 1.8×` MAX cho `A4` & `A9`, 3D VFX theo agent skill, Full Balance Pass (`277/277` tests PASS, deploy `#47077438374`).
- **Live URLs:**
  - Local dev server: `http://localhost:5173/a-new-game/` (LAN: `http://192.168.1.9:5173/a-new-game/`).
  - GitHub Pages: `https://gizgity.github.io/a-new-game/`.

## NEXT ACTION
Chờ User giao mục tiêu/initiative tiếp theo.
