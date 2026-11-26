# DR-P1-VERIFY-01

Kind: VERIFY
Revision: 1 · 2026-11-19
Source: “next, làm tới hết spec đã chốt”, tiếp tục theo “làm tiếp”.
Approval: [DR-P1 lock rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json) và dependencies selector đã kiểm.

## 1. Outcome

Kiểm W01–06/08 trên candidate đã nối. Đối chiếu bằng chứng Node, đường đi bằng touch qua tuyến chính và nhánh T cùng ba ca cửa Boss, reset và storage spy trong browser.

## 2. Phạm vi và binding

[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-VERIFY-01.md) và [S1 §11](../../dungeon-redesign/planning/specs/DR-P1_WORLD.md#11-acceptance-và-evidence-plan). Baseline Q7C và C2 V7, ENV/MINIMAP PACK V1 theo lock. Scenario progress của fixture được inject từ test input và có nhãn trong UI.

## 3. Tiêu chí

Đối chiếu dữ liệu actual với outcome W được giao trong ticket. Ghi seed, code hash, thiết bị mô phỏng và evidence. Nghiệm thu cần phản hồi người dùng trên candidate cụ thể.


## 6. Kết quả và bằng chứng

W01–06/08 PASS trong phạm vi P1. 9 ca khớp worksheet và 8 canonical graph, traversal touch qua M05/O01, kiểm cửa theo progress injected, lỗi/retry/reset và không truy cập save. 311/311 tests, typecheck và build PASS. Bảng consumer ở report.

[Bằng chứng](../../dungeon-redesign/evidence/DR-P1-VERIFY-01/REPORT.md).

## 7. Bàn giao

NEXT ACTION: DR-P1-VERIFY-02 — camera, visual và playtest package.
