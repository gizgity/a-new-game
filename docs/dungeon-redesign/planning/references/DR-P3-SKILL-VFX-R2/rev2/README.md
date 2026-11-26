# DR-P3-SKILL-VFX-R2 · Mẫu chuyển động rev2

**Đã duyệt visual rev2 ngày 2026-11-22.** Người dùng chốt cả rev1 đã review và rev2, với nhận xét “tạm, t chưa thật sự hài lòng nhưng vẫn xem như đã có”. Rev2 là mẫu hiện hành cho chuyển động và màu VFX của tám chiêu A1–A8. Pose, hitbox và timing tiếp tục theo SKILL-T01/K-A trong phạm vi đã khóa. [Mở mẫu trên Wi‑Fi](http://192.168.1.4:5173/a-new-game/vfx-review/rev2/) · [Mở file local](index.html) · [Bản mẫu rev1 để so](../index.html).

## Xem ở tốc độ chơi

Trang mở với lốc đang hình thành. Một Grunt di chuyển, lấy đà, quạt báo đòn chuyển sang vàng và Chấn nổ bùng lên trong vùng lốc. Dừng gần 1,82 giây để xem lưỡi lửa, thân quái và quạt cùng khung. Chọn A1–A8 để xem riêng, có thể tắt báo đòn, kéo thanh thời gian, đổi sang xám, toàn cảnh hay bốn góc. Hai clip dưới đây dùng khung Chrome trích vùng giao tranh ở viewport 390, 24 khung/giây, 1×. Clip tám chiêu rút ngắn đoạn giữ lốc và trụ. Trang tương tác chạy đủ vòng đời. [Tám chiêu](tam-chieu-1x.webp) · [Cảnh phối hợp](phoi-hop-1x.webp) · [Màu, xám và góc](so-canh.png).

| Chiêu | Nhịp và hình trong rev2 |
| --- | --- |
| A1 Liềm quét | Pose lấy đà, sống kiếm ngà nối vào lưỡi liềm jade, mép rách và hai vệt cung tắt sau hướng chém. |
| A2 Đạn xuyên | Nòng lóe ngắn. Mũi đạn hình thoi có sống tối lao thẳng, vết cắt chéo lóe ở hai điểm chạm minh họa và viên đạn kết thúc tại điểm thứ hai. |
| A3 Sóng xung | Biên 3,2D lóe ngay lúc phát. Vết rạn tỏa từ chân, các mặt vỡ ở rìa hất lên rồi tối lại. |
| A4 Tia hội tụ | Có sợi dẫn lạnh khi duy trì. Nhịp điện giật siết vào trục, nếp gãy phát sáng, nhánh ngắn nối lại trong dải. |
| A5 Chấn nổ | Phác biên 3D, nứt lõi, vọt một lưỡi lửa lệch, tách thành hai khối có khe than đen rồi tắt thành khói và tàn. |
| A6 Vùng trì hãm | Biên cyan 3,5D hiện trong 4 giây tác dụng. Bốn pha của thân lốc dựa trên cùng chân, dải gió siết theo pulse nửa giây. |
| A7 Giáp hộ thân | Sáu mảnh kim loại có mặt sáng, sườn tối và chốt thoi. Chúng khép lại theo nhịp, giữ thoáng thân và bung khi hết 3 giây. |
| A8 Trụ xuyên kích | Trụ đã duyệt hạ từ trên cao, va đất bật mảnh vụn, giật nòng và nhả đạn amber riêng mỗi nửa giây trong mẫu có đích. |

## Nguồn hình và phạm vi

[ImageGen study](elements-study.png) là chất liệu concept có alpha 1448 × 1086, sinh bằng công cụ tích hợp từ [keyframe SKILL-T01 đã duyệt](../../DR-P3-CONCEPT-01/keyframes-v1.png) và [Charged Q7C trong crowd](../../../../../q7c/runtime/after-charged-390.png). [Prompt nguyên văn](prompt.txt). Model và seed cụ thể không được cung cấp. Output theo điều khoản dịch vụ áp dụng. Sheet này chỉ dùng trong mẫu ghép. Atlas pose lấy từ Q7C và ART-01 của repo, giữ offset của các frame. [Manifest nguồn và hash](manifest.json). Căn cứ chuyển động kế thừa từ đối chiếu gameplay Diablo IV, Last Epoch và Torchlight: Infinite trong [hồ sơ rev1](../README.md#đối-chiếu-game-cùng-thể-loại).

Ảnh P3 seed 808, bộ nền, hệ số chiếu và góc từ [capture rev1](../capture.json). Ở cảnh giữa, một mảnh nền phục dựng cục bộ thay vị trí Player đứng sẵn, rồi vẽ pose từ atlas tại cùng tâm. Cảnh góc giữ Player và HUD của ảnh gốc. Grunt tiến vào và báo đòn trong cảnh phối hợp đi theo thời gian định trước. Contact, hướng tia, điểm đặt và đích trụ đều là ca minh họa. Renderer sau duyệt phải lấy hình học, pha, clip tường, pulse, expiry, support và contact thật từ K-A.

## Kiểm trực quan và giới hạn

- Chrome mở đủ tám chiêu trên 320×720, 390×844, 844×390 và 1440×1000. Có ảnh màu/xám lúc chồng A5/A6 và kiểm bốn góc ở 390/1440. Đã thử tốc độ 1×/¼×, scrub, toàn cảnh, chọn lại cảnh phối hợp và tải trang qua IP Wi‑Fi. Nội dung trang, script, ảnh mẫu và clip trên server khớp file local.
- Sau lượt xem đầu, đã tăng nét gãy và nhánh hồi A4, làm rõ cạnh vỡ A3 và vẽ Grunt trước mặt lửa ở ca chồng lớp. Quạt vàng giữ được đường bao qua vụ nổ ở 390, kể cả ảnh xám. Ở 320, các nhánh điện nhỏ và tàn lửa tắt nhanh. Tại góc đông nam, nền HUD đã chụp sẵn khiến VFX có thể vẽ lên mặt nút. Khả năng đọc lúc ngón tay che và thứ tự HUD thật cần kiểm sau tích hợp.
- Mẫu chạy riêng trong tài liệu review. Approval visual đã được ghi ở manifest. Playtest bản tích hợp, FPS trên thiết bị thật và kiểm với AI thật thuộc bước sau.

