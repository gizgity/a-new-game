# DR-P2-LOADOUT-UX · Chọn từ ô đích

Revision 2, ngày 2026-11-24. Luồng chọn trực tiếp từ ô được người dùng xác nhận qua “oki, là như z đó”. Cùng tin nhắn yêu cầu thêm Túi đồ để theo dõi kỹ năng đã nhận, phân giải và nâng cấp. Revision 2 bổ sung phần Túi đồ vào mẫu tương tác. Baseline là panel P3 đang dùng trong bản nghiệm thu P2 rev2.

## Từ lúc mở đến lúc quay lại chơi

1. Trong cửa sổ được chỉnh bộ, người chơi thấy Chính, Phụ 1, Phụ 2. Mỗi hàng ghi chiêu, cấp ô và đặt các ô hỗ trợ ngay dưới chiêu. Ô trống có nút “+ Hỗ trợ”. Với ô phụ chưa có chiêu, nút chọn chiêu vẫn hoạt động, hàng hỗ trợ ghi “Gắn kỹ năng trước”.
2. Bấm tên chiêu để chọn trong các chiêu sở hữu đúng vai trò. Mỗi lựa chọn có tên, biểu tượng và công dụng. Chiêu hiện tại ghi “Đang gắn”. Chọn chiêu trong túi cập nhật ngay tại hàng đó. Nếu có hỗ trợ phải trả túi hoặc cần đổi chỗ hai chiêu phụ, hiển thị trước tên món và vị trí bị ảnh hưởng, cho xác nhận một lần hoặc quay lại.
3. Bấm đúng ô hỗ trợ để xem các bản sở hữu mà luật build cho phép đặt vào đó. Ô đã gắn có lệnh tháo và danh sách thay thế ngay cùng chỗ. Ưu tiên bản trong túi, gộp các bản cùng loại trong túi và ghi số lượng. Bản đang dùng ghi rõ ô nguồn. Loại đã có ở socket khác của cùng chiêu chỉ xuất hiện nếu thao tác là di chuyển chính bản đó hợp lệ. Nếu hết lựa chọn, giải thích ngay trong danh sách.
4. Chọn một bản trong túi cho ô trống sẽ gắn và đóng danh sách. Chuyển từ ô khác hoặc thay món đang gắn sẽ xem trước cả nguồn và đích, xác nhận một lần. Hỗ trợ bị thay về túi. Tháo riêng đưa món về túi. Focus trở lại ô vừa chỉnh. Người chơi có thể chỉnh tiếp hoặc dùng nút Tiếp tục của panel.
5. Mobile dùng bảng trượt từ đáy, danh sách tự cuộn. Desktop dùng danh sách cạnh ô vừa bấm, có thể thao tác Tab/Enter/Esc. Đóng bằng ×, Esc hoặc bấm ngoài hủy lựa chọn đang xem. Đóng danh sách giữ game ở trạng thái tạm dừng.

## Túi đồ · revision 2

- Mở **Túi đồ** cạnh **Trang bị**. Luôn thấy tổng số kỹ năng sở hữu trong lượt và số mảnh. Mục **Kỹ năng** liệt kê từng kỹ năng đã nhận, kèm ô đang gắn hoặc trạng thái dự phòng.
- Mục **Hỗ trợ** hiện số bản trong túi và số đang gắn. Mỗi hàng gộp theo loại, ghi số bản có thể dùng và các ô đang gắn. Phân giải một bản trong túi cần xác nhận, trả 2 mảnh. Bản đang gắn có vị trí để tra cứu và cần được tháo ở Trang bị trước khi phân giải.
- Mục **Nâng cấp** hiện ba ô đang có chiêu, cấp hiện tại, cấp kế và chi phí. Thiếu mảnh thì nút hiển thị số thiếu. Chi phí hiện hành là 2, 4, 6 và 8 mảnh. Cấp đi theo ô và hiển thị lại ở Trang bị sau khi nâng cấp.
- Hai mục dùng cùng một bộ kỹ năng trong lượt. Prototype gọi giao dịch build thật trên bộ mẫu. Khi tích hợp, mở Túi đồ để xem tại các vị trí panel đã hỗ trợ, chỉ cho thực hiện giao dịch trong cửa sổ chỉnh build hợp lệ.

## Ba đối chiếu

