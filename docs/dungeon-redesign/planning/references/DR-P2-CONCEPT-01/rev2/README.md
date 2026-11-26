# Tạo hình bầy quái dungeon · DR-P2-PACK-T01 rev2

**Đã duyệt visual rev2.** User “ok đúng r” ngày 2026-11-22, phản hồi trực tiếp sau khi xem rev2. Rev1 dùng dấu dưới chân làm tín hiệu chính. Theo phản hồi ngày 22/11, rev2 thiết kế trực tiếp trên thân và vũ khí của từng loại. Hai ảnh đầu ghi lại tạo hình và tư thế đã duyệt.

![17 tạo hình theo loại và cấp](roster.webp)

![Bốn loại quái ở tư thế chờ, lấy đà và ra đòn](actions.webp)

| Loại | Hộ tống trắng và lam | Thủ lĩnh trắng, lam và hổ phách |
|---|---|---|
| [Grunt](grunt.png) | Thân đỏ khom, lưỡi ngắn sát đất. Bản lam bọc giáp phân đốt ở tay cầm đao. | Lưỡi bản nặng dần thành đao khuyết. Bản hổ phách có mặt nạ sừng đồng, giơ đao quá đầu rồi chém ngang hết tầm tay. |
| [Archer](archer.png) | Áo choàng tím ôm thân, cung ngắn. Mũ nhọn và ống tên tạo đường chéo sau vai bản lam. | Cổ áo ngà, mũ lưỡi liềm và cung kép lần lượt đổi dáng nửa thân trên. Bản hổ phách mang cung vòm cao với hai dải áo ngà. Nhìn dây cung để đọc lúc buông tên. |
| [Bulwark](bulwark.png) | Khiên bản phẳng chuyển sang khiên khía đỉnh ở bản lam. | Khiên bia viền ngà, khiên hai cánh, rồi khiên hình cổng thành. Khi lấy đà, quái gạt khiên sang bên để lộ lõi lam và dồn vai vào cú đấm. |
| [Volatile](volatile.png) | Vỏ thuôn mở cánh dọc ở bản trắng. Bản lam co thành khối tròn có đai kẹp, mở ngang lộ lõi cam rồi vỡ tung. | Theo roster S2, Volatile chỉ làm hộ tống. |

Ba tư thế cho mỗi mẫu, tổng cộng 51 ô. [Bản sửa động tác](impact.png) thay hai hàng hành động của Bulwark và hàng chém của Grunt trong ảnh tổng hợp. Mỗi mẫu được vẽ ở một góc ¾. Các hướng khác, chuyển động liên tục, trúng đòn và chết của tạo hình mới còn chờ bước làm sprite. Volatile kết thúc ở vụ nổ.

## Tỷ lệ trong game

Ảnh ghép dùng nền, Player và HUD của bản Phaser P3. Dấu cấp dưới chân đã tắt. Đường ngắm, vùng nổ và hình quạt là tín hiệu đòn. Xem [320 px · 30 quái](M320.webp), [390 px · 45 quái](M390.webp), [844 px ngang · 50 quái](L844.webp), [1440 px · 60 quái](D1440.webp), [80 quái](crowd-80.webp), [120 quái](crowd-120.webp), [hộ tống](escort.webp), [thang xám](M390-gray.webp) và bốn góc [touch](M390-corners.webp) / [desktop](D1440-corners.webp). Ở 320 px, giáp tay hai Grunt hộ tống là khác biệt khó thấy nhất. Ở góc dưới trái touch, joystick phủ một phần hình quạt.

ImageGen dùng source Q7C của dự án và ảnh HUD P3. Năm sheet là tranh concept cho lượt review. [Prompt bốn loại](prompts.json), [prompt sửa tư thế](impact-prompt.json), [tọa độ và camera từng cảnh](scenes.json), [manifest](manifest.json). Nguồn và giới hạn đối chiếu Hades, Diablo Immortal và Path of Exile 2 tại [hồ sơ nghiên cứu](../README.md#đối-chiếu-ba-game). Playtest P2 và độ dễ đọc khi quái chuyển động còn chờ tích hợp.
