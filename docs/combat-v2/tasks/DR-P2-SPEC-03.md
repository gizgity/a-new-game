# DR-P2-SPEC-03 — Binding một Chain Warden cho lát cắt

Kind: DESIGN  
Revision: 1  
Status: DONE · TECHNICAL DESIGN ONLY  
Owner approval: NONE cho S2 Slice rev3  
Last updated: 2026-11-22

`$dungeon-planning next` chọn [SPEC-03](../../dungeon-redesign/planning/tickets/DR-P2-SPEC-03.md) sau SPEC-02. [Fixture P3](../../../src/game/dungeon/fixtureRun.ts) hiện thử reward, còn [arena Q7C/Q8C](../../../src/game/combat.ts) dùng bộ đòn riêng. Một kết quả cần đạt là hợp đồng Warden nấc 1 từ lúc vào phòng đến verdict K-E, dùng K-W rev2, K-A rev1 và R08/R09. Lượt này là thiết kế cho đúng một Boss. P4 giữ roster rộng, P5 giữ settlement lưu bền vững, bản thử P2 chờ code sau lock.

[S2 Slice rev3](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md) đề xuất pose trước windup, ba hình đòn, hit theo clock K-A, queue tiếp viện và xử lý cuối batch. [Q7C](../../art-reference/README.md#boss) cung cấp identity và reference pose lịch sử. Target `DR-P2-WARDEN-T01` thuộc CONCEPT-02. Giữ giao dịch SPEC-02 và áp [Harness](../HARNESS.md), [A-H2](../TASK_CARD_TEMPLATE.md).

**Technical PASS cho đặc tả.** [Bằng chứng](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-03/README.md) kiểm nguồn và probe K-W/K-A ở tám hướng phòng, seed 808/42, ca D05 +3,5%, slot và contact của đầu móc. Trace queue, batch và checkpoint là expected cho CODE-06/07. Chưa có spec lock P2, runtime P2, visual approval hoặc playtest cho binding này.

**NEXT ACTION:** Lượt `$dungeon-planning next` kế thực hiện DR-P2-CONCEPT-01 cho target bầy và marker rarity.
