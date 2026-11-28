# S5 · K-X — Expedition Tree, Modifiers, Meta Progression & Persistence

Revision: 4 · 2026-11-28 · DRAFT · NOT LOCKED · Hoàn thiện §4.3 (Lực chiến ẩn & Adaptive Scaling) qua `DR-P5-SPEC-03` và đóng toàn bộ khoảng trống `G-P5-01..05` (`DR-P5-UI-T01` rev1 đã đạt USER VISUAL APPROVAL).  
Nguồn baseline: [R04/R05/R09/R10/R11 do C09 duyệt](../../REVIEW_V1.md#r04), [K-B rev7 §3.4 & §4.3](DR-P4_BOSSES.md), [K-A rev1](DR-P3_RESOLUTION.md), [DR-P5 Plan rev2](../DR-P5_PLAN.md), yêu cầu người dùng 2026-11-28 về Lực chiến ẩn late-game.

Tài liệu này là hợp đồng K-X của DR-P5. Toàn bộ §2–6 đã hoàn thiện kèm [probe 1.000 seed SPEC-01](../evidence/DR-P5-SPEC-01/README.md), [15 vector SPEC-02](../evidence/DR-P5-SPEC-02/README.md), [14 kịch bản Lực chiến SPEC-03](../evidence/DR-P5-SPEC-03/README.md) và target UI [DR-P5-UI-T01 rev1](../references/DR-P5-CONCEPT-01/rev1/APPROVAL_R1.json). Sẵn sàng kiểm readiness (`audit_planning`) và khóa `DR-P5_LOCK.json` rev1.

## 1. Chủ sở hữu và ranh giới hợp đồng

- **K-X (DR-P5) sở hữu:** sinh cây 9 nấc và bộ 22 modifier, gán Boss mỗi node, snapshot catalog đầu lượt, tính toán điểm meta và mở khóa (9 mục + Ascension 0–4), state machine ngoài trận và chuyển tiếp giữa các node, toàn bộ lưu trữ bền vững (`localStorage` namespace riêng), xử lý lỗi ghi và phục hồi dữ liệu hỏng.
- **K-W (DR-P1) cung cấp:** `MapIdentity` (`worldSpecVersion=1`, `generatorVersion=3`, `mapSeed`, `nodeId`, `depth`, `ascension`, `modifierSnapshotId`), `validIdentity`, `validModifiers`, `rollRoster`.
- **K-A (DR-P3) cung cấp:** `DungeonBuild`, `DungeonRewardRun`, `DungeonRewardState`, `rollDungeonStarter`, `triggerDungeonReward`, `claimDungeonReward`, `editDungeonBuild`, `resolveDungeonNodeStats`, `scaleDungeonEnemy`.
- **K-E (DR-P2) & K-B (DR-P4) cung cấp:** vòng lặp 1 map combat thật, cửa Boss, 4 profile Boss (`warden`, `archer`, `binder`, `regent`), `checkBossEntry` (`BossEntryPayload`), và kết quả cuối trận (`normal-clear`, `final-clear`, `defeat`).
- **K-U (DR-P6) tiêu thụ sau này:** đọc snapshot trạng thái hành trình, settings và recap từ K-X để tích hợp vào shell toàn game (không tạo nguồn sự thật thứ hai).

## 2. Cây 9 nấc và gán Boss (hoàn thiện ở SPEC-01)

### 2.1. Cấu trúc DAG 9 nấc và RNG streams (R10/C22)

Mỗi expedition có `expeditionSeed ∈ [1, 0xffffffff]` cố định từ lúc khởi tạo. Sinh cây bằng `WorldRandom` và `streamSeed` (`src/game/dungeon/random.ts`) qua ba luồng tách biệt:
- `p5-v1/tree/shape`: số node từng tầng và cạnh nối.
- `p5-v1/tree/boss`: gán Boss thường cho tầng 1..8.
- `p5-v1/tree/mods`: roll 22 modifier và bảo đảm buff nấc 1.
- `p5-v1/map/${nodeId}`: sinh `mapSeed` deterministic cho từng node (luôn nằm trong `[1, 0xffffffff]`).
- `p5-v1/reward`: sinh `rewardSeed` cố định của cả hành trình cho `DungeonRewardRun`.

Quy tắc hình học DAG:
1. **Số node theo tầng:** tầng 1 cố định **3 node** (`d1-0`, `d1-1`, `d1-2`); các tầng 2..8 mỗi tầng roll `rng.integer(2, 3)` node; tầng 9 cố định **1 node duy nhất** (`d9-0`). Tổng số node trung bình ~21,5 node/cây, gọn cho cả màn hình dọc 320/390 và desktop 1440.
2. **Định danh node:** `nodeId = "d{depth}-{col}"` (`depth ∈ 1..9`, `col ∈ 0..count-1`), không chứa `/` để tương thích trực tiếp `rewards.ts` và `validIdentity`.
3. **Nối cạnh phẳng (không cắt chéo, không cụt đường, không cô lập, bậc vào ≤ 2 cho tầng 2..8):**
   - Tầng `8 → 9`: mọi node tầng 8 nối tới `d9-0`.
   - Tầng `d → d+1` (`1 ≤ d ≤ 7`, số node `m` và `n`):
     - `m === n`: nối thẳng `i → i` cho mọi `i ∈ [0..m-1]`. Sau đó với từng cặp kề `(i, i+1)` từ trái sang phải: nếu `inDegree(nxt[i]) < 2`, roll `mode ∈ {0, 1, 2}` (`0`: không thêm, `1`: `i → i+1`, `2`: `i+1 → i`); nếu `inDegree(nxt[i]) >= 2`, chỉ roll `mode ∈ {0, 1}` (`0`: không thêm, `1`: `i → i+1`). Không bao giờ có hai cạnh cắt chéo và không có node nào ở tầng 2..8 đạt bậc vào 3.
     - `m < n` (`2 → 3`): nối `0 → 0`, `1 → 2`, và cho node giữa `nxt[1]` roll `mid ∈ {0, 1, 2}` (`0`: từ `0`, `1`: từ `1`, `2`: từ cả `0` và `1`).
     - `m > n` (`3 → 2`): nối `0 → 0`, `2 → 1`, và cho node giữa `cur[1]` roll `mid ∈ {0, 1, 2}` (`0`: tới `0`, `1`: tới `1`, `2`: tới cả `0` và `1`).
4. **Khóa nhánh khi Confirm:** trước khi confirm, người chơi xem toàn bộ cây (full preview không commit). Khi xác nhận vào node `v` ở tầng `d`, các node khác ở tầng `d` (siblings) bị đánh dấu `locked`, và chỉ các node có đường đi xuất phát từ `v` ở tầng `d+1..9` còn mở (`reachable`).

### 2.2. Gán Boss không lặp cạnh kề (R08/C17)

- **Tầng 1:** xáo trộn `['warden', 'archer', 'binder']` bằng `bossRng` và gán cho 3 node `d1-0..2` (đủ cả 3 Boss thường ở điểm xuất phát).
- **Tầng 2..8:** duyệt từng node `v` theo thứ tự cột tăng dần; tập cấm `F = { boss(u) | u ∈ parents(v) }`; tập ứng viên `C = ['warden', 'archer', 'binder'] \ F`. Do §2.1 bảo đảm `|parents(v)| ≤ 2` cho mọi node tầng 2..8, luôn có `|C| ≥ 1` (không bao giờ bế tắc hay cần backtrack). Chọn ngẫu nhiên đều trong `C`.
- **Tầng 9:** cố định `'regent'`.

## 3. Catalog 22 Modifier và kiểm hợp lệ K-B (hoàn thiện ở SPEC-01)

### 3.1. Phân chặng, roll và biểu diễn phân số (R05/C09)

| Chặng | Tầng (`depth`) | Số mod / node | Hệ số `scale` | Xác suất nhánh buff | Mod mở thêm |
| --- | --- | --- | --- | --- | --- |
| 1 | 1–2 | `1` | `35` (`0,35`) | `75%` | — |
| 2 | 3–4 | `1..2` | `55` (`0,55`) | `65%` | `D04`, `D07` |
| 3 | 5–6 | `1..3` | `80` (`0,80`) | `55%` | `B09`, `D08` |
| 4 | 7–9 | `1..4` | `100` (`1,00`) | `50%` | — |

- **Dải roll và cap tích lũy:** giữ nguyên 100% bảng 10 buff (`B01–B10`) và 12 debuff (`D01–D12`) của R05, đồng bộ với `ranges` trong `src/game/dungeon/roster.ts` và `DUNGEON_NODE_CAPS` trong `src/game/config/dungeonResolution.ts` (bổ sung `D06: 35`, `D07: 15`, `D08: 6` vào config expedition).
- **Biểu diễn chính xác:**
  - Mod đếm nguyên (`B09`, `D04`): `{ id, depth, numerator: 1, denominator: 1 }`.
  - Mod liên tục: roll số nguyên `raw ∈ [low, high]` theo bảng R05; tính `num = raw * scale`, rút gọn với `g = gcd(num, 100)` thành `{ id, depth, numerator: num / g, denominator: 100 / g }`. Định dạng này thỏa mãn chính xác phép kiểm BigInt trong `validModifiers` (`roster.ts`) mà không lệch dấu phẩy động.
  - **Hiển thị UI:** làm tròn đến 1 chữ số thập phân `Math.round((numerator / denominator) * 10) / 10` (bỏ `.0` nếu nguyên). Mọi tính toán combat/roster dùng phân số gốc.

### 3.2. Lọc mod `+0`, cấm tổ hợp và preview theo tuyến (R05/C09/C10)

1. **Lọc mod chắc chắn `+0` trên mọi đường tới node:** duyệt theo thứ tự tầng `1 → 9`. Với mỗi node `v` và mỗi `modId`, tính quy hoạch động:
   - `minIncoming(v, m) = 0` nếu `depth(v) = 1`;
   - `minIncoming(v, m) = min_{u ∈ parents(v)} (minIncoming(u, m) + ownValue(u, m))` nếu `depth(v) > 1`.
   - Loại bỏ `m` khỏi pool ứng viên của `v` nếu `minIncoming(v, m) >= cap(m)`.
2. **Không trùng trong node & cấm `D04 + D05 + D12` cùng 1 node:** mỗi slot mod của `v` loại các ID đã roll ở `v`; nếu `v` đã có 2 trong 3 ID `{D04, D05, D12}`, loại ID thứ 3 khỏi các slot còn lại của `v`.
3. **Dự phòng nhánh:** mỗi slot roll `wantBuff = modRng.integer(1, 100) <= buffProb`. Nếu pool nhánh chọn rỗng sau khi lọc, thử pool nhánh còn lại; nếu cả hai rỗng thì dừng thêm mod cho node đó.
4. **Đảm bảo buff ở nấc 1:** sau khi roll xong 3 node tầng 1, nếu không có node nào mang buff, chọn ngẫu nhiên 1 trong 3 node tầng 1 và thay mod duy nhất của nó bằng 1 buff hợp lệ tầng 1 (`B01–B08, B10`).
5. **Preview delta `+0` theo tuyến đang đi:** khi người chơi xem trước node ứng viên `v` từ tổng tích lũy hiện tại `currentTotals`:
   - `beforeCapped = min(currentTotals[m.id], cap(m.id))`
   - `afterCapped = min(currentTotals[m.id] + value(m), cap(m.id))`
   - `effectiveDelta = afterCapped - beforeCapped`
   - Nếu `effectiveDelta === 0`, UI đánh dấu `cappedOut: true` và hiển thị rõ `+0` (không reroll mod đã công khai).
6. **Digest `modifierSnapshotId`:** khi xác nhận vào node `v` theo tuyến `path`, gom toàn bộ modifier của các node trên `path`, chuẩn hóa bằng `normalizedModifiers` (`roster.ts`), rồi tạo `modifierSnapshotId = "m1:" + hashSeed(JSON.stringify(normalized)).toString(16).padStart(8, '0')`.

### 3.3. Mở rộng hợp đồng `checkBossEntry` (K-X → K-B)

- **Cơ sở từ K-W v3 & K-B rev7:** [asymmetricLayout.ts](../../../../src/game/dungeon/asymmetricLayout.ts) tạo cùng một hình học phòng Boss (5 hình chữ nhật theo `chamber` với 8 phép xoay/lật) cho mọi `mapSeed ∈ [1, 0xffffffff]` ở `generatorVersion === 3`. Các bằng chứng `DR-P4-SPEC-03/04/05` đã chứng minh đủ 24 datum cho cả 4 Boss tại các ngưỡng cap K-B §4.1 (`D01 ≤ 75%`, `D02 ≤ 40%`, `D03 Boss ≤ 15%`, `D04 Boss ≤ +1`, `D05 Boss ≤ 15%` không áp Giáng ấn Binder, `D12 ≤ 30%`, `B06 ≤ 20%`).
- **Quy tắc `checkBossEntry` cập nhật (triển khai ở `DR-P5-CODE-01`):**
  1. Giữ nguyên `BOSS_ENTRY_VERSION = 1`, kiểm `validIdentity(identity)`, `isBossProfileId(profile)`, `validModifiers(identity.depth, modifiers)`.
  2. Kiểm `PROFILE_DEPTH` (`depth === 9 ↔ profile === 'regent'`; `depth ∈ 1..8 ↔ profile ∈ {'warden','archer','binder'}`) và `ADJACENT_REPEAT` (`depth ∈ 2..8 → previousProfile !== profile`).
  3. **Mới — cấm tổ hợp node vi phạm K-B:** gom `modifiers` theo `mod.depth`; nếu bất kỳ `depth` nào chứa đủ cả 3 ID `D04`, `D05`, `D12` → trả `{ result: 'REJECTED', reason: 'INVALID_MODS' }`.
  4. **Cập nhật kiểm Datum:** chấp nhận mọi `identity` có `generatorVersion === 3` (đã qua `validIdentity`); nếu `generatorVersion !== 3` → trả `{ result: 'UNVERIFIED', reason: 'DATUM' }`.
  5. **Chấp nhận modifiers đã qua kiểm:** bỏ chặn tạm `if (modifiers.length) return UNVERIFIED: MODS_UNPROVEN` vì toàn bộ quy tắc hợp lệ (range, depth, cap, cấm triple cùng node) đã được kiểm ở bước 1–3. Trả `{ result: 'LEGAL', profile, fingerprint, injected }` với `fingerprint` ràng buộc thêm `modifierSnapshotId`.

## 4. Meta Unlock và Ascension 0–4 (hoàn thiện ở SPEC-02)

### 4.1. Catalog khởi đầu và 9 mục Unlock (R04/C07)

- **Catalog khởi đầu (`INITIAL`):** `actives = ['A1', 'A2', 'A5', 'A7']`, `supports = ['P4', 'P7', 'P8', 'P9']` (đồng bộ `DUNGEON_REWARDS` trong `src/game/config/dungeonResolution.ts`).
- **9 mục unlock (`UNLOCK_CATALOG`, tổng 365 điểm meta):**
  - Active: `A3: 45`, `A4: 60`, `A6: 35`, `A8: 45`.
  - Support: `P1: 45`, `P2: 25`, `P3: 45`, `P5: 40`, `P6: 25`.
- **Quy tắc mua và snapshot:**
  - Chỉ mua được khi không có hành trình đang đi (`activeRun === null` hoặc đã rời màn terminal về Menu/Unlock).
  - Giao dịch kiểm: `id ∈ UNLOCK_CATALOG`, `!profile.unlocks.includes(id)`, `profile.metaPoints >= cost`. Trừ điểm, thêm `id` theo thứ tự chuẩn và ghi atomic; lỗi ghi thì giữ nguyên trạng thái trước mua để thử lại.
  - Khi tạo hành trình mới, đóng băng `catalogSnapshot` từ `INITIAL + profile.unlocks`. Mọi unlock mua sau này chỉ áp dụng cho hành trình kế tiếp.
  - Khi đã mở đủ 9/9 mục: đánh dấu hoàn thành catalog, vẫn tiếp tục cộng và lưu `metaPoints` dư sau mỗi Boss (không thêm cosmetic hay điểm sink mới).

### 4.2. Bảng điểm Meta và mở khóa Ascension 0–4 (R04/R09/C08)

- **Bảng điểm gốc A0:** `BASE_BOSS_POINTS = [3, 4, 5, 6, 8, 10, 12, 15, 20]` (theo nấc `1..9`); `BASE_CLEAR_BONUS = 25`.
- **Hệ số điểm theo Ascension (`0..4`):** `ASCENSION_POINT_PERCENT = [100, 115, 130, 145, 160]`.
- **Công thức số nguyên chính xác (tránh lệch float):**
  `pointsFor(base, asc) = Math.floor((base * ASCENSION_POINT_PERCENT[asc] + 99) / 100)`
- **Tổng điểm full-clear (đã xác minh khớp R04):** `A0 = 108`, `A1 = 128`, `A2 = 144`, `A3 = 161`, `A4 = 175` (chi tiết từng nấc tại [evidence SPEC-02](../evidence/DR-P5-SPEC-02/README.md)).
- **Mở cấp Ascension:** khởi đầu `maxUnlockedAscension = 0`. Khi thắng trọn cây 9 nấc (`final-clear` tại nấc 9) ở đúng cấp `asc === profile.maxUnlockedAscension` và `asc < 4`, nâng `maxUnlockedAscension` lên `asc + 1`. Thắng ở cấp thấp hơn `maxUnlockedAscension` vẫn nhận đủ điểm meta của cấp đó nhưng không tăng cấp mở khóa.

### 4.3. Tính Lực chiến ẩn và Cân bằng quy mô Quái/Boss Late-game (hoàn thiện ở SPEC-03)

Theo yêu cầu người dùng ngày 2026-11-28, K-X bổ sung cơ chế tính **Lực chiến ẩn (`CombatPowerRating`)** và **Hệ số bù quy mô (`AdaptivePowerScale`)** để ngăn trạng thái nhân vật full-unlock late-game làm tan chảy Quái/Boss quá nhanh. Con số này là biến cân bằng nội bộ, **không bắt buộc hiển thị lên UI** (giữ nguyên target `DR-P5-UI-T01` rev1).

1. **Công thức `computeCombatPower(build, node, unlockedCount)` (deterministic):**
   Đọc trực tiếp kết quả `resolveDungeonSlotStats(build, slotId, node)` (`src/game/dungeon/skillStats.ts`) cho 3 ô `main`, `sub1`, `sub2` (với chuẩn hóa DPS gốc `BASE_DPS = 165`):
   - **Hệ số độ phủ (`coverage`):**
     - Kỹ năng bắn đạn (`stats.volley !== null`): `1 + 0.12 * (volley.count - 1) + 0.06 * volley.pierce + 0.09 * volley.hops` (phản ánh clear bầy, không tính shotgun giả lên Boss).
     - Kỹ năng vùng/tia (`stats.volley === null`): `1 + 0.25 * (sizeRatio - 1)` (với `sizeRatio = radius / baseRadius` hoặc `beamWidth / baseBeamWidth`, mặc định `1`).
   - **Điểm ô Chính (`mainScore`):** `((stats.damage / stats.interval) * (stats.echo ? 1.40 : 1) * coverage) / 165`.
   - **Điểm 2 ô Phụ (`auxScore`) & cộng dồn Khiên (`wardBonus`):**
     - `A5`: `((stats.damage * (stats.echo ? 1.40 : 1) * coverage) / stats.timing.cooldown) / 165`.
     - `A6`: `((stats.damage * (stats.duration / 0.5)) / stats.timing.cooldown) / 165 + 0.18 * (stats.slow / 0.35) * (stats.duration / 4) * (10 / stats.timing.cooldown)`.
     - `A7`: cộng `0.15` vào `auxScore`, đồng thời cộng `(stats.shield / 100) * (stats.duration / stats.timing.cooldown) * 1.20` vào `wardBonus`.
     - `A8`: `((stats.damage * (stats.duration / stats.interval) * coverage) / stats.timing.cooldown) / 165`.
   - **Hệ số Sinh tồn (`survMult`):**
     `1 + 0.35 * (node.maxHP / 100 - 1) + 0.20 * (0.5 * node.flaskHeal + 0.5 * node.flaskCharge - 1) + 0.25 * (node.moveScale - 1) + wardBonus`.
   - **Hệ số Chiều sâu Catalog (`unlockFactor`):**
     `1 + 0.02 * clamp(unlockedCount, 0, 9)` (`1.00` ở 0/9 → `1.18` ở 9/9, lấy từ `catalogSnapshot`).
   - **Tổng Lực chiến:** `powerRating = Math.round((mainScore + auxScore) * survMult * unlockFactor * 100)`.

2. **Đường chuẩn kỳ vọng và Hệ số bù (`computeAdaptivePowerScale(powerRating, depth, ascension)`):**
   - `EXPECTED_POWER_BY_DEPTH = [130, 160, 195, 235, 280, 330, 385, 445, 510]` (nấc `1..9`).
   - `EXPECTED_ASCENSION_FACTOR = [1.00, 1.06, 1.12, 1.18, 1.24]` (Ascension `0..4`).
   - `expectedPower = Math.round(EXPECTED_POWER_BY_DEPTH[depth - 1] * EXPECTED_ASCENSION_FACTOR[ascension])`.
   - `powerRatio = Math.round((powerRating / expectedPower) * 100) / 100`.
   - **Ngưỡng miễn phạt (cushion):** `excess = Math.max(0, powerRatio - 1.20)`. Mọi build early-game hoặc trung bình (`powerRatio <= 1.20`) luôn giữ nguyên `1.00`.
   - **Hệ số bù có giảm chấn & trần cap (làm tròn 2 chữ số thập phân `round2`):**
     - `monsterHp = round2(Math.min(1.65, 1 + 0.45 * excess))` (tối đa `+65%` HP quái thường).
     - `bossHp = round2(Math.min(1.85, 1 + 0.55 * excess))` (tối đa `+85%` HP Boss).
     - `damage = round2(Math.min(1.30, 1 + 0.20 * excess))` (tối đa `+30%` sát thương Quái & Boss).

3. **Bất biến tích hợp (`entrySnapshot`, `scaleDungeonEnemy`, K-B legality):**
   - Tính **đúng 1 lần** khi người chơi xác nhận vào node (`prep`/`postBossTree → inNode`) và lưu cố định trong `entrySnapshot` (`powerRating`, `adaptiveScale`); không đổi giữa map và khôi phục y hệt khi reload.
   - Mở rộng tham số thứ 6 tùy chọn cho `scaleDungeonEnemy(..., adaptive = { hp: 1, damage: 1 })` (với `kind === 'monster'` truyền `adaptiveScale.monsterHp`, `kind === 'boss' | 'final'` truyền `adaptiveScale.bossHp`). Tương thích ngược 100% với P1–P4 (mặc định `1`).
   - **Tuyệt đối không** thay đổi tốc độ di chuyển, số đạn, tốc độ đạn, bán kính nổ hay windup/recovery của Quái/Boss — bảo toàn nguyên vẹn cửa né K-B.

## 5. Profile Rework, State Machine và Persistence (hoàn thiện ở SPEC-02)

### 5.1. Cách ly save production và Settings defaults (R10/C24)

- **Namespace riêng:**
  - Key chính: `cursebreak.dungeon.profile.v1`
  - Key backup dữ liệu hỏng (ghi tối đa 1 lần): `cursebreak.dungeon.profile.corrupt.v1`
- **Cấm tuyệt đối:** không đọc, không ghi, không xóa `cursebreak.save.v1` và `cursebreak.pending.v2` (`src/game/progression.ts`), không import `progression.ts` vào module `src/game/dungeon/*`.
- **Settings mặc định khi tạo profile mới (R10):**
  `{ locale: 'vi', autoMain: true, masterVolume: 0.8, musicVolume: 0.45, sfxVolume: 0.8, muted: false, reduceCameraShake: false }`.

### 5.2. Schema Profile Rework v1 (`DungeonProfileV1`)

```ts
type DungeonProfileV1 = {
  schemaVersion: 1;
  nextRunSeq: number; // >= 1, sinh runId = "dr-run-" + seq
  metaPoints: number; // số nguyên >= 0
  maxUnlockedAscension: 0 | 1 | 2 | 3 | 4;
  unlocks: UnlockItemId[]; // duy nhất, tập con của 9 mục
  settings: DungeonSettings;
  stats: { runsStarted: number; runsCleared: number; bossesDefeated: number; highestDepth: number };
  activeRun: ExpeditionRunRecord | null;
};
```

Bên trong `ExpeditionRunRecord`:
- Định danh cố định: `runId`, `expeditionSeed`, `rewardSeed`, `ascension`, `catalogSnapshot`.
- Trạng thái: `phase: 'prep' | 'inNode' | 'postBossPending' | 'postBossTree' | 'finalVictory' | 'defeat' | 'abandoned'`. (Trạng thái `confirmNode` là màn preview phía UI trên `prep`/`postBossTree`, không ghi thành `phase` trước khi người chơi xác nhận).
- Tiến trình cây & build: `tree` (DAG 9 nấc bất biến), `selectedPath: string[]`, `currentNodeId: string | null`, `build: DungeonBuild`.
- Checkpoint vào map (`entrySnapshot | null`): `{ nodeId, depth, mapSeed, bossProfile, previousBossProfile, modifierSnapshotId, modifiers, build, powerRating, adaptiveScale }`, khóa cứng khi confirm node và xóa khi rời `inNode`.
- Pending thưởng Boss (`pendingBossReward: DungeonRewardState | null`): chỉ khác `null` tại `postBossPending`, giữ cố định `pending.offers` và `pending.claimId`.
- Idempotency & tóm tắt: `bankedOutcomeIds: string[]`, `runMetaEarned: number`, `unlockedAscensionDelta: number | null`.

### 5.3. Ma trận chuyển trạng thái, Transaction và Reload (R10/C06/C16/C19/C23)

| Hành động / sự kiện | Điều kiện hợp lệ & thứ tự mutation | Kết quả khi Reload sau đó |
| --- | --- | --- |
| Bắt đầu hành trình (`menu → prep`) | `activeRun === null`, `ascension ∈ 0..maxUnlockedAscension`. Tăng `nextRunSeq`, đóng băng `catalogSnapshot`, sinh `tree`, gọi `rollDungeonStarter`, ghi atomic. | Khôi phục đúng `tree`, `starter`, `catalogSnapshot` (không reroll). |
| Preview node (`confirmNode`) | Chỉ đọc trên `prep`/`postBossTree`, tính preview mod & delta `+0`, không ghi storage. | Quay về `prep`/`postBossTree` trước đó, siblings chưa bị khóa. |
| Xác nhận node (`prep`/`postBossTree → inNode`) | `nodeId` hợp lệ theo DAG, `checkBossEntry` trả `LEGAL`. Thêm `nodeId` vào `selectedPath` (khóa siblings), tạo `entrySnapshot`, đặt `phase = 'inNode'`, ghi atomic. | Dựng lại đúng `entrySnapshot` đầu map hiện tại (cùng seed/mod/build, đầy HP/charge; không giữ kill/HP/mid-draft giữa map). |
| Hạ Boss thường (`inNode → postBossPending`) | Nhận envelope `normal-clear` (`playerAlive === true`, `depth ∈ 1..8`). Nếu `outcomeId` chưa nằm trong `bankedOutcomeIds`: cộng `pointsFor(BASE_BOSS_POINTS[depth-1], asc)`, ghi `outcomeId`. Gọi `triggerDungeonReward` tạo `pendingBossReward` cố định (`preferAux` ở nấc 1). Xóa `entrySnapshot`, đặt `phase = 'postBossPending'`, ghi atomic. | Mở lại đúng `pendingBossReward` (`offers`/`claimId` không đổi), **không** bank điểm lần 2. |
| Nhận thưởng Boss (`postBossPending → postBossTree`) | Gọi `claimDungeonReward` (`window: 'postBoss'`). Lệnh lặp cùng `claimId` + `selectedId` trả idempotent. Cập nhật `build`, xóa `pendingBossReward`, đặt `phase = 'postBossTree'`, ghi atomic. | Ở `postBossTree`, giữ build đã nhận thưởng, sẵn sàng chỉnh build / chọn node kế / chủ động kết thúc. |
| Hạ Final Boss (`inNode → finalVictory`) | Nhận envelope `final-clear` (`playerAlive === true`, `depth === 9`). Nếu `outcomeId` chưa bank: cộng `pointsFor(20, asc) + pointsFor(25, asc)` (ceil từng khoản), ghi `outcomeId`, kiểm tăng `maxUnlockedAscension`. Xóa `entrySnapshot`, đặt `phase = 'finalVictory'`, ghi atomic. | Terminal: giữ màn Victory Summary, không thể quay lại combat hay bank lại. |
| Thất bại (`inNode → defeat`) | Nhận envelope `defeat` (`playerAlive === false`, kể cả đồng tick Boss chết). **Không** bank điểm Boss hiện tại, không tạo pending reward, giữ 100% điểm đã bank trước đó. Xóa `entrySnapshot`, đặt `phase = 'defeat'`, ghi atomic. | Terminal: giữ màn Defeat Summary, không undo hay hồi sinh. |
| Chủ động kết thúc (`postBossTree → abandoned`) | Chỉ hợp lệ tại `postBossTree`. Giữ 100% điểm đã bank, đặt `phase = 'abandoned'`, ghi atomic. | Terminal: giữ màn Summary, cho về Menu. |
| Rời màn Summary (`terminal → menu`) | Chỉ hợp lệ tại `finalVictory`/`defeat`/`abandoned`. Đặt `activeRun = null`, ghi atomic. | Ở Menu chính, cho mua unlock hoặc bắt đầu lượt mới. |

### 5.4. Xử lý lỗi ghi Storage và dữ liệu hỏng (R10/C23)

- **Atomic single-key write & lỗi ghi (`storage-write-failed`):** mọi mutation tạo đối tượng `nextProfile` bất biến trước rồi mới gọi `storage.setItem(PROFILE_KEY, JSON.stringify(nextProfile))`. Nếu `setItem` ném ngoại lệ: **không** thay thế trạng thái đã commit, giữ nguyên màn hình hiện tại và lưu `pendingCommit` trong RAM để UI hiện nút **"Thử lưu lại"** (`retryCommit()`). Không bao giờ nhảy node hay làm mất reward âm thầm.
- **Dữ liệu hỏng (`corrupt`):** khi nạp `PROFILE_KEY` gặp JSON lỗi hoặc không qua `validateDungeonProfile`:
  1. Nếu `CORRUPT_BACKUP_KEY` đang trống, ghi nguyên văn chuỗi raw hỏng vào `CORRUPT_BACKUP_KEY` đúng 1 lần.
  2. Không tự xóa hay ghi đè `PROFILE_KEY`.
  3. Chuyển UI sang màn cảnh báo `corrupt` với nút xác nhận **"Đặt lại hồ sơ hầm ngục"**; chỉ khi người dùng bấm xác nhận mới ghi `defaultDungeonProfile()` vào `PROFILE_KEY`.

## 6. UI Target và i18n (hoàn thiện ở CONCEPT-01)

- Target visual duy nhất của DR-P5: **`DR-P5-UI-T01`** (gồm Menu/Unlock/Ascension, Tree 9 nấc + Node Preview + Tổng mod + delta `+0`, Victory/Defeat Summary và hộp thoại lỗi Storage/Corrupt).
- Tuân thủ R11: **không** tạo 22 icon trang trí riêng cho từng modifier; dùng typography, nhãn màu buff/debuff có tương phản rõ và ký hiệu ngắn đọc được trên 320/390/844/1440.
- Toàn bộ chuỗi hiển thị qua `t(key)` / `tf(key, vars)` với đủ hai từ điển `vi` và `en` trong `src/i18n.ts`.

## 7. Danh sách khoảng trống cần đóng trước lock DR-P5

| ID | Nội dung cần chốt | Ticket chủ trì | Trạng thái |
| --- | --- | --- | --- |
| G-P5-01 | Thuật toán sinh DAG 9 nấc, gán Boss không lặp cạnh kề (kể cả multi-parent) và RNG streams deterministic | `DR-P5-SPEC-01` | **ĐÃ ĐÓNG (rev2)** |
| G-P5-02 | Thuật toán roll/lọc 22 mod, biểu diễn phân số, hiển thị `+0` và mở rộng `checkBossEntry` vượt `MODS_UNPROVEN` / `seed 808` | `DR-P5-SPEC-01` | **ĐÃ ĐÓNG (rev2)** |
| G-P5-03 | Schema profile rework v1, idempotency banking/claim, state machine 12 trạng thái, storage-fail retry và corrupt recovery | `DR-P5-SPEC-02` | **ĐÃ ĐÓNG (rev3)** |
| G-P5-04 | Đối chiếu ≥3 game tương tự và mockup UI đa viewport (`DR-P5-UI-T01`) có user visual/layout approval | `DR-P5-CONCEPT-01` | **ĐÃ ĐÓNG (APPROVED rev1)** |
| G-P5-05 | Công thức Lực chiến ẩn (`CombatPower`) và hệ số bù Quái/Boss late-game (`AdaptivePowerScale`) kèm mô phỏng tĩnh | `DR-P5-SPEC-03` | **ĐÃ ĐÓNG (rev4)** |
