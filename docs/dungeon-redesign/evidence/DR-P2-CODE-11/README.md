# DR-P2-CODE-11 · VFX A1–A8 trong trận

Ngày 2026-11-24 · Bản local `vfx-r2`, nhánh `codex/dungeon-skill-rework`. Bundle `dungeonFixture-CZoB-7ol.js`, SHA-256 bắt đầu `97f726538032`. [Delta rev1 đã khóa](../../planning/locks/DR-P2_COMBAT_VFX_DELTA_R1.json) · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-11.md).

Entry P2 nạp atlas production ART-04 theo pivot và kích thước world. Vết xuyên dùng điểm va chạm từ resolver. Nòng trụ dùng gốc và hướng của phát đạn thực, kể cả khi trụ hết hạn cùng tick. Pha VFX lấy từ tick mô phỏng. Thân Player và dấu báo nguy hiểm ở tầng riêng phía trước phần chất liệu. Atlas chỉ được nạp trong P2. Hai file atlas trong `dist` khớp hash production. [Nguồn và mapping](../../art/DR-P2-ART-04/manifest-v1.json).

## Đối chiếu ở tỷ lệ chơi

[Baseline P2 trước tích hợp](../DR-P2-LIVE-REPAIR/README.md) · [Mẫu chuyển động rev2 đã duyệt](../../planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md) · [Tám chiêu trong trận, crop 1:1](tam-chieu-runtime.webp) · [Baseline, mẫu ghép và ảnh trận A5 tại 390](doi-chieu-chan-no.webp) · [Bốn pha của cùng một vụ nổ](bon-pha-chan-no.webp).

| Chiêu | Dấu hiệu thấy trong entry P2 |
| --- | --- |
| A1 | Lưỡi jade/ngà và vệt cung theo cone thật. [390](M390-A1.webp) · [1440](D1440-A1.webp) |
| A2 | Đầu thoi có sống tối, vết cắt tại contact và điểm dừng ở tường. Vết cắt dễ lẫn với thân sáng trong một vài khung ở 320. [Đầu đạn 320](M320-A2dart.webp) · [Contact 1440](D1440-A2.webp) · [Dừng tường 320](M320-A2wall.webp) |
| A3 | Biên xung, rạn tỏa và mảnh nâng khỏi mặt sàn. Mảnh dưới thân quái có lúc bị che bởi phản ứng trúng đòn trong bầy. [390](M390-A3.webp) · [1440](D1440-A3.webp) |
| A4 | Sợi dẫn lạnh, pulse có nhánh co trong đoạn tia đã cắt. Nhánh nhỏ ở 320. [320](M320-A4.webp) · [1440](D1440-A4.webp) |
| A5 | Nứt lõi, lưỡi lửa, tách khối rồi khói tại tâm đã resolve. [320](M320-A5.webp) · [390](M390-A5.webp) · [844 ngang](L844-A5.webp) · [1440](D1440-A5.webp) |
| A6 | Viền cyan, thân lốc cùng chân và siết vào trong lúc pulse. Biên tác dụng dừng theo field thật. [Lốc hình thành](M390-A6form.webp) · [Pulse 390](M390-A6.webp) · [1440](D1440-A6.webp) |
| A7 | Sáu mảnh kim loại và chốt thoi khép quanh Player, bung khi cạn hoặc hết hạn. [320](M320-A7.webp) · [1440](D1440-A7.webp) |
| A8 | Thân trụ hạ, vụn va đất và đạn amber. Nhấn nòng phát cuối vẫn hiện khi snapshot trụ đã rỗng. [Chạm đất](M320-A8land.webp) · [Giật nòng 320](M320-A8.webp) · [Phát cuối](M320-A8last.webp) · [1440](D1440-A8.webp) |

Tuyến 808/42 phát lại input A1/A5 trên entry thật. Các loadout A2/A7, A3/A6 và A4/A8 dùng ca đối chứng điều chỉnh điểm đứng, loadout và vị trí quái trong cùng entry. Ở ca góc, camera được đặt để cùng cảnh 67 quái và dấu báo thực xuất hiện ở biên. Player và đường báo chính vẫn phân biệt được trong ảnh màu và xám. Viền lốc và phần Player sát nút có thể bị HUD che một phần ở góc dưới bên phải trên 390. [Ảnh bốn góc và trace WebGL](browser.json) · [Nhánh Canvas](canvas.json).

