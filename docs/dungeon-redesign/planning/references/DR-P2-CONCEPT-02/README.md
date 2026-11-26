# Chain Warden · DR-P2-WARDEN-T01 rev1

**Đã duyệt visual.** User xác nhận “duyệt” ngày 2026-11-22 ngay sau khi xem DR-P2-WARDEN-T01 rev1. Phạm vi gồm tạo hình mới, tỷ lệ đứng 2:1, tư thế và dấu báo cho ba đòn trong phòng Boss nấc 1. Giáp trước có hình cửa sắt, khe khóa sáng ở ngực và tời xích trên vai. Tay phải mang cùm đối trọng để quét và nện. Tay trái mang móc để ngắm rồi phóng. [Tranh gốc](warden-v1.png) · [Góc lưng và hai bên](views-v1.png).

![So cùng mặt sàn và cùng zoom](size.webp)

Lấy chiều cao phần hình nhìn thấy lúc đứng, từ chân đến đỉnh mũ. Mốc concept ở zoom 1 là nhân vật 40 px, Grunt tiếp viện 40 px, Boss 80 px. Giữ vóc dáng riêng của từng hình bằng cách scale đều cả hai chiều. Đối trọng giơ quá đầu được vượt vạch 2×. Grunt trắng là loại tiếp viện duy nhất trong trận. Mốc riêng 40 px của Grunt trong ảnh trận Boss là đề xuất trình duyệt, so với 36 px ở mockup bầy ngoài phòng. Collider theo S2 là r16, r14 và r32 tương ứng.

![Lấy đà, ra đòn và hồi đòn](moves.webp)

| Đòn | Dấu nhìn trên thân và sàn | Thời gian minh họa ở 60 tick/s |
|---|---|---|
| [Càn quét](sweep.webp) | Kéo khối sắt ra sau một bên vai rồi vung ngang. Mép quạt 150° bán kính 4D để hở lối lùi ra ngoài. | 42 / 9 / 36 tick |
| [Nện xích](slam.webp) | Giơ đối trọng qua đỉnh mũ, hạ trọng tâm khi nện. Vòng tròn 2,5D giữ tại vị trí nhân vật lúc bắt đầu lấy đà. | 54 / 8 / 42 tick |
| [Phóng móc](hook.webp) | Duỗi cẳng tay có móc. Hai mép hẹp báo đường bay, sát thương đi cùng đầu móc. [Ca ngắm về cửa đóng](gate.webp) cắt đường tâm tại 3,5996875D. | 51 / tối đa 70 tick bay / 42 tick |

Ba WebP động là storyboard theo đồng hồ spec. Nhân vật bước ra khỏi vùng báo sau 12 tick. [Năm điểm tiếp viện](reinforcement-cue.webp) dùng dấu ngoặc tím trước khi [năm Grunt xuất hiện](reinforcements.webp). Cụm chiếm năm slot chữ thập theo S2, thời gian báo 36 tick. Nhịp spawn thật thuộc playtest.

## Kiểm ở tỷ lệ chơi

Ảnh nền từ Phaser P3 trên nhánh dungeon, fixture seed 808 / reward 42, Chrome headless 157, DPR 1. Chụp lại camera tại phòng Boss với cửa engaged, lớp HUD và Player riêng. Các ảnh dưới là **concept ghép trên nền game**. Số HP/cửa trên HUD là trạng thái fixture P3. [Spec và probe K-W](../../evidence/DR-P2-SPEC-03/README.md) · [Số đo pixel, tọa độ và camera](scales.json).

| Viewport | Nhân vật / Boss đứng | Ảnh đối chiếu |
|---|---:|---|
| 320 × 720 | 25 / 50 px | [Nền gốc](M320-baseline.png) · [Quạt](M320.webp) |
| 390 × 844 | 30 / 60 px | [Nền gốc](M390-baseline.png) · [Boss đứng](idle.webp) · [Quạt màu](M390.webp) · [Thang xám](M390-gray.webp) |
| 844 × 390 | 40 / 80 px | [Nền gốc](L844-baseline.png) · [Vòng nện](L844.webp) |
| 1440 × 1000 | 104 / 208 px | [Nền gốc](D1440-baseline.png) · [Đường móc](D1440.webp) |

Tỷ lệ và alpha đã kiểm từ sprite đã cắt biên và ảnh Player thật. Mũ và cùm đọc được lúc đứng, màu hổ phách tách khỏi nhân vật xanh. Trong [ảnh cùng phòng với Boss Q7C](Q7C-comparison.webp), giáp cũ hẹp và phần dưới rủ dài. Mẫu mới có chân chịu lực, mặt nạ song sắt và hai tay bất đối xứng. Bốn hướng đứng có mẫu. Chuỗi động tác đủ ba đòn ở hướng trình diễn, riêng Móc có thêm hình ngắm về phía cửa. Hiệu năng, alpha chuyển frame và độ ăn khớp vùng trúng đòn trong runtime còn chờ production.

Ở [bốn góc điện thoại](M390-corners.webp) và [desktop](D1440-corners.webp), camera được ép đưa nhân vật ra mép để kiểm chồng lớp. Trên điện thoại, joystick và thanh HP che một phần cung tròn ở góc trái. Cảnh giữa màn hình cho thấy cả nhân vật, gốc đòn và đường thoát. Khi tích hợp, cần kiểm trường hợp chạm mép trong trận thật.

## Đối chiếu hình trong trận Boss

| Ảnh đã xem | Điều vận dụng và giới hạn |
|---|---|
| [Titan Souls · bàn tay đá trước người bắn cung](https://cdn.mos.cms.futurecdn.net/20b90444f3f716219fa44ce30a2946e1.jpg) | Khoảng hở dưới nắm tay cho biết khối đá đang nhấc lên. Giữ khoảng trống giữa đối trọng và vai ở tư thế nện. Tỷ lệ Boss của game này lớn hơn nhiều so với 2:1. |
| [Diablo IV · Ashava giữa bầy người chơi](https://cdn.mos.cms.futurecdn.net/Gqtne34qQmw4Mn8xZagjLb.jpg) | Cặp lưỡi cong ngoài rìa thân cho thấy tầm với dù nhiều nhân vật ở sát chân. Warden chỉ có một móc với mép sáng riêng. Cảnh raid nhiều người khác áp lực năm Grunt của P2. |
| [Furi · đường sáng trên sàn đấu](https://i.jeuxactus.com/datas/jeux/f/u/furi/xl/furi-5733178e620fe.jpg) | Khe sàn tối cho thấy chỗ còn đi được giữa các nét sáng. Dùng biên mảnh và lòng quạt trong để thấy lối né. Hạn chế độ sáng ở HUD touch. |

Các ảnh gameplay trên chỉ để đối chiếu, ngày build và thiết bị chụp không được cung cấp. Ba source Warden do ImageGen sinh từ Q7C, roster rev2 đã duyệt và capture P1. [Prompt tạo hình và động tác](prompts.json) · [Prompt góc nhìn](views-prompt.json) · [Manifest](manifest.json). Model/seed sinh ảnh không được cung cấp. Điều khoản dịch vụ áp dụng. Dùng source production riêng sau visual approval và lock P2 theo [ART-02](../../tickets/DR-P2-ART-02.md).
