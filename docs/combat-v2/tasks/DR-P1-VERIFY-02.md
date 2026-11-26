# DR-P1-VERIFY-02

Kind: VERIFY
Revision: 1 · 2026-11-19
Source: “next, làm tới hết spec đã chốt”, tiếp tục theo “làm tiếp”.
Approval: [DR-P1 lock rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json) và dependencies selector đã kiểm.

## 1. Outcome

Kiểm W07/W09 bằng bản Phaser candidate, ma trận C2 gồm insets mô phỏng và playtest package. Đối chiếu screenshot Q7C, target và actual cùng tỷ lệ. Review runtime do người dùng xác nhận.

## 2. Phạm vi và binding

[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-VERIFY-02.md) và [S1 §11](../../dungeon-redesign/planning/specs/DR-P1_WORLD.md#11-acceptance-và-evidence-plan). Baseline Q7C và C2 V7, ENV/MINIMAP PACK V1 theo lock. Scenario progress của fixture được inject từ test input và có nhãn trong UI.

## 3. Tiêu chí

Đối chiếu dữ liệu actual với outcome W được giao trong ticket. Ghi seed, code hash, thiết bị mô phỏng và evidence. Nghiệm thu cần phản hồi người dùng trên candidate cụ thể.


## 6. Kết quả và bằng chứng

W07/W09 đạt kỹ thuật trong Chrome mô phỏng. Sáu viewport và hai ca safe area. 56 ảnh cùng pose/scale, tám ảnh UI entry, clip đi qua cửa, 42 ảnh ENV ở CODE-06 và chín ca smoke bản build. Đã đối chiếu Q7C, target và actual. User runtime visual/playtest đang chờ.

[Bằng chứng](../../dungeon-redesign/evidence/DR-P1-VERIFY-02/REPORT.md).

## 7. Bàn giao

NEXT ACTION: Chuẩn bị đề nghị nghiệm thu P1 với PLAYTEST.md.
