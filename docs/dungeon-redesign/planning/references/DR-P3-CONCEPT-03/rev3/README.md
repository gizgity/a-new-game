# DR-P3-BUILD-T01 rev3 · HUD phủ trên dungeon

**Bản ghép đề xuất, chờ người dùng duyệt visual.** Phản hồi ngày 2026-11-19 yêu cầu làm lại theo Hades, đưa HUD lên màn chơi và đặt thanh máu ở nơi liếc thấy ngay. Rev3 thay bố cục HUD/panel của [rev2 đã bị từ chối](../rev2/README.md).

[HUD dọc 390 trong giao chiến](images/M390-combat-v3.png) · [Cùng góc nhìn khi còn 18 HP và có đám đông](images/M390-low-v3.png) · [Ngang 844](images/L844-hud-v3.png) · [Desktop](images/D1440-hud-v3.png) · [Mở bản ghép HTML cục bộ](mockup.html)

## Đọc HUD khi giao chiến

- **Máu.** Chân dung, tim, số HP hiện tại cao 29 CSS px, mẫu số và thanh đỏ nằm cùng góc trên trái. Thanh và số đọc cùng một giá trị. Mức 41 và 18 đổi độ đầy, giữ nguyên điểm nhìn. Lớp nền tối chỉ nằm ngay sau cụm máu. Kiểm ở kích thước thường bằng cách nhìn nhân vật, liếc lên trái đọc máu rồi nhìn lại dấu báo đòn. [41/100](images/M390-combat-v3.png) · [18/100](images/M390-low-v3.png).
- **Màn chơi.** Độ sâu và trạng thái cửa Boss luôn thấy. Trên điện thoại dọc, hai dòng này ở dưới HP. Màn rộng đặt chúng bên phải HP. Nút bản đồ góc trên phải mở phần đã khám phá, hai thanh cửa Boss/thưởng Elite và vạch 75%/45%. Nút nhận thưởng xuất hiện gần bản đồ khi có pending. [Bản đồ](images/M390-map-v3.png) · [Thưởng sẵn sàng](images/M390-hud-v3.png) · [Cửa mở](images/D1440-gate-v3.png).
- **Tay trái và phải.** Joystick nổi ở dưới trái. Đòn Chính là ấn lớn nhất trong cung phải, cạnh Lướt. Hai ô phụ và Bình vòng quanh Chính. Viền ấn vỡ và mặt tối bán trong cho thấy chuyển động phía dưới. Phụ 1 hiện thời gian hồi, Bình hiện tích lực, ô trống có gạch. Đang ngắm thì có đích Hủy. Auto và pause ở mép trên. Desktop có phím chuột trái, Space, Q, E, F và nhắc WASD/chuột. [Dọc 320](images/M320-hud-v3.png) · [Ngắm 320](images/M320-aim-v3.png) · [Ngắm ngang có inset](images/L844safe-aim-en-v3.png) · [Ngắm bằng chuột](images/D1440-aim-en-v3.png).
- **Panel.** Chỉ khi mở thưởng, build, bản đồ hoặc pause mới có bảng lớn và lớp tối toàn cảnh. Tranh vẽ riêng xuất hiện ở đầu panel. Cửa sổ thưởng và build giữ ba offer, socket 3/2/2, trạng thái thiếu mảnh, phân giải và từ chối. Pause có đổi ngôn ngữ. [Thưởng dọc](images/M390-draft-v3.png) · [Thưởng ngang](images/L844safe-draft-en-v3.png) · [Build cuộn](images/M320-build-scroll-en-v3.png) · [Phân giải](images/M390-salvage-v3.png) · [Không tương thích](images/D1440-reject-en-v3.png) · [Pause](images/M320-pause-v3.png).

## Tham khảo ở đúng thiết bị

