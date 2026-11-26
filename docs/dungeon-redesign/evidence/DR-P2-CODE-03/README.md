# DR-P2-CODE-03 — Đòn bầy và affix trong batch K-A

2026-11-23 · Nhánh `codex/dungeon-skill-rework`, nền `dc16744` · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-03.md) · [Encounters rev3 §2](../../planning/specs/DR-P2_ENCOUNTERS.md#2-ai-navigation-và-cue-đòn) · [Lock P2 rev1](../../planning/locks/DR-P2_LOCK.json).

## Kết quả

- **E02d.** Grunt và Bulwark trúng hoặc hụt theo cone đã chụp ở tick 26/45, với recovery 14/45 tick. Archer commit tại 39, bắt đầu quét ở 40 và dừng ở tường theo radius 3,2 px cộng epsilon K-W. Ca tường và collider cùng fraction 0,2 ưu tiên tường. Volatile nhận lethality tại fraction 0,5 thành Player kill và hủy cue. Tại fraction 1 tự nổ theo đĩa đã chụp, kể cả khi Player đã ra khỏi đĩa. Batch giữ terminal `selfDetonated` riêng và không cấp K-A kill. Ca Grunt và Player cùng chết giữ cả hai nguồn và kết thúc batch với Player chết.
- **E02e.** Spines ở cap D04/D12 có sáu đạn, tốc độ 291,2 px/s và quạt ±24°, chỉ một hit/family. Delayed Marks giữ ba tâm cũ và có ba emission dưới cùng cast. Snare cắt theo tường, rộng 24 px ở cap D05, nhận contact đầu tại 48 hoặc 107 và hết lane tại 108. Slow kéo dài đúng 90 tick, giảm tốc đi bộ 20% và giữ tốc Dash. Guard hướng được đo tại các tick 119/120/300 cho 65/100/65 damage từ hit 100. Bulwark dùng mức cao nhất 50%, tắt guard role trong windup/recovery. Blue escort giảm 20% khi leader còn sống và mất giảm ngay ở contact sau khi leader chết. Swift, Rally, Escort Speed và ngân sách 6/4/2 được tái kiểm qua suite AI hiện hành.
- **Protection.** `DungeonActions` cấp deadline Dash vào cùng batch, gồm phần lẻ cuối Dash. Dash chặn trước Ward và Perfect Dodge chỉ báo một lần mỗi Dash. Ca Ward hấp thụ 4 của hit 10 thì HP trừ 6. Contact ở fraction 0,5 tại tick 50 còn i-frame, contact tại fraction 1 của cùng tick trùng điểm hết hạn thì gây damage. Ca P3 fixture tiếp tục chạy hợp đồng Ward đã nghiệm thu.
- **Seed 808.** Roster và collision mask K-W thật, Player đặt tại anchor p001. Qua 53 tick có 7 commit, còn 3 đạn bay trước giao dịch cửa. Bơm progress để kiểm riêng cô lập. `WorldSession.resolveEntry` lên mask v2, hủy 10 cue còn chờ và bước trong phòng không còn đường đạn, lane hoặc hit từ dungeon. [Trace thực thi](trace.json).

## API bàn giao

`DungeonPackCombat` giữ roster sống từ CODE-01, AI CODE-02 và một resolver K-A. `stepActions` dùng chung bộ cấp cast ID và áp walking slow đã resolve. Caller thu emissions Player, lấy `protection` từ kết quả action và gọi `step` đúng một lần sau bước move. `step` công bố `hits`, `kills`, `selfDetonations`, `playerAlive` và cue từng pha từ một batch. CODE-04 nhận kill và terminal riêng cùng token/tick sau phân xử. Khi giao dịch cửa thành công, `isolateDungeon(token)` dọn cue, đạn, echo và lane vùng cũ; Ward và cửa sổ protection của Player đi cùng phiên.

**Technical PASS.** `npm run build` gồm typecheck, `npm test` 403/403, thêm 10 ca tập trung. Vite có cảnh báo kích thước chunk Phaser. Seed 808 chạy trong Node với tọa độ Player dựng cho ca cửa. Các ca còn lại là vector tổng hợp, có vị trí và thời điểm cụ thể trong `tests/dungeon-pack-combat.test.mjs`. Entry tự nhiên P2, renderer, FPS và playtest thiết bị thuộc các ticket tích hợp.
