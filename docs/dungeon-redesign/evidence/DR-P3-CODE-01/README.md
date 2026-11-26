# DR-P3-CODE-01 — Kiểm clock và input dungeon

Ngày 2026-11-20 · **Technical PASS** · local worktree trên `dc16744` · DR-P3 lock rev1, Actions rev1, delta HUD/input rev1 và K-W rev2.

## Kết quả

| Ca | Kiểm tra thực tế |
| --- | --- |
| H01–02 | Chrome touch 390×844 và 844×390. Joystick giữ đúng tâm down khi kéo qua trung tuyến, ngón thứ hai giữ Chính hoặc phát cạnh Dash/Bình. Thả, cancel và mất capture trả move về 0. Tap vùng thông tin và ô phụ trống khi đặt chồng nửa trái giữ nguyên input. LMB trên nút và Q up trên nút hoặc ngoài canvas bỏ lệnh. |
| H03/T08 | Seed 808, Chrome 1440×1000 và 390×844. Chuột Q/up và touch kéo 22 CSS px cùng đặt A6 lệch đông 2,5D, commit sau 12 tick và CD 600 tick. Ca chéo giữ đúng biến đổi q=0,75. Chênh lệch điểm chiếu giữa hai đường vào dưới 0,5 CSS px trên cả hai ca. Hai đường cùng từ chối điểm ngoài sàn và giữ CD bằng 0. |
| H04/T05 | Chrome kiểm RMB/Esc, vùng hủy touch, cancel, mất capture, resize với hai thao tác đang giữ, và đóng/mở panel pause. Lệnh cũ bị loại, lần nhấn mới sau resize commit. Sự kiện blur được phát trong Chrome, clock chỉ chạy lại sau Tiếp tục. |
| T01–04/T06–07 | Test focused kiểm Dash trước/đúng/sau tick commit, ưu tiên hai phụ và bình độc lập, Dash hết charge, sticky/tie/override/LOS, clamp và revalidate bằng mask/pose ở tick commit. Ca pause giữ windup, bỏ sequence cũ; buffer nhận 7 tick và từ chối 8 tick khi cùng deadline. |
| Timeline A1–A8 | Các test ghi nhận cạnh start/commit của A1–A3, A4 vào channel tại +8 và pulse đầu tại +14, aux CD tại commit kể cả Ward tức thời. Dash dùng 2 charge hồi lần lượt 132 tick, có cửa sổ phản hồi Perfect Dodge riêng. T09 giao tín hiệu hủy echo còn chờ và giữ commit đã xuất; vòng đời effect thuộc CODE-03/04. |
| Hồi quy | Chrome vào lại P1 seed 808, WASD tiếp tục di chuyển với playRect riêng và không tải module action fixture P3. Typecheck/build PASS. `npm test` PASS 324/324, gồm 11 test mới liên quan trực tiếp. Vite vẫn cảnh báo kích thước chunk Phaser. |

[Trace Chrome](chrome.json) ghi điểm world, mask, tick, CD, vùng nút, trạng thái khi resize và ca hồi quy P1. [Focused tests](../../../../tests/dungeon-actions.test.mjs) kiểm ranh giới tick và các nhánh ưu tiên.

## Phạm vi bản thử

`/a-new-game/?playtest=dungeon-p3&seed=808` khi chạy Vite. Điều khiển chẩn đoán vi/en nằm trên world Phaser. Có thể giữ chuột trái, dùng WASD, Q/E, Space, F hoặc dùng joystick nổi và nút touch. Tùy chọn `actions=beam`, `actions=ward` và `actions=empty` cấp loadout cố định để thử clock. Target tĩnh lấy từ roster P1 và được đánh dấu active cho fixture. Bình xuất yêu cầu cho P2. Các event start/commit/pulse là đầu vào tích hợp hit và effect ở CODE-03/04.

H05–06, actual-vs-target của HUD production, AI, hiệu ứng và playtest trên thiết bị thật còn ở các ticket tích hợp hoặc nghiệm thu. Trace dùng Chrome headless với viewport/touch emulation.
