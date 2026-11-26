
# DR-P3-CODE-09 — HUD và panel chạy cùng trạng thái P3

Candidate tại workspace trên baseline `dc16744`, ngày 2026-11-21. Fixture P3 seed world 808, seed thưởng 42. [Card A-H2](../../../combat-v2/tasks/DR-P3-CODE-09.md) · [Ticket](../../planning/tickets/DR-P3-CODE-09.md) · [Trace Chrome](browser.json).

## Đối chiếu target ở tỷ lệ chơi

| Tình huống | Target đã duyệt | Ảnh renderer P3 |
| --- | --- | --- |
| HUD dọc và ngang | [390 dọc](../../planning/references/DR-P3-CONCEPT-03/rev4/images/M390-combat-v4.png) · [844 ngang có inset](../../planning/references/DR-P3-CONCEPT-03/rev4/images/L844safe-combat-v4.png) | [390 dọc](M390-hud.png) · [18 HP](M390-low-hp.png) · [844 ngang](L844-hud.png) |
| HUD desktop | [1440×1000](../../planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-hud-v3.png) | [1440×1000](D1440-hud.png) · [1920×1080](D1920-hud.png) |
| Draft, build và bản đồ | [Draft 320](../../planning/references/DR-P3-CONCEPT-03/rev3/images/M320-draft-v3.png) · [Build desktop](../../planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-reject-en-v3.png) · [Bản đồ](../../planning/references/DR-P3-CONCEPT-03/rev3/images/M390-map-v3.png) | [Draft vi](M320-draft-vi.png) · [Build en](D1440-build-reject.png) · [Cuộn bằng chạm](M320-build-scroll.png) · [Bản đồ](M390-map.png) |
| Pause | [320 dọc](../../planning/references/DR-P3-CONCEPT-03/rev3/images/M320-pause-v3.png) | [320 dọc](M320-pause-vi.png) |

[Baseline CODE-08 với HUD chẩn đoán](../DR-P3-CODE-08/crowd-before-actual.png). Cụm HP và tiến độ giữ cùng thứ bậc và vị trí theo từng layout. Touch giữ cụm năm nút và màu viền rev4. Desktop giữ thứ tự LMB, Space, Q, E, F; glyph và giá trị theo loadout hiện hành. Ảnh panel dùng header, chân dung, mặt ấn và glyph từ ART-02/03. Các số trong ảnh thực đến từ snapshot P3 tại tick chụp. Ca HP thấp đưa 18 HP vào actor của fixture trước resolver. Bình hiển thị dấu gạch cùng mô tả P3, cho tới khi P2 cấp charge và hồi máu.

### H05 — Player và cue ở biên HUD

- Đã đo sáu viewport 320×720, 390×844, 844×390 với inset giả lập ngang 24/24/10 CSS px, tablet 768×1024, desktop 1440×1000 và 1920×1080. Canvas giữ toàn viewport. Năm hitbox combat đều từ 44 CSS px và không giao nhau.
- Fixture dùng state thật của Ward, dịch camera trong phép thử để đặt Player lần lượt ở bốn góc và chèn cue threat. Ba yếu tố vẫn phân biệt được trong các ảnh đại diện. Phần sprite hoặc cue đi ra ngoài viewport bị cắt theo canvas. Khi Player hoặc Ward giao vùng nút/thông tin, lớp hiển thị giảm độ đậm tại vùng đó, giữ vị trí và hitbox. Đã đối chiếu cả ảnh màu và grayscale ở ca SE từng viewport.
- 390 dọc: [NW](M390-NW.png) · [NE](M390-NE.png) · [SW](M390-SW.png) · [SE](M390-SE.png) · [SE grayscale](M390-SE-gray.png). Desktop: [NW](D1440-NW.png) · [NE](D1440-NE.png) · [SW](D1440-SW.png) · [SE](D1440-SE.png).

## Kết quả kỹ thuật

- **H01–H02:** Chrome kiểm joystick bắt đầu đúng điểm down, giữ xuyên trung tuyến, Dash với ngón thứ hai, hủy rồi dừng move, vùng HP chặn move. Nhả Q khi cursor nằm trên nút bản đồ giữ nguyên CD.
- **H03–H04:** A6 cùng điểm cách 2,5D qua chuột desktop và kéo 22 CSS px trên dọc/ngang, sai số chiếu dưới 0,5 CSS px, cùng windup 12 và CD 600 tick. Resize bỏ preview. Giữ phím khi mở bản đồ, click lên backdrop, đóng bảng và blur đều giữ vòng đời input/clock của P3.
- **H06:** Auto theo state, dấu quay dừng khi bật reduced motion. Pause đổi vi/en. Chọn thưởng rồi xác nhận bằng hai thao tác, mở lại mid giữ offers. Đã kiểm hỗ trợ không tương thích, gắn/tháo, xem trước phân giải hoặc nâng cấp, trừ/cộng đúng số mảnh và thông báo thiếu mảnh. Boss lỗi ghi bộ nhớ lần đầu, giữ offer, retry thành công và gắn A7 vào ô Phụ 2. Ca đầu vào kiểm cả trạng thái sẵn sàng trước tick đầu tiên.
- **Hồi quy:** `npm test` 378/378 PASS, `npm run build` gồm typecheck PASS. Chrome xác nhận entry P1 và menu mặc định mở độc lập, không tải module HUD P3.

Ảnh ở tỷ lệ CSS của fixture, touch dùng Chrome giả lập. Thiết bị thật, cảm giác chơi và cold start/FPS còn chờ. Nghiệm thu P3 thuộc DR-P3-VERIFY-01.
