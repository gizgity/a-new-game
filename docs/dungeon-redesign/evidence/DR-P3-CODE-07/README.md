# DR-P3-CODE-07 · Tích hợp K-A trong bản thử P3

Ngày 2026-11-20 · worktree `codex/dungeon-skill-rework` trên `dc16744`. Technical PASS theo [spec lock DR-P3 rev1](../../planning/locks/DR-P3_LOCK.json) và [card A-H2](../../../combat-v2/tasks/DR-P3-CODE-07.md).

| Ca | Kết quả quan sát |
| --- | --- |
| Desktop 1440 × 1000, seed world 808, seed thưởng 42 | Starter A1/A5/P9. Đi xuống tới pack đầu. A1 gây 110,8 sát thương trước khi giới hạn theo máu còn lại, hạ target tĩnh HP 100 và phát `killId` với owner Player. Fixture B01 cộng 3,5% damage và B05 đưa HP lên 103,5. |
| Mid và pause | Tiêm mốc giữa trả P8/A2/P7. Cửa khóa khi pending dù đã đủ tiến độ. Clock tiếp tục trước khi mở bảng và đứng khi mở. Đóng khi chưa chọn vẫn giữ cửa khóa, mở lại giữ đúng offer/claim ID. Chọn P8 thêm một bản trong túi, rồi Tiếp tục mở cửa và chạy clock. |
| Boss, lỗi ghi và reset | Vào cửa bằng di chuyển K-W. Tiêm Boss clear khi Player sống tạo checkpoint P9/P4/A7. Lỗi ghi lần đầu giữ nguyên build, offers và checkpoint. Retry thêm A7 một lần. Gắn A7 ở ô phụ 2 cập nhật build, checkpoint và loadout. Nhả E đã giữ trong bảng không cast, nhấn E mới thì Ward commit. Reset cùng ca giữ starter/offer và cấp token mới. |
| Touch giả lập | Chrome 390 × 844 tiếng Việt và 844 × 390 tiếng Anh dùng touch mở bảng, chọn P8 và tiếp tục. Hai ca giữ tick khi claim và cho cùng build/receipt như desktop. |
| Cô lập đường vào | P1 khởi động riêng và không tải module action/reward P3. URL mặc định mở menu và canvas game. Instrument `Storage` ghi nhận 0 lần đọc/ghi/xóa khi chạy P1/P3. |

`npm.cmd run build` gồm typecheck PASS. `npm.cmd test` PASS 375/375, gồm 3 ca mới kiểm gate, Boss checkpoint và stat theo build fixture. [Trace Chrome 157](chrome.json).

## Cách vào ca thử

- `?playtest=dungeon-p3&seed=808&rewardSeed=42&mods=1` vào lối đầu, dùng Auto và đi xuống. Bấm **Mô phỏng mốc giữa**, **Mở thưởng**, chọn một ID rồi **Tiếp tục**. Có thể đóng trước khi chọn và mở lại cùng offer. `mods=1` tiêm B01/B05. Bỏ tham số để dùng node không mod.
- Thêm `&scenario=pending&checkpoint=fail-once` để bắt đầu trước cửa Boss với mid pending. Nhận một support rồi tiếp tục, đi qua cửa, bấm **Mô phỏng Boss bị hạ** và mở thưởng. Chọn A7 hai lần qua lỗi ghi mô phỏng, sau đó có thể gắn vào ô phụ 2.
- Dùng `&actions=field` để vào bộ A2/A6/A5 chẩn đoán của CODE-04. Các giá trị `sweep`, `nova`, `beam`, `ward`, `totem` và `empty` dùng bộ kỹ năng cố định có nhãn trong trace. Mặc định roll starter thật.

## Hợp đồng bàn giao

- P2 nhận từng `DungeonKillEvent` từ batch resolver, gồm killId, tick, target, owner, role, rarity và add. `actions.kills` giữ 64 event gần nhất để kiểm fixture. Thanh tiến độ cửa nhận `ProgressSnapshot` tiêm riêng. F còn xuất command cho P2.
- P5 nhận `run`, `build`, `pending` và receipts từ `actions.progression`. Boss checkpoint lưu JSON trong bộ nhớ của session fixture, có thử write lỗi trước publish. Backend lưu đĩa, phục hồi qua đóng trang, bank/refill và chuyển tree thuộc P5.
- P6/CODE-08/09 lấy loadout, `playerHP`, node maxHP, tick, cooldown/Dash, cue hit, build/pending/receipt và trạng thái panel từ fixture. `DungeonFixtureRun` dùng context thật để claim/edit. CODE-08/09 sở hữu hình skill và HUD/panel theo target đã duyệt.

Mục tiêu tĩnh, HP mục tiêu, mod, mốc tiến độ và xác nhận Boss là fixture. Trace kiểm Chrome headless với touch giả lập. Device thật và nghiệm thu trải nghiệm P3 thuộc VERIFY-01.
