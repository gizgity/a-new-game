# DR-P2-CODE-06 — Chạy trận Chain Warden từ hit thật

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` · 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §4, Slice §2 và R08.
Lock binding: [DR-P2 rev1](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-CODE-06](../../../combat-v2/tasks/DR-P2-CODE-06.md)

## Intent và scope

Hiện trạng: K-W có gate/admission. P3 chưa chạy trận Boss thật.
Outcome: Boss thật nhận/phát batch, adds có lịch và kết thúc đúng terminal với room isolation.
IN: Chạy trận Chain Warden từ hit thật.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-03](DR-P2-CODE-03.md), [DR-P2-CODE-05](DR-P2-CODE-05.md), [DR-P2-SPEC-03](DR-P2-SPEC-03.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Bind entry, pose state, three attacks/room queries, threshold queue/spacing/cue và alive cap. Thay đổi mask ngay engaged, dùng emission batch chung. Tạo stable outcome khi batch khép, dọn adds/projectile/hazard không reward. Ghi proof khi admission reject, pause hoặc reset.
Output dự kiến: Runtime encounter và trace evidence/DR-P2-CODE-06; input CODE-07/08 và K-B P4.

## Visual, UI và môi trường

Cue state xuất thô để CODE-08 gắn đúng target; không thay pose trong ticket logic.

## Acceptance và evidence

- [x] Ba đòn khớp timeline/geometry, hit/miss sát biên, cùng tick death, 75/50/25 theo FIFO, đủ adds thì chờ và clear dọn queue. Cửa chặn hai chiều.
- [x] [Báo cáo và trace](../../evidence/DR-P2-CODE-06/README.md) ghi seed, revision, input và kết quả. Typecheck, build, 9 focused tests và cả suite 425 bài PASS.

## Readiness và bàn giao

Technical PASS theo lock rev1. Verdict/snapshot cấp cho CODE-07/08 và hợp đồng K-B P4. Visual runtime và user playtest sẽ được kiểm ở bước tích hợp.
NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-07.
