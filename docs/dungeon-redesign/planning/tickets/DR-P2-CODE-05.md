# DR-P2-CODE-05 — Biến lệnh bình thành heal và charge thật

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `next` · 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §3, E04/E05 và K-A Actions.
Lock binding: [DR-P2 LOCKED rev1](../locks/DR-P2_LOCK.json) · Encounters rev3, K-A rev1, K-W rev2
Execution card: [DR-P2-CODE-05](../../../combat-v2/tasks/DR-P2-CODE-05.md)

## Intent và scope

Hiện trạng: Controls đã gửi một lệnh bình. Tài nguyên/reuse/HoT chưa gắn dungeon combat.
Outcome: Flask theo K-A press-edge, tiêu/nạp/hồi đúng cùng tick và không farm.
IN: Biến lệnh bình thành heal và charge thật.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-04](DR-P2-CODE-04.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Nối charge eligibility, potion request, HP ownership và node scalars. Clock deadline, HoT refresh, full/overflow/pause/defeat, reject trạng thái lỗi. Tách read-only snapshot dùng chung HUD và settlement; giữ Dash/cast không ngắt.
Output dự kiến: Runtime flask model/trace evidence/DR-P2-CODE-05, cho CODE-06/07/09.

## Visual, UI và môi trường

N/A ảnh mới; bind state vào control thật, target HUD thuộc CODE-09.

## Acceptance và evidence

- [x] Timeline 100→60→20, 11,52 charge qua modifier, HoT/full/reset, 29/30 tick, pause giữa reuse/HoT, cùng tick Dash/Ward+F và add nạp đúng. Chrome kiểm touch `pointercancel`, giữ/thả, keyboard release/fresh press.
- [x] Typecheck/build và 416 test PASS. [Báo cáo](../../evidence/DR-P2-CODE-05/README.md), [trace mô phỏng](../../evidence/DR-P2-CODE-05/trace.json) và [trace trình duyệt](../../evidence/DR-P2-CODE-05/browser.json) đối chiếu C16. Thiết bị thật thuộc VERIFY-01.

## Readiness và bàn giao

Technical: PASS. Visual HUD: CODE-09. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` sau thực hiện DR-P2-CODE-06 để chạy Chain Warden và adds trong batch K-A.
