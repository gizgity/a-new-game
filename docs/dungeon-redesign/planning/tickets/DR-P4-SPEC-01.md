# DR-P4-SPEC-01 — Đặc tả các đòn của roster

Parent milestone: DR-P4
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: “next” · 2026-11-25, tiếp theo lượt dungeon-planning đã mở DR-P4.
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev2 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08) / [C09](../../DESIGN_CHECKLIST.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-SPEC-01.md)

## Phạm vi

Hiện trạng. R08 xác định bộ đòn và phần lớn nhịp, còn thiếu hình học hoặc deadline ở quạt, nhiều lane, nhiều ấn và final.

Đích. Khóa đầu vào cho concept và runtime bằng một bảng pattern có thể dựng lại cue và xét hit từ cùng snapshot. Phạm vi design-only, giữ luật đã duyệt. Source cụ thể ở dưới, output cập nhật K-B cùng evidence theo ca. Dependency nội bộ [DR-P4-PLAN-01](DR-P4-PLAN-01.md).

## Việc và đầu ra

- Dùng [R08](../../REVIEW_V1.md#r08), [K-B §2](../specs/DR-P4_BOSSES.md#2-roster-pattern-và-thời-gian), [Warden đã khóa](../specs/DR-P2_SLICE.md#22-trạng-thái-đòn-và-admission-vào-batch), [K-A](../specs/DR-P3_RESOLUTION.md) và [hình học đang có](../../../../src/game/dungeon/hitGeometry.ts).
- Đặc tả theo từng đòn. Chốt các ô còn mở ở K-B §2 gồm góc/radius/range bay, hệ trục và offsets, anchor/tâm dấu, wall clip, tick đến hạn và recovery. Nêu vị trí/hướng Boss và điều kiện nhận đòn. Xác định nguồn dữ liệu pose/geometry để SPEC-03 kiểm đường né.
- Phân biệt hit ID theo volley/ấn/union, policy i-frame/Ward, nhịp đã commit so với nhịp bị hủy nếu Boss chết trước deadline. Chứng minh biên đóng, wall tie và công bố cue từ cùng shape, không theo hướng Player mới. Giữ thông số Warden và R08. Nếu cần chọn tham số R08 chưa ghi, ghi candidate và lý do, chỉ thành điều khoản production theo gate.
- Đối chiếu ít nhất ba game với cảnh tương tự trước khi trình bất kỳ thiết kế mới nào để duyệt. Lưu nguồn chính thức nếu có, mốc/cảnh, điều áp dụng về cách đọc đòn và giới hạn. Chia sẻ evidence cho concept nếu đủ scope.

## Acceptance

- [x] Có bảng start/commit/active/recovery/gap đủ mọi đòn và trace cùng một aim nhưng Player đổi vị trí.
- [x] Có vector 3 lane, giao điểm Thập tự, hai biên vành, 3 dấu/volley, tường thắng tie và combo có cue mới. [Evidence rev1](../evidence/DR-P4-SPEC-01.md) ghi input/expected và đối chiếu Furi, Hades II, Titan Souls.
- [x] Đã bàn giao shape/tick cho SPEC-02/03 và ba CONCEPT qua K-B §2. Kiểm số học ở mức design. Visual, thiết bị và runtime P4 chưa kiểm.

Approval: R08/C09 giới hạn các điều khoản baseline. Các trị số kỹ thuật thêm vào là đề xuất trong K-B rev2, chờ lock P4.

**Bước tiếp theo:** Khi người dùng gọi `next`, thực hiện [DR-P4-SPEC-02](DR-P4-SPEC-02.md) cho clock, tiếp viện và verdict.
