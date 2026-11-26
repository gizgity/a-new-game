# DR-P2-CODE-07 — Giao một map có thưởng an toàn

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` · 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: Slice §1/3/4, S2 §4 và K-A Rewards.
Lock binding: [DR-P2 rev1](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-CODE-07](../../../combat-v2/tasks/DR-P2-CODE-07.md)

## Intent và scope

Hiện trạng: Fixture P3 có route P1 nhưng nhận draft/Boss mô phỏng.
Outcome: Entry riêng cho lượt chơi tự nhiên từ starter, kill/draft tới một safe reward.
IN: Giao một map có thưởng an toàn.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-04](DR-P2-CODE-04.md), [DR-P2-CODE-05](DR-P2-CODE-05.md), [DR-P2-CODE-06](DR-P2-CODE-06.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Nối clock, actor, input/action/panel, gate, settle clear một node và checkpoint bộ nhớ. Khóa session đúng terminal. Retry giữ cùng payload, publish refill/ready và receipt đúng một lần. Replay token mới về entry, giữ seed khi reset. Tách diagnostics, không hiện debug grant trên luồng mặc định của P2.
Output dự kiến: Entry/playtest riêng và báo cáo evidence/DR-P2-CODE-07; source cho CODE-08/09.

## Visual, UI và môi trường

Bản tích hợp kỹ thuật; không trình visual/playtest cho milestone trước renderer/HUD.

## Acceptance và evidence

- [x] Kiểm thao tác chuột/phím và touch qua adapter. Lượt xuyên map dùng phát lại lệnh gameplay trong Chrome với panel thật, seed 808/42 và không cấp state. Ca lỗi riêng kiểm prepare/claim/edit fail→retry, duplicate, pause/reset, verdict same tick. Entry P1/P3/default và save profile đã kiểm.
- [x] [Báo cáo và trace](../../evidence/DR-P2-CODE-07/README.md) ghi seed, revision, input, tick và màn thưởng Chrome. Typecheck, build, ba bài tập trung và suite 428 bài PASS.

## Readiness và bàn giao

Technical PASS. Renderer/HUD production, kiểm xuyên map trên thiết bị thật và nghiệm thu người chơi thuộc bước tích hợp.
NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-08.
