# DR-P4-CODE-04 — Hồ sơ triển khai Abyss Regent hai pha

2026-11-27 · Technical PASS trong phạm vi logic/admission/clock · Visual/playtest: NOT APPLICABLE / NOT CHECKED · [Card A-H2](../../../combat-v2/tasks/DR-P4-CODE-04.md) · [K-B rev7 §2.3/§3](../../planning/specs/DR-P4_BOSSES.md) · [vector SPEC-02](../../planning/evidence/DR-P4-SPEC-02.md).

## Thay đổi

- [regent.ts](../../../../src/game/dungeon/regent.ts) (mới): `DungeonRegent`, đăng ký profile `regent` qua registry CODE-01. Bốn đòn: Xuyên tuyến (beam 7D × 0,8D, deadline S+54, active [C,C+8), hồi 48), Quạt (volley 5 viên ±28°, cue 48, `contactLOS`, hồi 42 tính từ batch viên cuối kết thúc), Hai ấn (hai disk r=2D·D05 ở P và P+2,5D·N chụp tại S, deadline C và C+18, hồi 48), Nện (disk r=3D·D05 tại P, active [C,C+8), hồi 60). Pha 1 xoay Xuyên tuyến → Quạt → Hai ấn, pha 2 Xuyên tuyến → Quạt → Nện. Gap 24; riêng sau Xuyên tuyến pha 2 gap 36 (combo), Quạt chụp hướng mới ở cue riêng 48 tick. D04 cộng viên qua `monsterProjectiles`, D12 qua `monsterProjectileSpeedScale`, D05 qua area scale (cap 1,15).
- Chuyển pha: batch T làm HP vượt 50% (`100·hpBefore > 50·maxHP` và `100·hp ≤ 50·maxHP`) chốt latch đúng một lần, `rotation = 0`, vào freeze trước khi nhận cue/spawn tiếp viện từ deadline cuối T (cue có `endTick ≤ T+1` được xét lại bằng `tick ≥ endTick` ở batch T+1). Đòn pha 1 đang dở giữ nguyên snapshot, hồi và gap 24, không tăng rotation sau latch. Clock freeze thuộc encounter: `advanceFreeze(deltaMs, foreground)` chỉ cộng thời gian foreground, đủ 1.400 ms thì mở lại, không chạy bù tick.
- [regentGeometry.ts](../../../../src/game/dungeon/regentGeometry.ts) (mới): clearance tới hợp vùng nguy hiểm (lane, disk, capsule đạn đã clip tường), witness 12 tick phản ứng/lề 0,25D/tám hướng, dải 2–6D có LOS, route tới pose.
- Dây vào host: `BossEncounter.frozen/advanceFreeze` (tùy chọn) trong [bossProfile.ts](../../../../src/game/dungeon/bossProfile.ts); [packCombat.ts](../../../../src/game/dungeon/packCombat.ts) `bossFrozen`/`advanceBossFreeze` và `step` trả null khi frozen; [encounterProgress.ts](../../../../src/game/dungeon/encounterProgress.ts) `stepActions` từ chối khi frozen (không tăng tick hay sequence action); [p2Run.ts](../../../../src/game/dungeon/p2Run.ts) `frozen` và `advanceFreeze` (chỉ đếm khi status `playing`, pause thì dừng).
- Outcome: `regent.kind` = `final-clear` (depth ≥ 9) / `normal-clear` / `defeat` / null, tính từ terminal sau batch. Player chết ưu tiên defeat như resolver; settlement/bank thuộc CODE-06/P5. Config `DUNGEON_REGENT` trong [dungeonEncounters.ts](../../../../src/game/config/dungeonEncounters.ts). HP dùng `kind: 'final'` (hệ số depth 1).

## Kiểm

- `npm run typecheck`, `npm run build` PASS. `npm test` 462/462 PASS (454 cũ + 8 mới trong [dungeon-regent.test.mjs](../../../../tests/dungeon-regent.test.mjs); `dungeon-boss-profile` cập nhật cả bốn profile chuẩn bị được). Warden/Archer/Binder không đổi.
- Test mới qua admission thật (seed 808, mask engaged): Xuyên tuyến S+54/active 8/hồi 48/gap 24; rotation pha 1 và Quạt phát 5 viên ở S+48 (quét từ tick kế); Hai ấn deadline C/C+18 cách 2,5D; vượt 50% → freeze, `step` trả null, pause/blur/NaN không tính, 500 + 900 ms mở, tiếp tục đúng T+1; đòn đang dở giữ deadline, hồi, gap 24 rồi Xuyên tuyến pha 2 → gap 36 → Quạt cue 48 → Nện; burst qua 75/50/25 xếp FIFO một lần, một freeze; đòn giết Boss → terminal không freeze/wave; discard trong freeze dọn clock/đòn/queue; mốc 75% chờ hết nhịp.

## Giới hạn / bàn giao

- Chưa test riêng: KC03 trọn vẹn với input thật (flush preview/held/fresh-press nằm ở host `DungeonActionInput`, chưa nối UI), KC04 hai nhánh deadline = T / T+4 theo tick, KC08 wave sau combo, KC09 cùng chết ở final, D04/D05/D12 cộng dồn, stress cổ cửa/hốc đông/góc ở witness. Chuyển CODE-06/VERIFY-01.
- Hit Player xét một lần mỗi tick tại vị trí cuối batch (resolver impact), không nội suy fraction. Cue wave chỉ mở giữa các nhịp, không xen giữa combo pha 2.
- Snapshot cho CODE-05 ở `boss.regent` (attack/strikes/volley, phase2, transform, combo, kind); trường Warden cũ để null nên chưa có cue Regent. Chưa nối route K-X/UI, chưa visual/playtest/device. `profileRevision` Regent = 1. Chưa commit.
