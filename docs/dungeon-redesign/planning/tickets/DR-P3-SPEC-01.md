# DR-P3-SPEC-01 — Chốt đề xuất state và input của tám active

Parent milestone: DR-P3
Kind: SPEC
Status: DONE
Revision: 2
Session assignment: User gọi `$dungeon-planning next` ngày 2026-11-19. Selector chọn DR-P3-SPEC-01.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P3-SPEC-01](../../../combat-v2/tasks/DR-P3-SPEC-01.md).

## Phạm vi và đầu vào

S3 §1, Q38–39/Q60, DungeonInput.sample và WorldQueries. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **specs/DR-P3_ACTIONS.md**.

Cần hoàn tất [PLAN-01](DR-P3-PLAN-01.md). Các ticket dùng trực tiếp kết quả này gồm SPEC-02, CONCEPT-01, CONCEPT-02, CONCEPT-03, CODE-01.

## Thực hiện và nghiệm thu

Viết bảng từng skill gồm state transition, target/range/LOS, windup/commit/recovery, snapshot aim, clock, cancel và effect đã phát. Lập timeline trước/đúng/sau commit, Dash/2 phụ cùng tick, auto-off/hold, buffer 0,12s và gate đổi trạng thái. Phân biệt tap với hold trên touch và nhả phím Q/E với hủy bằng Esc.

Có expected output theo tick cho A1–A8, tie-break target và command, beam stop/start, preview clamp rồi gặp tường, pause/resize khi đang ngắm. Mọi chi tiết bổ sung đánh dấu đề xuất cho lock.

Chỉ viết đặc tả và trace dự kiến. Ghi riêng điều có approval V1 với quyết định chi tiết mới. Giao file `specs/DR-P3_ACTIONS.md` trong thư mục planning và dẫn lại từ ticket khi thực hiện.

## Trạng thái bàn giao

Đã viết [S3 Actions rev1](../specs/DR-P3_ACTIONS.md). Bảng A1–A8 và ca T01–T09 là trace kỳ vọng. Đã đối chiếu timing với R01, tính lịch pulse/shot và biên buffer. Kết quả kiểm tra ghi trong execution card. Phụ lục đang ở trạng thái đề xuất cho lock P3. Chưa có approval hoặc evidence runtime cho các quy ước mới.
