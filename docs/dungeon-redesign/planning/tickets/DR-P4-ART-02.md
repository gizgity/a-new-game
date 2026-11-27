# DR-P4-ART-02 — Tạo nguồn production Seal Binder

Parent milestone: DR-P4
Kind: ART
Status: DONE · PRODUCTION SOURCE (DD-0004)
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: [DR-P4 lock rev1](../locks/DR-P4_LOCK.json) · LOCKED 2026-11-27
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-ART-02.md)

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

## Chọn hướng nguồn · 2026-11-27

Audit [P4-AUDIT-03](../DR-P4_READINESS_AUDIT.md#p4-audit-03--chốt-cách-làm-nguồn-production-binder-art-02) hỏi chọn giữa ImageGen và vẽ bằng code. User trả lời: “Vẽ bằng code”. Theo AGENTS.md, đổi quy tắc art cần user gọi `/design-decision` để ghi decision Approved trước. Chưa đổi đoạn phạm vi đầu ticket.

## DD-0004 · 2026-11-27

User đã gọi `/design-decision`. [DD-0004](../../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code) ở trạng thái Approved: sprite runtime Binder vẽ bằng code, giữ identity concept rev2, chỉ áp dụng cho Binder. Art Bible ghi ngoại lệ đúng scope này. Đoạn phạm vi đầu ticket (source ImageGen) được thay bằng DD-0004: bàn giao code vẽ sprite, metadata pose/pivot/neo hiệu ứng cho CODE-05, cùng ảnh ghép tỷ lệ chơi như acceptance. Không có source ImageGen. Phạm vi cụ thể và lock binding chốt khi lock P4.

## Thực hiện · 2026-11-27

Đã vẽ bằng code theo DD-0004: [draw_binder.py](../../art/DR-P4-ART-02/draw_binder.py) → atlas 11 khung `public/assets/dungeon/p4/binder-v1.{png,json}`, [manifest](../../art/DR-P4-ART-02/manifest-v1.json), contact board và ảnh ghép lên capture phòng 390. Bốn hướng N/A (một góc). [Hồ sơ](../../evidence/DR-P4-ART-02/README.md). Technical PASS (nguồn); ảnh ghép 320/844/1440, thang xám đông adds và visual actual thuộc VERIFY-01; visual approval và playtest NOT CHECKED. Acceptance AC1/AC3 đạt, AC2 một phần.
