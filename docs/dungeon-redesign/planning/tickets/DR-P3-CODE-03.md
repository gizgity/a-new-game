# DR-P3-CODE-03 — Bốn kiểu main trong world rev2

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: [DR-P3 rev1](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-03](../../../combat-v2/tasks/DR-P3-CODE-03.md).

## Phạm vi và đầu vào

SPEC-01/02, S3 §1–2 và WorldQueries. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **A1–A4 sinh hit/cue theo world geometry**.

Cần hoàn tất [CODE-01](DR-P3-CODE-01.md), [CODE-02](DR-P3-CODE-02.md). Các ticket dùng trực tiếp kết quả này gồm CODE-07.

## Thực hiện và nghiệm thu

Ráp sweep cone, đạn tuyến tính, nova tại Player và beam có clock vào action/resolve. Dùng firstWallHit/lineOfSight cho các hình tương ứng, test góc phòng bất đối xứng và gate engaged.

Mỗi main có trace hit/miss tại mép hitbox/tường. Giữ move khi đánh, beam giảm tốc đúng luật, nhả/giữ không thêm tick. Hai chế độ input không đổi damage/RNG.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-03/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

**Technical PASS** theo lock P3 rev1. A1–A4 nối clock, hit batch và cue ở tọa độ world. Typecheck/build, 7 focused và 349 test toàn suite PASS. Chrome đối chiếu chuột và touch giả lập trên ba viewport. [Báo cáo và trace](../../evidence/DR-P3-CODE-03/README.md). Renderer còn ở CODE-08. User playtest P3 ở VERIFY-01.
