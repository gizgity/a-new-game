# DR-P3-CODE-06 — Roll starter và draft theo checkpoint

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20 chọn DR-P3-CODE-06.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [S3 rev1](../specs/DR-P3_BUILD.md), [Rewards rev1](../specs/DR-P3_REWARDS.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-06](../../../combat-v2/tasks/DR-P3-CODE-06.md).

## Phạm vi và đầu vào

Catalog snapshot, reward seed và milestone event fixture theo SPEC-03. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN_R2.md). Đầu ra của ticket là **Starter/pending/offers cố định và kết quả nhận một lựa chọn**.

Cần hoàn tất [CODE-05](DR-P3-CODE-05.md), [SPEC-03](DR-P3-SPEC-03.md). Các ticket dùng trực tiếp kết quả này gồm CODE-07.

## Thực hiện và nghiệm thu

Tách stream reward với world layout. Tạo starter theo Q28, ưu tiên 2 support/1 active mới và cơ hội phụ thứ hai Boss đầu. Lưu IDs của danh sách đã roll trong payload trả P5. Chỉ resolve khi claim hợp lệ.

Cùng seed/snapshot/trigger cho cùng kết quả dù UI mở lại. Test pool nhỏ, hết active, support hợp active trong túi, final không thêm draft. Retry/claim trễ không nhận trùng hoặc đổi offer.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-06/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

Technical PASS. `rewards.ts` trả starter, pending cố định và build/receipt nguyên tử theo [Rewards rev1](../specs/DR-P3_REWARDS.md). Typecheck/build và 372 test PASS, gồm 8 ca tập trung. [Báo cáo và trace](../../evidence/DR-P3-CODE-06/README.md). CODE-07 nối vào session/fixture. Lưu đĩa và settlement thuộc P5, nghiệm thu P3 thuộc VERIFY-01.
