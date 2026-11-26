# DR-P3-CODE-02 — Resolver stat, hit-family và support

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: Đã chọn ở lượt `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json), [Resolution rev1](../specs/DR-P3_RESOLUTION.md).
Execution card: [DR-P3-CODE-02](../../../combat-v2/tasks/DR-P3-CODE-02.md).

## Phạm vi và đầu vào

R02/R09 và oracle SPEC-02, cell queries K-W. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **Resolver compatibility/stats/hit events dùng chung**.

Cần hoàn tất [SPEC-02](DR-P3-SPEC-02.md). Các ticket dùng trực tiếp kết quả này gồm CODE-03, CODE-04, CODE-05.

## Thực hiện và nghiệm thu

Hiện thực matrix và thứ tự bucket/cap. Giữ danh tính cast/projectile/volley-family và visited target qua pierce/chain/echo. Phát kill duy nhất cho consumer sau resolve, tách cleanup.

Chạy oracle 72 cặp. A2 18,75/target ở ví dụ S3, chain không shotgun, echo không tự gọi echo. So số ở cap slow/shield/CD/duration và trường hợp đổi maxHP không hồi thêm.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-02/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

Technical PASS. [Báo cáo và trace resolver](../../evidence/DR-P3-CODE-02/README.md), 72 cặp compatibility, 18 focused test và 342 test toàn suite PASS. Build/typecheck PASS. API stat, hit/kill và session cleanup sẵn sàng cho CODE-03/04/05. Tích hợp quyền sở hữu effect và playtest P3 nằm ở các ticket sau.
