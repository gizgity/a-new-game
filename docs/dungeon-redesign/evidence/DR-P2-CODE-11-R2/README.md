# DR-P2-CODE-11 rev2 · Bản Wi-Fi đủ tám kỹ năng

Ngày 2026-11-24. Bản `vfx-review-r2`, bundle entry `dungeonFixture-DI6x4923.js` và action `dungeonActionFixture-Bw0L1tQb.js`. [Mở bản thử qua Wi-Fi](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=vfx-review-r2).

## Thử kỹ năng

Seed 808/42 mở đủ A1–A8 trong lượt review và gắn sẵn Liềm quét, Chấn nổ, Giáp hộ thân. Đổi chiêu qua **Tạm dừng → Kỹ năng**. Chọn ô **Chính** cho A1–A4 hoặc ô **Phụ** cho A5–A8, chọn chiêu trong túi, bấm **Gắn** rồi **Áp dụng**. Đóng menu để tiếp tục cùng lượt. Cooldown và thao tác vẫn chạy theo ô thật. Đặt trụ gần bầy để thấy cả lúc hạ và lúc bắn.

| Kỹ năng | Quan sát lúc thử |
| --- | --- |
| A1 Liềm quét | Ngắm ngắn, lưỡi quét, đuôi sáng thuôn theo lưỡi và tắt sau lưỡi. Dấu báo của quái vẫn đọc được trong bầy. |
| A2 Đạn xuyên | Ngắm ngắn, đầu đạn rời Player, vết cắt khi trúng và đạn dừng tại tường. |
| A3 Sóng xung và A4 Tia hội tụ | Xung tỏa từ chân. Giữ A4 để xem nhịp tia và thả để ngắt khi Auto tắt. |
| A5 Chấn nổ và A6 Vùng trì hãm | Giữ/thả Q hoặc E, hoặc kéo/thả nút Phụ. Xem pha lửa/khói và nhịp lốc. |
| A7 Giáp hộ thân và A8 Trụ xuyên kích | Bấm ô gắn A7 để xem giáp khép/bung. Đặt A8 gần bầy để thấy vụn va đất, nòng và đạn amber. |

## Đối chiếu trong trận

Vệt A1 theo [cách dựng vệt kiếm trong arena production](../../../../src/game/PlayerVisual.ts). Vệt bám và thuôn theo đầu quét, với hai cung hở và đuôi mờ tiếp tục sau khi lưỡi biến mất. Khung nón và nét đường bay đã bỏ khỏi lớp trình bày. Giữ đầu đạn, lóe nòng từ atlas, điểm contact và chỉ hướng ngắn. [Khung rev1](../DR-P2-CODE-11/M390-A1.webp) · [Vệt arena production ở 390](M390-prod-slash.webp) · [Ngắm](M390-A1aim.webp) · [Kiếm và đuôi](M390-A1blade.webp) · [Đuôi sau lưỡi](M390-A1tail.webp) · [A2 đang bay](M390-A2dart.webp) · [Trace Chrome](browser.json).

Chrome qua link Wi-Fi đã gắn và thi triển đủ A1–A8 bằng touch mô phỏng ở 390×844 và chuột/phím ở 1440×1000. Đối chiếu A1/A2 ở 320×720 với Canvas và 844×390 với WebGL. Trace ghi chỉ hướng lúc lấy đà, đuôi A1 còn lại sau khung lưỡi và hàng lệnh vẽ quỹ đạo rỗng khi viên A2 đang bay. Entry P2 thường vẫn chỉ có A1/A5 lúc bắt đầu và menu pause chỉ đọc. Không thấy thao tác ghi Web Storage trong những ca P2 này.

Typecheck, build và 434 test đạt. Parity entry thường giữ hash `b8c008d7…` qua 6.043 tick đến Victory. `index.html`, hai bundle fixture và atlas trả HTTP 200 qua IP Wi-Fi và khớp SHA-256 với `dist`. Visual bản tích hợp và playtest thiết bị thật đang chờ người dùng. [Trace gameplay](parity.json) · [Trace ảnh arena](prod-reference.json).
