# Seal Binder · DR-P4-BINDER-T01 rev1

**Chờ người dùng duyệt concept.** Seal Binder là một con dấu đá treo. Ba phiến ngà mẻ mở ra quanh lõi vuông rỗng, phía dưới là ngòi đá đen. Lúc đóng ấn, phiến trước hạ thấp. Lúc dựng vòng hoặc Thập tự, ba phiến mở ngang. Tâm dưới ngòi là điểm neo hình ghép, với dáng khép cao khoảng 82 world px và Player cao 40.

![Ba dấu báo trên ảnh phòng Boss ở 390 dọc](patterns.webp)

[Bản xem qua Wi-Fi](http://192.168.1.12:4279/) · [Bản xem trên máy](review.html) · [Ba pose ImageGen](seal-binder-v1.png) · [Phòng Warden P2 đã nghiệm thu](../DR-P4-CONCEPT-01/layers/P2-baseline.webp)

## Dấu báo và lối né

| Đòn | Cách đọc | Đồng hồ 60 tick/s, S = 0 |
| --- | --- | --- |
| Tam ấn | Ba tâm cố định. Số vạch nhỏ cho biết thứ tự. Ấn kế sáng, liền nét, các ấn sau dùng nét đứt. Hình sau nổ mờ trong 5 tick để đọc nhịp cắt. Đi ra ngoài hợp ba đĩa. | Tâm P, P + 2,5DN và P − 2,5DN, r=1,7D mỗi đĩa. Nổ 51/69/87, hết hồi 129. Hình mờ sau nổ là dấu hình ảnh, hit xảy ra ở deadline. |
| Vành phong tỏa | Hai biên ôm dải màu hổ phách. Lõi tối ở quanh Binder và phía ngoài vành là hai vùng có thể đứng. Nhân vật trong hình mẫu đi vào lõi. | Tâm O, chỉ dải 3–5D hit. Báo tới 66, active [66,78), hết hồi 126. |
| Thập tự | Hai dải qua điểm đã khóa trên sàn. Một đường viền chung làm rõ vùng giao nhau. Chạy chéo vào khe giữa hai dải. Dấu dừng ở cửa hoặc tường đã clip. | Hai trục F/N, dài 7D mỗi trục, bề rộng 0,8D. Active [60,69), hết hồi 117. Hai dải cùng hit group. |

[Mốc ấn 1](stills/M390-seals-51.webp) · [Ấn 2](stills/M390-seals-69.webp) · [Ấn 3](stills/M390-seals-87.webp) · [Dấu Thập tự sát cửa đóng](stills/gate-cross-57.webp)

## Ba cảnh đối chiếu

| Trận và nguồn | Điều áp dụng và giới hạn |
| --- | --- |
| **Hades II · Scylla and the Sirens**, Early Access 2024, hình 1920×1080 trong bài tháng 6. [Ảnh giao tranh](https://cdn2.unrealengine.com/scylla-and-the-sirens-hades-2-1920x1080-3064f212c0d0.jpg) · [Trang cảnh](https://store.epicgames.com/news/how-to-take-down-every-boss-in-hades-2-so-far?lang=en-US) | Vùng đỏ trên sàn vẫn đọc cùng nhiều nguồn đe dọa. Tam ấn giữ tâm đã báo và dùng nét liền/đứt, vạch thứ tự để thấy ấn sắp nổ ở mobile. Dùng ảnh để so đọc vùng và đám đông. |
| **Furi · The Line**, PC, bản ghi 2016, mục trận bắt đầu 25:25. [Clip gameplay](https://www.youtube.com/watch?v=1q7qlmOFRtY&t=1525s) · [Trang game của studio](https://www.thegamebakers.com/furi/) | Các vòng đồng tâm đặt người chơi trước quyết định đứng ở phần nào. Binder dùng hai mép cùng lúc để phân biệt lõi an toàn và dải đứng nguy hiểm. Sóng di chuyển và parry của The Line khác nhịp vành cố định của Binder. |
| **Titan Souls · cảnh Titan trên nền băng**, bản thương mại 2015. [Khung hình nhà phát hành](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297130/ss_b3487101e39d29a2e163778fea4d69e07fb1cf84.1920x1080.jpg?t=1751460426) · [Trang game](https://store.steampowered.com/app/297130/Titan_Souls/) | Tương phản theo mảng lớn giữ được nhân vật nhỏ khi sàn sáng. Phiến ngà và lõi đen tạo hai mảng chính ở Binder. Với Thập tự, giữ sàn giữa các nhánh đủ trống để P0 nổi. Tỷ lệ Titan và luật một mũi tên thuộc riêng trận tham khảo. |

Nguồn ngoài dùng cho nghiên cứu. Thiết bị ghi từng ảnh và số build chính xác chưa được ghi trong các nguồn trên. [Manifest](manifest.json) pin hash gói xem, nền phòng P2 và atlas Player/Grunt đã duyệt. [Prompt](prompt.json) ghi nguyên văn lệnh ImageGen và ba ảnh nội bộ đã truyền vào: Warden rev1, Player Q7C và ảnh P2 rev4. Lấy lại từ log phiên 25-11, ảnh trace trùng từng byte với `seal-binder-v1.png`.

## Kiểm hình ghép

- **Tạo hình và tỷ lệ.** Ánh sáng tập trung trên phiến xương và khe dấu son. Dáng dọc khi khép và dáng ngang khi mở khác rõ ở 390. Ở 320, mặt khắc phiến quá nhỏ để đọc, nên dấu nhịp dựa vào silhouette và đường viền trên sàn. Dùng ba pose nhìn ¾ trên tấm concept, còn bốn hướng, chuyển động giữa pose và hit/death cần nguồn production riêng.
- **Dấu báo tại tỷ lệ chơi.** Kiểm [320 dọc](stills/M320-seals-44.webp), [390 dọc với năm Grunt](stills/M390-seals-44.webp), [thang xám Tam ấn](stills/M390-seals-44-gray.webp) và [Vành](stills/M390-ring-59-gray.webp), [844 ngang](stills/L844-ring-68.webp), [1440 desktop](stills/D1440-cross-54.webp). [Bốn góc touch và desktop](corners.webp) giữ HUD nằm trên cùng, có thể cắt đầu xa của đòn ngoài viewport. Mảng đá giữ nét nhận diện và phần cue cạnh Player vẫn thấy. Vạch chéo xám có sẵn trong layer phòng.
- **Đối chiếu geometry.** Nguồn nền/HUD từ capture Phaser Warden seed 808 / reward 42, DPR 1, projection K-W q=0,75. [Prepare](prepare.mjs) tái tạo cùng world rồi xét clip và LOS trên mask engaged. Bốn nửa Thập tự dùng clip thật. Dấu tròn và dải được cắt theo polygon lấy mẫu LOS mỗi 2°. Ở cửa đóng một nửa còn 1,4996875D trong khi ba nửa còn 3,5D. Điểm né ở cảnh chính lần lượt đi bộ 15/6/7 tick sau 12 tick phản ứng, có sweep r16 và dự phòng 0,25D. Dấu báo vẫn cần so với shape actual sau tích hợp. [29 khung và kiểm playback](view-check.json)
- **Phạm vi kiểm.** Đây là các phân cảnh A0 base. Grunt và Player là hình từ atlas đã duyệt. Ảnh ghép có di chuyển Player chẩn đoán và canh vị trí Boss/đòn theo mask. Damage, D05 trong actual, áp lực quái động, runtime mobile và thao tác thiết bị thật còn cần kiểm khi có bản chơi.

**Phạm vi duyệt rev1** gồm hình con dấu treo, tỷ lệ ở cỡ chơi, thứ tự Tam ấn, hai biên Vành phong tỏa và khe chéo Thập tự. [K-B rev5](../../specs/DR-P4_BOSSES.md#23-bảng-pattern) ghi thông số đòn cho lượt khóa spec DR-P4.
