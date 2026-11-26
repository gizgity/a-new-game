# DR-P2-ART-04 — Bàn giao atlas VFX A1–A8

2026-11-24 · Technical PASS cho nguồn hình và export · Target chuyển động và màu rev2 đã duyệt ngày 2026-11-22. Delta VFX P2 được khóa ngày 2026-11-24. [Lock](../../planning/locks/DR-P2_COMBAT_VFX_DELTA_R1.json) · [Target rev2](../../planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md).

Hai sheet ImageGen riêng cho pha lửa/lốc và các vệt/mảnh. Atlas WebP lossless RGBA 1024 × 498, 334.938 byte, có metadata Phaser cho 16 frame, pivot và cỡ tham chiếu world. A8 tiếp tục dùng sprite thân trụ hiện hành, với nguồn vụn và nét amber mới. [Nguồn, prompt và quyền dùng](../../art/DR-P2-ART-04/generation-v1.json) · [Manifest xuất](../../art/DR-P2-ART-04/manifest-v1.json).

## Đối chiếu trực quan

Ảnh dưới đây ghép atlas lên các ảnh chụp P2 seed 808/42 để đối chiếu ở tỷ lệ chơi. Giữ zoom từng ảnh và chiếu dọc 0,75. Ảnh trung tâm M320 và L844 chứa vệt chém và phản ứng trúng của baseline. Ảnh bầy M390 và D1440 lấy tại tick 239. Bốn góc dùng cảnh chẩn đoán 45 quái từ CODE-09. Một mặt nạ màu phục hồi các nét vàng sáng có sẵn trên ảnh để xem thứ bậc với lửa và lốc. Vị trí ghép là vị trí minh họa chất liệu. [Nguồn ảnh, zoom và tọa độ ghép](composites-v1.json).

| Ca | Bằng chứng |
| --- | --- |
| Tám chiêu, crop 1:1 CSS px | [320 × 640 dọc](M320-skills-v1.webp) · [390 × 844 dọc](M390-skills-v1.webp) · [844 × 390 ngang](L844-skills-v1.webp) · [1440 × 1000 desktop](D1440-skills-v1.webp) |
| Lửa và lốc, cùng điểm neo qua từng pha | [Tám pha A5/A6](phase-compare-v1.webp) |
| Lửa chồng lốc trong bầy | [Baseline, màu và xám](mixed-compare-v1.webp) · [Toàn cảnh 320](M320-mixed-v1.webp) · [390](M390-mixed-v1.webp) · [844](L844-mixed-v1.webp) · [1440](D1440-mixed-v1.webp) |
| Bốn góc có HUD và dấu báo đòn | [390 touch](M390-corners-v1.webp) · [1440 desktop](D1440-corners-v1.webp) |

- **PASS ở mức nguồn và ảnh ghép.** Lưỡi quét jade/ngà, đạn thoi, mảnh xung, tia lạnh, lửa phân đôi, lốc rỗng chân chung, mặt giáp chốt thoi và bộ vụn/amber có dấu hiệu riêng theo target. Chóp lốc và khối lửa còn tách được trong cùng ảnh xám. Alpha và pivot giữ lửa/lốc quanh điểm đặt.
- **Giới hạn quan sát.** Dấu chạm A2 và nhánh tia A4 mảnh trong bầy ở 320. HUD nằm sẵn trong ảnh, nên lửa/vệt ghép có thể đi qua phần ảnh chứa nút ở góc. Cần xem thứ tự lớp HUD, actor và dấu báo thật trong renderer khi tích hợp. Ảnh ghép tĩnh kiểm kích thước, hình và tương phản. Timing, clipping, sự kiện va chạm, frame time, WebGL/Canvas và cảm giác trên thiết bị thật thuộc CODE-11 và playtest.

## Kiểm kỹ thuật

- Đọc lại atlas lossless và metadata. Cả 16 frame có alpha 0–255, rect nằm trong atlas, gutter trong suốt và tách frame, pivot hợp lệ. Bốn frame lốc cùng kích thước và có điểm neo gần chân.
- Typecheck và Vite build PASS. Đã build vào thư mục tạm để giữ bản preview đang chạy. Hai tệp trong build khớp SHA-256 trong `public`.
- Tái tạo atlas bằng [export_atlas.py](../../art/DR-P2-ART-04/export_atlas.py) và bảng ảnh từ [compare_atlas.py](../../art/DR-P2-ART-04/compare_atlas.py). Lượt này bàn giao artwork, renderer entry P2 sẽ nhận atlas ở [CODE-11](../../planning/tickets/DR-P2-CODE-11.md).
