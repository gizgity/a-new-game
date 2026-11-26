# DR-P1-CODE-06 — Renderer môi trường P1

Kind: IMPLEMENT · Revision: 1 · 2026-11-18. Source request: “next, làm tới hết spec đã chốt”.
[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-CODE-06.md) · [Lock DR-P1 rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json).

## 1. Outcome và phạm vi

Tích hợp PNG production qua Phaser Image, cull và hủy layer theo thế giới. Cửa lấy state authoritative, occluder dựa geometry và ưu tiên P0. Damage/AI/physics không đọc bitmap.

## 2. Thiết kế và dependency

ART-01 + CODE-01/02/03/04 DONE. ENV PACK V1, CAMERA V7. Đã mở comparison-v3, Q7C crowd-390, ảnh camera V7 và metadata production. G2 trùng toàn bộ ô ở C00/C07/C01/C08.

## 3. Binding

Đọc A-H2, Harness, Master Plan, Design Bible, Reference Protocol, S1 rev4 và [precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Giữ logic gameplay ngoài ticket. Tổ chức module là lựa chọn implementation.

## 4. Acceptance

Ảnh renderer thật ở 3 biến thể, 4 cửa, near wall/crowd/gray/góc, kiểm placement, culling/cleanup. Bằng chứng full shell cập nhật sau khi có bridge.

## 5. Approval

“Duyệt khóa DR-P1 rev1” (2026-11-17). Tách kết quả kỹ thuật khỏi nghiệm thu P1. Dừng nếu actual cần đổi contract đã khóa.


## 6. Implementation và đối chiếu

World renderer dùng chunk Phaser Image 256 world px, floor/mask thật, regional art ở primary binding và kit chung ở ngoài, cửa 4 state lấy metadata parts. Tách layer body/occluder/cue/Player. 42 ảnh Phaser Canvas và trace culling/release, 0 child/texture chunk sau hủy. Camera/crowd fixtures dùng pose và subset đã ghi của reference, cue injected. C00/01/07/08 trùng toàn bộ walkable cells của worksheet. So artwork/scale primary, grayscale, foreground và góc với PACK V1. Agent review kỹ thuật; full shell, traversal và user playtest thuộc bước sau. Typecheck/build PASS.

## 7. Bàn giao

Technical PASS. Local, chưa commit/deploy. [Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-06/frames.json). Nghiệm thu P1 còn mở. NEXT ACTION: DR-P1-CODE-07 — entry fixture memory-only và scene bridge.
