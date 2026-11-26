# DR-P2-CODE-05 — Bình hồi máu theo clock K-A

2026-11-23 · Nhánh `codex/dungeon-skill-rework`, nền `dc16744` · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-05.md) · [Encounters rev3 §3](../../planning/specs/DR-P2_ENCOUNTERS.md#3-ledger-bình-và-thứ-tự-tick) · [Lock P2 rev1](../../planning/locks/DR-P2_LOCK.json).

## Mô phỏng

- **E04a/b.** HP20 ở tick 100 uống lên 55 và charge 100→60. Pause ở tick 120 giữ HP56⅔ và hạn reuse 130. Tick 129 từ chối do reuse, HoT cũ vẫn hồi đúng phần đến hạn. Tick 130 uống lần hai, charge 60→20 và HP92,4167. HoT mới bắt đầu ở 131, đầy HP và dọn HoT ở 221.
- **E04c.** HP80 uống lên 100 trước hit 25, kết thúc HP75 và không còn HoT. Ca đang full từ chối uống trước hit, giữ 40 charge. Ca refresh đạt full thay HoT cũ ngay cả khi có hit sau đó. Ca còn thiếu HP nhận đúng bước cuối ở 240 rồi dọn lịch.
- **E04d.** Uống hồi HP20→55 trước contact 64. Ward thật hấp thụ 30, HP cuối 21. Ở nhánh Dash cùng input, Dash chặn hit và HP giữ 55. A1 bắt đầu cùng bình vẫn commit ở tick 6. Defeat dọn HoT, từ chối bước tiếp. Session mới có đầy HP và 100 charge, loại press edge cũ.
- **E05/E06.** Ca modifier tổng hợp kiểm HP125, scalar heal 0,96 và phần hồi 0,1 HP/tick. Suite ledger tiếp tục kiểm 11,52 charge từ ba white kill ở scalar 0,96. Ca add đi từ 39 lên 43 charge trong damage batch, bình đã reject ở đầu tick đó. Lần nhấn mới tick kế uống, còn 3 charge. Giao dịch qua cửa thật seed 808 giữ 37 charge, hạn reuse 30, HoT và Ward. HP tăng đúng một bước HoT khi qua cửa. [Trace mô phỏng](trace.json).

## Trình duyệt

Chrome 157.0.8103.80 trên Windows chạy bản chẩn đoán đóng gói từ các module thật, với `DungeonActionInput`, `DungeonEncounterProgress` và `DungeonPackCombat`. CDP gửi sự kiện có `isTrusted=true`.

- **1440×1000, bàn phím.** F ở tick 0 uống một lần. Key repeat, giữ qua hạn reuse và nhả không tiêu thêm charge. Nhấn mới ở tick 33 uống lần hai. Pause xóa press đang chờ, giữ tick 33 và thả phím sau resume không uống.
- **390×844, touch giả lập.** `pointercancel` trước lúc lấy mẫu giữ 100 charge. Nhấn mới uống ở tick 1. Giữ qua hạn reuse và thả không uống thêm. Tap mới, gồm cả down/up trước khi lấy mẫu, uống ở tick 34. [Trace trình duyệt](browser.json).

## Bàn giao

Entry P2 gọi `DungeonEncounterProgress.stepActions` với cùng actor Player dùng trong batch, rồi gọi `consume` để công bố HP/charge/HoT/deadline. HUD và settlement đọc `snapshot().flask`; phản hồi một lượt uống đọc `flaskOutcome` từ batch đã công bố. Lớp input hiện hành xóa edge khi pause hoặc đóng/mở panel. UI production và checkpoint refill thuộc các ticket tích hợp.

**Technical PASS.** `npm run build` gồm typecheck, `npm test` 416/416 với 6 ca mới, và hai ca input Chrome ở trên. Vite báo cảnh báo kích thước chunk Phaser. Roster/đòn/HP được dựng phục vụ chẩn đoán trên mask seed 808. Touch chạy qua giả lập trình duyệt, thiết bị thật và lượt chơi P2 tự nhiên thuộc VERIFY-01.
