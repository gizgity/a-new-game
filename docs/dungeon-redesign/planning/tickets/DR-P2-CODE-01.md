# DR-P2-CODE-01 — Dựng roster sống từ world đóng băng

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §1, E01 và K-W rev2.
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-CODE-01](../../../combat-v2/tasks/DR-P2-CODE-01.md)

## Intent và scope

Hiện trạng: WorldDefinition đóng băng packAnchors. P3 tạo targets tĩnh riêng.
Outcome: Actor state ban đầu có danh tính, zone, stat, vai trò/rarity/affix và home theo world thật.
IN: Dựng roster sống từ world đóng băng.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-SPEC-01](DR-P2-SPEC-01.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Dùng packAnchors và stat caps K-A; tạo stable IDs, affix stream tách và actor placement giữ mask, thêm lỗi dữ liệu rõ khi không thể materialize. Chỉ allocate state sống cần thiết và tách RNG. Kiểm pick/mod effective theo R05/R07/R09, không ghi ngược WorldDefinition.
Output dự kiến: Runtime dungeon dưới src/game/dungeon; trace evidence/DR-P2-CODE-01 cho CODE-02.

## Visual, UI và môi trường

N/A ảnh riêng; kiểm collider và world coords trên scale K-W.

## Acceptance và evidence

- [x] Seed/identity giữ roster, pack sizes, offsets, weight/digest/affix vector trên nhiều viewport. Cùng seed/reset tái lập và reject danh tính sai/session cũ. So P1 world snapshot không drift.
- [x] Ghi seed, revision, input và kết quả vào output dự kiến; đối chiếu phạm vi theo Plan §4. Typecheck/build và 385 test PASS.

## Readiness và bàn giao

`createDungeonEncounter` giao roster 45/66 bầy trên hai seed, giữ digest và affix vector K-W/K-E. [Báo cáo và trace](../../evidence/DR-P2-CODE-01/README.md).
Technical: PASS. Visual: N/A. User playtest milestone: VERIFY-01.
NEXT ACTION: CODE-02 nhận roster để thực hiện aggro, navigation và leash trong lượt kế tiếp.
