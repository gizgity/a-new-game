# DR-P2-ART-03 · Mặt đá hóa cho nút combat

Một mặt đá xám sứt cạnh dùng chung cho Bình, Chính, Phụ 1, Phụ 2 và Lướt. WebP lossless 192×192 có alpha, 22.278 byte trên đĩa và 144 KiB RGBA sau giải mã. [Asset production](../../../../public/assets/dungeon/p2/petrified-button-v1.webp) · [Nguồn ImageGen RGBA riêng](../../art/DR-P2-ART-03/petrified-source-v1.png) · [Prompt và quyền](../../art/DR-P2-ART-03/generation-v1.json) · [Manifest và hash](../../art/DR-P2-ART-03/manifest-v1.json).

## Đối chiếu ở tỷ lệ chơi

Cột trái dùng mặt đá [FLASK-T01 rev2 đã duyệt](../../planning/references/DR-P2-CONCEPT-03/rev2/README.md). Cột phải dùng asset ART-03. Chrome headless 157, DPR 1, Phaser P3 tại `dc16744` cùng working tree, phòng M01, seed 808 và reward seed 42. Dữ liệu nút lấy từ các snapshot dùng lúc duyệt FLASK-T01. CSS nghiên cứu đổi riêng ảnh mặt nút. Các ảnh là bản ghép trên fixture đang render.

| Ca kiểm | Quan sát |
| --- | --- |
| [320×720, tất cả khóa](M320-all.webp), [xen kẽ](M320-mixed.webp), [thang xám](M320-gray.webp) | Cạnh vát và vết nứt hiện ở 46 px, rõ hơn trên nút Chính 64 px. Hai mặt nút phân biệt được qua hình và độ sáng. Đọc được điểm bình, hồi chiêu, ô trống và lượt Lướt. Lướt còn một lượt vẫn sáng. |
| [390×844 dọc](M390-mixed.webp) và [844×390 ngang](L844-full.webp), [chi tiết ngang 1:1](L844-controls.webp) | Mặt đá giữ vùng giữa tối, vòng hồi sáng vẫn nằm trên mặt đá. Bản ngang dùng inset từ target. |
| [1440×1000 desktop](D1440-full.webp), [chi tiết 1:1](D1440-controls.webp), [thang xám](D1440-gray.webp) | Các nút đều 46 px. F, LMB, Q/E, Space và phần số/thời gian đọc được. |
| Bốn góc [touch](M390-corners.webp) và [desktop](D1440-corners.webp) | HUD có thể chồng lên Player ở góc trên, cụm dưới và cần ảo cũng có thể gặp Player sát góc. Cụm nút giữ đúng box của target. Cần kiểm lại độ che actor/cue trong bản tích hợp. |

Vành sản xuất có các mặt vát lớn hơn nhẹ ở nút Chính 64 px. Vùng giữa có RGB cực đại (50, 55, 62), gần mức (50, 55, 61) của target. Tỷ lệ tương phản với màu glyph `#CBD0D5` cho ô đo trung tâm là 7,72:1 so với 7,73:1 ở target. Tỷ lệ này đo riêng màu giữa mặt đá và màu glyph. [Trace 16 cặp ảnh, hình học và phép đo](capture-v1.json).

## Kiểm kỹ thuật và bàn giao

- WebP tái xuất khớp byte bằng Pillow 12.3.0. Alpha chạy 0–255, góc trong suốt và vùng giữa gần đặc như target. Typecheck/build PASS. Bản copy trong `dist` khớp hash, Vite báo cảnh báo chunk Phaser lớn hơn 500 kB.
- 16 cặp ảnh cho cùng kích thước, vị trí và caption của năm nút. Bốn cặp ở trạng thái tất cả khóa khớp pixel toàn bộ ngoài box mặt đá. Các cảnh còn lại có thể lệch frame idle giữa hai lần chụp.
- CODE-09 dùng `assets/dungeon/p2/petrified-button-v1.webp` cho lớp nền của mặt nút khóa, căn giữa trong box 46 CSS px và 64 CSS px cho Chính touch, dưới glyph, số và vòng hồi. Điều kiện hóa đá và hiển thị còn lại lấy từ FLASK-T01 và state runtime.
- Kiểm nhịp đổi mặt khi giữ đòn Chính/Auto, độ che trong trận, input và thiết bị thật thuộc CODE-09 và VERIFY-01.

Tái xuất bằng `python docs/dungeon-redesign/art/DR-P2-ART-03/export_stone.py <đích.webp>`.
