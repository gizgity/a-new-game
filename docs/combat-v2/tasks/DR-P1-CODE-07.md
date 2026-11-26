# DR-P1-CODE-07 — Đường vào dungeon P1 memory-only

Kind: IMPLEMENT · Revision: 1 · 2026-11-18. Source request: “next, làm tới hết spec đã chốt”.
[Ticket](../../dungeon-redesign/planning/tickets/DR-P1-CODE-07.md) · [Lock DR-P1 rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json).

## 1. Outcome và phạm vi

Boot fixture riêng qua ?playtest=dungeon-p1. Gắn scene, real input, session, camera, environment, minimap, error/retry. Default đi bootstrap legacy.

## 2. Thiết kế và dependency

CODE-01…06 và ART-01 DONE. Đã đọc index/main, ArenaScene/TouchControls, progression SAVE_KEY/PENDING_KEY. Snapshot rỗng được ghi là geometry fixture, progress/gate scenario chỉ tín hiệu injected.

## 3. Binding

Đọc A-H2, Harness, Master Plan, Design Bible, Reference Protocol, S1 rev4 và [precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Giữ logic gameplay ngoài ticket. Tổ chức module là lựa chọn implementation.

## 4. Acceptance

Kiểm browser trên touch/keyboard, enter, traversal, cancel trên pause/resize/blur, retry/rebuild cùng seed và storage spy. Đưa đường vào gate/pending riêng cho playtest.

## 5. Approval

“Duyệt khóa DR-P1 rev1” (2026-11-17). Tách kết quả kỹ thuật khỏi nghiệm thu P1. Dừng nếu actual cần đổi contract đã khóa.


## 6. Kết quả và bằng chứng

Đường vào `?playtest=dungeon-p1` nối Phaser, camera, input, fog và cửa Boss. Chrome headless có trace di chuyển và pause/resume/blur/resize/reset ở 390×844 touch và 1440×1000 keyboard, cùng ba ca cửa dùng progress injected đã ghi nhãn. Seed lỗi và retry giữ nguyên lỗi, không có session active. Không có lệnh đọc/ghi hai khóa save trong fixture. Hỗ trợ SHA-256 khi môi trường HTTP LAN thiếu SubtleCrypto với cùng digest canonical. 311/311 tests, typecheck và build PASS.

[Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-07/flows.json).

## 7. Bàn giao

NEXT ACTION: DR-P1-VERIFY-01 — đối chiếu world/queries/lifecycle S1.
