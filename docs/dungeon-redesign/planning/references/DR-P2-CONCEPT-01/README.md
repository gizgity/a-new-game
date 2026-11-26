# DR-P2-PACK-T01 rev1 · Nhận diện bầy và đòn báo trước

**CONCEPT · Chờ duyệt visual** · 2026-11-22. [Card A-H2](../../../../combat-v2/tasks/DR-P2-CONCEPT-01.md) · [S2 Encounters rev3 §1–2](../../specs/DR-P2_ENCOUNTERS.md) · [Manifest](manifest-v1.json).

| Xem ở tỷ lệ gốc | Nội dung |
| --- | --- |
| [Dấu chân màu và grayscale ở 320](M320-markers.webp) | Cùng Grunt để tách tín hiệu cấp hiếm khỏi silhouette. Leader trắng có hai ngoặc và một khía giữa, lam có cạnh lưng liền và hai đầu trước, hổ phách có ba miếng ở mép trước. Hai vạch ngắn dành cho hộ tống lam. Hộ tống trắng để trống. |
| [320 dọc](M320-pack.webp) · [390 dọc](M390-pack.webp) · [844 ngang](L844-pack.webp) · [1440 desktop](D1440-pack.webp) | Lần lượt 30, 45, 50 và 60 quái, cùng đội hình cue Grunt/Archer/Volatile/Bulwark. [390 grayscale](M390-gray.webp) · [1440 grayscale](D1440-gray.webp). |
| [Baseline P3 390](M390-baseline.webp) · [Baseline P3 1440](D1440-baseline.webp) | Cùng camera và HUD, chụp roster nguyên từ fixture. Trong ảnh ghép, lấy tập con của roster cho đúng mật độ và đặt thêm diễn viên minh họa cue. |
| [80 quái](M390-crowd-80.webp) · [Stress 120](M390-crowd-120.webp) · [Pha lấy đà](M390-spines-snare.webp) | Spines có bốn tia khóa hướng. Snare Line là dải có vạch ngang, màu tím nhạt và khoảng nền mỏng. Hai nguồn vẫn phân biệt được tại giao điểm. |
| [Hộ tống lam và Delayed Marks](M390-escort-marks.webp) | Seed 1 ở nấc 9/A4 cho thấy hai vạch hộ tống, gồm Bulwark. Ba đĩa có dấu tâm đặt dọc đường vuông góc hướng ngắm. Cue cạnh đó là một quạt Grunt. |
| [Keyframe bốn vai trò](M390-poses.webp) · [Bốn góc touch](M390-corners.webp) · [Bốn góc desktop](D1440-corners.webp) | Pose Q7C từ chờ đến ra đòn, hồi, trúng đòn và chết. Volatile có khung trúng đòn trước commit. Ô hồi sống sau tự nổ ghi N/A. |

## Chi tiết xin duyệt

- Bốn silhouette Q7C giữ vũ khí, hướng và palette riêng. Đề xuất tăng kích thước vẽ leader trắng/lam/hổ phách lần lượt ×1,12/×1,22/×1,34 so với cùng role thường, neo thân theo chân. Đường kính vẽ ngang của marker là 38/44/52 world px. Hai vạch hộ tống rộng 46 world px tính từ đầu này đến đầu kia, rộng 66 với Bulwark để vạch lộ khỏi thân. Collider đọc riêng từ K-W. Marker giữ độ sáng và hình ổn định, gỡ khi actor chết.
- Khi lấy đà, biên sát thương dùng nét đứt hồng. Khi sắp ra đòn, biên liền vàng nhạt và quạt/đĩa có dấu hướng nhỏ. Pha commit đổi sang trắng ấm. Đạn xuất hiện ở điểm phát rồi mới bay. Nhánh làm chậm Snare Line dùng vạch ngang và giữ dấu riêng đến hết hiệu lực. Marker cấp hiếm nằm dưới thân và đứng sau cue sắp nổ về độ sáng. Minh họa giữ Player mint/ivory.
- Tâm và hướng được chụp khi nhận đòn. Với D = 32 world px, Grunt dùng quạt 90° × 1,8D, Archer đi thẳng 7D, Volatile dùng đĩa 2D, Bulwark quạt 100° × 2,8D. Spines đi bốn hướng −24°, −8°, +8°, +24° ở cấu hình cơ sở. Delayed Marks dùng ba đĩa 1D tại tâm khóa và ±1,25D theo phương ngang qua hướng ngắm. Snare Line dài 4D, rộng 0,6D trước D05, cắt bởi tường. Mỗi ảnh crowd chỉ minh họa tối đa hai cue chiếm slot đặc biệt.
- Các frame minh họa pha lấy đà và commit trên cùng điểm. Deadline S2 ở tick +26/+39/+51/+45 theo Grunt/Archer/Volatile/Bulwark. Spines và Snare Line +48, Delayed Marks +60. Bản ghép dùng cell 16 world px lấy từ K-W để cắt hình và không đo cadence hay contact thực tế. Renderer P2 cần dùng chung dữ liệu cue, shape, mask và tick với combat.

