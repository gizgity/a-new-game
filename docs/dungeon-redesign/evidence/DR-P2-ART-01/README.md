# DR-P2-ART-01 · Bộ sprite bầy quái

Bàn giao 17 mẫu theo PACK-T01 rev2, mỗi mẫu có bốn hướng. Atlas có 468 khung theo vai trò và 24 khung lấy đà affix cho thủ lĩnh lam và hổ phách. Grunt hộ tống trắng có binding tiếp viện cao 40 world px ở zoom 1. [Atlas](../../../../public/assets/dungeon/p2/pack-actors-v1.png) · [Khung Phaser](../../../../public/assets/dungeon/p2/pack-actors-v1.json) · [Mapping và pivot](../../art/DR-P2-ART-01/bindings-v1.json).

## Đối chiếu

| Ca kiểm | Quan sát |
| --- | --- |
| [17 mẫu ở hai tỷ lệ](roster-scale.webp) | Vai trò và trang bị riêng hiện ở bốn hướng. Hướng Bắc cho thấy lưng. Khiên và vũ khí giữ tay theo thiết kế. Các khung chém, cung buông dây, đấm lộ lõi và Volatile tách vỏ được đối chiếu với hình duyệt. |
| [320 dọc](M320.webp), [390 dọc](M390.webp), [844 ngang](L844.webp), [1440 desktop](D1440.webp) | Tỷ lệ idle theo mẫu duyệt. Vị trí quái và Player lấy lại từ cảnh gốc. Giáp tay Grunt lam thấy rõ nhất ở phía Nam và Đông tại 320 px, dễ chìm từ phía Bắc hoặc khi quái chồng lên nhau. |
| [Bầy 80](crowd-80.webp), [bầy 120](crowd-120.webp), [hộ tống](escort.webp), [thang xám](M390-gray.webp) | Lưỡi liềm, cung, khiên và vỏ tách vẫn phân biệt theo dáng. Player sáng hơn thân quái. Pose affix chừa vũ khí ở thế nghỉ để cue riêng thể hiện đòn. |
| Bốn góc [touch](M390-corners.webp) và [desktop](D1440-corners.webp) | HUD touch che một phần hình quạt tại góc dưới trái như mẫu duyệt. Cảnh desktop giữ thấy Player và thân Bulwark. Độ che trong chuyển động cần kiểm khi renderer P2 chạy. |

Các ảnh đối chiếu ghép atlas tại tỷ lệ chơi lên capture Phaser P1/P3 dùng để duyệt PACK-T01. [Trace cảnh](scenes.json) ghi viewport, camera, map seed 808 hoặc 1 và hash các lớp nền/HUD. Ảnh thể hiện pose tĩnh và cue minh họa. Timing, chuyển động, hiệu năng và playtest thiết bị thật thuộc CODE-08 và VERIFY-01.

## Nguồn và kiểm tra

ImageGen sinh ảnh production riêng từ các sheet PACK-T01 rev2, pose đính chính, source Q7C và ảnh HUD P3. Các lượt sửa xử lý Grunt trắng chém hai lưỡi, frame cleaver chạm ô bên cạnh, viền trắng ở Bulwark hổ phách và giáp đồng lẫn vào pose affix Bulwark lam. [Prompt, quyền và ảnh đầu vào](../../art/DR-P2-ART-01/generation-v1.json) · [Manifest hash và kích thước](../../art/DR-P2-ART-01/manifest-v1.json).

- Export làm sạch alpha nguồn, giảm mẫu Lanczos và giữ khoảng trống hai pixel giữa các khung. Tiêu chuẩn kỹ thuật PASS cho 492 khung, box 144 px, điểm neo, vùng cắt, độ phủ mapping và tỷ lệ 40 px của Grunt tiếp viện.
- Texture 1024×2048, 8 MiB RGBA sau giải mã. PNG và JSON runtime khoảng 2,64 MiB cộng lại trên đĩa. Nên nạp khi mở lát cắt P2. Đo thời gian tải và chi phí render bầy bằng bản tích hợp.
- `npm run build` PASS, gồm typecheck. Atlas và JSON copy nguyên byte vào `dist`. Build có cảnh báo chunk Phaser lớn hơn 500 kB.

## Đọc mapping và tái xuất

Ánh xạ dùng `role/variant/facing/pose`; state chase/return di chuyển dùng `move`, dormant và đợi đứng dùng `idle`. Pose `attack` ứng với commit. `activeAffix` đặt tư thế riêng lúc lấy đà cho `spines`, `delayedMarks` và `snareLine`. Cue, điểm khóa hướng và thời lượng đọc từ S2. Volatile tách `selfDetonated` và `killed`, `recovery` là N/A. Điểm neo `(72, 96)` là chân hoặc điểm vẽ của thân nổi. `soleOffset` áp theo zoom trên trục màn hình. Khi nhân scale Grunt tiếp viện, giữ nguyên điểm neo.

Chạy `python docs/dungeon-redesign/art/DR-P2-ART-01/export_atlas.py <thư-mục-export>` với Pillow và NumPy để tái xuất từ nguồn. Chạy `verify.py <thư-mục-atlas> <đường-dẫn-bindings-v1.json>` trong cùng bộ nguồn để kiểm atlas.
