# DR-P3-PLAN-01 — Mở planning skill/build/reward

Parent milestone: DR-P3
Kind: PLAN
Status: DONE
Revision: 1
Session assignment: User gọi $dungeon-planning next, 2026-11-19. Selector chọn plan_milestone.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P3-PLAN-01](../../../combat-v2/tasks/DR-P3-PLAN-01.md)

## Phạm vi và đầu vào

P0 §5–6, R01–R12, K-W rev2 và milestone draft. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **DR-P3_PLAN.md và specs/DR-P3_BUILD.md**.

Đầu vào ngoài milestone là [K-W rev2](../locks/DR-P1_LOCK_R2.json) và [P0 §5–6](../DR-P0_PLAN.md). Các ticket dùng trực tiếp kết quả này gồm SPEC-01, SPEC-03.

## Thực hiện và nghiệm thu

Audit entry, queries, input, combat/proc, draft và storage đang có. Phân owner P2/P4/P5/P6 và nối requirement đến ticket thực thi.

Selector nhận một DAG hợp lệ. Plan ghi nguồn số, inventory target, ca kiểm và quyền quyết định còn thiếu.

Đối chiếu selector status, kiểm hash chứng cứ, đường dẫn và dependency sau khi đăng ký ledger.

## Trạng thái bàn giao

Đã có plan, S3, ticket inventory và đăng ký dependency. Kết quả kỹ thuật của bước tài liệu ghi tại card và PROGRESS. Chưa đánh giá gameplay hoặc visual P3.
