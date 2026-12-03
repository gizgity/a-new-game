# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Thực hiện initiative **`skill-tree-rework`**: mở rộng & cân bằng toàn diện hệ thống Skill/Support Combo kiểu PoE (nâng cấp được Support Lv1..5, +6 Support biến hình/combo, +4 Active mới) và cân bằng **Expedition Tree** (chặn path thuần Buff, đánh đổi Buff/Debuff đan xen) theo lộ trình `M1..M4`.

## CURRENT — `skill-tree-rework` (`M4 IMPLEMENTED — AWAITING USER PLAYTEST`) · 2026-12-03

- **Source of Truth của initiative:** [docs/skill-tree-rework/PLAN.md](docs/skill-tree-rework/PLAN.md).
- **Hoàn thành & User nghiệm thu (`2026-12-03`):**
  - `hd2d-redesign` (`H-P1..H-P7`): `DONE / ACCEPTED`.
  - Solid Enemy Occlusion (`ee5dc25`) + Combat Speed & A1 Nerf (`PLAYER_SPEED = 120`, `A1: 58 dmg / 0.60s / 2.4D / 104°`, `1b7af9d`): `DONE`.
  - **`M1` — Expedition Tree Risk–Reward (`b1caa51`):** `DONE / ACCEPTED`.
  - **`M2` — Support Upgrades Lv1..5 & Shard Economy (`eef93c3`):** `DONE / ACCEPTED`.
  - **`M3` — PoE Combo System & +6 Supports `P10..P15` (`b45e4d8`):** `DONE / ACCEPTED`.
- **Trạng thái `M4` (+4 Active Skills `A9..A12`, Skill-Driven 3D VFX & Full Balance Pass):**
  - Đã triển khai đủ 4 kỹ năng chủ động mới: **`A9 Lưỡi xoáy`** (Chính — channel xoay 360° di chuyển 75% tốc), **`A10 Cầu lôi`** (Chính — cầu sét bay chậm xuyên quái, phóng xung sét `1.8D` mỗi `0.25s`, phối `P11` quay ngược), **`A11 Nguyền lây lan`** (Phụ — vòng nguyền `+20%..+32%` dmg nhận + DoT, lây lan `3.0D` khi hạ gục, tổng cap `Shock + Hex <= +55%`), **`A12 Lôi ấn bẫy`** (Phụ — đặt tối đa 2 bẫy, cột sét giáng xuống + 4 tia sét tỏa + Sốc Điện `+15%` + kích nổ Ấn Nứt + nguồn `Conduct`).
  - Đã dựng 3D VFX theo chuẩn `lightning-energy-skill-vfx` & `create-game-vfx` (`ThreeSkillVfx.ts`, `p2SkillVfx.ts`, `ThreeCombatOverlay.ts`), 4 SVG glyph `#a9..#a12`, audio cues, Unlock Catalog (`17` mục / `700` MP), UI/i18n (`vi` + `en`) và `tests/dungeon-m4-skills.test.mjs`.
  - **Full Balance Pass (`12 Active × 15 Support`):** thu hẹp chênh lệch DPS cơ bản giữa 6 Main từ `2.5× → 1.65×` (`A2: 75→64`, `A3: 60→84`, `A4: 16→14`, `A9: 30→26`, `A11 DoT: 18..36→14..29`, `A12: 165→180`).
  - Kiểm tra kỹ thuật: `npm run typecheck` PASS, `npm test` **277/277 PASS**, `npm run build` PASS.
  - **Playtest Scope & Links:**
    - Local dev: `http://localhost:5173/a-new-game/` · GitHub Pages: `https://gizgity.github.io/a-new-game/`.
    - Kiểm thử trên cả Desktop & Mobile: (1) Cửa hàng Mở khóa đủ 17 mục; (2) `A9 Lưỡi xoáy` giữ nút vừa di chuyển vừa xoay chém 360°; (3) `A10 Cầu lôi` (+ `P11 Hồi đạn`) cầu sét churn giật sét liên tục 2 lượt đi/về; (4) `A11 Nguyền lây lan` ấn chú tím-đỏ & tia nguyền lây lan khi giết quái; (5) `A12 Lôi ấn bẫy` đặt 2 bẫy, cột sét giáng xuống + 4 tia sét gấp khúc tỏa ra; (6) cảm nhận cân bằng mới giữa 6 chiêu Chính (`A1..A4, A9, A10`).

## NEXT ACTION
Chờ User playtest & duyệt **`M4`** để chốt toàn bộ initiative **`skill-tree-rework`** (`M1..M4 DONE`) hoặc tinh chỉnh thêm theo phản hồi thực tế.