| Ảnh đã xem | Vận dụng và giới hạn |
| --- | --- |
| **Hades iOS**, ảnh ra mắt của Supergiant, 19-03-2024. HP và số máu nối thành một hình ở dưới trái. Các nút tròn nằm trực tiếp trên cảnh và tạo cung bên phải, menu tách lên góc trên. [Nguồn](https://www.supergiantgames.com/blog/hades-netflix-games-ios-now-available/) · [Ảnh combat](https://images.ctfassets.net/5owu3y35gz1g/gsOe0XhNTUorXRLIU7YjB/c5a99b31e296185181e0553a5c80da19/Hades_iOS_01.jpg) | Dùng tương quan nhân vật–cảnh–nút và thứ bậc đánh/né làm mẫu chính. Đưa cụm HP lên trên trái theo phản hồi của người dùng. Khung ấn, tranh, chữ và glyph thuộc bộ thiết kế CURSEBREAK. |
| **Diablo Immortal**, cảnh combat iPad 2024. Chân dung gắn với HP tại góc trên trái, bản đồ và chức năng ở mép đối diện, đánh chính lớn hơn các kỹ năng lân cận. [Ảnh](https://www.notebookcheck.net/fileadmin/_processed_/a/3/csm_20240627_141525000_iOS_5179768e63.png) · [Tài liệu Blizzard](https://news.blizzard.com/en-us/article/23805083/making-a-game-for-everyonediablo-immortals-accessibility-features) | Giữ chung điểm nhìn cho chân dung và sinh lực. Thu gọn thông tin nhiệm vụ thành độ sâu/cửa. |
| **Archero**, hai ảnh giao chiến dọc bản 2019. Tiến độ nổi ở trên, joystick nổi ở dưới, nhân vật và đòn nằm giữa. [Ảnh](https://app2top.com/wp-content/uploads/2019/06/Archero-2.jpg) · [Nhà phát hành](https://play.google.com/store/apps/details?hl=en&id=com.habby.archero) | Dùng cho phân cấp ở 320/390 dọc. CURSEBREAK cần hai tay cho di chuyển, ngắm và né nên joystick lệch trái. |

## Nguồn hình và kiểm tra

Fixture P1 rev2, seed 808, renderer thật ở zoom của từng thiết bị. Đã chụp lại toàn viewport bằng camera phục vụ concept. Cảnh thưa dàn sáu sprite Q7C và dấu báo đòn, cảnh đông dùng các pack trong fixture. Các pose góc đưa nhân vật đến bốn góc vùng cần quan sát. Bản đồ lấy từ cùng phiên render. Đây là ảnh ghép với trạng thái P3 minh họa. [Các frame gốc và tọa độ](scene/frames.json) · [So cùng frame trước/sau](images/M390-compare-v3.png) · [12 pose góc](images/corners-v3.png).

Tranh đầu panel và vỏ nút sinh riêng qua ImageGen từ reference HUD/crowd đã duyệt. Chân dung là phần tranh trong concept. Glyph kỹ năng lấy từ bộ P3 đã duyệt. [Prompt chính xác, nguồn và giới hạn](art/PROMPTS.md) · [Glyph](../../DR-P3-CONCEPT-02/manifest-v1.json) · [Manifest rev3](manifest-v3.json).

Chrome kiểm 26 ảnh trạng thái, hai locale và inset ngang. Nền cảnh phủ toàn viewport. Mọi vùng bấm đo được ≥44 CSS px; HP ở cùng góc, giá trị số và độ đầy khớp. 17 lần so pixel giữ nguyên vùng giao chiến cần quan sát khi đóng panel, gồm 12 pose đã kiểm toàn sprite nhân vật nằm ngoài hitbox HUD. Tại rìa màn đông, nút bán trong vẫn phủ một phần quái. Panel cuộn ở 320/844. Đã mở bản đồ, đóng về combat và đổi sang English trong pause từ file HTML. [Trace](capture-v3.json) · [Cảnh đông](images/M390-crowd-v3.png) · [Grayscale](images/M390-gray-v3.png).

**Phạm vi duyệt** gồm lớp phủ, thứ bậc HP, cách tra thông tin màn và toàn bộ nút/panel. Khả năng liếc đọc trong combat động và tầm với ngón cái cần playtest trên máy thật. Khi đưa sang runtime, CODE-09/P6 cần giữ vùng quan sát cho camera mới, kiểm HP thật và pause/resume, con trỏ, giữ/thả/hủy, cuộn và safe area. P3 chưa khóa spec.
