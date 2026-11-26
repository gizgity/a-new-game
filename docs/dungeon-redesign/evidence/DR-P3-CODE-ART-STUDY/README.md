# DR-P3-CODE-ART-STUDY · Pose Player và VFX A1 bằng code

Rev1 · 2026-11-20 · **Thử nghiệm khả thi**. Theo yêu cầu “thử nghiệm trước đi, xem mức độ khả thi thế nào”, thực hiện một pose commit A1 hướng đông và một cung chém. Mục tiêu là kiểm chất lượng hình ở tỷ lệ chơi, chi phí tạo texture và số byte của từng phương án. Thử nghiệm diễn ra trong HTML độc lập. Tích hợp ART-01 và nghiệm thu runtime nằm ngoài phạm vi lượt này. [Hồ sơ DR-P3 đã khóa](../../planning/locks/DR-P3_LOCK.json).

[Bản xem offline](C:/Users/trida/.codex/visualizations/2026/11/20/01a1f6f2-1c4f-7d82-a441-896fd4ccb608/cursebreak-a1-study.html) · [So sánh dọc](C:/Users/trida/.codex/visualizations/2026/11/20/01a1f6f2-1c4f-7d82-a441-896fd4ccb608/a1-mobile-comparison.png) · [So sánh ngang](C:/Users/trida/.codex/visualizations/2026/11/20/01a1f6f2-1c4f-7d82-a441-896fd4ccb608/a1-landscape-comparison.png) · [Desktop grayscale](C:/Users/trida/.codex/visualizations/2026/11/20/01a1f6f2-1c4f-7d82-a441-896fd4ccb608/a1-desktop-grayscale.png) · [Stress ở các góc](C:/Users/trida/.codex/visualizations/2026/11/20/01a1f6f2-1c4f-7d82-a441-896fd4ccb608/a1-corners.png).

## Giải pháp đối chiếu

