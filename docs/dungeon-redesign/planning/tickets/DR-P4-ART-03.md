# DR-P4-ART-03 — Tạo nguồn production Abyss Regent

Parent milestone: DR-P4
Kind: ART
Status: PLANNED
Revision: 1
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CONCEPT-03](DR-P4-CONCEPT-03.md).

## Phạm vi và đầu ra

Sau lock P4, mở card A-H2 và manifest pin đúng revision `DR-P4-REGENT-T01`. Dùng game-art tạo source ImageGen riêng cho Abyss Regent, không cắt từ mockup. Bàn giao asset nguồn, prompt và quyền, manifest export, atlas/metadata runtime cho idle/move, windup/active/recovery, hit/death, cùng hai bộ pose và chuỗi transform đúng target, cùng điểm neo cho cue/đạn. Ghi N/A kèm lý do cho trạng thái không tồn tại.

Kiểm bốn hướng nếu target yêu cầu, pixel scale, alpha, pivot chân/điểm neo, crop/frame mapping và trạng thái có thể độc lập với shape. Giữ timing, collider và dữ liệu damage do K-B quyết định. Đặt provenance ở `docs/dungeon-redesign/art/DR-P4-ART-03/`, PNG/metadata runtime ở `public/assets/dungeon/` theo naming hiện hành.

## Acceptance

- [ ] Ảnh ghép đúng tỷ lệ touch/desktop, góc, thang xám và đông adds khớp phiên bản target đã duyệt, khác biệt được ghi.
- [ ] Có thể tái xuất từ source, map frame/pivot rõ và filenames có thật. Bàn giao manifest và số đo cho [CODE-05](DR-P4-CODE-05.md).
- [ ] Chỉ production sau lock và visual approval đúng scope. Visual actual trong game thuộc VERIFY-01.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.
