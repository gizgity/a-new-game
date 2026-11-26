# DR-P2-CODE-07 — Lượt P2 và thưởng an toàn

2026-11-23 · Technical PASS · nhánh `codex/dungeon-skill-rework`, nền `dc16744`. [Lock DR-P2 rev1](../../planning/locks/DR-P2_LOCK.json) · [Slice rev3](../../planning/specs/DR-P2_SLICE.md) · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-07.md).

## Lượt seed 808/42

Entry kỹ thuật `?playtest=dungeon-p2` dùng Hầm Ấn Vỡ nấc 1/A0. Starter qua catalog thật là A1/A5/ô phụ 2 trống, P9 trên Chính. Clock, actor, progress, bình và cửa dùng chung K-W/K-A/K-E. Reset dựng lượt mới với cùng seed, cùng starter và token mới. Các tham số tiêm của P1/P3 không áp dụng cho link P2.

| Mốc | Quan sát |
| --- | --- |
| Tick 436 | Uống bình lần đầu sau hit thật, charge còn 60. Lượt có chín lần uống hợp lệ. |
| Tick 2948 | `240/661` kill-weight và `40/80` elite, một draft giữa map. Chọn P7 rồi gắn vào Chính trong panel. |
| Tick 7632 | Vào phòng Chain Warden qua cửa thật tại `598/661` kill-weight và `80/80` elite. Đánh hạ 10 tiếp viện bằng đòn Player. |
| Tick 8491 | Boss chết, checkpoint rev1 công bố gate `cleared`, HP/charge `100/100`, hai phụ sẵn, Dash đủ hai và offer P9/P4/A7. Nút đóng bị khóa trước khi claim. |
| Sau thưởng | Claim A7 xuất receipt một lần ở checkpoint rev2, gắn A7 vào ô phụ 2 tạo rev3. Đóng panel hiện kết quả chiến thắng, tick giữ 8491. |

Chuỗi input đầy đủ đến màn kết quả đã chạy qua `ActionFrame` trên simulation và phát lại qua entry Chrome 1440×900. Lượt này dùng lệnh di chuyển, ngắm, skill, Dash và bình, với click vào panel draft/build/thưởng. Không có grant/teleport/HP tiêm trong lượt xuyên map. Phát lại tăng số tick mỗi frame để kiểm kỹ thuật. Kiểm riêng qua adapter Chrome dùng WASD, chuột, F, Escape và reset ở desktop, cùng joystick và bình ở touch mô phỏng 390×844. P1/P3/default vào đúng entry. P2, P1 và P3 không đọc/ghi hai key save production trong các flow đã thử. [Trace theo tick](trace.json) · [Kiểm Chrome](browser.json) · [Panel thưởng đã chạy](boss-reward.png).

## Checkpoint và trường hợp lỗi

- Khi cả hai chết trong cùng batch, Player nhận defeat, gate giữ `engaged`, không có checkpoint hay offer. Khi Player còn sống nhưng ghi lỗi, HP44, charge60 và gate `engaged` được giữ. Tick đóng băng và pending vẫn chỉ nằm trong staging.
- Tiêm lỗi chuẩn bị rev1 và lệnh clear stale. Retry giữ đúng verdict, ba lựa chọn và claimId, trigger Boss đúng một lần sau khi đã stage được pending. Ca trigger trả `empty-pool` giữ verdict rồi thành công khi retry.
- Tiêm lỗi claim rev2 và edit rev3. Lỗi giữ checkpoint cũ, retry cập nhật nguyên tử. Claim trùng trả receipt, lựa chọn khác bị từ chối. Retry clear sau khi edit trả rev3. Token cũ bị loại sau reset.
- `npm test` **428/428**, gồm ba bài P2 mới. Typecheck, Vite build và `git diff --check` đạt. Các ca tiêm chỉ thuộc kiểm lỗi tập trung. Chưa chạy lượt xuyên map bằng thiết bị thật hoặc nghiệm thu visual/player experience.

## Bàn giao renderer

CODE-08 lấy vị trí/HP actor từ `DungeonP2Run`, `liveFrame.batch` và snapshot Warden từ CODE-06. Entry hiện dùng sprite idle và đường biên kỹ thuật để quan sát logic. Renderer production sẽ đối chiếu atlas, pose, telegraph, chuyển động và cue với các target đã khóa. CODE-09 phụ trách HUD production. VERIFY-01 kiểm visual/touch/keyboard–mouse và cảm nhận trong bản tích hợp.