| Game và nguồn | Quan sát | Vận dụng vào CURSEBREAK |
| --- | --- | --- |
| [UNDECEMBER · Rune Cast, hình thứ hai, 19/04/2024](https://guide.floor.line.games/UD/en_US/detail/1166916576948300323) | Chọn Skill Rune đang gắn làm nổi các Link Rune tương thích. | Lấy chiêu cha làm ngữ cảnh lọc ngay khi mở ô. Màn dọc chỉ cần hiện các lựa chọn hợp lệ. |
| [Diablo III · Crusader Active Skills](https://eu.diablo3.blizzard.com/en-us/class/crusader/active/) | Danh mục nhóm chiêu theo vai trò, từng chiêu có mô tả và các rune riêng. | Tên vai trò nằm trong tiêu đề danh sách, công dụng nằm trên dòng lựa chọn. CURSEBREAK dùng bản hỗ trợ trong túi của lượt chơi. |
| [Warframe · Mods Guide, 2019](https://www.warframe.com/en/news/mods-guide) | Mở Upgrade từ món đang trang bị, mỗi mod chiếm một ô của món đó. Một bản mod có thể dùng chung nhiều món. | Giữ ô hỗ trợ dưới kỹ năng chủ. CURSEBREAK có một vị trí cho mỗi bản, nên phải cho người chơi thấy ô nguồn trước khi chuyển. |

## Phạm vi và cách duyệt

Mẫu dùng một bộ minh họa có tám chiêu và chín bản hỗ trợ để thử các tình huống. Tải lại để đặt lại bộ. Nền lấy từ ảnh runtime D1440-A1aim của lần nghiệm thu rev2. Tên, icon, hiệu ứng mô tả và bộ kiểm tra giao dịch lấy từ source game. [Mobile 390](390.png) · [Desktop 1440](1440.png).

Trên điện thoại hoặc desktop, thử đổi Chính sang Đạn xuyên rồi bấm socket trống để gắn Đa đạn. Mở lại socket, chọn Xuyên rồi hủy và kiểm Đa đạn còn nguyên. Chọn lại và xác nhận để thấy Xuyên thay vào đó. Đổi chiêu chính sang Liềm quét để xem cảnh báo Xuyên về túi. Chọn chiêu đang ở Phụ 2 cho Phụ 1 để xem trước việc đổi chỗ.

Ở revision 2, thử **Túi đồ → Hỗ trợ → Phân giải Đa đạn**, xác nhận để nhận 2 mảnh. Tiếp theo vào **Nâng cấp**, nâng ô Chính lên cấp 2 rồi quay lại **Trang bị** để thấy cấp mới. [Mẫu qua Wi-Fi](http://192.168.1.12:4189/a-new-game/loadout-bag.html) · [HTML mở trực tiếp](loadout-offline.html).

Chrome trên máy phát đã kiểm tra qua địa chỉ Wi-Fi ở 320 và 390 px với cảm ứng mô phỏng, 1440 px với chuột, và kiểm bản HTML mở trực tiếp. Tình huống kiểm gồm xem đủ tám kỹ năng, đếm hỗ trợ theo trạng thái, giữ hỗ trợ đã gắn, hủy và xác nhận phân giải, trừ mảnh khi nâng ô và đồng bộ cấp với Trang bị. [Ảnh điện thoại](390-bag.png) · [Ảnh desktop](1440-bag.png).

Prototype mô phỏng chỉnh bộ trong bộ nhớ. Gộp nhiều bản trong danh sách gắn, ô phụ chưa mở, cửa sổ chỉ xem và quay lại combat thuộc kiểm tra tích hợp sau khi chốt thiết kế. Tất cả bản sở hữu, trạng thái và chỉ số so sánh phải lấy từ build thật khi tích hợp. Giao dịch thay hỗ trợ vào ô đã có cần validate cả tháo và gắn trên bản sao rồi publish một lần với một revision, kể cả khi đóng panel hoặc state hết hiệu lực.

Phần đề nghị thay thế sau khi duyệt là thao tác chọn túi → chọn đích → Gắn → Áp dụng của panel. Approval VFX rev2, cửa sổ chỉnh build, thưởng, nâng cấp và phân giải theo hồ sơ riêng.

## Bản trong game

Người dùng duyệt mẫu và yêu cầu tích hợp vào game theo style hiện hành ngày 2026-11-24. Panel dùng header, màu, glyph và nút hiện có của dungeon. Mở **Tạm dừng → Kỹ năng** để vào Trang bị hoặc Túi đồ trong [bản game qua Wi-Fi](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=loadout-game-r2). Bộ thử có tám chiêu và chín hỗ trợ. Entry P2 thường có thể xem bộ của lượt trong pause và chỉnh tại cửa sổ thưởng hợp lệ.

Thử đổi ô Chính sang Đạn xuyên, bấm ô hỗ trợ trống và gắn Đa đạn. Mở ô đó, chọn Xuyên và kiểm xác nhận trước khi thay. Vào **Túi đồ → Hỗ trợ** để phân giải Đa đạn đã về túi, rồi dùng 2 mảnh nâng ô Chính ở **Nâng cấp**. Quay lại Trang bị để thấy ô Chính cấp 2, sau đó bấm Tiếp tục. [Danh sách trên điện thoại](390-game-picker.webp) · [Túi đồ trên desktop](1440-game-bag.webp).