| Trò chơi / nguồn trực tiếp | Quan sát và ứng dụng cho CURSEBREAK |
| --- | --- |
| [AFTERGLOW, bản js13kGames 2026 cho desktop và mobile](https://js13kgames.com/games/afterglow) · [Mã nguồn của tác giả](https://github.com/Taehun/afterglow-js13k) | Tác giả đóng gói một survivors-like 12,99 kB ZIP với art Canvas sinh bằng code. Trail có hình riêng giữa đám đông và cũng là vùng gây sát thương. Áp dụng cách giữ VFX từ tham số gameplay. Đồ họa vector và quy mô game jam đặt một mục tiêu chi tiết khác Q7C. |
| [Dead Cells, bài của Thomas Vasseur, Motion Twin, 2018](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) | Các GIF chỉnh nhịp đòn và đổi giáp minh họa lợi ích của rig tái sử dụng và render độ phân giải thấp từ model. Có thể thử rig tham số riêng cho phần thân, giáp và tay cầm vũ khí rồi xuất sprite. Công cụ 3D của họ giải bài toán làm nhiều pose, còn kích cỡ bản tải web cần đo riêng. |
| [Geometry Wars 3: Dimensions Evolved, gallery của Sierra](https://www.sierragames.com/geometrywars) · [Trailer gameplay chính thức](https://www.youtube.com/watch?v=54Pd-iHhkiY) | Hình học có đường viền sáng làm mục tiêu và hướng hiệu ứng dễ nhận ở cảnh đông. Vận dụng vị trí, nét viền và khoảng trống quanh cue, sau đó kiểm thêm grayscale. Gallery mô tả kết quả hình ảnh của một shooter trừu tượng, nên tham chiếu ở mức tín hiệu chiến đấu. |

Phaser 3.90 có thể kết xuất hình ổn định thành texture một lần và dùng lại qua Sprite. Với hình thay đổi thường xuyên, tài liệu của Phaser khuyến cáo tránh tạo texture mới liên tục. Đây là cơ sở cho phương án texture dùng lại cho pose và vẽ trực tiếp cue A1 khi có action. [Phaser 3.90 Graphics](https://docs.phaser.io/api-documentation/3.90.0/class/gameobjects-graphics).

## Cách thử và kết quả hình ảnh

- [Pose và cue](pose.js) dùng các đa giác giáp tự viết, xếp lớp rồi raster theo tâm pixel vào texture alpha 80 × 56. Không dùng pixel của ảnh tham chiếu để sinh pose. Palette lấy neo mint/ivory từ Art Bible. Cue đọc cung 150°, tầm 3,2D và projection q=0,75 theo Actions/K-W. Cùng cue được vẽ trên hai bản ghép để cô lập khác biệt của pose.
- Baseline là frame `player/east/attack` từ atlas Q7C. Cột đối chiếu target hiển thị lát cắt A1 commit đã duyệt. Pose lấy đà và hồi dùng lại Q7C ở cả hai phương án. Nền capture từ renderer Phaser P1 rev2 seed 808. Probe thử nghiệm kéo canvas ra toàn khung trên các lane HUD P1, ẩn Player rồi ghép lại theo zoom và điểm neo. Hiệu ứng amber do trang thử vẽ để kiểm chồng lớp. Timeline phát chậm để quan sát frame. [Art Bible](../../../../ART_BIBLE.md) · [Q7C provenance](../../../q7c/runtime-assets.json) · [Target và approval](../../planning/references/DR-P3-CONCEPT-01/manifest-v1.json) · [Actions §4](../../planning/specs/DR-P3_ACTIONS.md#4-bảng-trạng-thái-và-trace-chuẩn-a1a8).
- **Đạt ở phạm vi thử nghiệm** cho alpha sạch, bảng màu, hình học cue và phân biệt đường viền amber/mint khi chồng nhau. Trên bản dọc 390, mask, vai và lưỡi kiếm vẫn nhận ra trong crowd. Grayscale desktop đọc được hai cung theo tâm và đường viền. Qua tám ca ép vào góc, pose còn thấy được. Một phần cung bị cắt ở góc đông trong ca ép camera. Các ảnh đó kiểm stress compositing, chưa xác nhận camera/HUD P3 ở bốn góc khi chơi.
- **Chưa đạt để thay Q7C.** Pose thử có giáp ít lớp sáng tối hơn, tay phải thu hơn và dáng đâm ngắn hơn động tác quét trong target. Mới có một frame hướng đông. Bốn hướng, chuyển động liên tục, tương tác runtime P3, touch thật và iOS/Safari còn chờ kiểm khi có scope phù hợp.

## Dung lượng và chi phí vẽ

| Đo trên Chrome headless | Kết quả |
| --- | ---: |
| PNG một pose do code sinh, 80 × 56 | 1.423 B |
| PNG một pose Q7C tách để so, cùng kích thước canvas | 3.325 B |
| Source vẽ pose + cue A1, nén Brotli cục bộ | 1.806 B |
| Tạo 1 texture Canvas và đọc lại 1 pixel, trung vị | 0,9 ms |
| Dựng lại 120 pose trong một lượt vẽ qua Canvas 2D rồi đọc cả khung, trung vị 21 mẫu | 36,7 ms |
| Dùng lại cùng texture cho 120 lượt vẽ, cùng phép đọc khung, trung vị 21 mẫu | 1,9 ms |

Đây là số đo từng pose/mã nguồn và microbenchmark CPU Canvas 2D trên một máy. Phần đọc khung giúp buộc hoàn thành thao tác. Kết quả dùng để chọn cách cache, còn FPS game, decode/upload WebGL và khởi động đầu-cuối cần một bản tích hợp để đo. Bản HTML xem offline nhúng các ảnh nền và toàn atlas để đối chiếu, nên dung lượng của HTML chỉ phản ánh hồ sơ xem. [Số liệu và hashes](measurement.json) · [Sprite xuất thử](pose-a1-east.png).

Fixture đang yêu cầu atlas chung `occult-actors.png` 990.873 B và JSON 40.845 B trước khi vẽ actor. Chuyển một pose sang code chưa tiết kiệm byte tải từ atlas vì Player/các đối tượng còn lại vẫn dùng atlas đó. Lợi ích khởi động cần kiểm bằng lượng byte thực sự rời đường tải ban đầu. Hai phép thử tiếp theo có ích khi có scope là thêm một VFX động và một nhóm glyph bằng code, rồi đo cold start với atlas được tách theo phần dùng tại entry. [Preload actor](../../../../src/game/ActorArt.ts) · [Entry fixture](../../../../src/dungeonFixture.ts).

## Cách xem lại

Mở HTML, chọn 390 dọc hoặc 1440 desktop và để tick 6 để so đúng pose commit. Dùng **Phát A1 chậm**, **Grayscale** và **Toàn khung** để xem thời điểm xuất hiện, thứ bậc cue và vùng bị cắt. Bản thử đã kiểm trong Chrome ở 320×720, 390×844, 844×390, 1440×1000 và tám ca góc. Quy trình tạo lại HTML dùng [script ghép](assemble-preview.mjs) với thư mục `.tmp/p3-code-art` chứa capture của lượt thử.

**Trạng thái:** Hồ sơ thử nghiệm hoàn tất, chờ phản hồi về hướng code-first. Spec lock DR-P3 rev1 và các visual approval hiện hành tiếp tục áp dụng. Xác nhận mở rộng workflow sản xuất sẽ cần ghi phần thay đổi của ART-01 theo phạm vi người dùng chọn.
