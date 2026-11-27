# DR-P4-ART-03 — Tạo nguồn production Abyss Regent

Parent milestone: DR-P4
Kind: ART
Status: DONE · PRODUCTION SOURCE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: [DR-P4 lock rev1](../locks/DR-P4_LOCK.json) · LOCKED 2026-11-27
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-ART-03.md)

Dependencies (artifact, trong P4): [CONCEPT-03](DR-P4-CONCEPT-03.md).

## Phạm vi và đầu ra

Sau lock P4, mở card A-H2 và manifest pin đúng revision `DR-P4-REGENT-T01`. Dùng game-art tạo source ImageGen riêng cho Abyss Regent, không cắt từ mockup. Bàn giao asset nguồn, prompt và quyền, manifest export, atlas/metadata runtime cho idle/move, windup/active/recovery, hit/death, cùng hai bộ pose và chuỗi transform đúng target, cùng điểm neo cho cue/đạn. Ghi N/A kèm lý do cho trạng thái không tồn tại.

Kiểm bốn hướng nếu target yêu cầu, pixel scale, alpha, pivot chân/điểm neo, crop/frame mapping và trạng thái có thể độc lập với shape. Giữ timing, collider và dữ liệu damage do K-B quyết định. Đặt provenance ở `docs/dungeon-redesign/art/DR-P4-ART-03/`, PNG/metadata runtime ở `public/assets/dungeon/` theo naming hiện hành.

## Acceptance

- [ ] Ảnh ghép đúng tỷ lệ touch/desktop, góc, thang xám và đông adds khớp phiên bản target đã duyệt, khác biệt được ghi.
- [ ] Có thể tái xuất từ source, map frame/pivot rõ và filenames có thật. Bàn giao manifest và số đo cho [CODE-05](DR-P4-CODE-05.md).
- [ ] Chỉ production sau lock và visual approval đúng scope. Visual actual trong game thuộc VERIFY-01.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.

## Đồng bộ CONCEPT-03 rev3 · 2026-11-27

Target hiện hành là [concept rev3](../references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json), không dùng rev1/rev2 SVG. Source ImageGen production giữ đúng identity của rev3: mũ trùm nhọn, mặt nạ ngà khe mắt hổ phách, mão hào quang đồng, giáp vai ba tầng, tabard son, giáo-trượng, năm mảnh void và palette như được duyệt. Trạng thái cần có:
- pha 1: idle/move, Xuyên tuyến (giáo ngang), Quạt (tay đẩy, mảnh xếp quạt), Hai ấn (giáo cắm, ấn son hai tay);
- chuyển pha 1,4s: mão nổ, mặt nạ nứt, lõi void;
- pha 2: idle/move với mão gãy, nửa mặt nạ vỡ, chùy; Xuyên tuyến, Quạt và Nện;
- hit/death.

Điểm neo cần có: mũi giáo, tay đẩy, tâm năm mảnh và lòng bàn tay. Pha 2 cũng dùng Xuyên tuyến và Quạt theo K-B §2.3, nên cần pose pha 2 cho hai đòn này dù concept chưa vẽ riêng. Pose đó suy từ pha 1 cộng các chi tiết vỡ, ghi rõ là suy ra. Rev3 chưa có ảnh tỷ lệ chơi. Ảnh ghép production phải chứng minh tỷ lệ chơi, bốn góc, thang xám và năm adds theo [K-B rev7 §5](../specs/DR-P4_BOSSES.md#5-chỉ-mục-visual-và-evidence).

## Thực hiện · 2026-11-27

Chín sheet ImageGen (Codex) và atlas 105 khung `public/assets/dungeon/p4/regent-v1.{png,json}`, tái xuất bằng [export_regent.py](../../art/DR-P4-ART-03/export_regent.py); [manifest](../../art/DR-P4-ART-03/manifest-v1.json), [hồ sơ](../../evidence/DR-P4-ART-03/README.md). Pose pha 2 Xuyên tuyến/Quạt và transform t1–t4 là suy ra từ concept. Technical PASS (nguồn); ảnh ghép 320/844/1440, bốn góc, năm adds, visual actual thuộc VERIFY-01; visual approval và playtest NOT CHECKED. AC1/AC3 đạt, AC2 một phần.
