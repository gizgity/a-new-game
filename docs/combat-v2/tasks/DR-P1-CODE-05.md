# DR-P1-CODE-05 — Minimap SVG và nhãn vi/en

Kind: IMPLEMENT · Revision: 1 · 2026-11-18. Source request: “next, làm tới hết spec đã chốt”.
[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-CODE-05.md) · [Lock DR-P1 rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json).

## 1. Outcome và phạm vi

Minimap thụ động đọc từ WorldSession, fixed bounds/north-up, glyph và màu đúng PACK V1. Thay đổi UI ở fixture P1.

## 2. Thiết kế và dependency

CODE-03/04 DONE. Approved MINIMAP-T01 PACK V1, tham chiếu state-board-vi/png và sáu SVG do project vẽ. Giữ 112px slot và 8px padding.

## 3. Binding

Đọc A-H2, Harness, Master Plan, Design Bible, Reference Protocol, S1 rev4 và [precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Giữ logic gameplay ngoài ticket. Tổ chức module là lựa chọn implementation.

## 4. Acceptance

Đối chiếu unknown/discovery, locked/open/engaged/cleared, reload, player position, legend vi/en, pointer events và kích thước.

## 5. Approval

“Duyệt khóa DR-P1 rev1” (2026-11-17). Tách kết quả kỹ thuật khỏi nghiệm thu P1. Dừng nếu actual cần đổi contract đã khóa.


## 6. Implementation và đối chiếu

Renderer minimap đọc known cells từ session, giữ bounds cố định, legend vi/en, sáu glyph SVG gốc. Chrome headless: 36 trường hợp 320/1440, vi/en và chín trạng thái; 112², pointer-events none, labels không tràn. Bốn ảnh renderer của component cạnh states.json. Đã so board native 320 vi. Typecheck/build PASS. Shell đầy đủ do CODE-07 nối.

## 7. Bàn giao

Technical PASS. Local, chưa commit/deploy. [Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-05/states.json). Nghiệm thu P1 còn mở. NEXT ACTION: DR-P1-CODE-06 — renderer môi trường.
