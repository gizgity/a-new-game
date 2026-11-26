# DR-P3-SKILL-VFX-01 — Kiểm hiệu ứng ngắn khi khung hình chậm

2026-11-22 · Technical PASS · Chờ người chơi kiểm lại. [Task card](../../../combat-v2/tasks/DR-P3-SKILL-VFX-01.md) · [Target SKILL-T01 rev1](../../planning/references/DR-P3-CONCEPT-01/README.md).

## Tái hiện và kết quả

Chrome 157, seed 808, roster tĩnh P3. Dùng chuột ở 1440×1000 để thi triển A1/A3 và touch giả lập ở 390×844 để kéo/thả Phụ 2 (A5). Bộ kiểm tiêm khoảng cách 100 ms ngay trước commit, tắt làm mượt delta của Phaser trong phiên kiểm để một lần update chạy đủ sáu tick. Các hit do resolver thật.

| Chiêu | Hit trước / sau | Cue ở lần vẽ đầu trước / sau | Lần vẽ kế tiếp sau sửa |
| --- | --- | --- | --- |
| A1 Liềm quét | 1 / 1 | Mất / có cung quét | Cue đã hết |
| A3 Sóng xung | 5 / 5 | Mất / có sóng từ Player | Cue đã hết |
| A5 Chấn nổ | 5 / 5 | Mất / có cue tại điểm đặt | Cue đã hết |

[Trace trước](before.json) · [Trace sau](after.json) · [A5 trước ở 390 dọc](before-A5.png) · [A5 sau ở 390 dọc](after-A5.png). Cả ba cue sau sửa có cùng hình học với batch tại commit. Ảnh A5 vẫn có vòng sáng như target hiện hành. Muốn thay vòng bằng chuyển động nổ rõ hơn cần một target visual mới.

Typecheck/build và 380 test PASS. Regression kiểm sáu tick không vẽ, nhận cue ở lần vẽ đầu, biến mất ở tick tiếp theo và không gây hit lặp. Ca 60 Hz, pause, Dash hủy và nhả tia vẫn PASS trong suite. Chrome xác nhận bản build local vào đúng P3, tải atlas và bundle `dungeonActionFixture-OLYTrOYu.js`. Đo trên thiết bị vật lý, Safari/iOS và kết quả người chơi còn chờ.

## Cách thử

[Bản mới qua Wi‑Fi cổng 5173](http://192.168.1.4:5173/a-new-game/?playtest=dungeon-p3&seed=808&rewardSeed=42&actions=field&touchPause=1). Chrome trên máy host đã vào được qua IP này và tải đúng bundle. Điện thoại cần cùng Wi‑Fi. Đi xuống sảnh có quái. Desktop giữ **E**, trỏ vào cụm quái và thả. Touch giữ/kéo **Phụ 2**, thả để cast. Vòng ngắm nét đứt khi giữ chuyển thành viền nổ liền ở điểm đặt sau nhịp lấy đà. Với bộ đối chứng `actions=sweep` và `actions=nova`, giữ chuột trái hoặc **Chính** để xem cung hoặc sóng. Gửi lại tên chiêu, thiết bị và vòng nhìn thấy ở lúc giữ hay sau khi thả nếu còn hụt.
