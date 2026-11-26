# Bình hồi phục và cửa Boss · DR-P2-FLASK-T01 rev1

**Chờ duyệt visual.** Hai thay đổi cần xem là cách đọc trạng thái bình trong đánh nhau và lý do cửa Boss vẫn khóa khi đã dọn đủ 75%. Nút bình, số dạng `52/100` từ mockup P3 rev4, vị trí nút, cụm di chuyển/combat, hai thanh trong bản đồ và panel chọn thưởng đều được tái sử dụng làm nền thiết kế.

![Cận cảnh bình ở bốn trạng thái](flask-details.webp)

| Trạng thái | Đề xuất hiển thị |
|---|---|
| Đủ điểm, còn thiếu máu | Đọc lượng nạp ngay dưới biểu tượng, ví dụ `52/100`. Desktop còn phím **F** cạnh nút. |
| Dưới 40 điểm | Thêm nét gạch trên bình. Bấm thử hiện “Chưa đủ 40 điểm” cạnh nút. Hạ phần lẻ khi hiển thị, nên 39,9 không hiện thành 40. |
| Vừa uống | Vòng mảnh thu theo thời gian khóa dùng lại còn lại trong 30 tick chơi. Số điểm vẫn đọc được. Bấm sớm hiện “Bình đang hồi”. |
| Hồi máu dần | Dấu **+** hiện cạnh số HP trong lúc hiệu ứng còn tác dụng. Khi vòng dùng lại đã hết, người chơi có thể uống tiếp nếu đủ điều kiện dù dấu **+** vẫn hiện. |
| Máu đầy | Giữ số nạp. Bấm thử hiện “Máu đã đầy”. |

![Cùng mốc 75% trước và sau khi chọn thưởng](gate-details.webp)

Khi đủ **75% dọn quái** mà còn lượt thưởng giữa map, dòng cạnh độ sâu hiện **75% · Chờ chọn thưởng** và dùng nút **Chọn thưởng** đã có. Bản đồ vẫn có hai thanh **Cửa Boss** và **Thưởng Elite**, cùng dòng nói rõ cửa khóa. Qua lượt chọn hợp lệ và trở lại chơi, HUD đọc kết quả cửa từ WorldSession. Nếu lỗi tạo thưởng, vị trí nút cũ hiện **Thử lại**. [Bản đồ 320 px](M320-map.webp) · [Lỗi tạo thưởng](M390-error.webp) · [Panel chọn thưởng có sẵn của P3](M390-draft-baseline.webp).

## Bằng chứng tại tỷ lệ chơi

Ảnh ghép DOM vào fixture Phaser P3 trên nhánh dungeon ở `dc16744` với worktree hiện có, room M01 seed 808, reward seed 42, Chrome headless 157, DPR 1. [Snapshot mô phỏng](states.json) được gán cho ảnh. Mọi số trên bản chơi P2 sẽ đọc từ gameplay snapshot. Nhấn F/touch, giữ/nhả, cancel, blur và fresh press dùng contract P3. Reuse và hồi dần đọc tick chơi. Trạng thái lý do từ gameplay và nội dung đọc màn hình cần được nối và kiểm trong CODE-09. [Spec bình và cửa](../../specs/DR-P2_ENCOUNTERS.md#32-bình) · [Contract input P3](../../specs/DR-P3_HUD_INPUT_DELTA.md#2-chủ-sở-hữu-thao-tác-và-flush).

| Viewport | Baseline renderer | Ảnh ghép |
|---|---|---|
| 320 × 720 · vi | [P3](M320-baseline.webp) | [Chờ thưởng](M320-pending.webp) · [Thiếu điểm](M320-low.webp) |
| 390 × 844 · vi | [P3](M390-baseline.webp) | [Chờ thưởng](M390-pending.webp) · [Vừa uống](M390-reuse.webp) · [Hồi dần](M390-hot.webp) |
| 844 × 390 · en · inset thử 34 px hai bên | [P3](L844-baseline.webp) | [Chờ thưởng](L844-pending.webp) · [Thiếu điểm](L844-low.webp) |
| 1440 × 1000 · en | [P3](D1440-baseline.webp) | [Thiếu điểm và phím F](D1440-low.webp) · [Bản đồ](D1440-map.webp) |

- **Đo DOM:** vùng nhấn bình là **46 × 46 CSS px** ở cả bốn viewport. Số nạp nằm trong nút. Nhãn từ chối, dòng cửa và nút chọn thưởng nằm trong màn hình và tách khỏi nút khác ở các ca đo. [Số đo trình duyệt](capture.json).
- **Đọc trong bầy:** kiểm số nạp và lý do khóa cửa ở [ảnh xám 390 px](M390-pending-gray.webp) và [thiếu điểm ảnh xám](M390-low-gray.webp). Dấu cộng, nét gạch và tên trạng thái vẫn có hình hoặc chữ khi mất màu.
- **Sát mép:** ở [bốn góc touch](M390-corners.webp) và [desktop](D1440-corners.webp), HUD P3 vẫn có thể che một phần nhân vật khi ép camera vào góc trên. Ảnh dùng hook riêng của lượt duyệt để đưa actor đến mép. Cần xác nhận phản ứng giảm opacity của HUD với vị trí và cue thật trong CODE-09/VERIFY-01.

## Đối chiếu ba game

Mở lại ba ảnh đã lưu trong audit P3, tập trung vào vị trí đọc bình, HP và tiến độ khi đang chơi. Các ảnh được dùng để nghiên cứu bố cục giao tiếp.

| Game và nguồn | Điều vận dụng |
|---|---|
| **Diablo Immortal**, iPad 2024, cảnh nhện Wortham lúc dùng bình. [Ảnh](https://www.notebookcheck.net/fileadmin/_processed_/a/3/csm_20240627_141525000_iOS_5179768e63.png) | Số lượng ở sát icon bình, nhìn ngay tại chỗ chạm. P2 áp dụng cho điểm nạp. Dòng dạy uống của ảnh nguồn chiếm giữa sân, còn P2 dùng nhãn ngắn cạnh nút. |
| **Hades iOS**, ảnh ra mắt 19-03-2024. [Ảnh](https://images.ctfassets.net/5owu3y35gz1g/gsOe0XhNTUorXRLIU7YjB/c5a99b31e296185181e0553a5c80da19/Hades_iOS_01.jpg) | Trị số sinh lực liền thanh máu, nhìn được trong một lần liếc. Dấu hồi dần P2 nằm chung cạnh số HP. Ảnh landscape không xác nhận khoảng trống trong 320 px dọc. |
| **Archero**, ảnh combat dọc 2019. [Ảnh](https://app2top.com/wp-content/uploads/2019/06/Archero-2.jpg) | Tiến độ nằm ở mép trên khi tay và hành động tập trung bên dưới. P2 dùng một dòng trong HUD chơi và để hai thanh đầy đủ trong bản đồ. Archero dùng một tiến độ cấp, không biểu diễn điều kiện cửa nhiều bước như P2. |

HUD, icon và tranh đều từ nguồn P3 của dự án. Bổ sung gồm chữ, dấu và viền CSS ghép thử. [Overlay dùng khi chụp](overlay.js) · [Kiểu hiển thị](overlay.css) · [Manifest](manifest.json).
