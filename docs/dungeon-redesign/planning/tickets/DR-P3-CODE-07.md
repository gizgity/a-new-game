# DR-P3-CODE-07 — Nối K-A vào một bản thử dungeon riêng

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20 chọn DR-P3-CODE-07.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [S3 rev1](../specs/DR-P3_BUILD.md), [Rewards rev1](../specs/DR-P3_REWARDS.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-07](../../../combat-v2/tasks/DR-P3-CODE-07.md).

## Phạm vi và đầu vào

K-W rev2, K-A state/events từ CODE-01–06, src/entry.ts. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN_R2.md). Đầu ra của ticket là **Điểm vào fixture P3 chạy action, build và reward thật**.

Cần hoàn tất [CODE-03](DR-P3-CODE-03.md), [CODE-04](DR-P3-CODE-04.md), [CODE-06](DR-P3-CODE-06.md). Các ticket dùng trực tiếp kết quả này gồm CODE-08, CODE-09.

## Thực hiện và nghiệm thu

Ráp clock với session/world cùng seed. Cấp target, stat node, sự kiện draft/Boss và storage adapter trong bộ nhớ theo ca, ghi nhãn injected. Chuyển pending chặn gate bằng progress snapshot. Cho vào lại case với cùng seed/offer và inspect tick, hit, build, claim.

Từ entry P3 đi→đánh→pending→pause→claim→tiếp tục. Gửi rõ kill cho P2, pending cho P5, và view state cho P6. Kiểm đường vào game hiện có và fixture P1 vẫn chạy độc lập, profile production không ghi.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-07/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

Technical PASS. Entry P3 chạy movement/combat, starter, pending/claim và build dưới cùng session. Chrome kiểm giữ clock/cửa, claim/retry/equip và reset, touch giả lập dọc/ngang và cô lập P1/default. Typecheck/build và 375 test PASS. [Báo cáo, trace và cách vào ca thử](../../evidence/DR-P3-CODE-07/README.md). Renderer/HUD production thuộc CODE-08/09, thiết bị thật và nghiệm thu P3 thuộc VERIFY-01.
