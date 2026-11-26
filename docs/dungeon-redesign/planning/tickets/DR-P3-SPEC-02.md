# DR-P3-SPEC-02 — Đặc tả resolver support và quyền sở hữu kill

Parent milestone: DR-P3
Kind: SPEC
Status: DONE
Revision: 2
Session assignment: User gọi `$dungeon-planning next` ngày 2026-11-19. Selector chọn DR-P3-SPEC-02.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P3-SPEC-02](../../../combat-v2/tasks/DR-P3-SPEC-02.md).

## Phạm vi và đầu vào

S3 §1–2, R02/R05/R09, hợp đồng action từ SPEC-01. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **specs/DR-P3_RESOLUTION.md**.

Cần hoàn tất [SPEC-01](DR-P3-SPEC-01.md). Các ticket dùng trực tiếp kết quả này gồm CONCEPT-01, CODE-02.

## Thực hiện và nghiệm thu

Lập oracle 72 cặp, stage cộng bucket và cap, lifetime/ownership projectile, echo, field, trụ, shield. Ghi thứ tự contact/world hit và identity của damage batch, tie khi nhiều nguồn kết liễu. Đối chiếu node caps và R09 ở depth1/9, Asc0/4.

Tính tay A2 volley→pierce→chain gặp tường, echo mới đúng một lần, A4 không có tick miễn phí, A6 slow thường/Boss, A7 replace, A8 kill chỉ một owner. Có expected số và thứ tự event ở ca trần.

Chỉ viết đặc tả và trace dự kiến. Ghi riêng điều có approval V1 với quyết định chi tiết mới. Giao file `specs/DR-P3_RESOLUTION.md` trong thư mục planning và dẫn lại từ ticket khi thực hiện.

## Trạng thái bàn giao

Đã hoàn tất [S3 Resolution rev1](../specs/DR-P3_RESOLUTION.md). Đã đối chiếu đủ 72 ô R02 và các số kỳ vọng của 12 ca stat/scaling. Card ghi phương pháp, giới hạn và các trace phân xử theo tick. Kết quả DONE áp dụng cho bước soạn đặc tả. Lock P3 và approval các quy ước mới còn ở phía trước.
