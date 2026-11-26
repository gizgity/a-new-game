# DR-P2 · Phản hồi trúng đòn rev1 trong bản chơi

2026-11-23. Người dùng duyệt “duyệt làm như mẫu đi”. Bản build đang phục vụ qua Wi-Fi có SHA-256 index bắt đầu `f1f2790309a5`. [Bản chơi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi&v=hit-r1) · [Mẫu đã duyệt](../../planning/references/DR-P2-HIT-RESPONSE/rev1/README.md).

- Mỗi hit trừ HP của P2 làm thân nhận đòn sáng và giật ngắn. Player thêm viền san hô. Dữ liệu đi từ batch thực, gồm quái thường, Boss và lính gọi ra. Nét X của lớp P2 đã bỏ. Số giữ vị trí cuối khi quái chết. Các số có thể xuất hiện lệch nhịp khi bầy sát nhau. [Chém](M390-slice.webp) · [Player trúng đòn](M390-playerHit.webp) · [Chấn nổ](M390-blast.webp).
- Chrome WebGL tái hiện chém và Player trúng đòn ở 320 × 640, 390 × 844, 844 × 390 và 1440 × 1000. Cú Chấn nổ seed 808/42 ở 390 × 844 hiện đủ 16 số trong diễn tiến tiếp theo. Số khớp HP trước và sau từng hit. Chrome kiểm thêm fallback Canvas, đóng băng khi pause và tạo scene mới khi reset. [Dữ liệu WebGL](browser.json) · [Dữ liệu Canvas](canvas.json) · [Cảnh desktop](D1440-slice.webp).
- Trong 91 lần render có phản hồi ở ca bầy đầu trên Chrome headless, p95 của hàm dựng phản hồi là 0,2 ms, đỉnh 9,8 ms trong lần tạo chữ đầu tiên. Số này đo phần CPU của renderer phản hồi. Độ mượt trên điện thoại thật cần người dùng xác minh.
- Build, typecheck và 431 test đạt. Chrome phát lại tuyến P2 ở viewport 390 và 1440 tới clear tick 6042, đủ ba wave và nhận Ward. HTTP Wi-Fi trả đúng index và module P2 vừa build. [Tuyến Warden](route.json).

## Thử nhanh trong bầy đầu

1. Giữ chuột trái hoặc nút **Chính** để chém vào hai quái sát nhau. Kiểm thân quái sáng và số có dấu trừ nổi trên từng con.
2. Giữ **Q** hoặc ô **Phụ 1**, nhắm cụm quái rồi thả để Chấn nổ. Nhìn vài nhịp đầu xem các số có đọc được khi tiếp tục di chuyển.
3. Để một Archer bắn trúng. Kiểm giáp nhân vật lóe và có viền san hô ngắn lúc thanh HP giảm. Khi báo lỗi, ghi cảnh vừa thử, hiện tượng và thiết bị.
