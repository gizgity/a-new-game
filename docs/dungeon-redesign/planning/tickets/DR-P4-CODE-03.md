# DR-P4-CODE-03 — Triển khai bộ đòn Seal Binder

Parent milestone: DR-P4
Kind: CODE
Status: PLANNED
Revision: 1
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CODE-01](DR-P4-CODE-01.md).

## Phạm vi và đầu ra

Nối Tam ấn, Vành phong tỏa và Thập tự của Seal Binder. Mở rộng shape resolution vừa đủ để nhiều phần dùng cùng định nghĩa cho rendering và cho một contact theo group. Ràng buộc ba nhịp nổ theo snapshot, cả hai rìa annulus và giao điểm cross, dùng LOS/mask. K-B pose chỉ báo nếu đường tuần tự còn hợp lệ, áp D05 theo spec. Snapshot xuất cue/deadline cho CODE-05. Giữ Warden và Boss khác ngoài scope.

## Acceptance

- [ ] Vector cả ba dấu qua tick thật, annulus trong/trên biên/ngoài, cross giao điểm đúng một contact.
- [ ] Proof tường/đường né theo K-B, terminal hủy nhịp chưa commit. Typecheck/build và focused geometry/batch tests sau lock.
- [ ] Bàn giao snapshot và trace cho CODE-05, không vẽ cue trong ticket logic.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.
