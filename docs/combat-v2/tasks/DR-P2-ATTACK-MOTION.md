# DR-P2-ATTACK-MOTION — Chuyển động combat thấy được ở tốc độ chơi

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: P3-SKILL-VFX-R2 rev2 đã duyệt; người dùng yêu cầu hiệu ứng thật trên entry P2.
Last updated: 2026-11-23

Triển khai các lớp động của đòn và contact trong P2. Đọc tick phát đòn, góc/bán kính/đường bay và hit từ batch. Dùng dải kiếm jade, lõi đạn thoi, đường xung và nổ hổ phách từ mẫu đã duyệt. Lửa/khói/lốc có hạng mục source production riêng. Lớp báo nguy hiểm trên VFX Player; giữ pose, sprite, hitbox và input. [Target rev2](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md).

Acceptance: trong Chrome tốc độ chơi có quét/cú nổ khác nhau theo frame, vệt bắn đọc được theo path thật, hit Quái và Player có nhấn riêng, và pause giữ tick. Kiểm entry LAN mới và phần còn thiếu trên thiết bị người dùng.

Technical PASS cho lớp chuyển động hình học. Chrome ghi A1, A2, A5 và Player nhận hit trong cảnh P2. Focused test xác nhận dải chém còn chuyển động sau outline, đóng băng khi pause rồi dọn ở deadline. Chất liệu texture rev2, âm thanh và số damage theo hồ sơ phản hồi. [Ảnh và trace](../../dungeon-redesign/evidence/DR-P2-LIVE-REPAIR/README.md).
