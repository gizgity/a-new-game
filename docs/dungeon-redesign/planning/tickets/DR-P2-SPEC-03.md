# DR-P2-SPEC-03 — Chốt binding một Chain Warden cho lát cắt

Parent milestone: DR-P2
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` · 2026-11-22
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: Slice §1–4 và S2 §4.
Lock binding: NOT_LOCKED
Execution card: [DR-P2-SPEC-03 · DESIGN](../../../combat-v2/tasks/DR-P2-SPEC-03.md)

## Intent và scope

Hiện trạng: R08 có bộ đòn; hiện P3 chỉ có Boss bị hạ mô phỏng.
Outcome: Một hợp đồng triển khai được cho Chain Warden nấc 1 và cách chọn seed, vẫn giao K-B rộng cho P4.
IN: Chốt binding một Chain Warden cho lát cắt.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-SPEC-02](DR-P2-SPEC-02.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Audit room mask, cửa và bundle R08. Chốt tầm áp sát, aim origin, cue/hit geometry, travel/active/recovery, số lượt hit, timeline ngắt/spawn và xếp queue qua nhiều mốc. Kiểm phạm vi đòn/chỗ né sát biên thực trên K-W; định nghĩa slot spawn add, fallback hợp lệ và ký nhận checkpoint. Pin seed/build tự roll và đối chứng, có worked example burst và trace chỉ ra output K-E → K-B.
Output dự kiến: Rev S2 Slice, sơ đồ hình học trạng thái và vector seed/burst; output cho Boss concept và CODE-06.

## Visual, UI và môi trường

Q7C là baseline identity. Binding pose và cue R08 mới thuộc CONCEPT-02.

## Acceptance và evidence

- [x] S2 Slice rev3 mô tả từng đòn, lối né, pose/cue/fraction, queue giữ wave bị chặn và xử lý cuối toàn batch khi hai bên chết.
- [x] [Probe K-W/K-A và vector W01–W05](../evidence/DR-P2-SPEC-03/README.md) ghi seed, revision, đường né đã kiểm và trace expected. Coverage C06/C16/C17/C19/C20/C23 ở mức đặc tả, giữ P2 nháp đến gate duyệt.

## Readiness và bàn giao

Design-only, [S2 Slice rev3](../specs/DR-P2_SLICE.md) còn DRAFT. CONCEPT-02 nhận cue/pose và CODE-06 nhận binding cùng vector sau gate tương ứng.
Technical: PASS cho hồ sơ và probe. Runtime P2 / visual / user playtest: NOT CHECKED.
NEXT ACTION: Lượt `$dungeon-planning next` kế thực hiện DR-P2-CONCEPT-01 theo selector.
