# DR-P4-SPEC-01 · Đối chiếu và vector cho bộ đòn Boss

**Void Archer từ K-B rev5:** Ba hàng Archer dưới đây là vector lịch sử của rev4. Dùng [SPEC-04](DR-P4-SPEC-04/README.md) cho bộ đòn và timeline Sếu Khâm Liệm hiện hành.

Revision 1 · 2026-11-25 · evidence design-only cho [K-B rev2 §2](../specs/DR-P4_BOSSES.md#2-roster-pattern-và-thời-gian). R08/C09 là baseline. Các trị số còn thiếu trong R08 được bổ sung dưới dạng đề xuất chờ spec-lock.

## Đối chiếu game tham khảo

| Cảnh và nguồn | Quan sát và phần vận dụng | Giới hạn |
| --- | --- | --- |
| **Furi · The Burst**, bản giới thiệu 09-03-2016, ảnh Burst Path/Hit và mô tả của creative director. [The Game Bakers](https://www.thegamebakers.com/try-again/) · [clip toàn trận chính thức, 11-03-2016](https://www.youtube.com/watch?v=GG2vW4u6r4I) | Bài có cảnh mê cung, bắn tỉa và loạt đạn. Chu trình báo → né → phản công là điểm áp dụng cho Ngắm đường và combo Regent. Báo đường tới biên che thực rồi chừa khoảng hồi đọc được. | Build và thiết bị của ảnh không nêu. Furi có che chắn động, parry và các pha riêng, dùng ở đây để xem cách phân biệt nhịp, không lấy số/timing hoặc luật. |
| **Hades II · Scylla and the Sirens**, khung gameplay trong bài Early Access ngày 21-06-2024. [Ảnh trận](https://cdn2.unrealengine.com/scylla-and-the-sirens-hades-2-1920x1080-3064f212c0d0.jpg) · [trang cảnh](https://store.epicgames.com/news/how-to-take-down-every-boss-in-hades-2-so-far?lang=en-US) · [mốc Early Access của Supergiant](https://www.supergiantgames.com/blog/hades2-early-access-is-here/) | Vùng đỏ trên sàn được đọc cùng lúc với cụm Boss và nội dung HUD. Với Tam ấn, giữ tâm đã báo trên sàn và phân biệt dấu sắp nổ với các dấu sau, để Player thấy phần sàn còn trống. | Ảnh tĩnh 1920×1080, thiết bị không nêu. Không suy ra thời lượng cue, khoảng an toàn hoặc thứ tự hit từ ảnh. |
| **Titan Souls · trận trên băng**, ảnh trên trang phát hành Acid Nerve/Devolver, bản phát hành 2015. [Ảnh gameplay](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297130/ss_b3487101e39d29a2e163778fea4d69e07fb1cf84.1920x1080.jpg?t=1751460426) · [Steam](https://store.steampowered.com/app/297130/Titan_Souls/) | Boss lớn màu tối và nhân vật nhỏ vẫn tách được trên băng sáng. Với Vành phong tỏa, cho người chơi thấy cả lõi, mép ngoài và nhân vật khi hình cắt sát tường. | Thiết bị và build chính xác của ảnh không nêu. Cảnh một mũi tên và tỷ lệ cơ thể khác P4, chỉ vận dụng cách giữ vùng đi được dễ đọc. |

Các nguồn hình chỉ được dẫn để nghiên cứu. Hình và asset CURSEBREAK sẽ có nguồn, quyền sử dụng và approval riêng ở các ticket CONCEPT/ART.

## Vector timeline toàn roster

S = 0 cho từng hàng, A0 không mod, mask phòng không cắt các hình, không có contact làm dừng đạn, Boss/Player sống. Giả định pose được pipeline nhận, không có chuyển pha hoặc wave giữa các đòn. Bảng dùng đơn vị tick. “Cue kế” là mốc sớm nhất, trước khi xét admission thực tế.

| Đòn | C | Hit/release hoặc khoảng hit | E | Hết hồi | Cue kế |
| --- | ---: | --- | ---: | ---: | ---: |
| Warden · Càn quét | 42 | [42,51) | 51 | 87 | 111 |
| Warden · Nện xích | 54 | [54,62) | 62 | 104 | 128 |
| Warden · Phóng móc | 51 | Phát 51, quét 52–121 | 121 | 163 | 187 |
| Archer · Quạt tên | 48 | Phát 48, quét 49–108 | 108 | 144 | 168 |
| Archer · Ngắm đường | 60 | [60,68) | 68 | 116 | 140 |
| Archer · Liên xạ | 54 | Phát 54,69,84. Viên cuối hết range 144 | 84 sau batch | 126 | 150 |
| Binder · Tam ấn | 51 | Nổ 51,69,87 tại fraction 1 | 87 sau batch | 129 | 153 |
| Binder · Vành phong tỏa | 66 | [66,78) | 78 | 126 | 150 |
| Binder · Thập tự | 60 | [60,69) | 69 | 117 | 141 |
| Regent · Xuyên tuyến | 54 | [54,62) | 62 | 110 | 134 ở pha 1, 146 ở pha 2 |
| Regent · Quạt | 48 | Phát 48, quét 49–108 | 108 | 150 | 174 |
| Regent · Hai ấn | 60 | Nổ 60 và 78 tại fraction 1 | 78 sau batch | 126 | 150 |
| Regent · Nện | 66 | [66,74) | 74 | 134 | 158 |

## Vector contact và điều kiện đọc đòn

Tọa độ dưới đây tính theo D. O = (0,0) và F = (+1,0), N = (0,+1) trừ khi ghi riêng. Các phép tính chạy trên mặt sàn phẳng, LOS không bị chắn trừ case tường. Mỗi tọa độ/case biên bắt đầu với group chưa dùng nếu bảng không ghi cùng attack.

| ID | Input / thao tác | Expected |
| --- | --- | --- |
| KB01 · Snapshot | Ngắm đường ghi P = (5,0) ở S. Trước C Player đi tới (5,1) hoặc (5,2). | Ba trục y = −2/0/+2 vẫn giữ trong cue và hit. (5,1) ở khe, (5,2) nằm giữa lane phải. Không xoay hướng theo P mới. |
| KB02 · Lane | Ngắm với P = (5,0); xét x = 5 tại y ∈ {−2, −1,7, −1, 0, 0,3, 1, 1,7, 2}. | y = −2/−1,7/0/0,3/1,7/2 trúng theo biên đóng. y = ±1 an toàn; khoảng trống rộng 2 − 0,6 = 1,4D. |
| KB03 · Lane sát tường | Tường chắn x = 4 ở lane giữa, clip F từ O. Xét P' = (4,5; 0). Lane trái/phải có datum LOS riêng. | Vệt giữa dừng tại x = 4, P' ở sau tường không trúng. Pose mà P gốc không có threat hợp lệ bị loại trước S. |
| KB04 · Thập tự | P = (5,0). Xét (5,0), (8,5; 0,4), (8,501; 0,4), (5,6; 0,6). | Giao điểm một group, offered 18 đúng một lần. (8,5; 0,4) trên biên, (8,501; 0,4) ngoài đầu lane, (5,6; 0,6) ở góc ngoài hai dải. |
| KB05 · Vành | Xét bán kính 2,99 / 3 / 4 / 5 / 5,01, ở A0. Lặp với D05 +15% (đề xuất). | Chỉ 3/4/5 trúng A0. D05 cho biên [3; 5,75], lõi giữ nguyên. LOS tường vẫn lọc điểm dù nằm đúng bán kính. |
| KB06 · Tam ấn | P = `(5, 0)`. Ở tick 51/69/87, lần lượt tiêm vị trí `(5, 0)`, `(5, 2.5)`, `(5, -2.5)` và defense rỗng để cô lập từng phép xét hit. | Ba group, 10 offered/group. Chạm hai lần cùng emission không tạo lần hai. Trong lượt thật i-frame K-A có thể chặn nhịp tiếp theo, group bị chặn vẫn tính đã dùng. |
| KB07 · Liên xạ | Ba volley ở 54/69/84. Trong một volley giả lập hai viên contact đủ điều kiện cùng tick, fractions 0,4 và 0,6 (hoặc cùng fraction với index 0 và 1). | Group nhận tối đa một contact theo K-A. Trong trace ba volley có ba emission indices khác nhau. Nếu Dash/Ward xử lý viên đầu thì viên còn lại cùng group không xin damage. |
| KB08 · Wall tie | Đạn r = 0,125D bay (2,0) → (3,0), tâm Player tại x = 3,125. Mép tường x = 2,625 đặt điểm wall sweep ở x = 2,5, cũng là điểm contact. Lặp không tường với đoạn cuối range kết thúc x = 7 và Player x = 7,625. | Tie fraction 0,5 nhận wall, không tiêu hit group. Không tường thì contact đúng endpoint xét trước kết thúc range. Contact bị LOS chắn cũng không tiêu group. |
| KB09 · Kill ranh giới deadline | Một đòn Player hạ Boss ở tick C/fraction 0,5, khi Ngắm đường chưa active. Lặp với kill fraction 1. Thêm ca ở tick C+1, khi lane đã active từ C. | 0,5 trước deadline ngăn commit mới. Ở fraction 1 emission đã được xét vào batch nếu Boss còn sống tại admission. Ở C+1 lane đang active vẫn có contact đến hạn trong batch hiện tại. Verdict xét sau whole batch, tick sau không có nguồn cũ. |
| KB10 · Combo | Regent pha 2 Xuyên tuyến S = 0, C = 54, E = 62, hết hồi 110. Player dịch từ (5,0) sang (4,3) trước cue Quạt. | Từ 110 đến 146 là gap 36 tick. Quạt cue mới S = 146 với F = (0,8; 0,6), phát ở 194. Xuyên tuyến trước vẫn dùng F = (1,0). |
| KB11 · D04/D12 | Quạt có D04 thêm 1 viên hợp lệ, D12 +30%; đối chiếu với 5 viên A0 ở cùng pose. | Sáu hướng −28/−16,8/−5,6/5,6/16,8/28°. Mỗi viên vẫn range 7D, speed 9,1D/s, bay tối đa 47 tick không vướng. Cue 48 tick và một hit mỗi volley giữ nguyên. |
| KB12 · Đường né minh họa | Liên xạ A0 với P = `(5, 0)`. Sau 12 tick phản ứng, đi tới `(5, 2.5)` theo +N rồi đứng. | Đường dài 2,5D, cần 19 tick tại 260 px/s. Đến trước C = 54. Khoảng cách vuông góc tới tia gần nhất +12° khoảng 1,406D, lớn hơn 0,625D tổng bán kính + 0,25D margin. Ở trong phòng trống nên né được cả ba lượt cùng aim. Ca thật có wall/adds cần SPEC-03/VERIFY. |

**Kết quả:** Đã kiểm số tick, khoảng trống/biên hình và phép tính các vector với baseline R08 và call site K-A. Vector synthetic phục vụ design, chưa đo phòng thật, thiết bị, khả năng đọc visual hoặc runtime P4.
