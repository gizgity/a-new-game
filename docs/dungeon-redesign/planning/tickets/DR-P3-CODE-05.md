# DR-P3-CODE-05 — Giao dịch túi, socket và nâng ô

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [S3 rev1](../specs/DR-P3_BUILD.md), [Rewards rev1](../specs/DR-P3_REWARDS.md), [Resolution rev1](../specs/DR-P3_RESOLUTION.md).
Lock binding: [DR-P3 rev1](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-05](../../../combat-v2/tasks/DR-P3-CODE-05.md).

## Phạm vi và đầu vào

S3 §3, schema SPEC-03, resolver compatibility. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **Trạng thái build và kết quả giao dịch áp dụng một lần**.

Cần hoàn tất [SPEC-03](DR-P3-SPEC-03.md), [CODE-02](DR-P3-CODE-02.md). Các ticket dùng trực tiếp kết quả này gồm CODE-06.

## Thực hiện và nghiệm thu

Lưu active duy nhất, identity từng bản support, cấp theo ô, mảnh và trạng thái timer. Kiểm cửa sổ, ownership, compatibility, cost/cap trước mutation. Swap trả bản không hợp về túi, giữ timer và effect theo spec.

Sai copy, trùng loại, thiếu mảnh, ô trống hoặc đang combat đều giữ state. Hai bản cùng loại có thể nằm ở hai ô khác nhau. Salvage một bản dư hai lần chỉ cộng 2 mảnh. Thử hết các bậc nâng.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-05/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

**Technical PASS** theo lock P3 rev1. `editDungeonBuild` trả snapshot mới hoặc lỗi kèm snapshot hiện hành. Đã kiểm ba cửa sổ, combat reject, replay salvage, Lv1→5, swap giữ CD/Ward và thử checkpoint lỗi/retry trong bộ nhớ. Typecheck/build và 364 test PASS. [Báo cáo và trace](../../evidence/DR-P3-CODE-05/README.md). CODE-06 nhận payload build, CODE-07 nối session và CODE-09 nối panel.
