# DR-P3-SPEC-03 — Đặc tả giao dịch build và offers có thể khôi phục

Parent milestone: DR-P3
Kind: SPEC
Status: DONE
Revision: 2
Session assignment: User gọi `$dungeon-planning next` ngày 2026-11-19. Selector chọn DR-P3-SPEC-03.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P3-SPEC-03](../../../combat-v2/tasks/DR-P3-SPEC-03.md).

## Phạm vi và đầu vào

S3 §3–4, R03–04/R10, Q28–30/Q36/Q57–60. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **specs/DR-P3_REWARDS.md**.

Cần hoàn tất [PLAN-01](DR-P3-PLAN-01.md). Các ticket dùng trực tiếp kết quả này gồm CONCEPT-02, CONCEPT-03, CODE-05, CODE-06.

## Thực hiện và nghiệm thu

Viết payload entry/build/catalog/pending/claim cho K-X, thứ tự validate/apply/reject khi equip, chuyển copy, upgrade, salvage. Mô tả seed/stream và thuật toán lấy mẫu không lặp, ưu tiên phụ Boss1 theo pool, xử lý pool ít và retry. Ghi rõ mod đã chốt từ P5, CD/HP/effect qua mở bảng, swap và checkpoint.

Ledger có before/command/after cho ba cửa sổ chỉnh build hợp lệ và ca cố đổi build giữa combat bị từ chối. Kiểm claim hai lần, reload pending so với rollback entry, full catalog/initial catalog, 17 lựa chọn và final.

Chỉ viết đặc tả và trace dự kiến. Ghi riêng điều có approval V1 với quyết định chi tiết mới. Giao file `specs/DR-P3_REWARDS.md` trong thư mục planning và dẫn lại từ ticket khi thực hiện.

## Trạng thái bàn giao

Đã soạn [S3 Rewards rev1](../specs/DR-P3_REWARDS.md). Có ledger transaction, vector seed 42 cho hai catalog, đường rollback entry và đường khôi phục pending/claim sau Boss. DONE áp dụng cho tài liệu và đối chiếu vector. P3 còn chờ lock và kiểm runtime.
