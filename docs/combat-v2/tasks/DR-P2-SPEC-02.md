# DR-P2-SPEC-02 — Ledger, bình và snapshot một map

Kind: DESIGN
Revision: 1
Status: DONE · TECHNICAL DESIGN ONLY
Owner approval: NONE cho các revision S2 mới
Last updated: 2026-11-22

`$dungeon-planning next` chọn [ticket SPEC-02](../../dungeon-redesign/planning/tickets/DR-P2-SPEC-02.md) sau SPEC-01. P3 hiện tiêm mốc thưởng và chưa dùng trạng thái bình. Outcome là thứ tự duy nhất từ input bình và damage batch đến ledger, draft, entry và checkpoint một map, dùng cùng kết quả trên touch và keyboard/mouse. Runtime, artwork/HUD, pattern/room của Boss và save bền vững thuộc các task sau.

[K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json), [K-A rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và R05/R09/R10 là baseline. [S2 Encounters rev3](../../dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) và [S2 Slice rev2](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md) đề xuất thời điểm commit cửa sau batch, cách xử lý trigger lỗi và checkpoint trước refill/receipt. Task design-only, reference visual thuộc các ticket concept. Áp dụng [Harness](../HARNESS.md) và [A-H2](../TASK_CARD_TEMPLATE.md).

**Technical PASS cho phạm vi đặc tả.** [Probe API và vector E03–E06](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-02.md) đối chiếu seed 808/42, biên hai ngưỡng, pause/stale request, offer K-A và scalar bình. Lượt này ghi expected P2 cho heal/full/refresh, ưu tiên Ward/Dash và fail→retry. P2 chưa có implementation, visual approval hoặc playtest cho hợp đồng này.

**NEXT ACTION:** Lượt `$dungeon-planning next` kế thực hiện DR-P2-SPEC-03 cho binding Chain Warden.
