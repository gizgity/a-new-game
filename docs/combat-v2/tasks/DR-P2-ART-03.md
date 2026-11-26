# DR-P2-ART-03 — Mặt đá hóa cho nút combat

Status: DONE · PRODUCTION SOURCE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 lock rev1 và DR-P2-FLASK-T01 rev2
Last updated: 2026-11-23
Related phase: DR-P2 · ART-03
Source request: Lệnh `$dungeon-planning next` trong hội thoại hiện tại.

## 1. Một thay đổi

Bàn giao một mặt đá xám sứt cạnh có alpha, dùng chung cho năm nút combat khi hóa đá. Mặt nút P3 và bố cục trên capture thật là baseline. Phạm vi gồm nguồn ImageGen sản xuất riêng, export và ảnh đối chiếu. Logic sẵn sàng, glyph, số, vòng hồi, input và tích hợp HUD thuộc CODE-09.

## 2. Phương án

Giữ mặt chính diện gần tròn, cạnh vát sứt rõ, vùng giữa tối và yên để đọc glyph, điểm, thời gian, lượt và phím. Một ảnh vuông dùng trong box 46 CSS px và box Chính touch 64 CSS px. Kiểm tại 320/390 dọc, 844 ngang, 1440 desktop, cảnh đông, thang xám và bốn góc.

## 3. Binding

- [DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) · [S2 Encounters rev3 §3](../../dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md#3-ledger-bình-và-thứ-tự-tick).
- [FLASK-T01 rev2](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-03/rev2/manifest.json) và [bộ ảnh đã duyệt](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-03/rev2/README.md). Hình chỉ khóa diện mạo và phân biệt hai mặt nút.
- [Capture P3 HUD thật](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/images/M390-combat-v4.png) cho kích thước, vị trí và tương phản cùng nền đông.

## 4. Tiêu chí

- [x] Một nguồn ImageGen sản xuất độc lập, alpha sạch, export 22.278 byte và có manifest/prompt/hash.
- [x] Cạnh phiến đá rõ ở 46/64 px, vùng giữa giữ độ tương phản của chữ/glyph. Đã so 16 cặp ảnh fixture P3.
- [x] Đã bàn giao đường dẫn và cách đặt asset cho CODE-09.

## 5. Approval

“Duyệt khóa DR-P2 rev1” ngày 2026-11-23 theo [biên bản](../../dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json). “ok duyệt” ngày 2026-11-23 cho hai trạng thái mặt nút của FLASK-T01 rev2. Dừng khi mặt production lệch đáng kể so với target.

## 6. Thực hiện và bằng chứng

[Nguồn, prompt, asset và hash](../../dungeon-redesign/art/DR-P2-ART-03/manifest-v1.json) · [Ảnh đối chiếu và cách gắn vào HUD](../../dungeon-redesign/evidence/DR-P2-ART-03/README.md). WebP 192×192 lossless, xuất độc lập từ PNG ImageGen. Tái xuất, typecheck/build, asset dist và kiểm box/glyph 46/64 px đều PASS. Kiểm bốn viewport, màu/thang xám, nền đông và bốn góc. Chưa có commit.

## 7. Bàn giao

Technical PASS cho nguồn production và đối chiếu tĩnh. Visual target FLASK-T01 rev2 đã duyệt. HUD có thể chồng lên Player sát góc. Nhịp chuyển trạng thái, độ che actor/cue trong trận, input và thiết bị thật thuộc CODE-09 và VERIFY-01.

**NEXT ACTION:** CODE-09 dùng asset khi được giao và dependency còn lại đã hoàn tất.
