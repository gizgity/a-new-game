# DR-P1-CODE-03 — Camera C2 và input theo world

Kind: IMPLEMENT · Revision: 1 · 2026-11-18. Source request: “next, làm tới hết spec đã chốt”.
[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-CODE-03.md) · [Lock DR-P1 rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json).

## 1. Outcome và phạm vi

Adapter cho camera G2, phép chiếu thuận/ngược, follow và invalidation input. Scene nhánh chính và action/combat ngoài phạm vi.

## 2. Thiết kế và dependency

CODE-01 DONE, CAMERA-T01 V7/C2 rev1/Addendum rev1 đã duyệt. Đọc ảnh M390 entry V7, cơ chế resize/blur/pointer của ArenaScene hiện hành.

## 3. Binding

Đọc A-H2, Harness, Master Plan, Design Bible, Reference Protocol, S1 rev4 và [precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Giữ logic gameplay ngoài ticket. Tổ chức module là lựa chọn implementation.

## 4. Acceptance

Đối chiếu tám rect của C2, vòng 7D cùng margin, DPR, inverse world pointer, touch direction, freeze/resume, fresh press. Actual scene do CODE-07 nối.

## 5. Approval

“Duyệt khóa DR-P1 rev1” (2026-11-17). Tách kết quả kỹ thuật khỏi nghiệm thu P1. Dừng nếu actual cần đổi contract đã khóa.


## 6. Implementation và đối chiếu

Camera C2 và DOM input adapter chạy qua focused test tám layout, inverse/guard/freeze, Chrome headless 390×844 với touch/DPR2 và 1440×1000 keyboard–mouse. Hai ảnh bên cạnh browser.json là adapter riêng. Full-scene actual do CODE-07/VERIFY-02 cung cấp. 308/308 tests, typecheck và build PASS.

## 7. Bàn giao

Technical PASS. Local, chưa commit/deploy. [Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-03/browser.json). Nghiệm thu P1 còn mở. NEXT ACTION: DR-P1-CODE-04 — fog và gate session.
