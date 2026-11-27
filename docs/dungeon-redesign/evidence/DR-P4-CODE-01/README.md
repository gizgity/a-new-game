# DR-P4-CODE-01 — Hồ sơ mở admission profile Boss

2026-11-27 · Technical PASS trong phạm vi admission/seam · Visual/playtest: NOT APPLICABLE · [Card A-H2](../../../combat-v2/tasks/DR-P4-CODE-01.md) · [K-B rev7](../../planning/specs/DR-P4_BOSSES.md).

## Thay đổi

- [bossProfile.ts](../../../../src/game/dungeon/bossProfile.ts) (mới): `BossProfileId`, `BossEncounter` (mặt giao tiếp nhỏ đã có của `DungeonWarden`: actor/actors/closed/snapshot/begin/atDeadline/finish/close), registry factory, `prepareBossProfile` (preflight chung: token, maskVersion, spawn ID an toàn, trước khi factory dựng gì) và `BossMarkers` (kho dấu thuộc token, khóa `[token, bossSpawnId, seq]` cho đinh Archer và ấn tích Binder, `clear()` cho terminal/reset/đổi mask).
- [packCombat.ts](../../../../src/game/dungeon/packCombat.ts): `DungeonPackCombat` nhận `profileId` (mặc định `warden`), `prepareBoss` đi qua registry; ID lạ ném `RangeError` lúc dựng; profile chưa đăng ký (`archer|binder|regent`) trả `null` nên K-E từ chối entry (`ENTRY_REJECTED`) trước khi cửa đổi. `enterBoss` nhận `BossEncounter`.
- [encounterProgress.ts](../../../../src/game/dungeon/encounterProgress.ts): chỉ đổi kiểu tham số `prepareBoss`. Không đổi hành vi, UI hay balance. `DungeonWarden` không sửa.
- [test mới](../../../../tests/dungeon-boss-profile.test.mjs) 4 ca: mặc định Warden, profile lạ/chưa đăng ký, reject token/mask/spawn/identity trước thay đổi, `BossMarkers` sở hữu token + cleanup.

## Kiểm

- `npm run typecheck`, `npm run build` PASS. `npm test` 441/441 PASS (437 cũ + 4 mới), gồm replay Warden seed 808/42 (dungeon-warden, encounter-progress, p2-run, pack-combat) không đổi kết quả.
- Reject token/request/mask/neo lỗi, cleanup/retry P2 và same-tick defeat: do các test Warden hiện có tiếp tục PASS qua seam mới.

## Giới hạn / bàn giao

- Admission **riêng từng profile** (đinh theo token + sweep + đường trước khi khóa của Archer; pose Vành kép, khóa L tái kiểm 6 tick tới S+60, bỏ dần ấn tích, thay lượt Thập tự ấn của Binder, vector B-01–B-17) chưa viết: seam này cung cấp chỗ đăng ký factory và `BossMarkers`; hành vi đặt/thu/phân xử thuộc CODE-02 (Archer), CODE-03 (Binder), CODE-04 (Regent). Ticket giữ mục acceptance tương ứng ở trạng thái mở cho các CODE đó.
- `encounterProgress` vẫn dùng `WARDEN.adds` (đếm/ngưỡng tiếp viện) để tính phạm vi ID; cả ba profile mới cùng contract adds (K-B §3.3). Tách theo profile nếu CODE-04 cần khác.
- Snapshot dùng kiểu của Warden làm baseline; mỗi profile mở rộng ở CODE-02–04. `profileRevision` Warden giữ nguyên (không bit-identical drift).
- Technical / visual / user playtest: technical PASS; visual N/A; playtest NOT CHECKED. Chưa commit.