## Đối chiếu ba game

| Nguồn quan sát | Điều áp dụng và giới hạn |
| --- | --- |
| **Hades iOS** · ảnh phát hành 19-03-2024. Cảnh Asphodel cho thấy ba quái vung chùy cạnh Player, cung đánh sáng và cụm nút phải có độ nổi tương đương. [Ảnh gameplay của Supergiant](https://images.ctfassets.net/5owu3y35gz1g/gsOe0XhNTUorXRLIU7YjB/c5a99b31e296185181e0553a5c80da19/Hades_iOS_01.jpg) · [Bài phát hành](https://www.supergiantgames.com/blog/hades-netflix-games-ios-now-available/) | Dùng dáng vũ khí để tìm nguồn đòn, xem cue cạnh nút touch. Ảnh ngang có ba quái nên không dùng để suy ra ngưỡng 80/120 hay kích cỡ portrait. |
| **Diablo Immortal** · ảnh iPad 27-06-2024, cảnh bầy nhện Wortham. Viền chọn ôm sát từng thân trong khi biên đỏ đi qua nền theo một đường liên tục. [Ảnh gameplay](https://www.notebookcheck.net/fileadmin/_processed_/a/3/csm_20240627_141525000_iOS_5179768e63.png) | Tách dấu đọc danh tính khỏi đường báo vùng. Tránh tăng sáng quanh toàn thân vì cue nhỏ cần cạnh rõ hơn. Ảnh có lớp hướng dẫn bình và ít quái, không dùng làm mẫu kích thước HUD hoặc marker rarity. |
| **Path of Exile 2** · ảnh Early Access PC của Grinding Gear Games trên Steam, cảnh bầy xương cạnh nhiều luồng lửa. [Ảnh gameplay](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2694490/ss_2f4e929d04f39cda41c4bed0494d913001f97976.jpg) · [Trang của nhà phát hành](https://store.steampowered.com/app/2694490/Path_of_Exile_2/) | Các thân nhỏ bị lẫn với vệt sáng khi chúng chia sẻ màu và vùng phủ. Giữ cue CURSEBREAK bằng nét và dùng nền mỏng để vẫn thấy đường né. Một frame desktop không xác nhận máy thật, thời gian báo trước hoặc mật độ nhìn thấy theo tick. |

## Kiểm tra và provenance

- **PASS cho hồ sơ concept.** Đã mở source bốn role và truyền ảnh nguồn cùng capture P3 390 thật vào ImageGen built-in. [Source alpha](marker-source-v1.png) · [Prompt chính xác](marker-prompt-v1.txt). Seed/model ImageGen không được cung cấp. Output theo điều khoản dịch vụ áp dụng. Art tham chiếu của game khác chỉ dùng để đối chiếu cách đọc cảnh.
- **PASS ở tỷ lệ ghép.** Nền, Player và lớp HUD chụp từ Phaser/P3 qua Chrome 157, với camera ép tới phòng M01 seed 808 hoặc M02 seed 1 trong phiên review. Ghép pose Q7C từ atlas, delta scale, marker và cue bằng tọa độ world. Giữ zoom 0,625 / 0,76171875 / 1,015625 / 2,60416667 và phép chiếu dọc 0,75. [Viewport và tọa độ từng cảnh](scenes-v1.json). Kiểm ảnh 320 màu và grayscale thấy hai vạch hộ tống sau khi đẩy marker ra ngoài chân, giữ được một khía/hai đầu/ba miếng trên ba lớp leader.
- **PASS cho nhận diện hình chính trong mẫu.** Ở 80 và 120 phân biệt được 4 tia, dải gạch ngang và Player. Tại góc dưới trái touch, lớp joystick làm giảm tương phản một đoạn quạt. Mẫu vẫn cho thấy Player, cạnh ngoài quạt và marker; kiểm thêm khi giữ joystick trên máy thật. Góc desktop dùng offset 86 px, touch 48 px, cùng runtime opacity của HUD. Các VFX Player đang duy trì và chuyển động chồng nhiều đòn còn cần kiểm trong tích hợp.
- **Chưa kiểm runtime P2 và thiết bị thật.** Các actor/cue tiêm có chủ đích để xem thiết kế, ở một frame khóa camera. Cảnh 120 kiểm độ đọc, không đo FPS. Phần engine kiểm wall/contact, D04–D05 và quy tắc hủy trước commit vẫn thuộc CODE-03/CODE-08. Bộ marker nguồn phục vụ concept. ART-01 sẽ dùng nguồn production riêng sau approval và spec lock.

**Phạm vi duyệt** gồm marker, tỷ lệ leader, cue theo vai trò và affix, và độ nổi trong crowd. Phản hồi đề xuất **“Duyệt visual DR-P2-PACK-T01 rev1”** hoặc chỉ ra hình/cỡ màn hình và phần cần sửa.
