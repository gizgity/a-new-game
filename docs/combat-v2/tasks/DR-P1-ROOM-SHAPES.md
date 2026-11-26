# DR-P1-ROOM-SHAPES — Phòng xây bằng tường thẳng

Status: CONCEPT APPROVED · FULL-RUN AND VISUAL BINDING CHECKED · PENDING SPEC LOCK  
Kind: DESIGN  
Revision: 2 · 2026-11-19  
Owner approval: Người dùng “duyệt, và nhớ phòng seed random mới mỗi lần vào 1 dungeon mới” ngày 2026-11-19 khi đang review concept rev2. Concept được duyệt để tiếp tục. Seed mới mỗi dungeon mới là yêu cầu đã chốt. Scope approval gồm concept, chưa đóng spec lock mới.  
Source: phản hồi playtest DR-P1 ngày 2026-11-19, “vẫn là hình tròn? mình dùng hình bất đối xứng đc k? suy nghĩ xíu đi, tham khảo các dungeon khác coi ngta vẽ như thế nào”. [Phương án vát đều rev1](DR-P1-ROOM-SHAPES_R1_DRAFT.md) lưu làm lịch sử thăm dò.

## Outcome

Người chơi nhìn một khung hình ở tỷ lệ chơi và nhận ra mình đang đi qua hành lang, bước qua ngưỡng vào phòng, hoặc vừa vào phòng Boss. Hình khối phòng hiện đọc thành chuỗi vòng tròn nối nhau vì cả pocket thường lẫn Boss đều dùng mask đĩa tròn và tường bám viền mask. [Ảnh Phaser C00 390](../../dungeon-redesign/planning/evidence/CODE-06/C00-390-center-locked-color.png) · [Geometry nguồn](../../../src/game/dungeon/geometry.ts).

## Tham khảo thiết kế

