# DR-P4-SPEC-01 — Đặc tả bộ đòn Boss

Status: DONE · design-only
Kind: DESIGN
Revision: 1
Last updated: 2026-11-25
Source request: người dùng gọi “next” sau DR-P4-PLAN-01. Selector chọn DR-P4-SPEC-01 theo P0 §5–6.
Docs read: HANDOFF CURRENT, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, K-W/K-A/K-E và R08/C09.

## Phạm vi

Before: R08 khóa baseline roster, một số shape và timeline. Warden đã có binding trận P2. Ba profile còn lại thiếu hình học và deadline đủ để cue và hit cùng dùng.

After: [K-B rev2 §2](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md#2-roster-pattern-và-thời-gian) định nghĩa hồ sơ cue/geometry cho từng đòn, khả năng nhận pose, timing hit/release và ordering theo K-A. Giữ Warden P2 và các trị số R08. Phạm vi của lượt này là shape và timeline đòn. Clock chuyển pha, wave/verdict, kiểm room/mod và visual targets có ticket riêng.

## Binding và điều kiện qua bước

[Baseline R08](../../dungeon-redesign/REVIEW_V1.md#r08) đã duyệt theo [C09](../../dungeon-redesign/DESIGN_CHECKLIST.md). [Warden S2 rev3](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md) là binding đã khóa của P2. Các giá trị hình học/timing chưa có trong R08 là proposal cho lock P4. [Evidence](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-01.md) ghi cảnh tham khảo dùng để đối chiếu cue, không dùng làm art production. Target mới và scope approval: NONE.

## Kiểm và bàn giao

- [x] Kiểm arithmetic của 13 timeline và vector lane/cross/vành/tường/mod/thoát trên mặt phẳng trống. So lại quy tắc batch với K-A và resolver hiện hành.
- [x] Lưu vector input/expected và nguồn ba game tham khảo. Technical PASS ở mức thiết kế. Chưa kiểm visual actual, room thật, thiết bị hoặc runtime P4.
- [x] Ledger nhận completion proof, selector chuyển sang SPEC-02. Lượt này kết thúc sau một bước.

**Bước tiếp theo:** Khi có lượt `next` mới, làm [DR-P4-SPEC-02](../../dungeon-redesign/planning/tickets/DR-P4-SPEC-02.md).
