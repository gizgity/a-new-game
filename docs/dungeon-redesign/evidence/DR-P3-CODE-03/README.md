# DR-P3-CODE-03 — Kiểm bốn đòn chính trong dungeon

Ngày 2026-11-20 · **Technical PASS** · worktree local trên `dc16744` · DR-P3 lock rev1 · K-W rev2.

| Ca | Kết quả thực |
| --- | --- |
| A1 · Liềm quét | Commit tick 6 tại tâm Player sau khi di chuyển. Giữ hướng nhận lúc lấy đà. Tâm ở biên 75° và bán kính 3,2D nhận 80. Tâm lệch 76° hoặc ngoài bán kính 0,01 world px trượt. |
| A2 · Đạn xuyên | Spawn tick 3, bắt đầu bay tick 4. Tia tiếp tuyến collider nhận 75, lệch thêm 0,01 px trượt. Viên xuyên một mục tiêu, hit mục tiêu thứ hai ở tick 5 rồi dừng cue tại điểm tiếp xúc. Pause đóng băng viên đang bay, tiếp tục từ vị trí cũ. Reset xóa viên và từ chối input token cũ. |
| A3 · Sóng xung | Nova tick 5 lấy tâm Player lúc phát và hit 60 tại đúng biên 3,2D. P5 tạo echo ở tick 16 tại vị trí Player mới, hit 24. Dash đúng tick 16 hủy echo đang chờ. |
| A4 · Tia hội tụ | Cue bắt đầu ở tick 8 và pulse đầu ở 14. Đổi hướng trong channel cập nhật tia. Giữ 70% tốc độ di chuyển sau khi vào channel và giữ snapshot width/damage của cast. Với tia cơ sở, tâm đúng biên 0,35D nhận 16, tâm ngoài 0,01 px trượt. Nhả ở 15, giữ lại ở 16, hit tiếp ở 30. Auto dùng tâm sau di chuyển và hủy khi mất đích trước pulse. |
| World rev2 seed 808 | A1–A4 hit mục tiêu lộ và trượt mục tiêu bị che ở góc phòng, đồng thời chỉ hit mục tiêu phía mình tại gate engaged. Điểm cuối vệt A2 và dải A4 khớp `firstWallHit` ở cả hai chỗ. |
| Chuột và touch | Chrome 157 headless, desktop 1440×1000, touch giả lập 390×844 và 844×390. WASD hoặc joystick đưa Player vào tầm. Giữ chuột trái hoặc kéo nút Chính về nam. A2 cùng thứ tự target 7 rồi 40, mỗi hit 75 và đều xuất sau commit. A1/A3/A4 dùng cùng clock và mốc cue trong fixture. Pause/tiếp tục/reset và entry P1 PASS. P1 di chuyển và không tải module combat P3. |

`npm run build` (gồm typecheck) PASS. `npm test` PASS 349/349. Bộ focused PASS 7/7. Vite vẫn báo kích thước chunk Phaser. [Focused tests](../../../../tests/dungeon-main-attacks.test.mjs) · [Trace world và tick](attacks.json) · [Trace Chrome](chrome.json).

## Giao cho tích hợp

`DungeonMainAttacks.step` nhận kết quả action tick, stat, owner và K-W queries. Consumer đưa `emissions` và `cancelPendingEchoes` vào một `DungeonDamageResolver.step` dùng chung mỗi tick. `dungeonMainCues` lấy cung/vòng từ area thực phát, vệt từ đoạn đường viên thực đi và dải A4 từ channel sau di chuyển. `hit` của cue A4 đánh dấu tick pulse. Batch ghi hits/kills và ordinal để consumer xử lý sau. Cách gọi mẫu nằm trong [fixture P3](../../../../src/dungeonActionFixture.ts).

Fixture `?playtest=dungeon-p3&seed=808` mặc định A2, với `actions=sweep|nova|beam` để thử A1/A3/A4. Target đứng yên, HP chẩn đoán 1.000. Hit và cue quan sát qua trace. Pose, hiển thị VFX và phản ứng sprite còn thuộc CODE-08. Kiểm trên thiết bị thật và nghiệm thu P3 thuộc VERIFY-01.