- Trong ảnh Hades, cửa có khung và dấu hiệu riêng, trong khi trụ, bậc đá và các mảng nền chia nhỏ bố cục. Hướng áp dụng cho P1 là làm rõ ngưỡng cửa bằng cấu trúc và vật liệu, với lòng phòng thoáng cho nhân vật. [Ảnh chính thức của Supergiant trên Nintendo](https://www.nintendo.com/pt-br/store/products/hades-switch/).
- Blizzard mô tả tile set cho phép quay vòng các yếu tố kiến trúc, vật thể và ánh sáng. Cách họ làm nổi biên vùng chơi và tạo chiều sâu gợi ý dùng tường và hốc để phân định đường đi ngay ở góc camera C2. [Diablo IV Quarterly Update · Forgotten Places](https://news.blizzard.com/en-us/article/23788294/diablo-iv-quarterly-updatemarch-2022).
- Nhà thiết kế Hamid R. Saeedy mô tả bản đầu Children of Morta dùng phòng định sẵn nối bằng hành lang sinh tự động. Khi cách nối tường theo lưới trông quá phẳng và đều, họ thêm khả năng nối linh hoạt để tạo hình đa dạng hơn. Bài học cho P1 là thiết kế vai trò, hình phòng và vị trí cửa cùng nhau. [Bài viết của nhà thiết kế](https://www.gamedeveloper.com/design/the-design-challenges-of-quot-children-of-morta-quot-).

## Candidate rev2

- Dùng các mặt bằng authored có vai trò. Một đại sảnh chữ L có nhánh ngang mở vào hầm mộ nhỏ. Cửa vào và cửa ra của đại sảnh nằm lệch trục. Tuyến chính đi qua một hành lang gấp khúc và thu hẹp tại ngưỡng cửa Boss. Phòng Boss có hốc bên tường lệch một phía và mặt sàn chính đủ rộng để thử chỗ né.
- Cho phép ghép các phòng theo cổng đã định nghĩa. Seed chọn mẫu và hướng hợp lệ theo graph, thay vì sinh viền từ tâm phòng. Cửa phải nằm trong đoạn tường đóng kín, còn hồi tường và chỗ thắt thể hiện rõ lúc chuyển từ phòng sang hành lang. [Phác mặt bằng bất đối xứng](../../dungeon-redesign/evidence/DR-P1-PLAYTEST-FEEDBACK-01/asymmetric-layout.png).
- Bản phác là một đoạn tuyến nguyên gốc cho P1, chưa khóa số ô, mặt bằng toàn run hoặc kích thước từng phòng. Art concept sẽ đưa tường đá, hốc mộ và ngưỡng cửa vào cùng camera C2 của bản hiện hành. Khu vực giao chiến cần nền tiết chế và nhân vật rõ. Ảnh tham khảo chỉ dùng để phân tích bố cục.

## Tác động và tiêu chí khóa lại

Đây là thay footprint, cổng nối và cách đặt phòng. Có chỗ thu bớt sàn và có chỗ mở sang bên. Kết quả 8.714 member từ audit vát đều chỉ thuộc rev1. Bước feasibility cho rev2 cần tạo mask từ mẫu thật, kiểm quãng rút lui, clearance và vị trí spawn theo từng cổng, giữ hai ngân sách G2 hoặc báo delta cụ thể nếu lệch.

Khóa lại footprint/cổng nối, ENV, fog và minimap bị ảnh hưởng. Kiểm biến thể nhánh và loop, hướng hỗ trợ, đường đi qua cửa, collision hai phía, LOS và khả năng đọc cutaway. Concept đặt cạnh ảnh runtime ở 320/390 portrait, 844 landscape và desktop, có cảnh đông quái. Trình concept và feasibility rồi mới xin duyệt spec/target. Chuyển động đóng cửa đang được theo dõi riêng tại [DR-P1-GATE-CLOSE](DR-P1-GATE-CLOSE.md).

## Kết quả concept

Hai concept ImageGen tách sảnh chữ L và phòng Boss. Bốn khung ghép dùng HUD và atlas thật. 32 khung offline dùng mask đề xuất ở đúng camera P1 để kiểm góc, ngưỡng cửa, crowd và grayscale. Kiểm hình học trên đoạn có 13.096 lượt đặt theo 9 roster và 8 hướng. Kết quả đoạn tuyến và coverage mở ghi trong [hồ sơ review](../../dungeon-redesign/evidence/DR-P1-ROOM-SHAPES-R2/README.md).

## Kết quả toàn tuyến sau duyệt concept

Chín roster G2 và tám hướng cho 69.712 lượt kiểm placement trên toàn tuyến. Giữ hai ngân sách theo home và có path tới gate khi bỏ nhánh phụ. Rút 1D ở đoạn thẳng trước cửa sau khi lượt đầu chạm trần 220D ở một số phép biến đổi. Các cổng và mẫu phòng chọn theo seed hoặc port cố định đã ghi trong spec. [Delta phòng và seed](../../dungeon-redesign/planning/specs/DR-P1_ASYMMETRIC_RUN_DELTA.md) · [Audit toàn tuyến](../../dungeon-redesign/evidence/DR-P1-ROOM-SHAPES-R2/run-audit.json).

## Đối chiếu ENV, sương và minimap

Nối dài ngưỡng 6D thêm 1D vào phía Boss để hai chân trụ nằm ngoài sàn đi được. Audit lại 72 mask và 288 phép gắn cửa theo state. Xác nhận LOS ở đoạn ngoặt, lúc cửa khóa và vòng đời fog. Có PNG ở 320/390 dọc, 844 ngang, desktop và bảng state minimap native. [Hồ sơ đối chiếu](../../dungeon-redesign/evidence/DR-P1-ROOM-SHAPES-R2/README.md#đối-chiếu-env-sương-và-minimap-trên-toàn-tuyến). Delta phòng/seed/binding đã sẵn sàng cho gói khóa, còn target chuyển động cửa thuộc ticket riêng.

Suggested prompt — “Dựng clip concept đóng cửa Boss ở bốn hướng từ ngưỡng 6D rev2 để chốt target motion cho DR-P1”.
