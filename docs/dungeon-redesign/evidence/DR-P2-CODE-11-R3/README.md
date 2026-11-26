# DR-P2-CODE-11 · Nghiệm thu VFX tám kỹ năng

Hồ sơ rev3 ngày 2026-11-25 cho bundle P2 hiện hành. Đã có nghiệm thu Trang bị/Túi đồ và duyệt hình, chuyển động Đạn xuyên rev2. Bước này xin nghiệm thu gói VFX trong game cho cả tám kỹ năng. [Mở bản nghiệm thu qua Wi-Fi](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r3).

## Cách thử

1. Vào **Tạm dừng → Kỹ năng → Trang bị**. Bấm trực tiếp ô **Chính** để chọn một trong bốn chiêu chính, hoặc ô **Phụ** để chọn một trong bốn chiêu phụ. Đổi chỗ hoặc trả hỗ trợ về túi có bước xác nhận. Bấm **Tiếp tục** để thử trong cùng lượt.
2. Trên điện thoại, giữ nút Chính và kéo ngắm. Với chiêu phụ đặt điểm, giữ kéo rồi thả. Trên desktop, ngắm bằng chuột, giữ chuột trái cho Chính và dùng Q/E cho hai ô Phụ. Giữ Tia hội tụ bằng nút Chính hoặc chuột trái rồi nhả. Dùng Auto hoặc tắt Auto để dễ xem từng lần phát.
3. Thử một lần ở lối trống, rồi thử gần bầy và lúc có báo đòn quái. Nếu gặp lỗi, cho biết chiêu, thao tác và thiết bị.

| Chiêu | Dấu hiệu cần thấy |
| --- | --- |
| Liềm quét | Lưỡi kiếm đi theo cung, đuôi thuôn còn một nhịp sau lưỡi. |
| Đạn xuyên | Lóe nòng, mũi nêm bay tách khỏi dấu ngắm ngắn và chớp tại từng quái trúng. |
| Sóng xung | Xung phát từ chân nhân vật, các vết rạn và mảnh nổi lên ở rìa. |
| Tia hội tụ | Tia bám hướng trong khi giữ, có nhịp lóe trúng và tắt khi nhả. |
| Chấn nổ | Lõi và các mảnh bùng đúng điểm đặt. |
| Vùng trì hãm | Thân lốc và biên vùng đọc được trong bầy, có nhịp xung trong thời gian tác dụng. |
| Giáp hộ thân | Mảnh giáp xuất hiện quanh người và tan khi hết hiệu lực hoặc cạn khiên. |
| Trụ xuyên kích | Thấy trụ đáp đất và viên đạn hổ phách khi có quái trong tầm. |

## Đã kiểm trên bản hiện hành

Chrome qua Wi-Fi đã chọn và thi triển đủ tám chiêu ở 390×844 với cảm ứng mô phỏng và 1440×1000 với chuột/phím. Kiểm thêm A1/A2 ở 320×720 Canvas và 844×390 WebGL. Có dấu ngắm ngắn, lưỡi và đuôi A1, viên A2 bay trên atlas mới. Entry P2 thường vẫn dùng starter và chỉ xem kỹ năng khi pause. Trace ở build tích hợp `dungeonFixture-Cv_oK8GX.js`. [Trace Chrome](browser.json) · [Đuôi Liềm quét](M390-A1tail.webp) · [Viên Đạn xuyên](M390-A2dart.webp).

Build và 436 test đã đạt khi tích hợp A2. Cùng input replay seed 808/42 cho kết quả đến Victory giống baseline qua 6.043 tick. Điện thoại thật và Safari chưa xác nhận. [Replay](../DR-P2-A2-READABILITY/integrated-parity-r2.json).

Hồ sơ lịch sử của lần thử trước giữ nguyên. [VFX rev2](../DR-P2-CODE-11-R2/README.md) · [Trang bị và Túi đồ](../DR-P2-LOADOUT-UX/README.md#bản-trong-game) · [Bản tích hợp Đạn xuyên](../DR-P2-A2-READABILITY/motion-r2.md#tích-hợp-vào-bản-p2).
