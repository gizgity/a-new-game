# DR-P3-CODE-04 · Kiểm bốn kỹ năng phụ

Ngày 2026-11-20 · worktree `codex/dungeon-skill-rework` trên `dc16744`. Technical PASS theo [spec lock DR-P3 rev1](../../planning/locks/DR-P3_LOCK.json) và [card A-H2](../../../combat-v2/tasks/DR-P3-CODE-04.md).

| Ca | Kết quả quan sát |
| --- | --- |
| A5 · Chấn nổ | Điểm ngoài 6D được clamp. Disk bán kính 96 world px nhận tâm địch trên biên. Commit tick 15 gây 240, một echo ở tick 26 gây 96 với P5. Dash ở 14/15 hủy cả hit lẫn CD. Dash ở 16 giữ hit và CD, hủy echo. Góc bất đối xứng và gate đóng giữa windup trên seed 808 chặn cast, giữ CD rỗng. |
| A6 · Vùng trì hãm | Commit tick 12, slow hoạt động ngay. Ca Lv5 P9/P4 cho slow 60% thường và 20% Boss. Actor ngoài vùng hoặc sau góc khuất nhận 0. Cùng snapshot phát tám pulse ở tick 42–252 dù đổi stats trang bị. Pause tại 41 giữ deadline, pulse cuối phát rồi gỡ field và slow. Thay field đúng tick pulse cũ gỡ slow cũ, field mới có pulse riêng tại 72. Hai ô giữ deadline 612 và 492 trong ca đổi ô. |
| A7 · Giáp hộ thân | Nhấn hợp lệ tạo 30 capacity trên 100 HP ngay. Fixture damage giảm capacity còn 10. Lần cast Lv5 P9 ở ô kia thay bằng 60, HP vẫn 100. Hai đòn tiếp theo hấp thụ 60 và trừ HP theo phần dư. Cue gỡ ngay khi cạn. Ca tự hết hạn gỡ ở tick 180. |
| A8 · Trụ xuyên kích | Đặt tay theo điểm commit. Khi thiếu đích trong camera, trụ bỏ nhịp và không bắn bù. Hòa khoảng cách chọn spawn ID thấp hơn. Shot đúng deadline hết hạn vẫn phát, hit bước kế. Trong ca thay trụ, ba viên nguồn cũ tiếp tục qua Dash và hit giữ cast cũ cùng owner Player. Ca interval phân số dùng deadline gốc, không tích lũy sai số do làm tròn từng nhịp. |

[Trace 8 ca clock → resolver](aux-skills.json). `npm run typecheck`, `npm run build` và `npm test` PASS. 8 ca tập trung nằm trong tổng 357 test. Build báo cảnh báo kích thước chunk Phaser hiện có.

Chrome headless chạy bản thử P3 trên world rev2 seed 808. Chuột 1440 × 1000 và touch giả lập 390 × 844, 844 × 390 đặt A6 tại cùng điểm trong sai số 0,5 world px. Cả ba ca có windup 12 tick, CD 600 tick, pulse đầu sau commit 30 tick. Desktop kiểm thêm A5/A6 có hai deadline riêng, pause giữ field, reset dọn effect/CD, Q nhấn giữ chỉ bật Ward một lần và A8 bắn 35 damage với owner Player khi đặt gần pack đầu. Entry P1 vào được và cô lập module P3. [Trace Chrome](chrome.json).

Dữ liệu cue A5/A6/A7/A8 đã đối chiếu tâm, bán kính và mốc phát theo [SKILL-T01 rev1](../../planning/references/DR-P3-CONCEPT-01/README.md). Fixture dùng mục tiêu tĩnh. Slow xuất dưới dạng hệ số giảm tốc theo target cho consumer P2/P4. Kiểm windup Boss thật cần runtime P4. Đối chiếu khung hình trong trận thuộc CODE-08. Kiểm thiết bị thật và nghiệm thu P3 thuộc VERIFY-01.
