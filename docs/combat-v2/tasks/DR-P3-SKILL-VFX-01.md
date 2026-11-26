# DR-P3-SKILL-VFX-01 — Giữ hiệu ứng tại lần vẽ đầu

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: Phản hồi trực tiếp về VFX mất trên bản chơi thử. Visual SKILL-T01 rev1 và lock P3 rev1 có hiệu lực.
Last updated: 2026-11-22
Related phase: Dungeon P3 · follow-up sau VERIFY-01
Source request: “bản chơi thử t để ý vẫn k có vfx j, skill k có hiệu ứng, chỉ nhấp nháy cái vòng”, hội thoại hiện tại.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, ART_BIBLE, A-H2, K-A Actions và SKILL-T01.

## 1. Một thay đổi

Giữ cue ngắn đã phát của Liềm quét, Sóng xung và Chấn nổ tới lần canvas vẽ đầu tiên. Chrome seed 808 tái hiện cả ba đòn có hit nhưng thiếu cue khi dồn sáu tick vào một khung. Cửa sổ hiện tại chỉ ba tick kể từ commit. Lượt này chỉ khôi phục việc quan sát cue đã được duyệt. Damage, hình học, màu, action timing, cooldown, input và hiệu ứng đang duy trì giữ theo baseline.

## 2. Binding và phạm vi

[SKILL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json), “Duyệt visual DR-P3-SKILL-T01 rev1”, ngày 2026-11-19. [K-A lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [baseline CODE-08](../../dungeon-redesign/evidence/DR-P3-CODE-08/README.md). Cue dùng đúng hình học từ commit. Cách giữ cue đến lần vẽ đầu là sửa triển khai bên trong target hiện hành. Supersedes: NONE. Artwork mới và tăng độ mạnh của thiết kế VFX nằm ngoài lượt sửa này.

## 3. Acceptance và evidence

- [x] Chrome desktop A1/A3 và touch 390 A5 có đúng cue ở lần vẽ đầu sau khung 100 ms, giữ hit và mốc commit tương đối của baseline. Nếu thời hạn ba tick đã qua, cue biến mất ở tick mới kế tiếp.
- [x] Cue giữ cửa sổ ba tick trong nhịp vẽ thường. Ca Dash hủy trước commit và pause/reset trong suite PASS.
- [x] Typecheck/build và 380 test PASS. Chrome tải đúng bundle `dungeonActionFixture-OLYTrOYu.js` từ bản thử local. [Evidence và cách thử](../../dungeon-redesign/evidence/DR-P3-SKILL-VFX-01/README.md).

Technical: PASS. Visual: binding target hiện hành. User playtest: AWAITING USER. Thiết bị vật lý chưa kiểm. Không commit/push/deploy.

NEXT ACTION: Người chơi thử lại cue ba chiêu trên bản local và phản hồi chiêu nào còn khó thấy.
