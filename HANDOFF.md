# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Thực hiện initiative **`skill-tree-rework`**: mở rộng & cân bằng toàn diện hệ thống Skill/Support Combo kiểu PoE (nâng cấp được Support Lv1..5, +6 Support biến hình/combo, +4 Active mới) và cân bằng **Expedition Tree** (chặn path thuần Buff, đánh đổi Buff/Debuff đan xen) theo lộ trình `M1..M4`.

## CURRENT — `skill-tree-rework` (`M3 IMPLEMENTED — AWAITING USER PLAYTEST`) · 2026-12-03

- **Source of Truth của initiative:** [docs/skill-tree-rework/PLAN.md](docs/skill-tree-rework/PLAN.md).
- **Hoàn thành & User nghiệm thu (`2026-12-03`):**
  - `hd2d-redesign` (`H-P1..H-P7`): `DONE / ACCEPTED`.
  - Solid Enemy Occlusion (`ee5dc25`) + Combat Speed & A1 Nerf (`PLAYER_SPEED = 120`, `A1: 58 dmg / 0.60s / 2.4D / 104°`, `1b7af9d`): `DONE`.
  - **`M1` — Expedition Tree Risk–Reward (`b1caa51`):** `DONE / ACCEPTED`.
  - **`M2` — Support Upgrades Lv1..5 & Shard Economy (`eef93c3`):** `DONE / ACCEPTED`.
- **Trạng thái `M3` (Hệ thống Combo kiểu PoE & +6 Hỗ trợ biến hình mới `P10..P15`):**
  - Đã cài đặt 10 agent skill 3D VFX / Shader / Blender vào `.agents/skills/`.
  - Đã hoàn tất triển khai `P10..P15` (`Lv1..5`), 3 hệ trạng thái & combo dùng chung (**Ấn Nứt / Fracture**, **Hàn Băng → Vỡ Băng / Chill → Shatter**, **Sốc Điện + Khuếch Đại / Shock + Conduct**), 3D VFX (nổ Ấn Nứt hổ phách-đỏ, mask tinh thể `frost` 6 cánh Vỡ Băng cyan, tia Sét Cộng Hưởng gấp khúc phân nhánh 30 Hz, dấu tách Fork & đảo chiều Return), 6 glyph SVG `#p10..#p15`, UI/i18n (`vi` + `en`), tương thích ngược save 4-support cũ (`expeditionProfile.ts` + `rewards.ts`) và `tests/dungeon-m3-combos.test.mjs`.
  - Kiểm tra kỹ thuật: `npm run typecheck` PASS, `npm test` **273/273 PASS**, `npm run build` PASS.
  - **Playtest Scope & Links:**
    - Local dev: `http://localhost:5173/a-new-game/` · GitHub Pages: `https://gizgity.github.io/a-new-game/`.
    - Kiểm thử trên cả Desktop & Mobile: (1) Run mới thấy `P10/P13` trong Draft và `P11/P12/P14/P15` trong Cửa hàng Mở khóa (tổng 13 mục); (2) `A2 + P10/P11/P12` (Fork tách 2 tia chữ V, Return quay ngược, Nova bắn 360°); (3) `Main + P13` tích ấn rồi thả `A5/A6/A8` kích nổ AoE hổ phách-đỏ; (4) `P14` làm chậm & nổ Vỡ Băng tinh thể cyan; (5) `P15 + A6/A8` gây Sốc Điện & phóng tia sét tím-trắng phân nhánh.

## NEXT ACTION
Chờ User playtest & duyệt **`M3`** (hoặc yêu cầu tinh chỉnh số liệu/VFX). Sau khi User duyệt `M3`, chuyển trạng thái `M3 -> DONE` và lập kế hoạch chi tiết cho **`M4`** (+4 Active Skills `A9..A12` + 3D VFX + Full Balance Pass).
