# DR-P2-CODE-08 — Render tạo hình bầy, Boss và dấu báo combat

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 3
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: PACK-T01 rev2, WARDEN-T01 rev1 và [CUES-T01](../references/DR-P2-CONCEPT-04/README.md).
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-CODE-08](../../../combat-v2/tasks/DR-P2-CODE-08.md)

## Intent và scope

Hiện trạng: P2 logic xuất state/geometry. Q7C và target P2 có vai trò tách bạch.
Outcome: Thấy cue đúng phase/shape và actor đúng identity khi chơi động, kể cả Boss+adds.
IN: Render sprite đúng loại/cấp, dấu báo đòn và tiếp viện từ state encounter.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-ART-02](DR-P2-ART-02.md), [DR-P2-ART-01](DR-P2-ART-01.md), [DR-P2-CONCEPT-02](DR-P2-CONCEPT-02.md), [DR-P2-CONCEPT-04](DR-P2-CONCEPT-04.md), [DR-P2-CODE-07](DR-P2-CODE-07.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Dùng mapping 17 mẫu ART-01 và Boss ART-02 theo phase/hướng/pivot. Đo ở zoom 1 khi đứng cùng mặt sàn, Boss 80 px, Player và Grunt tiếp viện 40 px. Grunt ngoài phòng dùng scale của PACK-T01. Scale là phần hiển thị, collider đọc S2. Cấp quái đọc qua sprite. Dấu dưới đất dành cho cue combat và tiếp viện đã có shape/tick thật. Animation dùng gameplay clock để pause đúng. Đo asset tải, giữ threat và tối ưu phần decoration/cull hợp lệ.
Output dự kiến: Renderer/evidence/DR-P2-CODE-08 gồm capture, clip ngắn và contact tick; VERIFY-01 dùng.

## Visual, UI và môi trường

Lock P2 và đủ nguồn production từ ART-01/02. Đối chiếu exact revision/hash và scope của ba target trong manifest P2.

## Acceptance và evidence

- [x] Đối chiếu renderer ở 320/390 dọc, 844 ngang, 1440 desktop, bầy 30–60/80/120, thang xám, bốn góc và pause. Kiểm 17 mẫu qua bốn hướng, tỷ lệ đứng 80/40/40, ba affix, đầu móc, lane cắt tường và năm slot tiếp viện.
- [x] Ghi seed, revision, tick, ảnh, clip, contact và số đo tại [báo cáo](../../evidence/DR-P2-CODE-08/README.md). Typecheck/build và 428 test PASS, có đối chiếu P1/P3/arena.

## Readiness và bàn giao

Technical PASS. Target đã duyệt theo lock, renderer đã đối chiếu. HUD touch còn chồng một phần cue ở mép dưới, độ phân biệt cấp giảm ở bầy 120 trong thang xám. Playtest thiết bị thật và nghiệm thu bản P2 tích hợp thuộc VERIFY-01.

NEXT ACTION: `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-09.
