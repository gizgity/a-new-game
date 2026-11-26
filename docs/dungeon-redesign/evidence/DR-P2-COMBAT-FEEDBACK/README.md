# Phản hồi chơi thử P2 — Hiệu ứng và phản hồi khi đánh

2026-11-23 · Người dùng xác nhận sprite nhân vật/quái đã ổn và yêu cầu thấy chém, bắn, skill, phản hồi khi Player và quái trúng đòn, số sát thương và âm thanh. DR-P2 vẫn chờ nghiệm thu bản tích hợp. [Card sửa hiển thị](../../../combat-v2/tasks/DR-P2-COMBAT-VFX-VISIBILITY.md).

## Đã sửa và đối chiếu

P2 nhận các cue mảnh của SKILL-T01 rev1. Nét tấn công và dấu trúng có thể chìm dưới actor; projectile kết thúc hoặc dấu trúng hết hạn giữa các lần render có thể biến mất trước khi được nhìn thấy. Bản sửa nâng outline đòn và dấu contact trên lớp quái, dưới dấu báo nguy hiểm. Nét vùng cắt theo mask tường. Vệt bay/va chạm thật còn ở frame đầu có thể vẽ, sau đó dọn theo tick. Giữ nguyên sprite, pose, damage, hitbox và nhịp gameplay.

Chrome seed 808/42 kiểm [Liềm quét](M390-slice.webp), [Chấn nổ](M390-blast.webp), [Player trúng đòn](M390-playerHit.webp) và [Đạn xuyên](D1440-shot.webp) ở build A2 đối chứng. [Trace](browser.json) ghi hit và điểm path từ resolver. Typecheck, build và 429 test PASS, có ca đạn xuyên đã chạm mục tiêu trước lần render đầu. Visual của bản tích hợp trên thiết bị người dùng tiếp tục cần kiểm.

## Phần cần làm tiếp

| Phần | Hiện trạng và điều kiện đạt |
| --- | --- |
| VFX A1–A8 rev2 | Mẫu chuyển động đã được duyệt. Phiên bản chạy vẫn dùng cue rev1 đã sửa khả năng đọc. Cần nguồn production riêng cho lưỡi chém, đầu đạn, vết rạn, lửa/khói, sợi điện và lốc; sheet minh họa chỉ dùng để đối chiếu. Nối vào pha cast, path, contact, pulse và expiry thật. Kiểm ở tốc độ 1× với bầy đông, trước khi gọi là đã tích hợp. [Mẫu rev2](../../planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md) |
| Âm thanh combat | Entry P2 đang tắt audio. Khối kế tiếp lấy cue đã duyệt ở Q12A để làm audition riêng cho event P2: tiếng vung/bắn/phát skill từ commit, tiếng tiếp xúc từ hit, và `hurt` riêng khi HP Player giảm. Gộp hit cùng cast và giữ cap. Kiểm miss/cancel, tạm dừng và mở khóa audio bằng gesture trên điện thoại. Xác nhận bản đồ cue P2 trước khi tích hợp; nhạc và progression audio P6 nằm ngoài lát cắt. [Thư viện và event map Q12A](../../../q12a/README.md#audit-và-event-map) |
| Số sát thương | P2 chưa có lớp hiển thị. Dùng lượng HP thực mất từ `DungeonHitEvent.damage` làm nguồn đề xuất, bỏ qua đòn trượt và damage 0. Chuẩn bị mẫu đọc số gần mục tiêu với hit một quái và nổ giữa bầy ở 320/390/844/1440. Cần quyết định cách gộp số theo mục tiêu và ưu tiên dấu báo đòn trước khi có target production. |

Suggested prompt cho phần hiệu ứng: **Tạo nguồn VFX production cho A1–A8 theo P3-SKILL-VFX-R2 và đối chiếu ở P2 đúng tỷ lệ. Dùng lại renderer/dữ liệu K-A, áp từng nhóm effect; giữ sprite và rule, kiểm A1/A5 starter cùng A2 và Player/quái trúng đòn.**
