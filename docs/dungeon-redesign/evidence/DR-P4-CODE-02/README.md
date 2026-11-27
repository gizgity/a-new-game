# DR-P4-CODE-02 — Hồ sơ triển khai Sếu Khâm Liệm (Void Archer)

2026-11-27 · Technical PASS trong phạm vi logic/admission · Visual/playtest: NOT APPLICABLE / NOT CHECKED · [Card A-H2](../../../combat-v2/tasks/DR-P4-CODE-02.md) · [K-B rev7 §2.5](../../planning/specs/DR-P4_BOSSES.md#25-void-archer--sếu-khâm-liệm) · [vector SPEC-04](../../planning/evidence/DR-P4-SPEC-04/README.md#vector-bàn-giao-k-a-và-k-e).

## Thay đổi

- [archer.ts](../../../../src/game/dungeon/archer.ts) (mới): `DungeonArcher` đăng ký profile `archer` qua registry CODE-01. Luật chọn lượt (đinh → lao → quét cánh → thu dây, hai lần trượt → thu dây, tự do theo khoảng cách), đinh token-owned (`BossMarkers`, một đinh theo cast), Sải mỏ 0,25D/tick từ C+1 tối đa 20 tick với thứ tự tường → đinh, mắc ở fraction thật, hở chuông 120 tick, bước chéo 36 tick sau lần mắc ≤50% HP, Thu dây chỉ thu đinh đã chụp, terminal/reset dọn đinh/hở chuông/queue.
- [archerGeometry.ts](../../../../src/game/dungeon/archerGeometry.ts) (mới): pose + witness đi bộ/đứng yên (12 tick phản ứng, lề 0,25D), route tới pose, hướng bước chéo.
- [bossWaves.ts](../../../../src/game/dungeon/bossWaves.ts) (mới): hàng đợi tiếp viện 75/50/25 dùng chung cho profile mới (Warden giữ bản riêng, không đổi).
- [bossMarkers.ts](../../../../src/game/dungeon/bossMarkers.ts): tách `BossMarkers` khỏi `bossProfile.ts` (re-export, tránh vòng import). `bossProfile.ts` đăng ký factory `archer`, thêm `BossSnapshot` (Warden + phần mở rộng `archer`) và hook tùy chọn `defenseFor`.
- [damageResolver.ts](../../../../src/game/dungeon/damageResolver.ts): `defenseFor` nhận thêm `{ time, echo, hop }` (tham số tùy chọn; hành vi cũ không đổi). [packCombat.ts](../../../../src/game/dungeon/packCombat.ts) chuyển tiếp cho profile. Config `DUNGEON_ARCHER` trong `dungeonEncounters.ts`; `segmentDistance` được export từ `wardenGeometry.ts`.

## Kiểm

- `npm run typecheck`, `npm run build` PASS. `npm test` 446/446 PASS (441 cũ + 5 mới trong [dungeon-archer.test.mjs](../../../../tests/dungeon-archer.test.mjs), `dungeon-boss-profile` cập nhật archer đã đăng ký). Replay Warden 808/42 và các test Warden không đổi.
- Test mới chạy qua admission thật (seed 808, mask engaged): đinh đặt đúng tại điểm Player ở S, pulse+đinh cùng deadline C, lượt kế sau đinh = Sải mỏ, mắc đinh đúng fraction dự đoán (J=233, fraction 0,85), hit gốc ×1,5 chỉ trong [J−1+0,85 , +120) và đúng 100 trước/sau, đinh bị tiêu, hồi 120 + gap 24 trước lượt mới, terminal dọn đinh/hở chuông/attack/queue, mốc 75% vào hàng đợi một lần và không phát cue khi nhịp chưa hết, hình học pose (lao cần nguy cơ hoặc đinh, reach 2,4D khi mắc, quét cánh pivot, thu dây cần đinh).

## Giới hạn / bàn giao

- Chưa chạy đủ vector SPEC-04 ở A0 và mọi mod: còn thiếu ca tie tường/đinh/Player cùng fraction với contact Player giả lập, trượt hai lần → Thu dây, bước chéo (sau mắc ≤50%) và combo wave xếp 75/50/25 theo thời gian thật, hit trước/sau mắc cùng tick với defense/Ward và echo/hop. Logic đã có (xem archer.ts), chưa có test từng ca. Chuyển CODE-06/VERIFY-01 hoặc bước kế của CODE-02.
- Dải quét Player chỉ xét tại cuối batch cho đoạn của tick (không nội suy fraction của Player theo K-A); hit Player chỉ ảnh hưởng damage, không ảnh hưởng đường mỏ.
- Snapshot cho CODE-05 nằm ở `boss.archer` (attack, nail, hollow, shuffle, segment, turn, unlocked); trường Warden cũ (`attack`, `head`) để null nên renderer Warden hiện tại không vẽ cue Archer. Chưa nối vào route/tree chọn profile (K-X) hay UI; chưa visual/playtest/device. `profileRevision` Archer = 1.
- Phần "Đồng bộ SPEC-05" (Binder) trong ticket CODE-02 chuyển CODE-03. Hash re-pin CODE-01 (bossProfile/packCombat) ghi trong PROGRESS. Chưa commit.
