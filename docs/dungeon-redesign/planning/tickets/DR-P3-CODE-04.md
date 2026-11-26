# DR-P3-CODE-04 — Bốn phụ manual với CD độc lập

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [Actions rev1](../specs/DR-P3_ACTIONS.md), [Resolution rev1](../specs/DR-P3_RESOLUTION.md), [S3 rev1](../specs/DR-P3_BUILD.md).
Lock binding: [DR-P3 rev1](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-04](../../../combat-v2/tasks/DR-P3-CODE-04.md).

## Phạm vi và đầu vào

SPEC-01/02, zone/LOS K-W và slot level. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **A5–A8 phát effect đúng commit và owner**.

Cần hoàn tất [CODE-01](DR-P3-CODE-01.md), [CODE-02](DR-P3-CODE-02.md). Các ticket dùng trực tiếp kết quả này gồm CODE-07.

## Thực hiện và nghiệm thu

Ráp ground cast burst/field, Ward self, totem đặt tay và các lifetime/replace/slow/shield/shot bằng cùng clock. Bind CD theo ô, xử lý Dash interrupt ngay trước/sau commit, pause và cleanup.

Target ngoài range clamp, bị tường invalid không tốn CD. Field/trụ tối đa một mỗi loại. Ward refresh không stack, trụ không auto đặt, CD hai ô độc lập, Boss slow không kéo windup.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-04/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

**Technical PASS** theo lock P3 rev1. A5–A8 dùng chung batch resolver với main. Fixture xuất field/slow, Ward, trụ và cue theo vòng đời thật. Typecheck/build PASS, 8 ca tập trung trong 357 test PASS. Chrome kiểm chuột và touch giả lập trên ba viewport. [Báo cáo và trace](../../evidence/DR-P3-CODE-04/README.md). Renderer ở CODE-08. Thiết bị thật và user playtest P3 ở VERIFY-01.
