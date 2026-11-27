# DR-P4-CODE-03 — Triển khai bộ đòn Seal Binder

Parent milestone: DR-P4
Kind: CODE
Status: DONE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev7](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [SPEC-05](DR-P4-SPEC-05.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: DR-P4 lock rev1 (LOCKED, 2026-11-27)
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CODE-03.md)

Dependencies (artifact, trong P4): [CODE-01](DR-P4-CODE-01.md), [CODE-02](DR-P4-CODE-02.md) (hàng đợi tiếp viện và `BossMarkers`).

## Phạm vi và đầu ra

Nối profile Seal Binder rev2 theo K-B §2.6, thay ba đòn rev1 (Tam ấn, Vành phong tỏa, Thập tự):
- ấn tích token-owned: tối đa 4/5, gộp <1,5D, chỉ trên mặt sàn
- Ấn truy: dấu đuổi chụp Player live ở S+14i
- Vành kép: hai lớp, mỗi lớp một hit group
- Thập tự ấn: tập ≤3 ấn tích mới nhất, bỏ dần khi thiếu witness
- Giáng ấn: khóa L, kẹt ×1,5 trong 120 tick
- Kích ấn
- rotation hai pha và hai cặp
- D05 không áp Giáng ấn và lõi lớp 2

Mở rộng shape resolution vừa đủ (annulus hai biên, cross một group một contact, clip tường từng cánh). Snapshot xuất ấn tích, tập ấn tích, deadline, L/bóng, kẹt, lý do thay lượt, phase và vị trí cặp cho CODE-05. Giữ Warden, Archer và Boss khác ngoài scope.

## Acceptance

- [x] Ấn truy qua tick thật (deadline 30/44/58, emission riêng, ấn tích tạo ở deadline, gộp khi cùng tâm), Giáng ấn kẹt ×1,5 đúng cửa, Kích ấn tiêu ấn tích nổ, pha 2 ghép cặp không hồi giữa cặp. Annulus trong/trên biên/ngoài, cross giao điểm đúng một contact.
- [~] Proof tường/đường né theo K-B qua witness, terminal hủy nhịp chưa commit đã có test. Còn thiếu test từng ca: B-03, B-04, B-06–B-11, B-17 (chuyển CODE-06/VERIFY-01). Typecheck/build, 454/454 PASS.
- [x] Snapshot `boss.binder` (attack/strikes, marks, stuck, phase2, pair, reason) và emission nguồn `binder.<seal|ring|cross|descend|burst>` bàn giao cho CODE-05, không vẽ cue trong ticket logic.

Kết quả 2026-11-27: technical PASS (logic/admission), [hồ sơ](../../evidence/DR-P4-CODE-03/README.md). Visual N/A, user playtest NOT CHECKED.
