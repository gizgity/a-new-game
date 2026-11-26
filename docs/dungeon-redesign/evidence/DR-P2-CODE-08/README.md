# DR-P2-CODE-08 · Renderer bầy quái và Chain Warden

2026-11-23 · Technical PASS · nhánh `codex/dungeon-skill-rework`, working tree trên `dc16744`. Entry `?playtest=dungeon-p2`, map seed 808, reward seed 42. [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-08.md) · [Lock DR-P2 rev1](../../planning/locks/DR-P2_LOCK.json) · [Trace và hash](trace.json).

## Đối chiếu ở tỷ lệ chơi

| Cảnh | Quan sát |
| --- | --- |
| [320/390 dọc, 844 ngang, 1440 desktop](viewports.webp) | Hộ tống và thủ lĩnh khác nhau qua thân, trang bị, khiên và cung. Cả bốn hướng của 17 tạo hình có mặt trên renderer trong ca đông. Giáp tay Grunt lam khó phân biệt ở 320 px khi hai thân chồng lên nhau. |
| [Từ 30–60 lên 80/120 quái, ảnh màu và thang xám](crowd.webp) | Đường báo nét liền ở 8 tick cuối và nét đứt trước đó. Viền vẽ trên bầy và dưới Player, lớp tô dưới thân quái để giữ thấy sàn. Ở 120 quái, thân chồng dày nên khó nhận từng cấp qua silhouette, rõ nhất trong ảnh thang xám. |
| [Bốn góc ở 390 cảm ứng và 1440 desktop](corners.webp) | Kiểm thân quái và cue tại biên bằng cách đặt camera chẩn đoán. Joystick và các nút ở hai góc dưới có thể che một phần cue trên touch. Máy bàn giữ lối nhìn rộng hơn. |
| [Ba đòn Warden và đầu móc chạm tường](warden-phases.webp) | Cùm và móc dùng pose riêng khi lấy đà, active và hồi. Quạt và vòng nện cắt theo mask. Làn móc dùng bề rộng đầu móc đến điểm cắt. Giáp dùng điểm neo chân từ atlas. Chiều cao đứng theo phần cắt của sprite ở zoom 1 là 80/40/40 px cho Warden/Player/Grunt tiếp viện. |
| [Tick commit, năm dấu báo và năm Grunt](combat-checkpoints.webp) · [Clip Phaser](warden.webm) | Bảy đòn bầy được kiểm theo hình học live. Ba dấu nổ phát ba disk, dải chậm giữ vùng resolver, Volatile chuyển pose tự nổ. Năm dấu tím giữ đúng slot khi lượng HP Boss qua mốc, biến mất khi năm Grunt spawn. Clip ghi từ canvas Phaser ở ca chẩn đoán tiếp viện và Càn quét. |

Các bảng ghi rõ ảnh target ghép và capture renderer. Ca đông đặt actor ở vị trí chẩn đoán và dùng đủ 68 cặp tạo hình/hướng. Ca Boss mở cửa bằng K-E sau khi đưa ledger qua ngưỡng, có đặt Player và hồi HP trong probe để cô lập từng tình huống. Các hit, đường bay, wave và pose vẫn đi qua batch và renderer thật. Hai ảnh Phóng móc sát tường dùng hướng chẩn đoán để đưa đầu móc vào tường.

## Tick và contact đã đối chiếu

| Ca | Kết quả trong trace |
| --- | --- |
| Tạm dừng | Tick 11 và pose giữ trong lần quan sát 210 ms. Resume tiếp tục tick. |
| Bầy | Tick 10 commit Grunt, Archer, Bulwark, Volatile, Phóng gai, Ba dấu nổ và Dải làm chậm. Windup/commit affix lấy pose từ ART-01. Pose phát đòn giữ 4 tick hiển thị. |
| Warden | Càn quét hit 18 HP tại tick 109, Nện xích hit 24 HP tại tick 239. Móc phát tại 364 và hit 14 HP ở 390. Vị trí đầu móc khớp đoạn resolver đi thực tại contact. |
| Tường | Móc dừng ở tick 808 tại `(1195.551674, 5196.81)`, sai khác với giao điểm probe dưới `10⁻⁶` world px. Head hiện ở điểm dừng trong tick đó rồi biến mất. |
| Tiếp viện và dọn trận | Năm dấu báo từ 874 đến 910, đúng 36 tick. Chuyển sang năm Grunt tại cùng năm điểm, dọn adds và móc khi terminal tại 1061. |

## Kiểm kỹ thuật và giới hạn

- `npm run build` gồm typecheck PASS, `npm test` 428/428 PASS. Vite vẫn báo chunk Phaser vượt 500 kB. Trace kiểm hash 55 đầu ra target và sáu tệp atlas/mapping. P1, P3 và entry arena mặc định mở được mà không yêu cầu atlas P2.
- Hai atlas và JSON tải 3,34 MiB, texture giải mã 12 MiB RGBA. Chrome 157 headless, DPR 1, WebGL trên localhost với cache tắt, thời lượng request PNG khoảng 70,2 ms cho bầy và 31,7 ms cho Warden. Đây là thời lượng request, JSON đi song song.
- Mỗi ca desktop 80/120 quái đo 90 frame. p95 khoảng 0,4 ms cho `DungeonView.render` ở cả hai ca và 7,0 ms giữa hai callback `requestAnimationFrame`. Mẫu đứng yên dùng để đo renderer, GPU/input latency và frame time khi đánh thật trên thiết bị di động thuộc lượt kiểm tích hợp.
- Phím di chuyển desktop và layout touch mô phỏng đã chạy trong Chrome. Visual bản tích hợp và playtest trên thiết bị thật thuộc DR-P2-VERIFY-01 sau phần HUD của CODE-09.
