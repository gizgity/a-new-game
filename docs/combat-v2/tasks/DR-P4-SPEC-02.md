# DR-P4-SPEC-02 — Đặc tả clock, tiếp viện và verdict

Status: DONE · design-only
Kind: DESIGN
Revision: 1
Last updated: 2026-11-25
Source request: người dùng gọi “next” sau SPEC-01, selector mở SPEC-02 theo P0 §5–6.
Docs read: HANDOFF CURRENT, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, R08/R10, K-A/K-E và Warden P2.

## Phạm vi và binding

Before: Warden P2 có cue/queue và checkpoint thường. R08/R10 có mốc pha, tiếp viện và luật xử lý terminal. Chưa có timeline khi cùng batch kích hoạt các nhánh.

After: [K-B rev3 §1/§3](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md#3-clock-tiếp-viện-và-kết-thúc) có thứ tự cuối batch, clock chuyển pha độc lập, policy wave và payload kết quả theo kind. Scope gồm proposal giữ đòn/cue đang chạy qua freeze và tránh chèn wave vào giữa combo. Giữ binding đã nghiệm thu của Warden P2, geometry SPEC-01 và ranh giới durable settlement của K-X.

Approval baseline: [C09/R08–R10](../../dungeon-redesign/REVIEW_V1.md#r08) và [Warden S2](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md). Các lựa chọn tích hợp và envelope rev1 đang chờ lock P4. Target hình và device acceptance thuộc ticket riêng.

## Kiểm và bàn giao

- [x] Đối chiếu K-A resolver, input/fixed step và K-E consume trước Boss finish, Warden scheduler/cleanup, prepare trước gate clear.
- [x] [12 vector thiết kế](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-02.md) có case ngưỡng, freeze/pause, due/hụt, combo, chết cùng tick, final, retry và reset. Technical PASS cho tài liệu. Chưa chạy P4, device test, visual hoặc storage P5.
- [x] Cập nhật ledger/handoff. Selector chọn SPEC-03 cho lượt tới.

**Bước tiếp theo:** Khi người dùng gọi `next`, làm [DR-P4-SPEC-03](../../dungeon-redesign/planning/tickets/DR-P4-SPEC-03.md).
