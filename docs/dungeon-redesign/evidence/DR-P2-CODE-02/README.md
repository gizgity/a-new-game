# DR-P2-CODE-02 — Bàn giao AI bầy

2026-11-23 · Nhánh `codex/dungeon-skill-rework`, nền `dc16744` · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-02.md) · [Encounters rev3 §2](../../planning/specs/DR-P2_ENCOUNTERS.md#2-ai-navigation-và-cue-đòn) · [Lock P2 rev1](../../planning/locks/DR-P2_LOCK.json).

## Kết quả

- **E01.** Actor dormant nhận hit qua resolver K-A. Bầy A và hộ tống tỉnh ở tick kế, B nhận lan, C sau tường và D chỉ gần B vẫn ngủ. Bầy được lan có thể phát lượt riêng khi sau đó trực tiếp thấy Player. Ca nhìn thẳng đúng 7D đạt. Khoảng cách/LOS tính từ thành viên phát hiện trong tọa độ world.
- **E02a.** Hai bầy dùng chung tối đa 6 melee, 4 ranged và 2 special. Quái chờ vẫn di chuyển. Commit ở tick 126 còn chiếm slot ở pha admission của tick đó. Tick 127 nhận ID 8 trước ID 1 vì chờ lâu hơn. Ca rời cự ly mất tuổi yêu cầu. Kiểm affix active được ưu tiên, fallback role khi hết slot hoặc điểm dấu khuất tường, cùng snapshot hướng/vị trí khi windup. Hễ actor chết trước ranh giới, caller không nhận commit.
- **E02b.** Volatile hộ tống giữ 50 HP, đi 126,5 px/s khi có aura, 110 px/s sau khi leader chết và 66 px/s với slow 40%. Đúng 18D chưa return sau 180 tick. Vượt biên 1 px ở tick 401 thì bắt đầu quay về, tới trong 1 px của spawn rồi dormant. Khi tỉnh lại ở tick 536 vẫn 50 HP. Giữ cả thời hạn hồi trong lúc quay về.
- **E02c.** Ca đường vòng tránh tường kết thúc trong 1 px của spawn sau 87 bước với collider thật. Ca mất đường tái dùng kết quả cho cùng điểm đích, tìm lại khi mask version đổi. Archer chọn +X khi tám đường hợp lệ dài bằng nhau. Tách tâm trùng đẩy ID thấp về +X và giữ giới hạn bước.
- **Cảnh đông và zone.** Ca tổng hợp 30/60/80/120 actor giữ giới hạn slot. Seed 808 chạy trên roster và mask đã khóa, giữ digest qua replay. Camera K-W phân loại riêng actor di chuyển ngoài khung ở 320/390 dọc, 844 ngang và 1440 desktop. Transaction `WorldSession.resolveEntry` đổi mask lên v2, hủy tám windup ngoài cửa và boss zone không nhận mục tiêu/cue bầy cũ. [Trace thực thi](trace.json).

## API cho CODE-03

Khởi tạo `DungeonPackAI` với kết quả CODE-01, `session.queries` và `resolveDungeonNodeStats(modifiers).monsterAreaScale`. Gọi `step` mỗi tick chơi với point/zone của Player và slow K-A nếu có. `started` giữ origin, hướng, shape và deadline đã chụp. `due` còn giữ slot ở tick hiện tại. Resolver gọi `finishWindup` ở ranh giới contact để xác định cue có commit. Với Volatile, batch sở hữu chuyển terminal và phát nổ. `recordContact` nhận contact hợp lệ trong tick, hiệu lực đánh thức ở bước AI kế. `actionTargets()` cấp cờ active cho auto, còn resolver giữ actor sống để nhận hit tay. Entry gọi `isolate` khi transaction đổi zone thành công.

**Technical PASS.** Typecheck, build và `npm test` 393/393, gồm 8 ca mới. Vite báo cảnh báo kích thước chunk Phaser. Trace chạy trong Node với WorldQueries thật, camera K-W và ca tiêm được ghi rõ. Contact/guard/shield/đạn của đòn quái thuộc CODE-03, còn entry chơi P2, renderer, FPS và playtest thiết bị thuộc các ticket tích hợp.
