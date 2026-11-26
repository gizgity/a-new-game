# DR-P3-BUILD-T01 rev2 · HUD và panel trong màn chơi

2026-11-19 · **Bản ghép đề xuất · chờ duyệt visual**. Người dùng phản hồi “chưa đạt” và làm rõ “k chỉ cụm phím điều khiển, cả layout về tất cả phím bấm và section về thông tin màn chơi, nhân vật đều chưa đạt”. Rev2 làm lại bố cục HUD đang chơi, nút và cách nhóm thông tin. Các màn panel liên quan dùng cùng hệ bố cục. [Rev1 và lịch sử duyệt](../manifest-v1.json).

## Đối chiếu game tương tự

| Nguồn và quan sát trực tiếp | Cách vận dụng cho CURSEBREAK |
| --- | --- |
| **Hades iOS**, ảnh giao chiến bản ra mắt 2024. Máu và tài nguyên ở góc dưới trái, menu góc trên phải, đánh/né/kỹ năng tụ thành cụm ở phải. Dấu hiệu tấn công nằm giữa khung hình. [Bài ra mắt và ảnh của Supergiant](https://www.supergiantgames.com/blog/hades-netflix-games-ios-now-available/) · [Ảnh giao chiến đã xem](https://images.ctfassets.net/5owu3y35gz1g/gsOe0XhNTUorXRLIU7YjB/c5a99b31e296185181e0553a5c80da19/Hades_iOS_01.jpg) | Giữ thông tin người chơi thành một nhóm, menu ngoài vùng bấm liên tục, Dash sát đòn Chính. Vị trí được điều chỉnh cho safe area và playRect của dungeon P1. |
| **Diablo Immortal trên iPad**, cảnh gặp bầy nhện. HP góc trên trái, minimap đối diện, joystick dưới trái, nút đánh chính lớn hơn kỹ năng và bình hồi có số riêng. Blizzard mô tả khả năng dời nhóm phím kỹ năng trên mobile. [Tài liệu Blizzard](https://news.blizzard.com/en-us/article/23805083/making-a-game-for-everyonediablo-immortals-accessibility-features) · [Ảnh giao chiến đã xem](https://www.notebookcheck.net/fileadmin/_processed_/a/3/csm_20240627_141525000_iOS_5179768e63.png) | Tách thông tin nhân vật và màn, làm nút Chính nổi hơn hai ô phụ, để Bình gần tay chiến đấu và đọc lượng tích lực ngay trên nút. Khả năng tự dời nút nằm ngoài scope rev2. |
| **Archero mobile**, hai cảnh giao chiến dọc. Tiến độ nằm gần mép trên, joystick nằm gần đáy và giữa màn thoáng. Ảnh thuộc bản phát hành 2019. [Trang của Habby](https://play.google.com/store/apps/details?hl=en&id=com.habby.archero) · [Hai ảnh giao chiến đã xem](https://app2top.com/wp-content/uploads/2019/06/Archero-2.jpg) | Dùng chiều dọc để tách thông tin trên, vùng chiến đấu giữa, input dưới. Giữ joystick lệch trái để tay phải có thể giữ ngắm và dùng kỹ năng độc lập. |

Các nguồn bên ngoài dùng để nghiên cứu vai trò và thứ bậc thông tin. Bản ghép dùng màu, glyph và hình renderer của CURSEBREAK. **Mẫu khác biệt theo tần suất thao tác** được chọn cho rev2 vì Chính/Lướt dễ tìm và sát nhau, Bình/phụ ở phía trên, còn Auto/Tạm dừng ở thanh trên. Bố cục đồng kích thước của rev1 làm các thao tác này khó phân biệt khi nhìn nhanh. Đây là giả thuyết thiết kế cần kiểm trên thiết bị khi tích hợp.

## Bộ ảnh duyệt

| Cảnh | Bản ghép ở đúng tỉ lệ CSS, DPR 1 |
| --- | --- |
| **HUD dọc** | [320 VI ở mốc thưởng](images/M320-hud-v2.png) · [390 VI ở mốc thưởng](images/M390-hud-v2.png) · [390 EN Auto tắt, chưa có thưởng](images/M390-manual-en-v2.png) |
| **HUD ngang và desktop** | [844 ngang](images/L844-hud-v2.png) · [844 EN có safe area](images/L844safe-hud-v2.png) · [1440 desktop](images/D1440-hud-v2.png) · [1440 đủ tiến độ mở cửa, đã nhận thưởng](images/D1440-gate-v2.png) |
| **Giữ ngắm và hủy** | [320 VI](images/M320-aim-v2.png) · [844 EN](images/L844safe-aim-en-v2.png) · [1440 EN](images/D1440-aim-en-v2.png) |
| **Các nút và panel liên quan** | [Tạm dừng/Ngôn ngữ 320](images/M320-pause-v2.png) · [Thưởng 320](images/M320-draft-v2.png) · [Thưởng 844 EN](images/L844safe-draft-en-v2.png) · [Build 320 EN](images/M320-build-en-v2.png) · [Cuộn 320](images/M320-build-scroll-en-v2.png) · [Cuộn 844](images/L844safe-build-scroll-en-v2.png) · [Phân giải 390](images/M390-salvage-v2.png) · [Từ chối 1440](images/D1440-reject-en-v2.png) |
| **So cùng frame** | [320](images/M320-compare-v2.png) · [390](images/M390-compare-v2.png) · [844](images/L844-compare-v2.png) · [844 inset](images/L844safe-compare-v2.png) · [1440](images/D1440-compare-v2.png) · [12 góc](images/corners-v2.png) · [390 grayscale](images/M390-gray-v2.png) · [1440 grayscale](images/D1440-gray-v2.png) |

## Nhóm thông tin và hành vi của nút

| Nhóm | Thiết kế rev2 và dữ liệu đầu vào |
| --- | --- |
| **Nhân vật** | HP có thanh riêng và số hiện tại/tối đa. Giá trị mẫu 41/100 theo ca Rewards. Glyph chính, phụ và trạng thái ô đọc ở vị trí thao tác. Khi tích hợp, HP, CD, Auto và tài nguyên đến từ simulation. |
| **Màn chơi** | Độ sâu hiện tại/tổng, trạng thái cửa và minimap. Tiến độ cửa Boss và thưởng Elite dùng hai thanh riêng, có vạch ngưỡng 75% và 45% theo R06. Khi đã có pending hiện nút **Mở thưởng** tại nhóm tiến độ. Capture minh họa kill-weight 62% hoặc 78%, Elite 34% hoặc 46%. Số là snapshot được cấp cho concept. P2/P5/P6 sở hữu event và dữ liệu theo K-E/K-X/K-U. |
| **Touch** | Joystick dưới trái. Chính và Lướt dễ phân biệt ở đáy phải. Phụ 1, Phụ 2 và Bình gần cùng ngón tay, kích thước tối thiểu 44 CSS px. Bình minh họa 52/100 tích lực, theo R07 dùng 40 mỗi lượt. Nút Hủy chỉ hiện khi đang ngắm và có chỗ riêng để kéo/thả. Giữ nguyên vị trí các nút còn lại trong ca này. |
| **Keyboard/mouse** | WASD, chuột và hàng nhắc phím LMB/Q/E/Space/F nằm ngoài vùng chơi. Khi ngắm, RMB/Esc hủy. Khi không ngắm, Esc mở pause theo Actions. |
| **Nút ít dùng** | Auto có chữ Bật/Tắt cạnh glyph, đứng cạnh Tạm dừng ở thanh đầu. Đổi ngôn ngữ nằm trong panel tạm dừng, cùng nút Tiếp tục. Mới/Cửa/Đặt lại là công cụ fixture P1. Khi làm fixture P3, nhóm debug tách khỏi HUD người chơi. |
| **Thưởng và build** | Chọn trước rồi nhận một trong tối đa ba offer. Ba ô 3/2/2 socket và túi nằm trong vùng cuộn, tiêu đề/tab và nút Nhận giữ vị trí. Ảnh có trường hợp thiếu mảnh, phân giải một bản và từ chối support. Các cửa sổ thao tác, số tài nguyên và giao dịch giữ theo Actions/Resolution/Rewards rev1. |

Panel thưởng/build mở ở cửa sổ hợp lệ và dừng toàn bộ simulation. Nội dung ghép minh họa bố cục, input thật cần focus/giữ-thả/cancel/fresh-press theo CODE-01/CODE-09. P6 nhận cách nhóm thông tin và hành vi hiển thị cho shell sau tích hợp.

## Đối chiếu và giới hạn

- Dùng playRect, minimap 112 CSS px và frame P1 rev2 seed 808. Các cảnh crowd/cue là fixture đã chú thích từ CONCEPT-02. Hình ghép chỉ vẽ HUD ngoài playRect khi đóng panel. Panel mở phủ tối trong trạng thái tạm dừng. [Nguồn dọc](../../DR-P3-CONCEPT-02/M390-compare-v1.png) · [Nguồn P1](../../../../evidence/DR-P1-REV2-REVIEW/REPORT.md).
- Dùng glyph game đã duyệt tại 24/18 CSS px, palette HUD obsidian, mint/cyan/violet/amber. Trạng thái còn có chữ, số, gạch trống hoặc viền đứt. [Target glyph](../../DR-P3-CONCEPT-02/manifest-v1.json).
- Chrome headless đối chiếu vùng an toàn, nút ≥44 CSS px, cuộn ở 320/844, không chồng các vùng thao tác HUD, playRect không đổi pixel khi đóng ở bốn bố cục và ca inset. Các pose bốn góc 320/390/1440 so cùng frame. Xem ảnh màu và grayscale ở cùng kích thước. [Trace đo](capture-v2.json).
- Input trong game, tầm với ngón tay khi cầm thiết bị thật, điều hướng keyboard, Safari/iOS và hiệu năng còn chờ tích hợp và playtest. Các giá trị minh họa thuộc bộ ảnh, runtime sẽ lấy state thật.

Phạm vi duyệt gồm toàn bộ bố cục nút, thông tin màn, nhân vật, minimap và panel liên quan trên các ảnh rev2. CODE-09 chỉ nhận target rev2 sau duyệt và spec lock P3.
