# DR-P4-PLAN-01 — Mở planning roster Boss và final

Parent milestone: DR-P4
Kind: PLAN
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` · 2026-11-25
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08) / [C09](../../DESIGN_CHECKLIST.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-PLAN-01.md)

## Phạm vi và kết quả

Một bước `plan_milestone` do selector giao sau khi DR-P2 đã nghiệm thu. Đọc P0 §5–6, intent R08/R09/R10/R11, locks K-W/K-A/K-E và call sites runtime. Bàn giao audit nguồn, bản nháp K-B, derivation tick baseline, tác vụ cụ thể cùng DAG và coverage. Lượt này chỉ lập hồ sơ planning.

## Acceptance và bằng chứng

- [x] [Plan](../DR-P4_PLAN.md) nối C16–C19, R05/R09–R12 với owner, ca kiểm và output.
- [x] [K-B nháp](../specs/DR-P4_BOSSES.md) ghi rõ phần kế thừa, khoảng trống và tiêu chí đóng.
- [x] [PROGRESS](../PROGRESS.json) đăng ký specs, target IDs, 17 ticket và dependencies. Selector nhận SPEC-01 là bước kế.
- Technical: PASS ở mức planning. Runtime / visual / user playtest: NOT CHECKED. Approval của lượt này cấp phạm vi planning.

**Bước tiếp theo:** DR-P4-SPEC-01 khi người dùng gọi `next`.
