# DR-P2-CODE-08 — Renderer bầy quái và Chain Warden trên lượt P2

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: `$dungeon-planning next`, ngày 2026-11-23.
Docs read: AGENTS, HANDOFF, P0, WORKFLOW, SPEC_LOCK, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, ART_BIBLE, P2 plan và S2 rev3.

## Phạm vi và kết quả

Entry P2 phát sprite production theo vai trò, cấp, hướng và tick. Dấu báo cho quái, affix, Boss và năm vị trí tiếp viện đọc cùng geometry và state với resolver. Đầu móc dùng tọa độ bay thật. Phạm vi dừng ở renderer P2. NPC combat, hitbox, HUD, camera, input, loot và các entry khác tiếp tục theo contract hiện hành.

## Binding

[Lock DR-P2 rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) được user xác nhận “Duyệt khóa DR-P2 rev1” ngày 2026-11-23. Manifest pin S2 Encounters và Slice rev3, PACK-T01 rev2 (“ok đúng r”, 2026-11-22), WARDEN-T01 rev1 (“duyệt”, 2026-11-22) và CUES-T01 rev1 (“ok duyệt”, 2026-11-23). [Atlas bầy và mapping](../../dungeon-redesign/evidence/DR-P2-ART-01/README.md) · [Atlas Warden và điểm neo móc](../../dungeon-redesign/evidence/DR-P2-ART-02/README.md) · [Entry sống](../../dungeon-redesign/evidence/DR-P2-CODE-07/README.md). Nguồn production và quyền dùng nằm trong manifest của ART-01/02.

## Kiểm chứng

- [x] 17 mẫu, bốn hướng, pose và tỷ lệ đứng Warden/Player/Grunt tiếp viện 80/40/40 ở zoom 1.
- [x] Đối chiếu cue thường, ba affix, ba đòn Boss, đầu móc cắt tường, năm dấu tiếp viện, contact, pause và cleanup.
- [x] Chụp renderer ở 320/390 dọc, 844 ngang, 1440 desktop, crowd 30–60/80/120, bốn góc và thang xám. Ghi riêng ca chẩn đoán, thời gian tải atlas và frame time.
- [x] Typecheck, build, 428 test và regression P1/P3/arena.

## Triển khai và bàn giao

`p2View.ts` nối atlas, pose, trúng đòn và terminal với tick. `p2ThreatView.ts` vẽ cue từ geometry thực, dùng chung hướng volley với resolver, cache phần cắt mask và giữ cue trên thân quái để tăng khả năng đọc. `dungeonFixture.ts` nhập renderer và nạp atlas riêng P2. [Báo cáo và đối chiếu renderer](../../dungeon-redesign/evidence/DR-P2-CODE-08/README.md).

Technical PASS trên working tree. User visual/playtest của bản tích hợp chờ sau HUD production. Ở góc dưới touch HUD còn che một phần cue, và thang xám 120 quái làm giảm khả năng phân biệt cấp.

NEXT ACTION: `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-09.
