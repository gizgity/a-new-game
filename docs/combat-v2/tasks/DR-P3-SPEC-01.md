# DR-P3-SPEC-01 — Đặc tả vòng đời thao tác A1–A8

Kind: DESIGN
Revision: 1
Status: PROPOSED
Owner approval: NONE cho phụ lục mới
Last updated: 2026-11-19

User giao `$dungeon-planning next`. Selector chọn [ticket SPEC-01](../../dungeon-redesign/planning/tickets/DR-P3-SPEC-01.md) sau PLAN-01. Mục tiêu là để hai người triển khai input trên touch và keyboard/mouse có thể dự đoán cùng chuỗi commit, hit, hủy và cooldown từ cùng ý định.

## Phạm vi và nguồn

[S3 rev1](../../dungeon-redesign/planning/specs/DR-P3_BUILD.md) đã mô tả từng active. [R01](../../dungeon-redesign/REVIEW_V1.md#r01) cung cấp hình học và timing. [Lock world rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json) ràng buộc phép chiếu camera, mask tường và gate. Bước này viết một phụ lục action/input, dựa trên [Harness](../HARNESS.md) và [mẫu A-H2](../TASK_CARD_TEMPLATE.md). Cách vẽ cue, thuật toán support/kill, giao dịch build và runtime thuộc các ticket riêng.

## Đầu ra và điều kiện đạt

[S3 Actions rev1](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md) phải chỉ rõ geometry/aim, clock và snapshot của cả tám skill. Mỗi skill có trace Lv1 thực hiện bằng tay được. Ca cạnh tranh lệnh phải cho kết quả duy nhất trước/đúng/sau commit, khi buffer hết hạn và khi gate đổi mask. Hai bộ điều khiển phải quy về cùng intent, đồng thời phân biệt thả để cast, hủy ngắm và pause simulation.

Chi tiết mới về lượng tử hóa thời gian, thời điểm tick đầu/cuối, chọn khi hòa, gesture và hitbox được trình là đề xuất cho lock P3. Baseline R01–R12 có approval “all y” ngày 2026-11-14. Chưa có approval riêng cho phụ lục này. Task thuần đặc tả nên target hình và kết quả playtest không áp dụng ở bước này.

## Kiểm tra và bàn giao

Đã đối chiếu bảng tám active với R01, tính lại tick commit/recovery, cadence main và deadline CD phụ ở 60 Hz. Kiểm lịch A6 có 8 pulse, A8 có 10 lần bắn nếu luôn có mục tiêu, cùng hai phía biên buffer 0,12s. T01–T09 cung cấp input và expected để thực thi sau lock. Kết quả kỹ thuật của tài liệu đạt. Phụ lục vẫn là proposal, chưa có kết quả runtime hoặc số đo trên thiết bị.

Bước tiếp theo là [DR-P3-SPEC-02](../../dungeon-redesign/planning/tickets/DR-P3-SPEC-02.md) cho resolver support và quyền sở hữu kill.
