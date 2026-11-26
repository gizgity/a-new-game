# DR-P1 rev2 · Chơi thử spec

Bản local trên nhánh `codex/dungeon-skill-rework`, ngày 2026-11-19. Scope theo [yêu cầu playtest](../../../combat-v2/tasks/DR-P1-REV2-PLAYTEST.md). Đây là fixture hình phòng, sương và cửa với tiến độ mô phỏng. Player di chuyển và va chạm thật. Dữ liệu expedition và combat nằm ở các mốc tích hợp.

## Cách thử

- [Mở bằng Wi-Fi](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1). Kéo pad trái trên điện thoại hoặc dùng WASD trên máy tính để đi khỏi lối vào, qua ngưỡng và rẽ vào cánh lệch. So hình tường, hốc, đường nối và minimap.
- Bấm **Mới** để sinh dungeon khác. So seed trong HUD và đi vào phòng đầu. Bấm **Đặt lại** để quay về điểm vào, giữ seed và mặt bằng, đặt lại phần khám phá.
- Bấm **Cửa** để đứng trước cửa Boss với seed đang chơi, hoặc vào [ca cố định seed 808](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1&seed=808&scenario=gate). Đi qua ngưỡng. Ở seed 808 kéo xuống hoặc bấm S. Vệt chặn xuất hiện ngay, hai tấm trượt vào giữa rồi chốt lại. Thử quay ra để thấy va chạm chặn. **Đặt lại** lặp lại ca. Thử lại với seed 1/4/6/13 để kiểm bốn hướng.
- Khi gửi feedback, ghi seed trên HUD, thao tác, thứ thấy trên màn hình và loại thiết bị. `rev=1&seed=808` mở lại baseline. Bản offline một HTML nhúng game và asset chạy khi Chrome mở tài liệu. Hai nút **Mới** và **Cửa** hoạt động trong cùng file.

## Kiểm tra

- `npm test` đạt 313/313; typecheck và Vite build đạt. Kiểm mask runtime so với 72 mask thiết kế, replay seed và gate hai chiều. Thêm sweep 104 seed chạy generator v3 qua nhiều depth/ascension.
- Chrome mở file offline `file://` và render đủ asset. Touch 320 thử đổi seed, reset cùng digest và đi qua cửa. Touch 390 đi 464 px vào sảnh và khám phá thêm minimap. WASD bốn hướng kiểm chuyển `engaged`, pause/resume giữa animation và chặn quay lại. Ca pending giữ khóa, ca clear không giữ animation cũ. Chromium mô phỏng landscape và bản tiếng Anh được mở trong viewport tương ứng. [Trace](browser-check.json).
- Chrome headless 390 đã mở Vite qua HTTP LAN và đổi sang ca gate. [Phòng 390](mobile-room.png) · [Cửa đã đóng ở 320](mobile-gate.png) · [Ca cửa trên HTTP LAN](lan-mobile-gate.png). Thiết bị vật lý và trình xem HTML hệ thống của iOS chưa được kiểm.
- File offline SHA-256 `a3dcdd9edf169d942631f9940b0db8de9e2a598662da57362cf68aa18ba61c07`. ZIP bản thử SHA-256 `2cce90c9d9ed3a9d93bf9383669dae91c274e0076cd735c05df92e92b55e408b`. Dịch vụ chia sẻ qua connector bên ngoài bị auto-review từ chối vì gói có code và asset. Bản thử được bàn giao qua LAN và file cục bộ.

Người dùng xác nhận “duyệt r” ngày 2026-11-19 trên bản thử spec rev2. [Hồ sơ nghiệm thu và phạm vi](../../../combat-v2/tasks/DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử).
