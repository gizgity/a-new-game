# DR-P4-ART-01 — Tạo nguồn production Void Archer

Parent milestone: DR-P4
Kind: ART
Status: DONE · PRODUCTION SOURCE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: [DR-P4 lock rev1](../locks/DR-P4_LOCK.json) · LOCKED 2026-11-27
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-ART-01.md)

Dependencies (artifact, trong P4): [CONCEPT-01](DR-P4-CONCEPT-01.md).

## Phạm vi và đầu ra

Sau lock P4, mở card A-H2 và pin `DR-P4-ARCHER-T01 rev2` đã duyệt. Dùng game-art tạo source ImageGen production riêng cho Sếu Khâm Liệm. Bàn giao asset nguồn, prompt và quyền, manifest export và atlas/metadata cho idle, move, bước chéo, đinh, mở cánh, dây, lao, gập hở chuông, hồi, hit/death. Ghi pivot chân, đầu mỏ, chuông, cánh và hai đầu dây.

Kiểm bốn hướng nếu target yêu cầu, pixel scale, alpha, pivot chân/điểm neo, crop/frame mapping và trạng thái có thể độc lập với shape. Giữ timing, collider và dữ liệu damage do K-B quyết định. Đặt provenance ở `docs/dungeon-redesign/art/DR-P4-ART-01/`, PNG/metadata runtime ở `public/assets/dungeon/` theo naming hiện hành.

## Acceptance

- [x] Ảnh ghép đúng tỷ lệ touch/desktop, góc, thang xám và đông adds khớp phiên bản target đã duyệt, khác biệt được ghi.
- [x] Có thể tái xuất từ source, map frame/pivot rõ và filenames có thật. Bàn giao manifest và số đo cho [CODE-05](DR-P4-CODE-05.md).
- [x] Chỉ production sau lock và visual approval đúng scope. Visual actual trong game thuộc VERIFY-01.

Readiness: Technical PASS cho bộ nguồn (74 khung) · [hồ sơ](../../evidence/DR-P4-ART-01/README.md). Visual actual, ảnh ghép tỷ lệ chơi và user playtest: NOT CHECKED (VERIFY-01). Scale/pivot tự động cần đo trên renderer ở CODE-05.
