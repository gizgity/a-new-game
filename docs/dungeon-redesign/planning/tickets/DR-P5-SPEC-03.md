# DR-P5-SPEC-03 — Tính Lực chiến ẩn & Cân bằng quy mô Quái/Boss Late-game

Parent milestone: DR-P5
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: /dungeon-planning next (2026-11-28)
Source: Yêu cầu trực tiếp của người dùng ngày 2026-11-28 (*“t muốn thêm 1 mục tính lực chiến, có thể k cần show ra, nhưng phải có tính, để cân bằng game, khi nhân vật về late game đã unlock đủ, và trở nên quá mạnh, boss và quái cũng cần phải theo kịp để game k trở nên quá đơn giản và chán”*), [K-X rev4](../specs/DR-P5_EXPEDITION.md), [K-A rev1](../specs/DR-P3_RESOLUTION.md), [K-B rev7 §4](../specs/DR-P4_BOSSES.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P5-SPEC-03](../../../combat-v2/tasks/DR-P5-SPEC-03.md)

## Intent và scope
- **Vấn đề / before:** Hệ số quái/Boss hiện chỉ nhân theo `depth` (1..9), `ascension` (0..4) và modifier `D01/D02`. Khi người chơi đã mở đủ 9/9 mục unlock, nâng cấp ô cao, ghép đủ support synergy và tích lũy nhiều buff `B01–B10` ở cuối cây (late-game), sát thương & khả năng sống của Player vượt xa đường chuẩn khiến quái/Boss bị tan chảy quá nhanh và trận đấu mất thử thách.
- **Outcome / after:** Bổ sung hợp đồng tính **Lực chiến ẩn (`CombatPowerRating`)** và **Hệ số bù quy mô Quái/Boss late-game (`AdaptivePowerScale`)** vào K-X rev4, kèm bộ vector tĩnh & bảng mô phỏng so sánh (early 0/9 unlock, mid 5/9 unlock, late full 9/9 unlock + build mạnh) chứng minh: (1) không phạt người chơi yếu/đầu game, (2) nâng đồ/unlock vẫn cảm thấy mạnh lên rõ rệt (không triệt tiêu 100% tăng trưởng), (3) khi sức mạnh vượt ngưỡng late-game, HP và sát thương Quái/Boss tăng có kiểm soát (có trần cap), và (4) không phá bất biến cửa né K-B (không rút windup, không tăng tốc đạn/vùng nổ vượt cap).
- **IN:** công thức deterministic `computeCombatPower(build, resolvedNodeStats, catalogUnlockCount)` (không cần hiển thị lên UI, trừ chẩn đoán/test), đường chuẩn `expectedPower(depth, ascension)`, hàm tính `adaptiveEnemyScale` (chỉ kéo lên khi `powerRatio > threshold`, có độ dốc giảm chấn & trần cap riêng cho HP/Damage quái thường và Boss), tích hợp vào `entrySnapshot` (chốt 1 lần lúc vào node, không thay đổi giữa map), và hợp đồng mở rộng tương thích ngược cho `scaleDungeonEnemy`.
- **OUT:** không thay đổi UI `DR-P5-UI-T01` rev1 đã duyệt (không bắt buộc hiển thị số lực chiến lên UI), không sửa code game trong ticket SPEC này, không phá hành vi P1–P4 khi không truyền hệ số lực chiến.

## Dependencies và thứ tự
- **Spec dependencies:** `DR-P5-SPEC-01` (22 mod), `DR-P5-SPEC-02` (catalog unlock 9 mục, `entrySnapshot`).
- **Artifact/task dependencies:** `DR-P5-SPEC-02`.
- **Output artifacts dự kiến:** cập nhật [K-X rev4](../specs/DR-P5_EXPEDITION.md) (mục Lực chiến & Adaptive Scaling + đóng `G-P5-04`/`G-P5-05`), hồ sơ mô phỏng/vector tĩnh `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-03/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-SPEC-03.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5_LOCK.json`, `DR-P5-CODE-01`, `DR-P5-CODE-02`, `DR-P5-CODE-04`, `DR-P5-VERIFY-01`.

