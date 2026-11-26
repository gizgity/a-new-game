# DR-P1-CODE-04 — Fog và state cửa Boss

Kind: IMPLEMENT · Revision: 1 · 2026-11-18. Source request: “next, làm tới hết spec đã chốt”.
[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-CODE-04.md) · [Lock DR-P1 rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json).

## 1. Outcome và phạm vi

WorldSession in-memory cho discovery, nhận progress theo whole batch và xác nhận một lần khi Player tự đến cửa. Không thưởng hoặc spawn Boss.

## 2. Thiết kế và dependency

CODE-01/02 DONE, S1 §6/8/10 W-I04. Gate state quyết định maskVersion. Tín hiệu tiến độ và Boss được inject có nhãn ở fixture.

## 3. Binding

Đọc A-H2, Harness, Master Plan, Design Bible, Reference Protocol, S1 rev4 và [precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Giữ logic gameplay ngoài ticket. Tổ chức module là lựa chọn implementation.

## 4. Acceptance

Test reveal/LOS/range, pending, dead, stale identity/token/sequence, pause, accept/clear, rebuild và cache invalidation.

## 5. Approval

“Duyệt khóa DR-P1 rev1” (2026-11-17). Tách kết quả kỹ thuật khỏi nghiệm thu P1. Dừng nếu actual cần đổi contract đã khóa.


## 6. Implementation và đối chiếu

WorldSession quản lý fog, discovery, sequence/token, progress sau batch, một request khi qua cửa và kiểm lại state lúc accept. Tests và trace dùng commands injected. 310/310 tests, typecheck và build PASS. Combat/save thuộc consumer.

## 7. Bàn giao

Technical PASS. Local, chưa commit/deploy. [Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-04/session.json). Nghiệm thu P1 còn mở. NEXT ACTION: DR-P1-CODE-05 — minimap thụ động.
