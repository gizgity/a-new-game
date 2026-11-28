# DR-P5-SPEC-03 — Bằng chứng mô phỏng Lực chiến ẩn & Cân bằng Late-game

Ngày chạy: 2026-11-28 · Spec: [K-X rev4 §4.3](../../specs/DR-P5_EXPEDITION.md#43-tính-lực-chiến-ẩn-và-cân-bằng-quy-mô-quáiboss-late-game-hoàn-thiện-ở-spec-03) · Ticket: [DR-P5-SPEC-03](../../tickets/DR-P5-SPEC-03.md) · Card A-H2: [DR-P5-SPEC-03](../../../../combat-v2/tasks/DR-P5-SPEC-03.md).

## 1. Mục tiêu kiểm chứng
Xác minh công thức `computeCombatPower` và `computeAdaptivePowerScale` trên 14 kịch bản thực tế trải từ người chơi mới (`A0`, 0/9 unlock, nấc 1) đến build full-unlock late-game (`A0/A2/A4`, 9/9 unlock, nấc 9):
1. **Không phạt early-game & build trung bình:** mọi kịch bản có `powerRatio <= 1.20` giữ nguyên `monsterHp = 1.00`, `bossHp = 1.00`, `damage = 1.00`.
2. **Kéo kịp late-game full-unlock:** khi vượt ngưỡng 1.20, HP Quái/Boss và Damage tăng mượt theo độ dốc giảm chấn (`0.45 / 0.55 / 0.20`) và chạm trần an toàn (`1.65 / 1.85 / 1.30`).
3. **Đơn điệu có lợi cho người chơi (không rubber-banding 100%):** nâng cấp ô kỹ năng hoặc lấy thêm buff luôn giúp tốc độ diệt quái/Boss nhanh hơn trước khi nâng.
4. **Bảo toàn bất biến K-B & P1–P4:** chỉ nhân `hp`/`damage` trong `scaleDungeonEnemy` (tham số tùy chọn mặc định `1`), không chạm windup/tốc đạn/bán kính đòn Boss.

## 2. Bảng kết quả 14 kịch bản tĩnh (`P-01..P-14`)

| Mã | Hồ sơ kiểm | Nấc | Asc | Unlocks | Power | Expected | Ratio | Monster HP | Boss HP | Damage | Kết luận |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P-01 | Newbie A0 (`A1` Lv1 + `P4`, `A5` Lv1) | 1 | A0 | 0/9 | 100 | 130 | 0.77 | `×1.00` | `×1.00` | `×1.00` | PASS (không phạt) |
| P-02 | Newbie A0 (`A2` Lv1 + `P7`, `A7` Lv1) | 1 | A0 | 0/9 | 156 | 130 | 1.20 | `×1.00` | `×1.00` | `×1.00` | PASS (biên cushion) |
| P-03 | Early A0 (`A1` Lv2, `A5`/`A7` Lv1, +12% DMG) | 3 | A0 | 0/9 | 186 | 195 | 0.95 | `×1.00` | `×1.00` | `×1.00` | PASS (không phạt) |
| P-04 | Mid A0 trung bình (3/9 unlock, `A2` Lv2) | 5 | A0 | 3/9 | 335 | 280 | 1.20 | `×1.00` | `×1.00` | `×1.00` | PASS (không phạt) |
| P-05 | Mid A1 mạnh (5/9 unlock, `A2` Lv3 + `P5/P7/P9`) | 5 | A1 | 5/9 | 557 | 297 | 1.88 | `×1.31` | `×1.37` | `×1.14` | PASS (kéo nhẹ) |
| P-06 | Late D7 A0 0/9 trung bình (`A1` Lv3) | 7 | A0 | 0/9 | 386 | 385 | 1.00 | `×1.00` | `×1.00` | `×1.00` | PASS (không phạt) |
| P-07 | Late D7 A2 9/9 mạnh (`A2` Lv4 + `A8` + `A5`) | 7 | A2 | 9/9 | 993 | 431 | 2.30 | `×1.50` | `×1.61` | `×1.22` | PASS (theo kịp) |
| P-08 | Final D9 A0 0/9 lượt đầu (`A2` Lv4) | 9 | A0 | 0/9 | 614 | 510 | 1.20 | `×1.00` | `×1.00` | `×1.00` | PASS (không phạt) |
| P-09 | Final D9 A0 9/9 full build (`A2` Lv5 + `A8/A5`) | 9 | A0 | 9/9 | 1587 | 510 | 3.11 | `×1.65` | `×1.85` | `×1.30` | PASS (chạm trần) |
| P-10 | Final D9 A2 9/9 full build (`A2` Lv5 + `A8/A7`) | 9 | A2 | 9/9 | 1889 | 571 | 3.31 | `×1.65` | `×1.85` | `×1.30` | PASS (chạm trần) |
| P-11 | Final D9 A4 9/9 Beam build (`A4` Lv5 + `A8/A6`) | 9 | A4 | 9/9 | 1075 | 632 | 1.70 | `×1.23` | `×1.27` | `×1.10` | PASS (kéo vừa) |
| P-12 | Final D9 A4 9/9 GOD build (max cap mọi buff) | 9 | A4 | 9/9 | 2398 | 632 | 3.79 | `×1.65` | `×1.85` | `×1.30` | PASS (chạm trần) |
| P-13 | Early D1 A4 9/9 starter (`A2` Lv1 + `P5`, `A8` Lv1) | 1 | A4 | 9/9 | 171 | 161 | 1.06 | `×1.00` | `×1.00` | `×1.00` | PASS (không phạt đầu run) |
| P-14 | Kiểm đơn điệu D9 A2 (`A2` Lv4 so với P-10 Lv5) | 9 | A2 | 9/9 | 1520 | 571 | 2.66 | `×1.65` | `×1.80` | `×1.29` | PASS (lên Lv5: Power +24,3%, Boss HP chỉ +2,8%) |

## 3. Kiểm tra bất biến bàn giao cho CODE
- **Deterministic & Reload-safe:** chốt 1 lần tại `entrySnapshot` khi confirm node; không đổi giữa map.
- **Tương thích ngược P1–P4:** `scaleDungeonEnemy` thêm tham số tùy chọn thứ 6 `adaptive = { hp: 1, damage: 1 }` nên mọi call site cũ giữ bit-identical.
- **K-B legality:** không sửa timing, windup, projectile speed, projectile count hay area radius của Boss.
- **Giới hạn:** đây là mô phỏng tĩnh design-only; cảm giác thực tế độ khó late-game cần tinh chỉnh hệ số (nếu cần) qua user playtest ở `DR-P5-VERIFY-01` sau khi triển khai full-loop.
