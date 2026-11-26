# DR-P2-COMBAT-VFX-VISIBILITY — Khôi phục khả năng đọc hiệu ứng đã có

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 rev1 và SKILL-T01 rev1
Last updated: 2026-11-23
Source request: Phản hồi chơi thử DR-P2 ngày 2026-11-23. Người dùng thấy sprite đã ổn và yêu cầu thể hiện hiệu ứng chém, bắn, kỹ năng và trúng đòn, kèm âm thanh và số sát thương.

## Phạm vi

Khôi phục outline của các đòn đã có và dấu trúng trong P2. Các nét chính đọc được trên thân quái, lớp báo nguy hiểm giữ ưu tiên. Các sự kiện ngắn được giữ tới khung vẽ đầu tiên khi một lần render xử lý nhiều tick. Tái dùng hình, nét và màu SKILL-T01 rev1, giữ pose, sprite, hitbox, damage, timing chiến đấu và input. Chất liệu/chuyển động rev2, âm thanh và số sát thương có phần việc riêng trong [hồ sơ phản hồi](../../dungeon-redesign/evidence/DR-P2-COMBAT-FEEDBACK/README.md).

## Binding và nghiệm thu

[Lock DR-P2 rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) · [SKILL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/README.md) · [CUES-T01 rev1](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-04/README.md). Giữ contact và điểm tới từ resolver. Nét vùng nâng khỏi bầy dùng mặt sàn trong mask. Dấu trúng nằm trên quái, dưới dấu báo đòn. Kiểm đòn trượt không vẽ hit, đòn đánh thật vẽ quanh đúng mục tiêu, bao gồm Player bị đánh. Đối chiếu desktop và touch ở cảnh đông, biên tường và chế độ render bỏ qua vài tick.

## Kiểm chứng

Typecheck/build, 429 test và Chrome PASS cho ca A1/A5 trên 390 dọc, A2 đối chứng desktop và Player nhận hit thật. Combat rev2 và phản hồi mới tiếp tục là các phần việc riêng trong hồ sơ phản hồi. [Ảnh và trace](../../dungeon-redesign/evidence/DR-P2-COMBAT-FEEDBACK/README.md).

NEXT ACTION: Đối chiếu lớp hiệu ứng đã phục hồi trên thiết bị người dùng.
