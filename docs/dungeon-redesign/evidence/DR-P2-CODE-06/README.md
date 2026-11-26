# DR-P2-CODE-06 — Chain Warden và tiếp viện

2026-11-23 · Technical PASS · `codex/dungeon-skill-rework`, nền `dc16744`. [Khóa DR-P2 rev1](../../planning/locks/DR-P2_LOCK.json) · [Slice rev3 §2](../../planning/specs/DR-P2_SLICE.md#2-binding-một-chain-warden-trên-room-mask-k-w) · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-06.md).

## Đối chiếu runtime

| Ca kiểm | Kết quả |
| --- | --- |
| Entry · seed 808/42 | Gate chuyển `engaged` cuối tick 1 và đặt Player/Boss tại hai neo K-W. HP70 và Ward14 được giữ. Đạn và vùng A6 ở dungeon bị dọn, đường bắn qua cửa bị chặn hai chiều. Neo hỏng trả `ENTRY_REJECTED`, Player ở ngoài. |
| Càn quét và Nện | Quét windup 42, active 9, recovery 36; Nện 54/8/42. Cả hai có gap 24. Mỗi hình chạm ở đúng biên trong active, trượt ngoài 0,01 px. Dash tại contact tiêu cơ hội hit của đòn. Tâm Nện và hướng Quét giữ từ khi nhận đòn. |
| Phóng móc | Windup 51, launch tại commit, bước đầu ở tick kế. Lane mở đi 70 bước 0,1D; lane hướng cửa dừng ở wall fraction. Biên 0,89D chạm và 0,91D trượt. Contact tại đúng cuối range được nhận; cùng fraction với tường thì tường thắng. Recovery 42 tính từ lúc đầu móc thật sự dừng. |
| Lối né và modifier | 336 ca dùng room mask thật trên tám transform, đủ ba đòn, bảy vị trí Player, profile gốc và stress D05 +15%. Đường đi bộ r16 ra vùng an toàn trước commit. Ca riêng D05 +3,5% hợp lệ cho hai bán kính 132,48/82,8 px, Móc vẫn 224 px × 25,6 px. Input A1 qua action producer thật đánh Warden 80 HP ở ca D05. |
| Tiếp viện | Burst HP 2.400→420 xếp `[75,50,25]`. Pause giữ cue và deadline. Wave đầu nở ở tick 149, Grunt phát đòn thật. Đủ 5 add thì lượt 416 tiếp tục đánh. Người chơi đứng lên cụm `12/0` làm cue hụt ở 563. Cụm `8/-4` báo lại rồi nở ở 728; wave cuối nở ở 1014. Hai khoảng spawn là 579 và 286 tick. Add chỉ nhận hit từ tick sau khi nở. Mỗi add bị Player giết cộng 4 charge trên profile gốc, giữ nguyên hai thanh. |
| Phân xử và cleanup | Lethal ở fraction 0,48 hủy Quét chưa phát. Cuối tick cùng chết cho defeat, kể cả khi Quét đã active từ tick trước. Nhánh Player sống giữ verdict `clearId`, gate `engaged` và tài nguyên sau batch. Clear hoặc reset lúc Móc đang bay dọn đầu móc, vùng A6, năm add sống và hai mốc chờ. Cleanup tạo 0 charge. Token cũ bị từ chối. |

Chạy `npm test` (**425/425**, gồm chín bài `dungeon-warden`), `npm run build` (typecheck và Vite) và `git diff --check`. [Trace JSON](trace.json) lấy từ diagnostics của suite, ghi rõ seed, modifier, cue/shape, hit fraction, lịch wave và verdict. Fixture dùng roster và room K-W thật, có đặt pose, cấp đòn thử trực tiếp và ép trạng thái cho các ca biên. Ca A1 dùng input và geometry thật trong simulation.

## Giao cho entry và renderer

- CODE-07 gọi `stepActions` rồi `stepCombat` mỗi tick, dùng chung actor Player, bộ phát đòn và instance `DungeonAuxSkills`. `stepCombat` công bố entry ở cuối batch, dùng `actionTargets()` cho mục tiêu và giữ verdict sống trong snapshot đến khi settlement xử lý. `exitCombat` đóng token và các nguồn phát khi thoát/reset.
- CODE-08 đọc `boss` từ cùng kết quả với `batch`. `attack` giữ ID, hướng, dạng hình, tâm đã chụp và deadline; `phaseStart/phaseEnd` nằm trên clock gameplay. `head` là vị trí đầu móc còn bay, `batch.paths/endings` giữ đường đi và điểm dừng của tick cuối. Tiếp viện có đúng cụm/5 slot, `startTick/endTick`, wave ID và kết quả spawn/hụt.
- Entry tự chơi, checkpoint/thưởng thuộc CODE-07. Đối chiếu pose/dấu báo trong renderer, FPS, touch và keyboard–mouse trên thiết bị thật thuộc CODE-08/09 và VERIFY-01.
