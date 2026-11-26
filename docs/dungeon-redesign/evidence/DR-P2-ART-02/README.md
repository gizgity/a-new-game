# DR-P2-ART-02 · Sprite Chain Warden

Atlas có 52 khung thân và một đầu móc riêng. Mỗi hướng có đứng, đi, trúng đòn, chết và ba pha của Càn quét, Nện xích, Phóng móc. Tạo hình giữ cửa sắt trên mặt và ngực, tời bên trái, cùm đối trọng tay phải và chân bọc giáp. [Atlas PNG](../../../../public/assets/dungeon/p2/chain-warden-v1.png) · [Khung Phaser](../../../../public/assets/dungeon/p2/chain-warden-v1.json) · [Mapping](../../art/DR-P2-ART-02/bindings-v1.json).

## Đối chiếu ở tỷ lệ chơi

| Ca kiểm | Quan sát |
| --- | --- |
| [Bốn hướng và các pha ở zoom 1](facings-and-phases.webp) | Thấy lưng ở phía Bắc. Tời và tay phóng giữ cùng bên. Lấy đà Càn quét kéo cùm về sau vai, Nện giơ cùm qua đầu, còn Móc duỗi tay trái. |
| [Tỷ lệ đứng](size-zoom1.webp) và [năm Grunt tiếp viện](reinforcements.webp) | Player 40 px, Grunt hộ tống trắng 40 px, Warden 80 px trên cùng mặt sàn ở zoom 1. Cùm giơ cao có thể vượt chiều cao tư thế đứng. |
| [320](M320.webp) và [390 dọc](M390.webp), [844 ngang](L844.webp), [1440 desktop](D1440.webp), [thang xám](M390-gray.webp) | Thân sáng hơn nền phòng, Player và cue ưu tiên hơn giáp Warden. Ảnh ngang dùng góc bên hẹp của Warden nên thấy rõ hơn khoảng hở dưới cùm. |
| [Ba pha của từng đòn](combat-phases.webp), [hướng cửa đóng](gate.webp) và [đầu móc tại điểm cắt](gate-active.webp) | Khi lấy đà còn thấy móc trên cẳng tay. Pha phóng chỉ còn ổ phóng trên thân. Hình đầu móc đặt riêng ở điểm trên đường bay. Ca ảnh cửa dùng điểm cắt tĩnh (3,5996875D) từ probe S2. |
| Bốn góc [touch](M390-corners.webp) và [desktop](D1440-corners.webp) | HUD touch vẫn che một phần vòng nện ở góc trái, như ảnh duyệt. Ảnh desktop cho thấy phần vòng sát mép và Player, thân Boss có thể ra ngoài phần crop kiểm góc. |

Ảnh ghép dùng capture Phaser P1/P3 cùng cảnh đã duyệt với camera phòng Boss, seed 808, reward seed 42, Chrome headless 157, DPR 1. [Trace ảnh](scenes.json) ghi tọa độ, zoom, số đo và hash lớp capture. Đây là đối chiếu tĩnh. Nhịp đổi pose theo đồng hồ chơi, hit khi móc chạm cửa, áp lực của tiếp viện, độ che trong trận và thiết bị thật thuộc CODE-08 và VERIFY-01.

## Nguồn và kết quả kiểm

Bảy sheet ImageGen được làm riêng từ tạo hình và động tác WARDEN-T01, góc Q7C và capture phòng Boss. Hai sheet sửa Phóng móc làm rõ khác biệt giữa cẳng tay duỗi có móc và ổ phóng trống. Export cắt alpha dưới ngưỡng, giữ đầu vũ khí và làm trống hai pixel giữa các khung. [Prompt, ảnh đầu vào và quyền](../../art/DR-P2-ART-02/generation-v1.json) · [Hash, kích thước và kết quả kiểm](../../art/DR-P2-ART-02/manifest-v1.json).

- Tái xuất khớp byte. Kiểm 53 khung, bốn pose đứng cao 80 px, vùng cắt, pivot, ảnh nền trong suốt và đủ trạng thái.
- Atlas 1024×1024 dùng 4 MiB RGBA sau giải mã. PNG và JSON khoảng 0,70 MiB trên đĩa. Chi phí nạp và vẽ trong trận chờ đo ở bản tích hợp.
- `npm run build` PASS, gồm typecheck. Hai tệp atlas vào `dist` nguyên byte. Vite báo cảnh báo chunk Phaser lớn hơn 500 kB.

## Bàn giao renderer

Đọc khóa `warden/<facing>/<phase>` cho thân và `warden/<facing>/<action>/<phase>` cho đòn. Dùng pivot chân `(96, 132)` trong box 192 px. `tetherBodyOffsetsPx` neo đường xích minh họa vào ổ phóng theo hướng. `warden/projectile/hook-head` hướng Đông, pivot giữa, đặt theo tâm `snapshot.head` và xoay theo hướng đã chiếu lên màn hình. Bán kính, đầu mút và contact lấy từ S2. Các offset ổ phóng chỉ phục vụ hình ảnh.

Tái xuất bằng `python docs/dungeon-redesign/art/DR-P2-ART-02/export_warden.py <thư-mục-export>` với Pillow và NumPy. [Bảng điểm neo nguồn](../../art/DR-P2-ART-02/registration-v1.json).
