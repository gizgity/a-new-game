# DR-P2-SPEC-01 — Hợp đồng bầy, AI và affix

Kind: DESIGN
Revision: 1
Status: DONE · TECHNICAL DESIGN ONLY
Owner approval: NONE cho S2 rev2
Last updated: 2026-11-22

`$dungeon-planning next` chọn `repair_task` cho P2-SPEC-01-G1. Trước bước này S2 rev1 chỉ có nhịp theo R07 và chưa phân loại Volatile tự hủy. Mục tiêu là ghi đủ điều kiện sinh roster sống, đọc cue, tiếp cận/quay về và giữ cửa đủ điều kiện sau khi dọn tuyến chính. Phạm vi theo [ticket SPEC-01](../../dungeon-redesign/planning/tickets/DR-P2-SPEC-01.md), [Harness](../HARNESS.md) và [A-H2](../TASK_CARD_TEMPLATE.md). Bình chi tiết, Boss, visual, runtime và deployment thuộc task khác.

Nguồn baseline là [R05–R10](../../dungeon-redesign/REVIEW_V1.md#r05), [K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json), [K-A rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json). [S2 rev2](../../dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) đề xuất cách chụp mục tiêu, phân lượt windup, phân xử tại deadline, RNG affix và terminal tự hủy. Touch và keyboard/mouse dùng cùng world point, zone và clock. Tham chiếu visual mới thuộc CONCEPT-01.

**Technical PASS cho phạm vi đặc tả.** [Vector và ca kiểm](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-01/README.md) gồm digest 808 đã nghiệm thu, seed 1 có blue escort tự hủy, phép kiểm ngưỡng và replay, query góc/tường thật, timeline AI dự kiến. Runtime AI, build, visual và playtest P2 chưa kiểm. G1 đóng ở mức tài liệu. Chi tiết candidate còn chờ khóa cùng hồ sơ P2.

**NEXT ACTION:** Lượt `$dungeon-planning next` kế thực hiện DR-P2-SPEC-02 theo selector.
