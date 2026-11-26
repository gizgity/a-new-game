# DR-P3-GLYPH-T01 · Glyph kỹ năng và điều khiển

Revision 1 · 2026-11-19 · DR-P3-CONCEPT-02 · TARGET / APPROVED VISUAL.

[Bảng 20 glyph và bốn trạng thái](inventory-v1.png) · [Card thiết kế](../../../../combat-v2/tasks/DR-P3-CONCEPT-02.md) · [Manifest](manifest-v1.json)

## Hình và nghĩa

Mỗi glyph nằm trong khung 24 CSS px ở control hoặc 18 CSS px ở socket. Mỗi khung có đệm trong suốt để nét tách khỏi viền. Ba hình reuse lấy trực tiếp từ symbol Q7B. Các hình mới dùng nghiên cứu ImageGen, phủ màu theo vai trò khi ghép.

| ID | Glyph | Nguồn và dấu hiệu |
| --- | --- | --- |
| A1 | Liềm quét | Q7B `melee`. Lưỡi kiếm chéo và chuôi gãy. |
| A2 | Đạn xuyên | Q7B `shoot`. Tâm ngắm tròn với bốn gạch trục đại diện họ súng. |
| Dash | Lướt | Q7B `dash`. Hai mũi chỉ về trước cùng gạch chuyển động. |
| A3 | Sóng xung | Source Nova riêng. Tâm đặc và bốn tia có đầu ngoài rộng. |
| A4 | Tia hội tụ | Active hàng 1 cột 2. Hai nét ngang ra từ đầu phát. |
| A5 | Chấn nổ | Active hàng 1 cột 3. Tia vỡ bất đối xứng quanh tâm rỗng. |
| A6 | Vùng trì hãm | Active hàng 2 cột 1. Vòng ngang ngắt quãng có dấu hướng xuống. |
| A7 | Giáp hộ thân | Active hàng 2 cột 2. Khiên có đường chia dọc. |
| A8 | Trụ xuyên kích | Active hàng 2 cột 3. Nòng ngang và chân đế. |
| P1 | Đa đạn | Support hàng 1 cột 1. Ba nhánh đạn từ một gốc. |
| P2 | Xuyên | Support hàng 1 cột 2. Một mũi qua hình thoi. |
| P3 | Chain | Support hàng 1 cột 3. Ba nút nối lệch bậc. |
| P4 | Mở rộng | Support hàng 2 cột 1. Bốn góc mở, tâm trống. |
| P5 | Lặp | Support hàng 2 cột 2. Hai cung sóng lệch nhau. |
| P6 | Kéo dài | Support hàng 2 cột 3. Đồng hồ cát. |
| P7 | Tăng nhịp | Support hàng 3 cột 1. Ba cột dần cao. |
| P8 | Hồi chiêu | Support hàng 3 cột 2. Mũi quay vòng quanh một chấm. |
| P9 | Cường hóa | Support hàng 3 cột 3. Mũi hướng lên trên hình thoi nhỏ. |
| Flask | Bình hồi phục | Utility ô trái. Bình có cổ/nút và vạch chất lỏng. |
| Auto | Tự đánh main | Utility ô phải. Mắt hình thoi có ngoặc vuông để khác tâm ngắm tròn A2. |

## Trạng thái ở kích thước sử dụng

- **Sẵn sàng và đang hồi.** A5 dùng cùng glyph. Viền sáng báo sẵn sàng. Vòng hồi kèm số còn lại báo cooldown. `2.4 s` là giá trị minh họa tĩnh. P3 sẽ lấy số từ CD của ô theo Actions rev1.
- **Không tương thích.** Ca P2 với A7 dùng dấu cấm bên cạnh icon gốc, ngoài silhouette. Trạng thái derive từ ma trận R02/Resolution rev1.
- **Hai bản cùng loại.** Ví dụ P1 trong túi hiển thị `×2`. Ô A2 có P1 đã gắn vẫn dùng đúng glyph. Số bản trong túi và vị trí gắn lấy từ dữ liệu copy riêng, theo Rewards rev1.
- **Auto và bình.** Mắt đọc riêng với tâm ngắm A2. Text ngắn báo mode, badge bình báo tài nguyên từ hệ thống thực. Ảnh có một mode và một giá trị bình để kiểm chỗ đặt.