## Kiểm kỹ thuật

| Phép thử | Kết quả |
| --- | --- |
| Gameplay 808/42 | Baseline và candidate có cùng hash `b8c008d7…` qua 6.043 tick đến Victory. So thông tin batch, action, HP, cửa, quyền thưởng và checkpoint. Chuẩn hóa session token và bỏ ba trường tọa độ/echo mới phục vụ VFX trước khi băm. [Trace](runtime.json) |
| Ca đối chứng | Hai contact xuyên với điểm va thật, ca hụt kết thúc ở tường tại tick 18. Tia giữ pulse qua catch-up và mất khi thả. Field đủ 8 pulse, lần cuối khi field active đã tắt. Ward cạn tại tick 2 trong ca chèn một đòn và hết tự nhiên tại tick 180. Trụ có 10 phát với đích, phát chót khi hết hạn, và 0 phát khi thiếu đích. Echo A5 có family riêng cùng cast. [Trace](runtime.json) |
| Vòng đời trình bày và âm thanh | Chrome replay dọn VFX tại cửa Warden tick 4625 và kết thúc Boss tick 6042. Defeat kiểm qua đòn chèn vào batch. Pause giữ tick, reset đổi token và dọn lớp VFX. Cùng tuyến replay tới Victory, audio không phát bù qua draft và ranh giới phòng. [Trace renderer](browser.json) · [Trace audio và ranh giới](boundaries.json) |
| Frame time trước/sau | Chrome headless 390×844, WebGL, cùng seed, kéo joystick và giữ Liềm quét. Hai lần mỗi bản, thấy 133–161 sprite và 5 commit A1. p95 CPU scene 1,5–1,7 ms trước và 1,6–1,7 ms sau. p95 rAF 8,1 ms ở cả hai. Khoảng đo bắt đầu tick 84–86, kết thúc 232–233. [Số đo](built.json) |
| Build và hồi quy | Typecheck, Vite build, 432/432 test PASS, gồm ca pulse giữ nguyên khi vẽ lại trong pause sau catch-up. Chrome bản build mở P1, P3 và arena, không tải atlas mới. Vite giữ cảnh báo kích thước bundle Phaser hiện có. [Smoke](built.json) |

## Lượt thử của người dùng

[Mở P2 VFX rev2 trên máy đang chạy preview](http://127.0.0.1:4187/a-new-game/?playtest=dungeon-p2&lang=vi&v=vfx-r2).

1. Từ đầu hầm, giữ chuột trái trên desktop hoặc giữ nút **Chính** trên touch. Thử một cú vào chỗ trống rồi vào bầy. Xem vệt ngà/jade tắt theo cú quét và dấu báo của quái vẫn đọc được.
2. Giữ **Q**, chỉ vào bầy rồi thả trên desktop, hoặc kéo nút **Phụ 1** tới điểm đặt trên touch. Xem lửa tách đôi rồi tắt thành khói. Thử gần mép màn hình để kiểm dấu báo và Player khi vụ nổ chồng thân quái, số HP mất hoặc nút chạm.
3. Mở **Tạm dừng** ngay khi VFX còn hiện rồi tiếp tục. Pha giữ nguyên khi dừng. **Đặt lại** phải đưa lượt mới về trạng thái sạch. Nếu đã qua Warden và gắn **Giáp hộ thân** vào Phụ 2, thử lúc đỡ đòn và lúc giáp hết.

Sáu chiêu ngoài hai ô starter được đối chiếu trong các ca kỹ thuật; build thử thường bắt đầu với A1/A5. Safari/iOS, thiết bị thật và FPS hiển thị trên thiết bị còn chờ. Khi phản hồi, ghi chiêu/tình huống, điều khó đọc và máy hoặc browser dùng để thử. Visual của bản tích hợp và playtest chờ người dùng.
