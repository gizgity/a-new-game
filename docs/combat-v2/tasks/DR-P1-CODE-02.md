# DR-P1-CODE-02 — Va chạm và đường đi trên mask G2

Kind: IMPLEMENT · Revision: 1 · 2026-11-18. Source request: “next, làm tới hết spec đã chốt”.
[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-CODE-02.md) · [Lock DR-P1 rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json).

## 1. Outcome và phạm vi

Thay arena clamp ở query của nhánh thử bằng truy vấn disc, LOS, path và slide. Consumer combat và scene nằm ngoài scope.

## 2. Thiết kế và dependency

CODE-01 DONE. S1 §5/6, G2 §4, ticket rev6. Mọi truy vấn dùng world px, gate state/version và bán kính caller truyền. Non-visual.

## 3. Binding

Đọc A-H2, Harness, Master Plan, Design Bible, Reference Protocol, S1 rev4 và [precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Giữ logic gameplay ngoài ticket. Tổ chức module là lựa chọn implementation.

## 4. Acceptance

Kiểm góc lõm, Dash delta lớn, Actor rộng, gate đóng hai chiều, A* không cắt góc, invalid input và đường xuyên tường. Đối chiếu contact fraction/normal thực.

## 5. Approval

“Duyệt khóa DR-P1 rev1” (2026-11-17). Tách kết quả kỹ thuật khỏi nghiệm thu P1. Dừng nếu actual cần đổi contract đã khóa.


## 6. Implementation và đối chiếu

Query disc và segment dùng cùng mask và gate version, kiểm tĩnh/sliding/đạn/LOS/A* trên góc và cửa. 306/306 tests, typecheck và build PASS. Combat thực cho AI P2, hit resolver/Dash P3, Boss P4 còn chờ các consumer. Non-visual.

## 7. Bàn giao

Technical PASS. Local, chưa commit/deploy. [Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-02/results.json). Nghiệm thu P1 còn mở. NEXT ACTION: DR-P1-CODE-03 — camera và phép đổi tọa độ.