## Việc cần làm cụ thể
1. Chốt công thức deterministic tính **Lực chiến (`CombatPower`)** từ trạng thái thật lúc chốt `entrySnapshot`:
   - Thành phần Tấn công: DPS hiệu dụng từ ô Chính (level multiplier, damage/rate/projectiles/pierce/chain/echo/area) + đóng góp từ 2 ô Phụ (level, CD, burst/field/totem).
   - Thành phần Sinh tồn: `maxHP` sau `B05`, shield hiệu dụng (`A7`), bình hồi (`B07/B08/D09/D10`), tốc chạy (`B06`).
   - Thành phần Tiến độ mở khóa: hệ số/trọng số chiều sâu catalog (`unlocks.length / 9`) hoặc phản ánh tự nhiên qua synergy build mở khóa.
2. Chốt đường chuẩn `expectedPower(depth, ascension)` và hàm bù `adaptiveScale` (chỉ kích hoạt khi vượt ngưỡng, hệ số giảm chấn `< 1` để người chơi vẫn cảm thấy build mạnh hơn, trần cap an toàn cho HP và Damage của quái thường & Boss).
3. Chốt quy tắc snapshot & bất biến: tính 1 lần duy nhất tại thời điểm confirm node (`entrySnapshot.powerRating`, `entrySnapshot.adaptiveScale`), giữ bất biến suốt map và qua reload; tuyệt đối không thay đổi windup/projectile speed/area radius để giữ nguyên 100% cửa né K-B.
4. Chạy script mô phỏng tĩnh kiểm ≥12 kịch bản (newbie A0 0/9 → full-unlock A0/A2/A4 build siêu mạnh) và lưu báo cáo vào `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-03/README.md`.

## Visual/audio/UI bindings
N/A — tính toán nội bộ phục vụ cân bằng, không yêu cầu hiển thị lên UI (giữ nguyên `DR-P5-UI-T01` rev1 đã duyệt).

## Acceptance và evidence
- [x] AC1: Công thức `CombatPower` và `AdaptivePowerScale` hoàn toàn deterministic, dùng số hữu hạn có quy tắc làm tròn rõ ràng, chốt trong `entrySnapshot`.
- [x] AC2: Có bảng mô phỏng tĩnh ≥12 kịch bản (14 kịch bản `P-01..P-14`) chứng minh early-game/build trung bình có hệ số `= 1.00` (không phạt), late-game full-unlock build mạnh được kéo HP/Damage quái & Boss hợp lý trong ngưỡng cap, và nâng cấp vẫn tăng hiệu quả thực (không rubber-banding 100%).
- [x] AC3: Không vi phạm bất biến K-B (không đổi timing/windup/tốc đạn/bán kính đòn Boss) và tương thích ngược `scaleDungeonEnemy` cho P1–P4.

## Readiness và approval
- **Blocking TBD:** Đã đóng `G-P5-05` trong K-X rev4.
- **Milestone lock status:** NOT_LOCKED (sẵn sàng `audit_planning` → `DR-P5_LOCK.json` rev1).
- **Execution authorized:** YES (design-only theo `/dungeon-planning next`, 2026-11-28).

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: [K-X rev4 §4.3](../specs/DR-P5_EXPEDITION.md#43-tính-lực-chiến-ẩn-và-cân-bằng-quy-mô-quáiboss-late-game-hoàn-thiện-ở-spec-03) · [Evidence 14 kịch bản](../evidence/DR-P5-SPEC-03/README.md) · [Card A-H2](../../../combat-v2/tasks/DR-P5-SPEC-03.md). Chưa commit.
- Technical / visual / user playtest: Technical PASS (14/14 kịch bản tĩnh PASS) · Visual: N/A · Playtest: NOT CHECKED (chuyển `DR-P5-VERIFY-01`).
- NEXT ACTION: Chạy `/dungeon-planning next` → `audit_planning` của DR-P5.
