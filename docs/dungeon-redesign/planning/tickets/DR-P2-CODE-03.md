# DR-P2-CODE-03 — Phát đòn bầy và affix qua batch thật

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` · 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §2, S3 Resolution và R07.
Lock binding: [DR-P2 LOCKED rev1](../locks/DR-P2_LOCK.json) · Encounters rev3, K-W rev2, K-A rev1
Execution card: [DR-P2-CODE-03](../../../combat-v2/tasks/DR-P2-CODE-03.md)

## Intent và scope

Hiện trạng: K-A có resolver hostile emissions; fixture chưa áp attack stages và Player protection đầy đủ.
Outcome: Windup/commit/hit/cancel và bốn nhóm/sáu affix phát theo clock, damage có cùng nguồn/tick cho hai nền tảng.
IN: Phát đòn bầy và affix qua batch thật.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-02](DR-P2-CODE-02.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Cấp emission ID tập trung, xử lý guard/aura/slow và tường theo SPEC-01. Tái dùng K-A resolver và kiểm Dash/i-frame/ward ở đúng contact, giữ family và những hit đã commit khi actor chết. Xuất geometry/cue frame từ state và đánh dấu tự hủy không Player owner.
Output dự kiến: Runtime hostile emission, trace evidence/DR-P2-CODE-03; input CODE-04/06.

## Visual, UI và môi trường

Geometry/tick là hợp đồng với renderer, không dựng cue mới trong ticket này.

## Acceptance và evidence

- [x] Vector Grunt/Bulwark trúng/miss, Archer bị tường, Volatile bị kết liễu trước commit và tự nổ, affix đúng budget, giữ cue đã cấp. Test shared batch, Ward/Dash, simultaneous, i-frame deadline và owner.
- [x] Seed 808 và vector tổng hợp có input, tick và kết quả trong [báo cáo](../../evidence/DR-P2-CODE-03/README.md) và [trace](../../evidence/DR-P2-CODE-03/trace.json). Typecheck/build và 403 test PASS. Đối chiếu Plan §4 cho logic C14/C15 và kết quả cuối batch. Cảnh động, FPS và thiết bị thuộc tích hợp.

## Readiness và bàn giao

Technical: PASS. Visual renderer: CODE-08. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` sau thực hiện DR-P2-CODE-04 để nhận kill/terminal từ batch và cập nhật tiến độ, draft, cửa.
