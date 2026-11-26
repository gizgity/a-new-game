# DR-P3-CODE-08 — Pose và VFX tại tick mô phỏng

Revision 1 · 2026-11-20 · Technical PASS. [Card A-H2](../../../combat-v2/tasks/DR-P3-CODE-08.md) · [Lock P3 rev1](../../planning/locks/DR-P3_LOCK.json) · [Target DR-P3-SKILL-T01 rev1](../../planning/references/DR-P3-CONCEPT-01/README.md).

## Xem chuyển động

[Mở mockup offline A1–A8](motion/index.html). Chọn skill để phát vòng lặp, dùng **¼×** để xem lấy đà, lúc hiệu ứng phát và lúc biến mất. Thanh thời gian cho phép dừng tại một pha. Clip quay trực tiếp từ canvas P3 ở 844 × 390, giữ 1 CSS px trong vùng cắt 680 × 390, lấy mẫu 30 fps từ clock 60 tick/s. Tất cả dùng seed 808, loadout fixture, roster tĩnh và không ghép VFX. Chrome xác nhận giải mã đủ tám clip, phát chậm, tua, phát lại và hiển thị hẹp 320 px. [Trace capture](motion.json) · [Kiểm mockup offline](mockup-check.json).

Lối vào chơi thử local là `/a-new-game/?playtest=dungeon-p3&seed=808&actions=sweep`. Có thể đổi `actions` sang `beam`, `nova`, `field`, `ward` hoặc `totem` để chọn bộ chiêu. Đi xuống sảnh có roster, tắt Auto rồi giữ chuột trái hoặc nút **Chính** để xem main. Với phụ đặt điểm, giữ Q/E hoặc kéo **Phụ 1/2**, thả để cast. Ward bật ngay khi nhấn. Thử hướng tia vào cửa đã engaged để xem đầu tia bị cắt. Đây là fixture P3 với stat và mục tiêu được cấp sẵn.

## Đối chiếu renderer

| Trạng thái | Target được duyệt | Thực tế và kết quả |
| --- | --- | --- |
| Trước khi phát, commit, hồi và hết hiệu ứng | [Keyframe A1–A8](../../planning/references/DR-P3-CONCEPT-01/keyframes-v1.png) | A1 giữ hướng, A2 lóe nòng và path độc lập, A3 nổ tại tâm đã dời. A5/A6/A8 giữ điểm preview qua windup, A7 viền phân đoạn theo shield. Các nhấn ngắn bắt đầu ở event thật và giữ ba tick để đọc được khi render gộp tick. [Ảnh pha thực](ticks.png) · [Trace](browser.json). |
| Hit, miss, tường và hủy | [A4 tại cửa](../../planning/references/DR-P3-CONCEPT-01/D1440-gate-v1.png) | A4 bắc cắt tại y ≈ 5152,01, khoảng 123 world px từ tâm lần thử, rộng 22,4 world px. Nhả tắt tia. Dash tại mốc commit ngắt A1, hủy preview invalid không sinh cast. A1 chỉ đánh dấu hit thật, A3 pulse ở tâm Player lúc phát. [Trace tường/invalid](views.json) · [Ảnh tường và hủy](ticks.png). |
| Crowd ở 320/390 dọc, 844 ngang và 1440 desktop | [A6](../../planning/references/DR-P3-CONCEPT-01/M320-compare-v1.png) · [A5](../../planning/references/DR-P3-CONCEPT-01/M390-compare-v1.png) · [A8](../../planning/references/DR-P3-CONCEPT-01/L844-compare-v1.png) · [A4](../../planning/references/DR-P3-CONCEPT-01/D1440-compare-v1.png) | CODE-07 và CODE-08 chụp cùng input, tick, vị trí và zoom của P3 trên 98–180 sprite tĩnh. P3 dùng canvas phủ sân nên zoom khác ảnh ghép concept P1. Cùng hình cue, màu, chân trụ và pose, quạt amber tiêm vào renderer để kiểm lớp threat. Ở grayscale, đọc vòng và tia theo hình dạng. [Trước và sau](crowd-before-actual.png) · [Grayscale](grayscale.png) · [Trace CODE-07](hall-before.json). |
| Bốn góc | [A7 ở 390 và 1440](../../planning/references/DR-P3-CONCEPT-01/corners-v1.png) | Viền A7 và silhouette đọc được ở cả tám ca ép camera khi tắt HUD chẩn đoán. Bật lại HUD, cụm phím hiện tại che Player/viền A7 ở góc SE trên cả 390 và 1440 trong ca ép. CODE-09 cần kiểm lại với HUD production, camera và hitbox thật. [Tám góc và đối chiếu HUD](corners.png). |

## Kiểm kỹ thuật

- Typecheck/build PASS. Vite báo cảnh báo kích thước chunk Phaser. 378 test PASS, gồm ba ca mới kiểm nhấn commit qua render gộp tick, cancel/release và vòng đời của field, Ward, trụ/đạn.
- Chrome headless 157 kiểm input chuột và touch giả lập, pause giữa windup A5 và giữ nguyên Ward đang hoạt động, hết hạn A6/A7/A8, reset và lỗi atlas rồi bấm **Thử lại** để nạp scene sạch. Entry P1/default không tải atlas bổ sung. [Trace gameplay](browser.json) · [Trace đối chiếu và retry](views.json).
- Atlas dùng đúng file bàn giao ART-01 và chỉ nạp thêm 74.019 B (PNG + JSON) ở entry P3. Không dùng ImageGen trong lượt này. Cold start và FPS trên thiết bị thật còn chờ. AI/threat động và production HUD thuộc các mốc có ticket riêng. Visual tích hợp và nghiệm thu người dùng còn chờ.
