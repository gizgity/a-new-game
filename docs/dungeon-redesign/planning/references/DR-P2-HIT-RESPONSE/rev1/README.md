# DR-P2-HIT-RESPONSE · Mẫu chuyển động rev1

Ngày 2026-11-23. **TARGET rev1 đã duyệt** qua “duyệt làm như mẫu đi” trong hội thoại. [Mở bộ so sánh](index.html). Chọn tình huống, kích thước và chuyển giữa bản đang chơi với mẫu mới. Bản mới dựng lại riêng chuyển động trúng đòn trên một khung hình thật đã dừng. [Ảnh đối chiếu ở tỷ lệ 1:1](compare-390.webp) · [Thang xám](compare-gray.webp).

## Đối chiếu game

| Nguồn hình giao chiến đã xem | Quan sát và lựa chọn cho dungeon |
| --- | --- |
| [Hades trên iOS, Supergiant, 03/2024](https://images.ctfassets.net/5owu3y35gz1g/gsOe0XhNTUorXRLIU7YjB/c5a99b31e296185181e0553a5c80da19/Hades_iOS_01.jpg) | Vệt kiếm sáng có hướng riêng; số trắng nhỏ nằm cạnh thanh máu của từng địch. Tách động tác đánh khỏi phản ứng của mục tiêu. Mẫu dùng thân quái và số ở đầu để chỉ đúng con. |
| [Archero, cặp ảnh dọc, 2019](https://app2top.com/wp-content/uploads/2019/06/Archero-2.jpg) | Ở khung bên phải, nhiều số có dấu trừ nằm trên các đối thủ khác nhau, giữa sàn sáng và nhiều đường đạn. Giữ dấu trừ và vị trí gần đầu, thêm viền tối cho số để đọc được cả trên quái và hiệu ứng. |
| [Diablo Immortal, bầy nhện trên iPad, 06/2024](https://www.notebookcheck.net/fileadmin/_processed_/a/3/csm_20240627_141525000_iOS_5179768e63.png) | Dấu đỏ và số 66 nằm trong cụm thân đang giao chiến. Trên nền tối dễ nhận ra nguy hiểm nhưng số dễ hòa vào chân quái. Mẫu dành san hô cho thân nhân vật nhận đòn và đặt số quái cao hơn đầu. |

Ba hình là ảnh tĩnh của bên thứ ba, chỉ dùng đối chiếu. Nhịp, chuyển động, màu và chữ của mẫu là lựa chọn cho CURSEBREAK.

## Đặc tả đề xuất

- Khi trừ HP, chính thân quái sáng ngà rồi trở lại vật liệu gốc trong khoảng 120 ms. Giáp nghiêng và nhún nhẹ theo phía bị đánh, trở về trong khoảng 150 ms. Quái bị hạ chuyển tiếp theo pose chết. Telegraph và động tác đang ra đòn giữ nhịp của simulation.
- Khi nhân vật mất HP, thân bật sáng ngà hồng, viền san hô bám sát giáp rồi tắt trong 225 ms, kèm nhịp rụt rõ hơn quái. Nhịp này được giới hạn ở hình vẽ nhân vật. Dấu X cũ được bỏ. Nguồn kích hoạt là hit trừ HP dương. Khiên hấp thụ hết, Lướt né, i-frame và đánh hụt không kích hoạt báo mất máu.
- Số ngà viền tối mọc sát mép trên của sprite quái, nổi lên 18 px rồi mờ. Chữ đậm 17 px trên touch và 21 px desktop ở các kích thước đã chụp. Tránh thân nhân vật và giữ trong khung chơi. Để trống vùng trung tâm để thấy hướng ra đòn.
- Mỗi mục tiêu dùng lượng HP bị trừ sau khi xử lý phòng thủ, hấp thụ và giới hạn máu còn lại. Dùng dấu trừ và định dạng theo locale, tối đa một chữ số lẻ. Khi tích hợp cần thể hiện lượng dương dưới 0,1 bằng ngưỡng đọc theo locale, tuyệt đối không ghi −0. Số sau đòn kết liễu ở lại vị trí cuối. Trúng liên tiếp cùng một mục tiêu trong cùng tick cộng lượng thực mất trước khi format.
- Một số tồn tại khoảng 650 ms. Khi một đòn trúng hơn bốn quái, mỗi lượt số ngắn còn 340 ms. Những số quá gần nhau chia lượt tại chỗ. Các thân vẫn phản ứng ngay ở tick trúng. Mục tiêu ngoài camera không tạo đối tượng hiển thị. Production cần giới hạn pool/tái sử dụng chữ và kiểm ở bầy đông, lúc pause/reset/đổi phòng. Âm thanh combat là hạng mục đã ghi riêng.

## Dữ liệu và kiểm tra

Chrome trên seed 808/42 phát lại chuỗi điều khiển đã lưu. Bắt hit từ resolver trước khi đóng băng khung hình. Mẫu dùng atlas, góc nhìn, bố trí HUD và pose đang hiển thị trong scene tại tick đó. Thay các nét X bằng tint và biến đổi ngắn trực tiếp của ảnh sprite trong bản dựng thiết kế. Không sinh hay vẽ lại sprite. Các hình “Bản đang chơi” là ảnh lấy từ renderer gốc. [Dữ liệu mục tiêu, HP trước/sau và tọa độ](samples.json) · [Baseline cũ](../../../../evidence/DR-P2-LIVE-REPAIR/README.md).

| Ca kiểm | Kết quả trong mẫu |
| --- | --- |
| Chém, tick 91 | Sáu quái. Hai con nhận 108, HP còn 27 và 207. Bốn con còn 60 HP chỉ hiện −60. |
| Nhân vật bị đạn bắn trúng, tick 97 | HP từ 100 xuống 90,4. Bản đang chơi có nét chéo; mẫu có giáp ngả và sáng với viền san hô, kể cả khi đứng giữa bầy. |
| Nổ, tick 32 | 16 quái nhận 45 hoặc 60 theo HP còn lại. Đối chiếu từng giá trị với HP trước/sau; xem tại 390 × 844. |
| Tỷ lệ | Cảnh chém và nhân vật trúng đòn tại 320 × 640, 390 × 844, 844 × 390 và 1440 × 1000. So màu và thang xám ở 390. HUD thật hiện đủ trong mỗi clip. |

**Giới hạn**. Các mẫu giữ cảnh đứng yên để so tác động lên đúng sprite. Cảm giác lúc chạy liên tục, số bám mục tiêu ở mép màn/bốn góc, hiệu năng pool và thiết bị thật cần kiểm trên bản tích hợp sau khi duyệt. Mẫu rev1 chỉ thay phần báo mất HP. Phần chém/bắn/skill, âm thanh và các acceptance cũ có phạm vi riêng.