## Kiểm ảnh ghép

| Điều kiện | Kết quả quan sát |
| --- | --- |
| [Dọc 320](M320-compare-v1.png) · [Dọc 390](M390-compare-v1.png) | PASS ở 1:1. Hai hàng nút 44 px thử được trong lane, vòng CD và thông tin trên nút tách khỏi glyph. Ở 320, nút cạnh nhau có khoảng hở 4 px. |
| [Ngang 844](L844-compare-v1.png) · [Desktop 1440](D1440-compare-v1.png) | PASS ở 1:1. Bộ glyph nằm ngoài sân chơi và minimap. Quạt nguy hiểm và Player đọc như baseline. |
| [Grayscale 390](M390-grayscale-v1.png) · [Grayscale 1440](D1440-grayscale-v1.png) · [Bảng glyph](inventory-v1.png) | PASS cho hình. Màu mất đi vẫn nhận ra mắt/reticle, tia hai nét, khiên, Dash và bình. Hai vòng cung P5 phân biệt với hai mũi Dash. Vòng CD và dấu cấm dùng hình/giá trị. |
| [Socket pending 320 EN](sockets-v1.png) · [Bốn góc phòng 390](corners-v1.png) | PASS cho ảnh. P1 trong socket và trong túi có cùng hình, P2 có dấu cấm riêng trong ca A7. Các nút thử nằm ngoài playRect, không che Player ở bất kỳ góc nào. |

Ảnh nền dùng phần baseline renderer P1 rev2 seed 808 trong các cặp ảnh pose đã công bố, cùng capture gốc pending và góc phòng của P1. Mockup dùng PNG ở 1:1 CSS px, không đọc trạng thái runtime P3. Đã đối chiếu pixel playRect giống nhau ở cả bốn cặp ảnh màu. [Trace kích thước, crop và tọa độ](capture-v1.json).

Palette theo Q7B/Art Bible với active mint `#95F3CD`, Dash violet `#CAB1FA`, Auto cyan `#74E8FC`, bình amber `#F2C58B` và support sáng dịu `#B8D5D8` trên nền tối. Viền dùng asset Q7B. Các stroke giữ nét gãy của HUD. Nhóm này là glyph phẳng, các kiểm tra góc nhìn ¾, hướng actor, tay thuận và animation không áp dụng.

## Nguồn và giới hạn

Ấn bản ImageGen built-in dùng HUD và crowd Q7B/Q7C, grayscale và world P1 rev2. Lượt A3 riêng dùng thêm keyframe DR-P3-SKILL-T01 rev1 đã duyệt. Hình ở ô A3 trong sheet active là bản nghiên cứu trước khi đổi hướng tia, mẫu được trình là Nova riêng. Preview dùng alpha để bỏ lớp mờ nền từ sheet và tô màu review. Hai bước này chỉ phục vụ ảnh ghép. Model/seed không được cung cấp. Quyền dùng output theo điều khoản dịch vụ áp dụng, SVG Q7B là nguồn gốc của repo. [Prompts](PROMPTS.md) · [Reference index](../../../../art-reference/README.md) · [Manifest và SHA-256](manifest-v1.json).

Người dùng xác nhận **“Duyệt visual DR-P3-GLYPH-T01 rev1”** ngày 2026-11-19 trong hội thoại hiện tại. Phạm vi duyệt gồm hình, nghĩa và độ dễ đọc của 20 glyph, cùng cách hiển thị ready/CD/incompatible/bản trùng. Vị trí cụm nút và socket trên ảnh là chỗ thử kích thước. CONCEPT-03 sở hữu layout, vùng thao tác và input. ART-02 cần spec lock P3 trước khi làm export riêng. Touch, keyboard–mouse và trạng thái cập nhật trong build P3 còn chờ kiểm trên runtime.
