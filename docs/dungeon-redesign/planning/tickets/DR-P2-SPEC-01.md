# DR-P2-SPEC-01 — Cụ thể hóa bầy, AI và affix trong K-E

Parent milestone: DR-P2
Kind: SPEC
Status: DONE
Revision: 2
Session assignment: `$dungeon-planning next`, 2026-11-22
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §1–2 và E01–E02/E05.
Lock binding: NOT_LOCKED
Design card: [DR-P2-SPEC-01](../../../combat-v2/tasks/DR-P2-SPEC-01.md)

## Intent và scope

Hiện trạng: P1 đã đóng băng bầy/vị trí. R07 có vai trò và nhịp nhưng chưa định nghĩa đủ phân xử khi nhiều threat cùng tick.
Outcome: Chốt thứ tự state/đòn cho bốn vai trò, sáu affix, roster/rarity, aggro/leash và nhánh Volatile tự nổ trong tiến độ.
IN: Cụ thể hóa bầy, AI và affix trong K-E.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-PLAN-01](DR-P2-PLAN-01.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Audit roster, world và queries. Lập bảng mỗi role (HP/damage/stat cap, geometry, windup/commit/cancel/recovery), active/passive affix, tổ hợp hợp lệ, nguồn random và tie. Chốt bán kính + điểm đo lan, khái niệm vùng giao tranh và merge, phép chờ budget, đường quay về/APIs và priority Volatile chết đúng deadline. Lập phép kiểm route khi Volatile tự hủy bằng roster K-W thật, kiểm không đổi digest cũ và không đổi charge. Tách thông số baseline khỏi chi tiết candidate; cập nhật S2 §1–2 trước khi chuyển.
Output dự kiến: Bản rev tiếp theo của S2 và phụ lục vector reproducible; output cho SPEC-02, CONCEPT-01 và CODE-01.

## Visual, UI và môi trường

NONE; lượt đặc tả hình học/state, nguồn visual review thuộc CONCEPT-01.

## Acceptance và evidence

- [x] [Vector và expected trace](../evidence/DR-P2-SPEC-01/README.md) gồm white/blue/amber và blue escorts, ngân sách hai bầy, góc/tường, chết leader và leash. Active cue có geometry/tick và tie contact/cancel. Hai world K-W thật đạt ngưỡng tuyến chính với candidate. Phép kiểm ghi nguồn của từng fixture và giới hạn tái hiện.
- [x] S2 rev2 và evidence ghi seed, revision, source, input và kết quả theo Plan §4. Digest seed 808 khớp P1 review. Các đề xuất ở §1–2 và phân loại terminal ở §3 còn chờ khóa P2.

## Readiness và bàn giao

Design-only. P2-SPEC-01-G1 đã đóng ở mức đặc tả. SPEC-02 nhận phân loại clear và kill để làm transaction tiến độ/bình.
Technical: PASS cho hồ sơ và vector. Visual và user playtest P2 chưa kiểm.
NEXT ACTION: Thực hiện DR-P2-SPEC-02 ở lượt next kế.
