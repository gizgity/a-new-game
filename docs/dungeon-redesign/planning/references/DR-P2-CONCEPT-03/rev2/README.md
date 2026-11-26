# Nút combat hóa đá · DR-P2-FLASK-T01 rev2

**Đã duyệt mặt nút sẵn sàng và hóa đá.** User xác nhận “ok duyệt” ngày 2026-11-23 cho hai trạng thái mặt nút của FLASK-T01 rev2. Người dùng phản hồi dấu gạch trên bình khó thấy và yêu cầu nút chưa dùng được trông như đá xám. Rev2 thay toàn bộ mặt nút bằng đá phiến đặc, mặt vát sứt cạnh, vết nứt lớn và chữ xám sáng. Khi dùng được, mặt nút trở lại kiểu viền sáng sẵn có của HUD P3. Bản ghép thử cách này cho cả năm nút hành động.

![Cụm combat lúc sẵn sàng, xen nút hóa đá và khóa cả năm nút](button-comparison.webp)

| Nút | Khi hóa đá | Thông tin vẫn đọc được |
|---|---|---|
| Bình | Dưới 40 điểm, đang khóa dùng lại, hoặc HP đầy | Điểm `x/100`, phím F ở desktop, lý do khi bấm thử. Hồi dần đọc ở dấu cộng cạnh HP. |
| Chính, Phụ 1, Phụ 2 | Đang hồi chiêu hoặc ô chưa gắn kỹ năng | Biểu tượng xám và thời gian khi có hồi chiêu. Ô trống dùng dấu trống. Vòng Auto trên Chính xuất hiện lại khi sẵn sàng nếu bật Auto. |
| Lướt | Hết lượt | Số lượt còn lại. Một lượt đủ để nút giữ viền sáng dù lượt kế tiếp đang nạp. |

Cung hồi màu xám nằm phía trên mặt đá, chừa chỗ cho chữ ở dưới. Mẫu chỉ thay phần trình bày. Khi tích hợp, đọc điều kiện thật từ state bình, cooldown, ô kỹ năng và lượt Lướt. Kiểm nhịp đổi mặt nút Chính khi đánh liên tục và Auto bật. Một số đòn có chu kỳ ngắn, ảnh tĩnh chưa cho biết mức chuyển trạng thái có gây nhiễu hay không.

## Ảnh kiểm

| Viewport | Ảnh concept ghép trên nền Phaser P3 |
|---|---|
| 320 × 720 · vi | [Có nút sáng và nút đá](M320-mixed.webp) · [Cả cụm tạm khóa](M320-all.webp) |
| 390 × 844 · vi | [Sẵn sàng](M390-ready.webp) · [Máu đầy](M390-full.webp) · [Đang hồi dần, bình đã dùng lại được](M390-hot.webp) · [Thang xám](M390-gray.webp) |
| 844 × 390 · en · inset thử | [Xen trạng thái](L844-mixed.webp) · [Cả cụm tạm khóa](L844-all.webp) |
| 1440 × 1000 · en | [So các nút và phím tắt](desktop-comparison.webp) · [Toàn cảnh](D1440-mixed.webp) |

Fixture room M01, seed 808, reward seed 42, DPR 1, Chrome headless 157. Các trạng thái dùng [snapshot mô phỏng](states.json) khi chụp. Giữ hình nút thật 46 px và nút Chính touch 64 px. Đã đối chiếu chữ và chồng nút từ [số đo trình duyệt](capture.json). Ảnh [sát góc touch](M390-corners.webp) và [desktop](D1440-corners.webp) tiếp tục cho thấy HUD có thể chồng lên phần nhân vật sát góc trên. Opacity, hitbox, thao tác F/touch và nhịp đổi mặt nút trong combat thật cần kiểm khi tích hợp.

Cửa Boss và hai thanh dùng [mẫu rev1](../README.md). [Cảnh rev2 có trạng thái chờ chọn thưởng](M390-pending.webp) kiểm cách các phần cùng hiện. Giữ [đối chiếu ba game của lượt HUD](../README.md#đối-chiếu-ba-game). Diablo Immortal dùng số cạnh chính icon bình, Hades iOS giữ các thao tác chính dễ tìm trong cụm và Archero cho thấy nhu cầu giảm chữ trên màn dọc. Mặt đá, viền xám và rule sẵn sàng lấy từ yêu cầu của người dùng và HUD CURSEBREAK.

[Tranh đá gốc ImageGen](stone-source.png) nhận ảnh HUD P3 và ảnh bình rev1. [Prompt chính xác](stone-prompt.json) · [Mặt đá thu kích thước dùng trong ảnh thử](stone-face.webp) · [Manifest](manifest.json). Model và seed sinh ảnh không được cung cấp. Điều khoản dịch vụ áp dụng. Nếu duyệt, tạo và kiểm nguồn production sau lock P2.
