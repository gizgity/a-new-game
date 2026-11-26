# DR-P3-CODE-08 — Hiển thị pose và VFX khớp commit/hit

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20 chọn DR-P3-CODE-08.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [Actions rev1](../specs/DR-P3_ACTIONS.md), [Resolution rev1](../specs/DR-P3_RESOLUTION.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-08](../../../combat-v2/tasks/DR-P3-CODE-08.md).

## Phạm vi và đầu vào

[DR-P3-SKILL-T01 rev1](../references/DR-P3-CONCEPT-01/manifest-v1.json), [bàn giao ART-01](../../evidence/DR-P3-ART-01/README.md), timeline CODE-03/04. Đầu ra của ticket là **Renderer Player/skill gắn vào event P3**.

Cần hoàn tất [CODE-07](DR-P3-CODE-07.md), [ART-01](DR-P3-ART-01.md). Các ticket dùng trực tiếp kết quả này gồm VERIFY-01.

## Thực hiện và nghiệm thu

Bind pose/VFX A1–A8 với simulation clock, geometry và source ID. Dừng visual chưa phát khi cancel, đóng băng pose/effect khi pause, dọn khi hết lifetime.

So before/target/actual tại startup/commit/end, hit/miss, wall và crowd. A3 đúng tâm, beam dừng ở tường, mỗi trụ/field có lifecycle rõ, ưu tiên đọc threat ở bốn góc.

Đính kèm kết quả focused test, typecheck/build và ảnh cùng trigger/scale với target tại `docs/dungeon-redesign/evidence/DR-P3-CODE-08/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

Technical PASS. 378 tests, typecheck/build và Chrome headless kiểm luồng render, ảnh đúng tick, pause/reset/retry và cô lập entry. [Đối chiếu và mockup chuyển động A1–A8](../../evidence/DR-P3-CODE-08/README.md). HUD chẩn đoán che Player ở SE trong ca ép góc 390 và 1440. Giao CODE-09 tái kiểm HUD ở ca H05. Người dùng chưa duyệt hình tích hợp hoặc playtest P3.
