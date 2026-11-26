# Âm thanh giao tranh DR-P2 rev2

Ngày 2026-11-24. Người dùng nhận xét rev1 “phần âm nghe nhàm chán và nói chung là khó phân biệt” và giao làm lại. Rev2 chờ duyệt trên [trang nghe](index.html). [Mẫu rev1](../rev1/README.md) lưu vòng nghe trước.

## Các game đã đối chiếu

| Nguồn và tình huống | Quan sát từ tài liệu của đội làm game | Áp dụng cho CURSEBREAK |
| --- | --- | --- |
| Diablo IV, bản cập nhật thiết kế âm thanh tháng 10/2021, phần Firebolt | Đội âm thanh thu nhiều chất liệu lửa rồi ghép các lớp theo kỹ năng. | Chấn nổ có tiếng phá ban đầu, thân trầm và các mảnh tàn rơi lệch nhịp. Chỉ học cách xếp lớp. [Blizzard](https://news.blizzard.com/en-us/article/23731236/diablo-iv-quarterly-updateoctober-2021) |
| Hades, Welcome to Hell Update, Support Fire và Tidal Dash | Supergiant ghi rõ phần bổ sung âm va chạm của tên Support Fire và chỉnh âm va chạm cho Tidal Dash. | Đạn xuyên có tiếng dây bật khi phát và tiếng cắm khô khi trúng. Liềm dùng tiếng cắt đặc, để nghe ra hụt khi thiếu lớp này. [Supergiant Games](https://www.supergiantgames.com/blog/hades-welcome-to-hell-update-patch-notes/) |
| Warframe, Devstream 102, Tenno Pump Action Shotgun và Low Health Audio Design | Đội làm game chia âm súng thành lực, cơ khí và phát bắn, biến thiên các lớp giữa các phát. Phần low-health minh họa thay đổi độ nổi của âm báo. | Trụ có tiếng chân dập và cóc đôi, thay nhẹ cao độ và nhiễu giữa các phát. Khi có sự kiện mất HP, hạ nền hiệu ứng trong 270 ms cho tiếng bật hơi đi qua. Áp dụng theo sự kiện HP thực mất. [Digital Extremes](https://www.warframe.com/en/news/devstream-102) |

## Ngôn ngữ âm thanh

| Sự kiện | Âm rev2 | Dấu hiệu để nhận ra |
| --- | --- | --- |
| A1 Liềm quét / trúng | blade / cut | Gió lướt thành cung, hơi thép ở đỉnh. Tiếng chạm đặc và ngắn chen vào nhát quét. |
| A2 Đạn xuyên / trúng | bolt / stick | Dây căng bật lên và tiếng rít lao xuống. Tiếng cắm gỗ đến sau thời gian bay. |
| A3 Sóng xung / trúng | pulse / stone | Ba vòng trầm dội ra xa. Đích trúng thêm tiếng nứt của đá. |
| A4 Tia hội tụ / trúng | ray / spark | Một thân điện rè liên tục, lẫn ba tia nảy ngắn khi lần đầu trừ HP. |
| A5 Chấn nổ | blast | Mặt nổ, luồng khí nóng và tàn rơi. Một vụ nổ có cùng thân âm khi trúng nhiều quái. |
| A6 Vùng trì hãm / trúng | field / fieldHit | Dải gió xoáy kéo dài với hai nhịp cuộn lệch nhau. Nhịp đầu trừ HP thêm một tiếng ép trầm. |
| A7 Giáp hộ thân | ward | Ba mảnh kim loại khép tuần tự, kết bằng tiếng khóa ngân. |
| A8 Trụ xuyên kích / bắn / trúng | plant / turret / turretHit | Chân trụ dập xuống và bánh cóc ăn khớp. Mỗi phát là hai nhịp máy ngắn. |
| Nhân vật mất HP | hurt | Âm bật giọng và thoát hơi, có dải trung để nghe trên loa nhỏ. |

Nguồn là các lớp tổng hợp gốc cho CURSEBREAK, gồm nhiễu lọc, cộng hưởng kim loại, dao động điện và giọng tổng hợp qua formant. Các đoạn nghe dựng ngoại tuyến, dùng mono 44.100 Hz. Trình dựng có seed tái lập, biến thiên ba mức khi một cue lặp, cùng một đường gain chung. [Source](render.mjs) · [Lịch cue, số đo và SHA-256](manifest.json).

**Binding khi tích hợp.** Áp dụng các điều kiện commit, hit, owner, gộp theo cast hoặc emission A8, pause và cancel ở [bản đồ sự kiện rev1](../rev1/README.md#bản-đồ-cue-đề-xuất), thay tên và chất liệu cue theo bảng trên. Ba nhịp Sóng xung và tiếng cóc đôi là cấu trúc bên trong một cue. Gain cuối trong game cần đối chiếu khi tích hợp. Mục tiêu lượt này là nghe phân biệt bằng chất âm, nhịp và tiếp xúc.

## Cách duyệt

Trên điện thoại hoặc desktop, nghe đoạn giao tranh ở âm lượng thường dùng rồi thử năm hành động giấu tên. Mở đáp án sau một lượt. Đoạn A/B dùng đúng mốc chém và bắn của rev1, cân RMS trên toàn lượt để dễ so. Nếu còn lẫn, phản hồi hai âm nào giống nhau hoặc tiếng nào bị che. Đây là mẫu dựng cho review. Độ rõ trong trận và âm lượng trên máy thật cần người chơi đánh giá.

Chrome phát đủ 12 tệp ở mỗi viewport 320/390/844/1440, chuyển mẫu dừng âm trước, phần đáp án mở theo thao tác. Qua IP Wi‑Fi, hai trang cùng 16 WAV của rev1 và rev2 trả đúng bytes và hỗ trợ HTTP Range. [Kiểm tra Chrome](browser.json).
