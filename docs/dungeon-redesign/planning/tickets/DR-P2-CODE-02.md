# DR-P2-CODE-02 — Cho bầy nhận aggro và truy đuổi hợp lệ

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §2 và E01–E02.
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-CODE-02](../../../combat-v2/tasks/DR-P2-CODE-02.md)

## Intent và scope

Hiện trạng: Chưa có actor động theo navigation K-W trong dungeon.
Outcome: Bầy tỉnh, truy đuổi/bao vây, xin chỗ windup và quay về theo đúng mask/tick.
IN: Cho bầy nhận aggro và truy đuổi hợp lệ.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-01](DR-P2-CODE-01.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Dùng path, sweep/LOS/occupancy của WorldQueries với bán kính riêng. Nối aggro LOS/damage, chia nội bầy/xuyên bầy, tie/budget theo SPEC-01, chính sách path/separation và cache theo mask. Leash giữ identity/HP. Rated load gồm AI ngoài camera và lúc đổi zone.
Output dự kiến: Runtime AI/path và trace evidence/DR-P2-CODE-02; input CODE-03.

## Visual, UI và môi trường

Trace technical trước; marker/cue của renderer thuộc CODE-08.

## Acceptance và evidence

- [x] Trace thấy đúng bầy tỉnh, bầy sau tường không bị gọi, slot không vượt 6/4/2, đường vòng tới spawn. Leash yêu cầu cách home **>18D** và đủ 180 tick, re-aggro giữ HP. Cùng đầu vào world giữ actor digest ở bốn viewport qua camera K-W.
- [x] Ghi seed, revision, input và kết quả vào [báo cáo và trace](../../evidence/DR-P2-CODE-02/README.md). Typecheck/build và 393 test PASS.

## Readiness và bàn giao

`DungeonPackAI` giao stamp windup, deadline, target active và đầu vào contact cho CODE-03. Technical: PASS. Visual: N/A. User playtest milestone: VERIFY-01.
NEXT ACTION: CODE-03 nối commit/guard/affix với batch K-A ở lượt kế tiếp.
