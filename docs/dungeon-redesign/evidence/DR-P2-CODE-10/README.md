# DR-P2-CODE-10 — Âm thanh chiến đấu trong trận

Ngày 2026-11-24 · DR-P2 audio delta rev1 · DR-P2-COMBAT-AUDIO rev2. Bản build local trên nhánh `codex/dungeon-skill-rework`. `dist/index.html` SHA-256 bắt đầu `7348556a817e`. Bundle entry fixture `dungeonFixture-DTlmK8WT.js` SHA-256 bắt đầu `effa8219dc12`. [Đặc tả đã khóa](../../planning/specs/DR-P2_COMBAT_AUDIO_DELTA.md) · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-10.md).

**ACCEPTED — USER PLAYTEST APPROVAL.** Người dùng xác nhận “ok, duyệt” ngày 2026-11-24 cho âm thanh rev2 trong trận P2 trên bản `audio-r2`. [Biên bản nghiệm thu](ACCEPTANCE.json).

## Nguồn và tích hợp

- 16 cue × 3 biến thể, 1.086.532 byte PCM mono 44.100 Hz. Tệp WAV đóng gói các cue riêng có khoảng đệm giữa cue. Source tổng hợp gốc CURSEBREAK, kiểm đúng hash `render.mjs` rev2 trước khi trích. [Cách tái tạo](extract-cues.mjs) · [Mẫu và nguồn đã duyệt](../../planning/references/DR-P2-COMBAT-AUDIO/rev2/README.md).
- WAV `28168ad751165b46ef75fafe11ebef5b939bfa292792f923b63cd5dc8c85e17d`. Bảng offset JSON `c9c6ded4c49e57cac3b50bc3147e69808fbdfe56639fb3243be344dfa4fc17dd`. PCM chia cùng hệ số 2 khi lưu và khôi phục hệ số trong đường trộn rev2 trước khi ra loa. Đầu ra giới hạn 0,84. Gain tổng giữ theo mẫu đã duyệt, chờ nghe thực tế trên loa.
- Ánh xạ từ commit, diện nổ gốc, family phát trụ và HP thực mất ở batch P2. Mixer nhận một hàng đợi cho toàn bộ fixed-step của mỗi render. Voice chỉ được cấp khi phát và biến thể quay vòng theo từng cue. Reset giữ buffer đã giải mã và dọn voice, hàng đợi, cooldown và lịch sử cast của lượt cũ.

## Kiểm kỹ thuật

| Phép thử | Kết quả |
| --- | --- |
| Đối chiếu mẫu rev2 | Trộn lại 11 đoạn rev2 từ gói runtime theo đúng gain, lịch và đường trộn của nguồn. Sai khác đỉnh ở mỗi đoạn là 2 đơn vị PCM16. Đo ở 44.100 Hz trước bước resample của trình duyệt. [Số đo](asset-parity.json) |
| Parity 808/42 | Hai bản biên dịch trước và sau đổi mã cho cùng hash `f3c20710…` qua 6.043 bước đến Victory. So batch, action, HP, cửa, trạng thái và thưởng/checkpoint, chuẩn hóa token riêng và bỏ đúng hai trường metadata mới khi băm. Bản mới nhận 143 `blade`, 140 `cut`, 14 `blast`, 67 `hurt` trước giới hạn mixer. [Trace](runtime.json) |
| A1–A8 và Player mất HP | Step thật với loadout/vị trí được kiểm soát. A1 hụt/trúng, A2 xuyên/chạm tường hoặc hết tầm, A5 vùng trống/bầy và echo P5, A3/A4/A6 nhiều nhịp, A8 im khi thiếu đích và vẫn có phát cuối cùng tick hết hạn. A7 hấp thụ hết giữ im, tràn giáp phát hurt, bảo hộ sau hit giữ im. [Trace](runtime.json) |
| Phân bổ và vòng đời mixer | Đồng hồ Web Audio mô phỏng đo thứ tự hurt → blast/tiếp xúc → thi triển, 3 cue thường mỗi render, 8 voice, hurt nhường voice thường, cooldown và việc không phát bù khi khóa/chậm giải mã/hết ngân sách. Bus đòn đạt 0,46 sau 8 ms, hồi về 1 ở mốc 270 ms và tính lại cửa sổ khi hurt tiếp theo phát. [Trace](mix.json) |
| Chrome bản build | 320×720, 390×844, 844×390 bằng touch mô phỏng, 1440×1000 bằng phím và chuột. Mỗi viewport giải mã WAV một lần, phát 4 cue, dừng cả 4 đuôi qua pause/map/visibility/pagehide và bắt đầu lại ở biến thể 0 sau reset. Visibility/pagehide được phát sự kiện kiểm soát. Entry P3 và arena khởi động, không tải gói cue P2. [Trace](browser.json) |
| Chrome qua các pha trận | Trì hoãn giải mã ở cú Liềm đầu rồi giải mã xong, không có cue phát bù. Đòn gây defeat được chèn vào batch thật để kiểm âm cũ dừng và chỉ `hurt` mới phát. Tuyến 808/42 phát lại qua entry Vite ở 1440×1000, draft giữa hầm dừng 2 voice, đổi phòng ở tick 4625, kết thúc Boss ở 6042 và claim đến Victory. [Trace](browser-boundaries.json) |
| Kiểm repo | `npm run typecheck`, `npm run build`, `npm test` đạt. 431/431 test. Build có cảnh báo kích thước bundle Phaser. |

## Nghe thử

[Bản nghe trong trận trên máy này](http://127.0.0.1:4187/a-new-game/?playtest=dungeon-p2&lang=vi&v=audio-r2). Mở truy cập trên Wi-Fi cần người dùng cho phép riêng theo kết quả kiểm duyệt tự động.

1. Ở đầu hầm, bấm giữ chuột trái hoặc nút Chính hướng vào chỗ trống để nghe Liềm quét. Sau khi gặp bầy, đánh trúng và nghe thêm một tiếng cắt ngắn trên mỗi nhát.
2. Dùng **Q** rồi thả ở một điểm hợp lệ trên desktop hoặc kéo/thả nút Phụ 1 trên touch để dùng Chấn nổ. So một vụ ở chỗ trống với một vụ vào bầy. Mỗi vụ có một tiếng nổ. Khi mất HP giữa giao tranh, nghe tiếng bật giọng nổi lên và nền đòn hạ ngắn.
3. Mở Tạm dừng hoặc Bản đồ khi âm còn đuôi rồi quay lại. Đuôi dừng ngay, không phát bù. Trên loa máy thật, báo cảnh, cặp âm dễ lẫn và thiết bị/browser nếu nghe chưa rõ.

Seed 808/42 mặc định bắt đầu với A1/A5. Các loadout thay thế, gồm A2/A8, được kiểm trong ca kỹ thuật có kiểm soát. Loa điện thoại và Safari/iOS chưa được xác minh riêng.
