# DR-P4-ART-02 — Tạo nguồn production Seal Binder

Parent milestone: DR-P4
Kind: ART
Status: PLANNED
Revision: 1
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CONCEPT-02](DR-P4-CONCEPT-02.md), [SPEC-05](DR-P4-SPEC-05.md).

## Phạm vi và đầu ra

Sau lock P4, mở card A-H2 và manifest pin đúng revision `DR-P4-BINDER-T01`. Dùng game-art tạo source ImageGen riêng cho Seal Binder, không cắt từ mockup. Bàn giao asset nguồn, prompt và quyền, manifest export, atlas/metadata runtime cho idle/move, windup/active/recovery, hit/death, cùng ba dấu, vành, thập tự và điểm neo hiệu ứng trong target. Ghi N/A kèm lý do cho trạng thái không tồn tại.

Kiểm bốn hướng nếu target yêu cầu, pixel scale, alpha, pivot chân/điểm neo, crop/frame mapping và trạng thái có thể độc lập với shape. Giữ timing, collider và dữ liệu damage do K-B quyết định. Đặt provenance ở `docs/dungeon-redesign/art/DR-P4-ART-02/`, PNG/metadata runtime ở `public/assets/dungeon/` theo naming hiện hành.

## Acceptance

- [ ] Ảnh ghép đúng tỷ lệ touch/desktop, góc, thang xám và đông adds khớp phiên bản target đã duyệt, khác biệt được ghi.
- [ ] Có thể tái xuất từ source, map frame/pivot rõ và filenames có thật. Bàn giao manifest và số đo cho [CODE-05](DR-P4-CODE-05.md).
- [ ] Chỉ production sau lock và visual approval đúng scope. Visual actual trong game thuộc VERIFY-01.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26 · chờ quyết định

Target hiện hành là [concept rev2 Ấn Truy](../references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json): năm pose cùng decal ấn tích, rev1 không còn dùng. Trạng thái cần có:
- idle/khép
- bay lên và bóng đuổi
- giáng
- mở cho Vành kép và Thập tự ấn
- kẹt
- hit/death
- decal ấn tích

Người dùng chỉ dẫn ngày 2026-11-26: “chỉ cần concept đủ để m có thể vẽ lại, tạo sprite bằng code là đủ”. Chỉ dẫn này mâu thuẫn với quy tắc art hiện hành (artwork dùng ImageGen, không Graphics procedural). Trước khi làm ticket, cần `$design-decision` ghi quyết định vẽ sprite Binder bằng code. Sau đó mới đổi phạm vi đoạn đầu ticket. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)
