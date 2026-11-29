# S6 · K-U — Trải nghiệm Full-Run, Audio, Tutorial, Lifecycle & Nghiệm thu

Revision: 4 · 2026-11-28 · ALL SECTIONS COMPLETE (§1–§7) · NOT LOCKED · Hoàn thiện §2–3 qua `DR-P6-SPEC-01` ([U-01..U-16](../evidence/DR-P6-SPEC-01/README.md)), §4 qua `DR-P6-CONCEPT-01` (`DR-P6-UI-T01` rev1 ACCEPTED, `"ok duyệt 01"`, 2026-11-28) và §5–6 qua `DR-P6-SPEC-02` ([V-01..V-12](../evidence/DR-P6-SPEC-02/README.md)).  
Nguồn baseline: [R10/R11/R12 do C09 duyệt](../../REVIEW_V1.md#r10), [K-W rev2](DR-P1_WORLD.md), [K-A rev1](DR-P3_RESOLUTION.md), [K-E rev1](DR-P2_ENCOUNTERS.md), [K-B rev7](DR-P4_BOSSES.md), [K-X rev4](DR-P5_EXPEDITION.md), [DR-P6 Plan rev1](../DR-P6_PLAN.md).

Tài liệu này là hợp đồng K-U hoàn chỉnh của DR-P6 (đã đóng toàn bộ 5 gap `G-P6-01..G-P6-05`, sẵn sàng cho `audit_planning` và trình khóa `DR-P6_LOCK.json` rev1).

## 1. Chủ sở hữu, ranh giới hợp đồng và bất biến

- **K-U (DR-P6) sở hữu:** hợp đồng chuyển trạng thái Adaptive Music cho dungeon (`dungeonMusic.ts`), mix âm lượng & mute từ `DungeonSettings` tới `AdaptiveMusic` và `DungeonP2Audio`, logic 3 nhóm hint Tutorial + Skip (`dungeonTutorial.ts`), giao diện Settings (Menu & Pause) + Pause Overlay + Tutorial Banner (`DR-P6-UI-T01`), lifecycle blur/visibility/fresh-press & `reduceCameraShake`, quy chuẩn tối ưu hot path crowd 80–120 quái, phương pháp đo 6 viewport / input latency / FPS và bộ tiêu chí nghiệm thu full-run 9 nấc tách rõ 3 kết quả (`Technical`, `Visual`, `User Playtest`).
- **K-W (DR-P1) cung cấp:** tọa độ thế giới, camera bounds `WorldCamera`, `fixtureLanes`, và `WorldSession` / `queries`.
- **K-A (DR-P3) cung cấp:** state action/build/draft/cooldown/auto-main (`DungeonP3Run`), `DungeonP3Panel`, `actionInput.ts` (`flushInput`, `setAuto`).
- **K-E (DR-P2) & K-B (DR-P4) cung cấp:** kill/elite clear progress, trạng thái aggro của packs, Boss active/phase/enraged/transform freeze và `DungeonP2Audio`.
- **K-X (DR-P5) cung cấp:** `ExpeditionController`, `DungeonProfileV1` (`cursebreak.dungeon.profile.v1`), `DungeonSettings` 7 trường mặc định R10, `DungeonExpeditionUi` và vòng lặp 9 node.
- **Bất biến cứng:** K-U **không** tạo simulation resource, timer ẩn, cooldown giả hoặc currency mới; mọi trạng thái hiển thị, readiness, âm thanh và hướng dẫn đều đọc từ snapshot thật của K-W/K-A/K-E/K-B/K-X. K-U **không** đọc, ghi hay migrate save Arena cũ (`cursebreak.save.v1`, `cursebreak.pending.v2`) và **không** tự đổi entry mặc định `src/main.ts`.

## 2. Adaptive Audio & Mix (CHỐT — DR-P6-SPEC-01, rev2 · đóng G-P6-01)

### 2.1 Nguồn nhạc, SFX baseline và phạm vi thay thế

- **Giữ nguyên 7 bản nhạc đã duyệt** trong `public/assets/music/`: `arena-base`, `tension`, `anomaly`, `boss-core`, `enraged`, `victory`, `defeat` (ưu tiên `.flac`, fallback `.wav`), lưới nhịp `MUSIC.bar = 542769 / 44100 / 8` và transport `AudioContext.currentTime` trong [`AdaptiveMusic`](../../../../src/game/AdaptiveMusic.ts).
- **Giữ nguyên pack SFX đã duyệt** trong [`DungeonP2Audio`](../../../../src/game/dungeon/p2Audio.ts): `combat-rev2.wav` + `combat-rev2.json`, `voiceLimit = 8`, `renderLimit = 5`, `normalLimit = 3`, đường truyền `attacks -> input -> limiter` (`1 / voiceLimit`) và cơ chế duck `attacks` khi `hurt`.
- **Loại bỏ quy tắc Arena 5 phút:** dungeon **không** dùng `elapsed >= 60` hay cờ `anomaly` theo đồng hồ 5 phút trong `musicState()` cũ. Toàn bộ quyết định tầng nhạc dungeon đi qua hàm thuần TS `dungeonMusicState` (module mới `src/game/dungeon/dungeonMusic.ts` ở `CODE-01`).

### 2.2 Interface `DungeonMusicSnapshot` và hàm thuần `dungeonMusicState(snapshot)`

```ts
export type DungeonMusicScreen =
  | 'menu'
  | 'unlock'
  | 'tree'
  | 'prep'
  | 'postBossTree'
  | 'abandoned'
  | 'inNode'
  | 'postBossPending'
  | 'finalVictory'
  | 'defeat'
  | 'corrupt';

export type DungeonMusicBossKind = 'warden' | 'archer' | 'binder' | 'regent';

export type DungeonMusicSnapshot = Readonly<{
  screen: DungeonMusicScreen;
  inBossRoom: boolean;
  killProgress: number;         // killed / max(1, totalKill) chuẩn hóa [0, 1]
  aggroCount: number;           // số quái đang sống & aggro (pack directlyAlerted / đang giao chiến)
  blueLeaderAggro: boolean;     // có ít nhất 1 thủ lĩnh blue còn sống đang aggro
  amberLeaderAggro: boolean;    // có ít nhất 1 thủ lĩnh amber còn sống đang aggro
  bossProfile: DungeonMusicBossKind | null;
  bossHpRatio: number | null;   // boss.hp / max(1, boss.maxHP) trong [0, 1] khi inBossRoom
  regentPhase2: boolean;        // true sau khi Abyss Regent xong transform freeze 1,4 s
  regentTransforming: boolean;  // true trong lúc Abyss Regent đang chạy transform freeze 1,4 s
  bossDeathHold: boolean;       // true trong 1,15 s giữ cảnh Boss chết trước khi settle
}>;
```

Bảng ánh xạ thuần `dungeonMusicState(snapshot: DungeonMusicSnapshot): MusicState` (ưu tiên kiểm tra từ trên xuống dưới):

| Thứ tự | Điều kiện đầu vào | `MusicState` trả về | Lớp nhạc (`musicLayers`) | Ghi chú chuyển tiếp |
| --- | --- | --- | --- | --- |
| 1 | `screen === 'finalVictory'` | `'victory'` | `['victory']` | Sting phát đúng 1 lần qua `AdaptiveMusic.resultClaimed` / `resultDone`. |
| 2 | `screen === 'defeat'` | `'defeat'` | `['defeat']` | Sting phát đúng 1 lần; reload màn Defeat không phát lại hoặc theo đúng lifecycle `resultDone`. |
| 3 | `screen` thuộc `'menu' \| 'unlock' \| 'tree' \| 'prep' \| 'postBossTree' \| 'postBossPending' \| 'abandoned' \| 'corrupt'` (hoặc không `inNode`) | `'silent'` | `[]` | Không phát nhạc nền ngoài trận hoặc trước user gesture. |
| 4 | `inNode && inBossRoom && bossProfile === 'regent'` với `regentTransforming === true` | `'boss'` | `['boss-core']` | Trong 1,4 s transform freeze giữ `boss-core`, chuẩn bị kích hoạt lớp `enraged` ở bar kế khi pha 2 bắt đầu; **không** restart transport. |
| 5 | `inNode && inBossRoom && bossProfile === 'regent'` với `regentPhase2 === true` (hoặc `bossHpRatio !== null && bossHpRatio <= 0.5 && !regentTransforming`) | `'enraged'` | `['boss-core', 'enraged']` | Gồm cả lúc `bossDeathHold === true` ở pha 2 Abyss Regent. |
| 6 | `inNode && inBossRoom && bossProfile === 'regent'` (pha 1, `> 50% HP`) | `'boss'` | `['boss-core']` | |
| 7 | `inNode && inBossRoom` (Boss thường: `warden` / `archer` / `binder`) với `bossHpRatio !== null && bossHpRatio <= 0.35` | `'enraged'` | `['boss-core', 'enraged']` | Gồm cả lúc `bossDeathHold === true` sau khi hạ Boss thường. |
| 8 | `inNode && inBossRoom` (Boss thường `> 35% HP`) | `'boss'` | `['boss-core']` | |
| 9 | `inNode && !inBossRoom` và `(killProgress >= 0.75 \|\| aggroCount >= 24 \|\| amberLeaderAggro)` | `'anomaly'` | `['arena-base', 'tension', 'anomaly']` | `killProgress >= 0.75` trùng ngưỡng mở cửa Boss R06. |
| 10 | `inNode && !inBossRoom` và `(killProgress >= 0.45 \|\| aggroCount >= 12 \|\| blueLeaderAggro)` | `'tension'` | `['arena-base', 'tension']` | |
| 11 | `inNode && !inBossRoom` và `killProgress < 0.45 && aggroCount < 12 && !blueLeaderAggro && !amberLeaderAggro` | `'early'` | `['arena-base']` | Vùng vào an toàn 6D hoặc giao tranh nhẹ đầu map. |

### 2.3 Hysteresis chống giật trạng thái (`DungeonMusicTracker`)

Khi người chơi đang khám phá ngoài phòng Boss (`inNode && !inBossRoom`), số `aggroCount` hoặc trạng thái leader có thể dao động quanh ngưỡng `12` / `24`. Bộ theo dõi thuần TS `DungeonMusicTracker` giữ ổn định tầng nhạc bằng quy tắc bất đối xứng:

- **Nâng tầng (escalation — `early → tension`, `early → anomaly`, `tension → anomaly`):** áp dụng **ngay lập tức** lên state mục tiêu; `AdaptiveMusic.mix(state)` tự căn đúng ranh giới nhịp `MUSIC.bar` kế tiếp (`AudioContext.currentTime`).
- **Hạ tầng (de-escalation — `anomaly → tension`, `anomaly → early`, `tension → early`):** chỉ hạ xuống tầng mục tiêu thấp hơn khi điều kiện cao hơn đã vắng mặt liên tục **≥ 3,0 giây** (tương đương **≥ 180 tick presentation 60 Hz** hoặc `nowSec - belowSinceSec >= 3.0` theo `AudioContext.currentTime`). Nếu trước khi đủ 3,0 s điều kiện của tầng cao hơn xuất hiện lại, đồng hồ hạ tầng tự xóa về `null` và giữ tầng hiện tại.
- **Chuyển family (`explore → boss/enraged`, `inNode → silent/victory/defeat`):** chuyển thẳng ngay lập tức, không bị trễ bởi hysteresis 3,0 s của map khám phá.
- **Chu kỳ terminal (`victory` / `defeat` → run mới):** chỉ cho phép sting chạy 1 lần qua `resultClaimed` / `resultDone`; khi bắt đầu expedition mới (`startRun` / `Menu → prep`), gọi `AdaptiveMusic.reset()` để xóa `resultDone` cho hành trình sau.

### 2.4 Mix, Ducking `-3 dB` & Lifecycle Audio

- **Công thức gain thật từ `DungeonSettings`:**
  - `effectiveMusicGain = settings.muted ? 0 : clamp(settings.masterVolume, 0, 1) * clamp(settings.musicVolume, 0, 1)` → gọi `adaptiveMusic.setVolume(effectiveMusicGain)`.
  - `effectiveSfxGain = settings.muted ? 0 : clamp(settings.masterVolume, 0, 1) * clamp(settings.sfxVolume, 0, 1)` → gọi `p2Audio.setVolume(clamp(settings.masterVolume, 0, 1) * clamp(settings.sfxVolume, 0, 1))` và `p2Audio.setMuted(settings.muted)`.
- **Mở Draft / Build overlay giữa trận (`setDucked`):**
  - Bổ sung trên `AdaptiveMusic` phương thức `setDucked(ducked: boolean): void` dùng một gain node chuyên biệt cho overlay (mắc nối tiếp với `duckBus` hoặc tách khỏi `duck()` one-shot `-8 dB` của Arena để không đè schedule của nhau).
  - Khi mở panel Draft giữa map hoặc Build editor trong node: **giữ nguyên transport** (`AdaptiveMusic.update(state, false)`, không pause/freeze, không restart nhạc) và gọi `adaptiveMusic.setDucked(true)` để ramp gain xuống `-3 dB` (`10 ** (-3 / 20) ≈ 0.708`, chính xác `0.707945784...`) trong **120 ms**.
  - Khi đóng Draft / Build quay lại `playing`: gọi `adaptiveMusic.setDucked(false)` để thả gain mượt về `1.0` trong **180 ms**.
- **Hitstop, Regent transform freeze 1,4 s & `bossDeathHold` 1,15 s:**
  - Hitstop combat và Regent transform freeze 1,4 s: **không** restart nhạc và **không** freeze transport (`frozen = false`).
  - `bossDeathHold` 1,15 s: giữ nguyên `state` Boss (`'boss'` hoặc `'enraged'`) với `frozen = false` tới hết 1,15 s; ngay khi `finalizeNodeOutcome` chuyển phase, nhạc chuyển sang `'silent'` (khi về `postBossPending`), `'victory'` (khi `finalVictory`) hoặc `'defeat'` (khi `defeat`).
- **Pause / `document.hidden` / `window.blur`:**
  - Khi ở trạng thái `paused`, `document.hidden === true`, hoặc auto-pause do `window.blur`: gọi `adaptiveMusic.update(state, true)` (đóng băng transport sạch, lưu `position` và `levels`) và `p2Audio.silence()` (dừng mọi voice SFX đang kêu, xóa hàng đợi `pending`).
  - Khi người chơi nhấn **Continue** (fresh-press) để resume `playing` và tab đang hiện: gọi `adaptiveMusic.update(state, false)` để phát tiếp từ đúng offset bar đã lưu.
- **API mới tối thiểu trên `DungeonP2Audio` ([`p2Audio.ts`](../../../../src/game/dungeon/p2Audio.ts)):**
  - `setVolume(volume: number): void` — clamp `volume` vào `[0, 1]`, lưu trạng thái và áp dụng lên master bus trước `limiter` (tương đương `masterGain = (muted ? 0 : volume) / voiceLimit` trên `input.gain`, giữ nguyên `1 / voiceLimit` headroom và `duckAttacks` trên `attacks`).
  - `setMuted(muted: boolean): void` — lưu `muted`; khi `true` đặt master gain trước `limiter` về `0` (và có thể xóa cue chờ); khi `false` khôi phục gain theo `volume` đã lưu. Nếu `setVolume` / `setMuted` được gọi trước `unlock()`/`open()`, giá trị đã lưu phải được áp dụng ngay khi `open()` tạo `AudioContext`.

## 3. Tutorial 3 nhóm, Settings & Input/Blur Lifecycle (CHỐT — DR-P6-SPEC-01, rev2 · đóng G-P6-02)

### 3.1 Tutorial 3 nhóm hint tại chỗ (`src/game/dungeon/dungeonTutorial.ts`)

Module `dungeonTutorial.ts` thuần TS (không phụ thuộc DOM/Phaser), tuân thủ nghiêm ngặt R10/C26: **không tạo arena tập riêng, không thêm NPC, không spawn quái giả, không tặng thêm reward/charge/HP**, luôn có nút `Skip` / `Bỏ qua` ở mọi bước đang hiển thị.

- **Tương thích ngược `DungeonSettings` ([`expeditionProfile.ts`](../../../../src/game/dungeon/expeditionProfile.ts)):**
  - Bổ sung trường optional `tutorialDismissed?: boolean` vào `DungeonSettings`.
  - `defaultDungeonSettings()` đặt `tutorialDismissed: false`.
  - `validateDungeonSettings(raw)` chấp nhận `raw.tutorialDismissed === undefined || typeof raw.tutorialDismissed === 'boolean'`. Mọi profile `schemaVersion: 1` cũ chưa có trường này vẫn hợp lệ 100% khi load; helper đọc runtime quy ước `settings.tutorialDismissed === true` mới coi là đã tắt (thiếu field = `false`).
  - Nút **Xem lại hướng dẫn / Replay Tutorial** trong Settings gọi `ExpeditionController.updateSettings({ tutorialDismissed: false })` và reset trạng thái state machine của phiên hiện tại để có thể hướng dẫn lại từ Nhóm 1.

- **State machine 3 nhóm hint (`group1_move_dash` → `group2_skills` → `group3_flask_draft_tree` → `completed` | `dismissed`):**

| Nhóm | ID | Điều kiện kích hoạt (Trigger) | Điều kiện hoàn tất (Advance / Complete) | Hành động Skip & Lưu |
| --- | --- | --- | --- | --- |
| **Nhóm 1** | `move_dash` | Vừa vào vùng an toàn `6D` đầu node (`screen === 'inNode'`, `phase === 'playing'`, `!tutorialDismissed`) và chưa hoàn tất Nhóm 1. | Người chơi di chuyển tích lũy **`movedPx >= 48`** world px **VÀ** dùng **`Dash >= 1`** lần. Chỉ đủ 1 trong 2 điều kiện vẫn giữ banner Nhóm 1. | Bấm `Skip` → đặt `dismissed = true`, gọi `updateSettings({ tutorialDismissed: true })` ngay. |
| **Nhóm 2** | `skills` | Nhóm 1 đã hoàn tất (hoặc ngay lần đầu chạm cụm quái đầu tiên sau khi xong Nhóm 1), `!tutorialDismissed` và chưa hoàn tất Nhóm 2. | Người chơi kích hoạt thành công ít nhất 1 kỹ năng phụ (**`sub1` hoặc `sub2`**) **HOẶC** bấm bật/tắt **Auto Main / manual override**. | Bấm `Skip` → như trên. |
| **Nhóm 3** | `flask_draft_tree` | `!tutorialDismissed`, chưa hoàn tất Nhóm 3 và xảy ra **≥ 1 mốc thật**: (a) có Draft đầu tiên (`draftPending` hoặc mở `draft`), (b) dùng bình hồi máu (`usedFlask`), hoặc (c) vào màn `postBossTree` lần đầu. | Người chơi thực hiện **≥ 1 tương tác thật**: dùng bình hồi máu, chọn xong Draft, hoặc chọn node kế trên Tree. Hoàn tất xong chuyển `completed`, đặt `tutorialDismissed = true` và lưu xuống `DungeonProfileV1.settings`. | Bấm `Skip` → như trên. |

- **Quy tắc hiển thị theo overlay:** khi đang mở overlay modal (`pause`, `settings`, `draft`, `buildEditor`, `map`), banner Tutorial nhường/ẩn để không che bảng chọn (riêng Nhóm 3 khi trigger tại `postBossTree` hiển thị ở vùng banner an toàn không che danh sách node/nút xác nhận), tiến độ đang tích lũy của nhóm hiện tại vẫn được giữ nguyên.

### 3.2 Bảng 8 điều khiển Settings & Wiring trực tiếp (Menu & Pause)

Toàn bộ Settings khả dụng ở cả Menu ngoài trận (`DungeonExpeditionUi`) và Pause Menu trong trận (`DungeonP3Panel` / host overlay); mọi thay đổi tác động **tức thì** và lưu nguyên tử qua [`ExpeditionController.updateSettings(...)`](../../../../src/game/dungeon/expeditionRun.ts#L315):

| # | Điều khiển UI | Trường `DungeonSettings` | Default R10 | Tác động runtime tức thì |
| --- | --- | --- | --- | --- |
| 1 | Ngôn ngữ (`VI` / `EN`) | `locale` | `'vi'` | Gọi `setLocale(locale)` và cập nhật lại toàn bộ text `t(key)` / `tf(...)` trên HUD, Menu, Pause, Tutorial, Build. |
| 2 | Tự đánh kỹ năng chính | `autoMain` | `true` | Đồng bộ ngay tới `actionControls.setAuto(autoMain)` và nhãn nút `Auto` trên HUD combat (giữ manual override khi chạm/giữ chuột). |
| 3 | Âm lượng tổng (`0–100%`) | `masterVolume` | `0.8` | Tính lại `effectiveMusicGain` cho `AdaptiveMusic.setVolume` và `masterVolume * sfxVolume` cho `DungeonP2Audio.setVolume`. |
| 4 | Âm lượng nhạc nền (`0–100%`) | `musicVolume` | `0.45` | Tính lại `effectiveMusicGain` cho `AdaptiveMusic.setVolume`. |
| 5 | Âm lượng hiệu ứng (`0–100%`) | `sfxVolume` | `0.8` | Tính lại `masterVolume * sfxVolume` cho `DungeonP2Audio.setVolume`. |
| 6 | Tắt toàn bộ âm thanh | `muted` | `false` | Gọi `AdaptiveMusic.setVolume(muted ? 0 : effectiveMusicGain)` và `DungeonP2Audio.setMuted(muted)`. |
| 7 | Giảm rung camera | `reduceCameraShake` | `false` | Đặt hệ số rung camera `shakeScale = reduceCameraShake ? 0 : 1`. Khi `true`, **tắt hoàn toàn rung màn hình / camera impulse** trong dungeon; **vẫn giữ nguyên** hit-flash, số sát thương, VFX skill và telegraph cảnh báo đòn Boss/quái. |
| 8 | Xem lại hướng dẫn | `tutorialDismissed` | `false` | Bấm nút đặt `tutorialDismissed: false`, reset state phiên của `dungeonTutorial.ts` để Nhóm 1 hiện lại khi vào/tiếp tục node; hiển thị phản hồi đã đặt lại hướng dẫn. |

### 3.3 Ma trận Lifecycle Màn hình, Input Flushing, Blur & Fresh-press (C02, C25)

**Ma trận trạng thái toàn hành trình:**

| Màn hình / Trạng thái | Simulation Combat | AdaptiveMusic | DungeonP2Audio | Input (`actionControls` / Pointer) | Rời màn / Chuyển tiếp hợp lệ |
| --- | --- | --- | --- | --- | --- |
| `menu` / `unlock` | Không chạy | `'silent'` (frozen) | `silence()` | Không chạy `playing` | Vào `settings`, `unlock`, `prep` (hoặc Continue vào `inNode`/`postBossPending`/`postBossTree`). |
| `settings` (từ Menu hoặc Pause) | Dừng / không chạy | Từ Menu: `'silent'`; từ Pause: giữ frozen | `silence()` | Overlay chặn pointer (`data-input-block`); lưu cài đặt tức thì | Đóng về `menu` hoặc `pause` (không nhảy thẳng về `combat` nếu đang từ `pause`). |
| `tree` (`prep` / `postBossTree`) | Không chạy | `'silent'` | `silence()` | UI cây + chọn node / `buildEditor` | Confirm node (`inNode`), mở `buildEditor`, hoặc `abandon` (`summary`). |
| `combat` (`inNode`, `playing`) | Chạy `60 Hz` (trừ lúc freeze transform `1.4s` hoặc `bossDeathHold` `1.15s`) | `'early'`/`'tension'`/`'anomaly'`/`'boss'`/`'enraged'`, `frozen = false`, `setDucked(false)` | Active (tối đa 8 voice) | `setPlaying(true)` | Mở `draft`, `buildEditor`, `map`, `pause`, hoặc settle outcome (`bossReward` / `summary`). |
| `draft` (giữa map) | Đóng băng (`playing = false`), CD/HoT dừng | **Giữ transport** (`frozen = false`), **`setDucked(true)` `-3 dB`** | `silence()` | `setPlaying(false)` + `flushInput()`, chặn click-through | Chọn 1 offer hoặc đóng panel → quay lại `combat` với **fresh-press** + `setDucked(false)`. |
| `buildEditor` (trong trận hoặc từ tree) | Trong trận: đóng băng; ngoài trận: không chạy | Trong trận: **giữ transport**, **`setDucked(true)` `-3 dB`**; ngoài trận: `'silent'` | `silence()` | `setPlaying(false)` + `flushInput()`, chặn click-through | Đóng → quay lại `combat` (fresh-press + `setDucked(false)`) hoặc `tree`. |
| `pause` (nhấn nút Dừng / `Esc` / `blur` / `hidden`) | Đóng băng (`dtBank = 0`, `dropDelta = true`) | **Freeze transport** (`update(state, true)`), giữ `position` bar | `silence()` | `setPlaying(false)` + `flushInput()`, chặn click-through | Chỉ quay lại `combat` khi bấm **Continue** (fresh-press), hoặc mở `settings`/`build`/`map`, hoặc rời map về Menu theo luật K-X. |
| `bossReward` (`postBossPending`) | Không chạy | `'silent'` | `silence()` | Overlay reward chặn pointer, idempotent `claimId` | Chọn reward → `buildEditor` → `postBossTree`. |
| `summary` (`finalVictory` / `defeat` / `abandoned`) | Terminal | `finalVictory` → `'victory'`, `defeat` → `'defeat'` (1 lần), `abandoned` → `'silent'` | `silence()` | UI terminal | Bấm `New Expedition` / `Main Menu` (`AdaptiveMusic.reset()`). |
| `corrupt` | Không chạy | `'silent'` | `silence()` | UI khôi phục backup/reset | Reset profile dungeon (`cursebreak.dungeon.profile.v1`), không chạm save Arena cũ. |

**Quy tắc bắt buộc khi mất focus (`window.blur`, `document.visibilitychange`, `pagehide`, `resize`) và chống click-through:**

1. **`window.blur` và `document.visibilitychange` (`document.hidden === true`):**
   - Nếu đang ở `combat` (`overlayMode === 'combat' && phase === 'playing' && !bossDeathHold`): lập tức chuyển sang `paused` (gắn cờ lý do `'blur'`), gọi `actionControls.setPlaying(false)` → [`DungeonActionInput.flush()`](../../../../src/game/dungeon/actionInput.ts#L96) xóa sạch `pointers`, `keys`, `keyPreviews`, `pending`, `dash`, `flask`, `cursor` và buffer simulation; dừng auto-fire main; đặt `dtBank = 0`, `dropDelta = true`; gọi `adaptiveMusic.update(state, true)` và `p2Audio.silence()`.
   - Lưu ý vi mô giống [`actionInput.ts`](../../../../src/game/dungeon/actionInput.ts#L71-L76): với `window.blur`, kiểm tra `queueMicrotask(() => { if (!document.hasFocus()) ... })` và `event.target === window` để chạm hợp lệ trong trang không kích nhầm pause.
   - Nếu đang ở `bossDeathHold` (`1,15s`) khi tab ẩn: `AdaptiveMusic` tự freeze qua listener `visibilitychange`, `p2Audio.silence()` tắt tiếng, không đánh mất quá trình settle khi quay lại.
2. **Quay lại tab (`focus` / `visibilitychange` khi `!document.hidden`):**
   - **Không bao giờ tự resume về `playing`**. Giữ màn `paused` kèm dòng nhắc mất focus (`p6PauseBlurNotice`).
   - Chạm/click vào vùng canvas hoặc giữ phím cũ **không** đóng Pause và **không** tung skill; chỉ nút **Continue / Tiếp tục** mới được resume sau một thao tác nhấn mới (**fresh-press**).
3. **Thay đổi kích thước (`resize` đột ngột / xoay portrait ↔ landscape):**
   - Gọi `actionControls.flushInput()`, reset `aimPoint = null`, `dtBank = 0`, `dropDelta = true`, cập nhật `WorldCamera.resize(...)` và `actionControls.layout(...)` để không kẹt joystick/phím đang giữ.
4. **Chặn click-through & Fresh-press sau khi đóng bất kỳ overlay nào (`Pause`, `Settings`, `Draft`, `BuildEditor`, `Map`, `Tutorial Skip`):**
   - Mọi phần tử overlay phải có `data-input-block=""` và chặn lan truyền pointerdown/click xuống `root` canvas.
   - Khi đóng overlay để quay về `playing`, duy trì cơ chế `closingOverlayPending` / bỏ qua pointer đang giữ từ cú bấm nút đóng: gesture `move`/`main`/`sub1`/`sub2`/`dash`/`flask` chỉ được kích hoạt khi có một `pointerdown` hoặc `keydown` **mới** phát sinh sau thời điểm `playing` đã bật.

### 3.4 Danh sách đầy đủ i18n keys mới (`vi` / `en`)

Mọi chuỗi hiển thị của Settings, Pause, Blur notice và Tutorial 3 nhóm bắt buộc tra cứu qua `t(key)` / `tf(key, vars)` trong [`src/i18n.ts`](../../../../src/i18n.ts), **không hardcode**:

| Key | Tiếng Việt (`vi`) | Tiếng Anh (`en`) | Ngữ cảnh dùng |
| --- | --- | --- | --- |
| `p6SettingsTitle` | `Cài đặt` | `Settings` | Tiêu đề panel Settings (Menu & Pause) |
| `p6SettingsSubtitle` | `Âm thanh, điều khiển và hiển thị` | `Audio, controls & display` | Phụ đề Settings |
| `p6SettingLocale` | `Ngôn ngữ` | `Language` | Chọn `VI` / `EN` |
| `p6SettingAutoMain` | `Tự đánh kỹ năng chính` | `Auto-cast main skill` | Toggle `autoMain` |
| `p6SettingMasterVol` | `Âm lượng tổng` | `Master volume` | Slider/step `masterVolume` |
| `p6SettingMusicVol` | `Nhạc nền` | `Music volume` | Slider/step `musicVolume` |
| `p6SettingSfxVol` | `Hiệu ứng (SFX)` | `Sound effects (SFX)` | Slider/step `sfxVolume` |
| `p6SettingMuted` | `Tắt toàn bộ âm thanh` | `Mute all audio` | Toggle `muted` |
| `p6SettingReduceShake` | `Giảm rung camera` | `Reduce camera shake` | Toggle `reduceCameraShake` |
| `p6SettingReplayTutorial` | `Xem lại hướng dẫn` | `Replay tutorial` | Nút đặt `tutorialDismissed = false` |
| `p6SettingTutorialResetDone` | `Đã bật lại hướng dẫn từ Nhóm 1.` | `Tutorial reset to Group 1.` | Phản hồi khi nhấn Xem lại hướng dẫn |
| `p6SettingBack` | `Quay lại` | `Back` | Đóng Settings về Menu hoặc Pause |
| `p6On` | `Bật` | `On` | Trạng thái toggle ON |
| `p6Off` | `Tắt` | `Off` | Trạng thái toggle OFF |
| `p6PauseTitle` | `Tạm dừng` | `Paused` | Tiêu đề Pause Overlay |
| `p6PauseBlurNotice` | `Đã tự tạm dừng khi rời cửa sổ. Nhấn Tiếp tục để chơi tiếp.` | `Auto-paused on focus loss. Press Continue to resume.` | Hiện khi pause do `blur` / ẩn tab |
| `p6PauseContinue` | `Tiếp tục` | `Continue` | Nút resume fresh-press |
| `p6PauseSettings` | `Cài đặt` | `Settings` | Mở Settings ngay trong Pause |
| `p6PauseBuild` | `Kỹ năng & Trang bị` | `Skills & Build` | Mở Build (read-only hoặc theo cửa sổ K-X) |
| `p6PauseMap` | `Bản đồ` | `Map` | Mở bản đồ minimap |
| `p6PauseAbandon` | `Rời về Menu` | `Return to Menu` | Thoát node dở về Menu (không giữ kill giữa map theo K-X) |
| `p6PauseAbandonHint` | `Tiến độ giữa bản đồ hiện tại sẽ không được giữ.` | `Mid-node progress will not be saved.` | Ghi chú rõ cạnh nút rời về Menu |
| `p6TutStepLabel` | `Hướng dẫn {step}/3` | `Guide {step}/3` | Nhãn bước trên Tutorial Banner |
| `p6TutSkip` | `Bỏ qua` | `Skip` | Nút Skip (tối thiểu `44×44 CSS px`) |
| `p6TutGroup1Title` | `Di chuyển & Lướt (Dash)` | `Move & Dash` | Tiêu đề Nhóm 1 |
| `p6TutGroup1Touch` | `Kéo cần trái để di chuyển. Nhấn nút Lướt để né đòn và vượt nguy hiểm.` | `Drag the left stick to move. Tap Dash to evade attacks.` | Nội dung Nhóm 1 trên touch |
| `p6TutGroup1Desktop` | `Dùng WASD để di chuyển và Space để Lướt né đòn.` | `Use WASD to move and Space to Dash.` | Nội dung Nhóm 1 trên desktop |
| `p6TutGroup2Title` | `Kỹ năng chính & 2 kỹ năng phụ` | `Main & Auxiliary Skills` | Tiêu đề Nhóm 2 |
| `p6TutGroup2Touch` | `Kỹ năng chính tự đánh theo mục tiêu gần (có thể bật/tắt Auto hoặc giữ vùng ngắm). Dùng 2 nút Phụ để tung chiêu thủ công.` | `Main skill auto-fires at nearby foes (toggle Auto or drag aim). Use the 2 Aux buttons manually.` | Nội dung Nhóm 2 trên touch |
| `p6TutGroup2Desktop` | `Kỹ năng chính tự đánh (giữ Chuột trái để ngắm thủ công hoặc tắt Auto). Nhấn Q / E để dùng 2 kỹ năng phụ.` | `Main skill auto-fires (hold Left Click to manual aim or toggle Auto). Press Q / E for Aux skills.` | Nội dung Nhóm 2 trên desktop |
| `p6TutGroup3Title` | `Bình máu, Thưởng & Cây lộ trình` | `Flask, Draft & Expedition Tree` | Tiêu đề Nhóm 3 |
| `p6TutGroup3Body` | `Hạ quái nạp điểm cho Bình hồi máu. Thu thập Thưởng giữa bản đồ và nâng cấp, ghép Hỗ trợ trên Cây lộ trình sau Boss.` | `Defeat foes to charge your Healing Flask. Claim mid-map Drafts and customize your Build on the Tree after Bosses.` | Nội dung Nhóm 3 |

## 4. Giao diện Settings, Pause & Tutorial Hint — Target DR-P6-UI-T01 (CHỐT — DR-P6-CONCEPT-01 rev1 ACCEPTED · đóng G-P6-03)

- **Target đã duyệt:** `DR-P6-UI-T01` rev1 ([README.md](../references/DR-P6-CONCEPT-01/rev1/README.md), [manifest.json](../references/DR-P6-CONCEPT-01/rev1/manifest.json), [APPROVAL_R1.json](../references/DR-P6-CONCEPT-01/rev1/APPROVAL_R1.json) — **USER VISUAL APPROVAL**, quote `"ok duyệt 01"`, 2026-11-28).
- **Phạm vi UI đã chốt:**
  1. **Settings Panel** dùng chung cho Menu (`DungeonExpeditionUi`) và Pause (`DungeonP3Panel`): đủ 8 điều khiển R10 (Ngôn ngữ `VI`/`EN`, Tự đánh Chính, âm lượng Tổng/Nhạc/SFX kèm cặp nút bước `−`/`+` `44×44 CSS px`, Tắt toàn bộ âm, Giảm rung camera, Xem lại hướng dẫn), lưới 1 cột (`320`/`390`) và 2 cột (`844×390`, `1440`).
  2. **Pause Overlay** trong combat dungeon: chặn click-through (`data-input-block`), banner lý do blur-pause (`p6PauseBlurNotice`), nút `Tiếp tục` chính (`≥ 44×44 CSS px`), `Cài đặt`, `Kỹ năng & Trang bị`, `Bản đồ` và `Rời về Menu` (kèm ghi chú không mất tiến độ node đã clear, không giữ kill giữa map).
  3. **Tutorial Hint Banner:** đặt tại lane trên dưới top-HUD (`top: 112px` portrait hẹp, `top: 64px` landscape `844×390`, `top: 66px` tablet/desktop), có chỉ báo `1/3 · 2/3 · 3/3` và nút `Bỏ qua / Skip` `≥ 44×44 CSS px`, chừa trống hoàn toàn Player trung tâm, cue telegraph và 4 góc HUD ở cả ngữ cảnh `touch` và `desktop`.
  4. **Khắc phục tồn đọng P5 (`320px`):** tăng `padding-top: 14px` cho `.p5-tree-node` và đặt `.p5-n-state` tại `top: -8px` để tạo khoảng hở `8,1 px` giữa badge `MỞ` và chữ đầu tên Boss trên hàng D1 (ghi nhận tại [DR-P5-VERIFY-01](../../evidence/DR-P5-VERIFY-01/README.md)).
- **Ràng buộc R11/R12 đã kiểm tự động trên 11 PNG mockup:** kế thừa palette Fractured Geometry của `DR-P5-UI-T01` và `dungeonP3.css`, `0` tràn ngang (`overflowX = false`) trên `320/390/844/768×1024/1440` (`vi`/`en` & thang xám), `100%` control `≥ 44×44 CSS px`, `0` giao cắt Player/HUD/CUE.

## 5. Device, Viewport, Input Responsiveness & Crowd Performance Protocol (CHỐT — DR-P6-SPEC-02, rev3 · đóng G-P6-04)

### 5.1 Ma trận 6 Viewport, 4 Góc & Resize (C30 / R12)

Toàn bộ giao diện ngoài trận (`Menu`, `Unlock`, `Tree`, `Node Preview`, `Settings`, `Summary`, `Corrupt`) và giao diện trong trận (`HUD`, `Pause`, `Draft`, `BuildEditor`, `Map`, `Tutorial Banner`) bắt buộc kiểm tra trên **đủ 6 viewport chuẩn**:

| ID | Kích thước (CSS px) | Nhóm thiết bị / Chế độ | Ngữ cảnh input mặc định | Tiêu chí bắt buộc |
| --- | --- | --- | --- | --- |
| `VP-01` | `320×568` | Mobile nhỏ dọc (portrait) | Touch (`hasTouch: true`) | `overflowX === false`, nút/vùng chạm `≥ 44×44 CSS px`, safe area `env(safe-area-inset-*)`, không chồng chữ (`MỞ` ở Tree tách rõ khỏi tên Boss), trục ngắn vùng chơi `≥ 16D`. |
| `VP-02` | `390×844` | Mobile chuẩn dọc (portrait) | Touch (`hasTouch: true`) | Như trên; Tutorial Banner và cụm joystick/aim/2 phụ/Dash/Flask không che Player ở trung tâm lẫn 4 góc. |
| `VP-03` | `844×390` | Mobile ngang (landscape) | Touch (`hasTouch: true`) | Layout `landscape` tách lane trái/phải (`fixtureLanes` ở [`camera.ts`](../../../../src/game/dungeon/camera.ts#L6)), `overflowX === false`, không cắt nút ở đáy/biên, trục ngắn dọc `play.height / zoom / Q ≥ 16D`. |
| `VP-04` | `768×1024` | Tablet dọc (portrait) | Touch / Hybrid | Đọc rõ toàn bộ minimap/HUD/Tree, các vùng chạm `≥ 44×44 CSS px`, camera trục ngắn `≥ 16D`. |
| `VP-05` | `1440×1000` | Desktop chuẩn | Keyboard + Mouse | Lane HUD không đè lên playRect; nhãn phím tắt `WASD / Space / Q / E / F / LMB` hiển thị đầy đủ; 4 góc sạch. |
| `VP-06` | `1920×1080` | Desktop Full HD | Keyboard + Mouse | `playRect` mở rộng cân đối, **không** tăng tầm cast/auto-target vượt `7D` (giữ parity tuyệt đối với mobile), camera trục ngắn `≥ 16D`. |

**Quy chuẩn kiểm 4 góc, safe area & resize:**
- **Kiểm 4 góc (`NW`, `NE`, `SW`, `SE`) & biên cửa Boss:** đưa Player áp sát từng góc playfield và ngưỡng cửa Boss trên ít nhất `320×568`, `390×844`, `844×390` và `1440×1000`; xác nhận sprite Player, vòng chỉ báo mục tiêu và telegraph quái/Boss **không bị che** bởi `header`, `hud`, `map`, cụm nút điều khiển hay `Tutorial Banner`.
- **Safe area (`env(safe-area-inset-*)`):** tính thông qua probe `.dungeon-inset-probe` và truyền `Insets` vào `fixtureLanes(width, height, touch, insets)` và `DungeonActionInput` để tránh tai thỏ/thanh cử chỉ hệ điều hành.
- **Resize / xoay màn hình đột ngột (`390×844 ↔ 844×390`, `1440×1000 ↔ 768×1024`):** kích hoạt `flushInput()`, đặt `aimPoint = null`, `dtBank = 0`, `dropDelta = true`, cập nhật `WorldCamera.resize(...)` và layout HUD trong cùng chu kỳ frame; không còn joystick/phím kẹt sau khi xoay.
- **Mức đạt vùng chạm & tràn ngang:** mọi phần tử tương tác trên touch/mobile (`button`, slider/step, nút `Skip`, node Tree, ô Build) có bounding box tối thiểu **`44×44 CSS px`** (`getBoundingClientRect()`); `document.documentElement.scrollWidth <= window.innerWidth` (`overflowX === false`) trên cả `vi` và `en`.

### 5.2 Protocol đo Input Responsiveness & Parity (C30 / R12)

1. **Ngưỡng Input → Simulation Admission (`≤ 2` tick = `33,3 ms` ở `60 Hz`):**
   - Áp dụng cho mọi thao tác điều khiển tức thì (`move`, `dash`, `flask`, `sub1`, `sub2`, manual `aim`/toggle `auto`) khi đang ở `phase === 'playing'` và ngoài `bossDeathHold`/transform freeze, **không tính thời gian windup chủ đích** của skill hay hồi chiêu đang khóa.
   - Cách kiểm: bộ đo gắn `inputSeq` + `enqueueTick` ngay tại callback nhận event của `DungeonActionInput` (`pointerdown` / `keydown` / `pointermove`), đối chiếu với `simTick` đầu tiên `DungeonActions.step()` / `DungeonP2Run.step()` tiếp nhận lệnh đó; khẳng định `simTick - enqueueTick <= 2` ở `100%` mẫu hợp lệ trên cả headless harness và browser live.
2. **Ngưỡng Event → Visual Feedback (`p95 ≤ 80 ms` trên browser live):**
   - Phương pháp đo chuẩn: gắn đồng hồ `performance.now()` (`t0`) ngay trong listener capture tại `root`/`window` cho `pointerdown` / `keydown` hợp lệ; ghi `t1 = performance.now()` trong `requestAnimationFrame` đầu tiên sau khi frame render/HUD đã phản ánh thay đổi trạng thái tương ứng (bắt đầu dash pose/vệt di chuyển, kích hoạt skill preview/cooldown/VFX, cập nhật HUD/flask/button active).
   - Mẫu tối thiểu: `≥ 40` thao tác hỗn hợp (`move`, `dash`, `sub1`, `sub2`, `flask`, manual `LMB/touch aim`) trong cả cảnh thường (`30–60` quái) và cảnh đông (`80` quái) ở cả nhánh Touch (emulated `hasTouch: true`) và Keyboard–Mouse (`hasTouch: false`).
   - Điều kiện đạt: `p95(t1 - t0) <= 80 ms` cho cả nhánh Touch và Desktop.
3. **Parity Mobile Touch vs Desktop Keyboard–Mouse:**
   - Hai nền tảng dùng chung 100% logic mô phỏng (`WorldSession`, `DungeonActions`, `DungeonPackAI`, `DungeonDamageResolver`, `Boss`, RNG seed, damage, cooldown, i-frame `0,65s`, Dash `0,18s`, phạm vi cast `7D`).
   - Khác biệt duy nhất được phép nằm ở layout HUD (`p3-touch` vs desktop keys) và input assistance đã duyệt (touch virtual joystick, nút `Cancel` aim, auto-aim toggle); **tuyệt đối không** thay đổi tốc độ quái, damage, HP, thời gian cue hay thưởng thêm tài nguyên theo thiết bị.

### 5.3 Protocol Crowd Readability, Benchmark 60s & Luật Tối Ưu An Toàn (C31 / R12)

1. **Ba mức tải chuẩn & cấu hình scene đo (`60 s` / `3.600` tick ở `60 Hz`):**
   - Đo riêng từng mức trên Chrome live (chụp thêm frame time series + snapshot render thật) **và** chạy harness mô phỏng `3.600` tick headless; không suy số FPS từ ảnh fixture tĩnh hay lúc pause:
     - **Mức Thường (`30–60` quái):** `30–60` quái đang giao chiến trong vùng nhìn thấy (gồm Grunt, Archer, Volatile, Bulwark + thủ lĩnh `blue`/`amber` có affix active/passive + hiệu ứng player chain/multishot).
     - **Mức Đông (`80` quái):** `80` quái hoạt động đồng thời quanh vùng giao chiến (gồm ít nhất `2` thủ lĩnh có affix `gai bắn` / `dấu ấn chậm nổ` / `dây cản`).
     - **Mức Stress (`120` quái):** `120` quái hoạt động đồng thời (cộng cả trường hợp Boss + 5 adds + VFX pha 2 ở bài kiểm đọc trận Boss).
2. **Mục tiêu hiệu năng & đọc trận:**
   - **Hiệu năng:** `avg FPS ≥ 55` và `p95 frame time ≤ 25 ms` trong cửa sổ `60 s` trên cấu hình đại diện được đo; ghi tách riêng cả 3 mức (`30–60`, `80`, `120`) cùng `max frame drop / worst frame time`. Nếu trên máy CI/headless có giới hạn phần cứng riêng, báo cáo rõ thông số cấu hình đo và đánh dấu rõ ràng với máy thật.
   - **Đọc trận & Thang xám (`Grayscale Readability`):** ở cả mức `80` và `120` quái, chuyển viewport sang grayscale (chụp trực tiếp renderer thật) để kiểm chứng: silhouette Player, đạn bay, vùng cue/telegraph quái & Boss, marker `blue`/`amber` và đường né vẫn phân tách rõ độ sáng, **không** bị lẫn vào nền sàn hay số sát thương.
3. **Audit điểm nóng & Luật tối ưu an toàn cho `DR-P6-CODE-03`:**
   - Các điểm nóng đã kiểm từ source hiện hành cần ưu tiên tối ưu ở `CODE-03`:
     - [`packAi.ts`](../../../../src/game/dungeon/packAi.ts): `neighbourhood()` đang cấp phát `Map<string, ...>` + chuỗi key `${x},${y}` và closure/array mới mỗi tick (`step()`) cũng như `moved`/`due`/`contenders`/`started`/`special`/`roles` và `defenseFor()` array spread.
     - [`p2View.ts`](../../../../src/game/dungeon/p2View.ts): `render()` cấp phát `new Set()` mỗi frame, duyệt toàn bộ `encounter.actors.values()`, và `destroy()`/`add.image()` sprite khi actor ra/vào vùng nhìn thay vì sprite pool tái dùng + culling theo bucket/vùng.
     - [`p2HitView.ts`](../../../../src/game/dungeon/p2HitView.ts): `render()` cấp phát `placementOffsets.map(...)`, `[...hits].filter(...)` và box objects mỗi frame.
     - [`p4BossVfxView.ts`](../../../../src/game/dungeon/p4BossVfxView.ts) & [`session.ts`](../../../../src/game/dungeon/session.ts) & HUD DOM (`dungeonExpeditionFixture.ts` / `dungeonActionFixture.ts`): giữ 2 layer Graphics tái dùng, dirty-check DOM trước khi ghi `textContent`/`style`/`progress` để tránh reflow/repaint ở 60 FPS.
   - **Kỹ thuật ĐƯỢC PHÉP ở `CODE-03`:**
     - Tái dùng buffer/array/object/Map/Set đã cấp phát sẵn; dùng spatial grid khóa số nguyên (`(cx << 16) ^ cy` hoặc flat array) thay cho chuỗi template `${x},${y}`.
     - Sprite pool cho quái/overlay trong `p2View.ts` (ẩn `setVisible(false)` khi ra khỏi `near(viewport, ...)` thay vì `destroy()`/`add.image()` liên tục).
     - Culling/early-out render ngoài `camera.visibleRect + margin`; giảm mật độ/độ dài particle hoặc decoration trang trí phụ không mang thông tin sát thương khi tải cao; dirty-check ghi DOM HUD.
   - **ĐIỀU CẤM TUYỆT ĐỐI:**
     - **Mọi tối ưu simulation phải giữ kết quả mô phỏng bit-identical** (SHA-256 của trace/state digest cuối `3.600` tick trước và sau tối ưu trên cùng `seed` và chuỗi input phải khớp 100%).
     - **Cấm** xóa bớt quái, giảm mật độ pack/hộ tống, hạ budget slot AI (`6 melee / 4 ranged / 2 special`), rút ngắn/ẩn telegraph/threat cue, ẩn đạn nguy hiểm của quái/Boss, hoặc thay đổi sát thương/timing/AI theo thiết bị.

### 5.4 Danh sách Thiết bị Đại diện & Ranh giới `NOT CHECKED`

Để minh bạch tuyệt đối giữa kiểm thử tự động và nghiệm thu trên phần cứng thật (R12 / Quy chuẩn nền tảng chung), mọi báo cáo kiểm chứng (`VERIFY-01`, `HANDOFF.md`) phải tách riêng 2 tầng sau:

| Tầng | Thiết bị / Môi trường | Phạm vi kiểm được | Trạng thái sau `VERIFY-01` |
| --- | --- | --- | --- |
| **Tầng A — Tự động (Automated)** | Desktop Chromium / HeadlessChrome (có WebGL/SwiftShader hoặc GPU host) | Capture 6 viewports (`VP-01..VP-06`), kiểm 4 góc & resize, đo `overflowX`/`44px`, benchmark headless `3.600` ticks bit-identical, đo Chrome live `input → sim` & `event → frame p95` và FPS `30–60 / 80 / 120` trong điều kiện host đo (cả Touch emulation lẫn Desktop). | Chạy và báo cáo số đo thật ở `VERIFY-01` (ghi rõ GPU/CPU host). |
| **Tầng B — Thiết bị thật (Physical Devices)** | 1) **Mobile Android** (Chrome Android, màn ~`390×844` dọc & `844×390` ngang)<br>2) **Mobile iOS** (iOS Safari, màn ~`390×844` / `320×568`, kiểm safe area & WebAudio unlock)<br>3) **Tablet** (iPadOS Safari hoặc Android Tablet `~768×1024`)<br>4) **Desktop chuột–phím thật** (`1440×1000` / `1920×1080`, Chrome/Edge, kiểm cảm giác combat & audio thật) | Cảm giác ngón tay thực tế, thermal/FPS trên GPU di động thật, loa/tai nghe thật, chạm đa ngón thực tế (di chuyển joystick + nhấn nút Phụ/Dash đồng thời) và độ trễ cảm nhận. | Bắt buộc giữ nhãn **`NOT CHECKED`** cho mọi thiết bị thật chưa được user playtest; tuyệt đối không suy từ Tầng A thành đã đạt thiết bị thật. |

## 6. Full-Run 9-Node Acceptance, Power Feel Observation & Production Entry Boundary (CHỐT — DR-P6-SPEC-02, rev3 · đóng G-P6-05)

### 6.1 Ma trận Kiểm chứng Full-Run 9 Node & Recovery Edge Cases (C32)

`DR-P6-VERIFY-01` phải chứng minh chuỗi hành trình dungeon 9 nấc (`D1..D9`) chạy thông suốt từ `Menu` đến `Summary` cùng toàn bộ ca gián đoạn/khôi phục sau:

| Mã | Kịch bản bắt buộc | Điều kiện & hành vi kỳ vọng |
| --- | --- | --- |
| `FR-01` | Hành trình 9 node hoàn chỉnh (`D1..D8` → `D9 Abyss Regent`) | `D1..D8` không lặp cùng Boss thường ở 2 node kề nhau; `D9` gặp Abyss Regent 2 pha (transform freeze `1,4s`, adds `75/50/25%`, death hold `1,15s`); mỗi node đủ 2 draft (`D1..D8`) / 1 draft (`D9`), Boss gate mở ở `≥ 75%` kill-weight và `draftPending === false`. |
| `FR-02` | Reload giữa node đang đi (`inNode`, đã giết quái / mất máu / mở draft giữa map) | Tải lại đúng `entrySnapshot` đầu node hiện tại (`seed`, `modifiers`, `build`, `powerRating`, `adaptiveScale`), đầy HP/Flask charge; **không** giữ kill hay material tạm của lần dở trước. |
| `FR-03` | Reload tại màn nhận thưởng Boss (`postBossPending`) | Mở lại đúng `pendingBossReward` (`offers` và `claimId` bất biến), **không** bank điểm meta lần 2; chọn xong mới sang `postBossTree`. |
| `FR-04` | Thất bại (`defeat`, gồm cả đồng tick Player & Boss cùng chết) | Chuyển thẳng `defeat` (terminal), **không** bank điểm Boss của node chết, giữ 100% meta đã bank từ các Boss trước; reload không hồi sinh hay undo defeat. |
| `FR-05` | Chủ động kết thúc (`abandoned`) tại `postBossTree` | Chuyển `abandoned` (terminal), giữ 100% điểm meta đã bank, kết thúc lượt sạch về Menu. |
| `FR-06` | Chiến thắng trọn cây (`finalVictory` tại `D9`) | Bank điểm D9 + bonus thắng toàn cây (`ceil` từng khoản theo Ascension), nâng `maxUnlockedAscension` (nếu đang ở cấp cao nhất và `< 4`), sting Victory phát đúng 1 lần, summary về Menu mở khóa Ascension kế & mua unlock được. |
| `FR-07` | Lỗi ghi storage (`storage-write-failed`) | Giữ nguyên màn hiện tại, không mất trạng thái/reward đã tính, hiện nút **"Thử lưu lại"** (`retryCommit()`), thử lại thành công mới chuyển tiếp. |
| `FR-08` | Dữ liệu profile hỏng (`corrupt`) | Lưu nguyên văn bản hỏng vào `cursebreak.dungeon.profile.corrupt.v1` tối đa 1 lần, hiện màn xác nhận **"Đặt lại hồ sơ hầm ngục"**, reset sạch khi bấm. |
| `FR-09` | Cách ly save Arena cũ | Toàn bộ lượt chạy DR-P6 **không đọc, không ghi, không xóa** `cursebreak.save.v1` và `cursebreak.pending.v2`; snapshot storage trước/sau lượt dungeon cho 2 key này giống hệt nhau. |

### 6.2 Kịch bản Quan sát Cảm giác Build Yếu vs Build Mạnh (C21 / R09)

Ba kịch bản dưới đây dùng để quan sát tương quan sức mạnh và cảm giác clear/Boss theo R09 & K-X §4.3 (`computeAdaptivePowerScale`), **tuyệt đối không biến các khoảng thời gian tham chiếu thành đồng hồ đếm ngược, điều kiện thua, hay ép mọi build cùng DPS/winrate**:

| Kịch bản | Cấu hình test | Mục tiêu quan sát định lượng | Chỉ dấu tham chiếu mềm (R09) |
| --- | --- | --- | --- |
| **C21-A · Build tiêu chuẩn A0** | Catalog khởi đầu (`A1`/`A2`, 1–2 phụ, 3–4 support hợp chuẩn), đường mod cân bằng tại `D1`, `D5`, `D8` | Đo thời gian clear 1 bầy fodder đại diện (số hit/giây) và thời gian hạ Boss thường. | Fodder: ~1–2 hit lớn hoặc 1 nhịp beam ngắn; Boss thường: ~15–35 s. |
| **C21-B · Build yếu / Route bất lợi** | Chọn starter bất lợi + nâng ô chậm (ô Lv1–2, support có tradeoff bất lợi không bù, đi qua nhánh có `D01` tăng HP quái + `D02` tăng damage quái) tại `D4`/`D7` | Xác nhận build yếu vẫn có cửa né & cơ hội thắng bằng kỹ năng đọc cue (không chạm ngưỡng bất khả thi), `adaptiveScale` giữ `1.00` (không phạt build yếu). | Thời gian dài hơn chuẩn A0 nhưng không gãy cửa né; `computeAdaptivePowerScale` trả `{ monsterHp: 1, bossHp: 1, damage: 1 }`. |
| **C21-C · Build late-game đầu tư mạnh** | Full unlock `9/9`, 3 ô Lv4–5 có support cộng hưởng cao + nhiều node buff `B01`/`B02`/`B09` tại `D8`/`D9 Abyss Regent` | Xác nhận `computeCombatPower` & `computeAdaptivePowerScale` kích hoạt đúng cap K-X §4.3 (`monsterHp <= 1.65`, `bossHp <= 1.85`, `damage <= 1.30`) và **không đổi tốc độ/cue/số đạn Boss**; đo thời gian hạ Boss thường & Final. | Không làm tan chảy Boss trong vài giây vô nghĩa; Final `D9` tham chiếu ~35–80 s; báo cáo kết quả cho user playtest đánh giá cảm nhận. |

### 6.3 Production Entry Boundary & Tương thích Tuyến Playtest (C24 / C32)

Quy định định tuyến trong [`src/entry.ts`](../../../../src/entry.ts):
1. **Tuyến mới cho DR-P6 (`?playtest=dungeon-p6`):**
   - Bổ sung nhánh `playtest === 'dungeon-p6'` gọi `mountDungeonExpeditionFixture(root, ..., { experienceP6: true })` (hoặc cấu hình bật trọn vẹn bộ tính năng DR-P6: `dungeonMusic.ts` + `AdaptiveMusic.setDucked`, `DungeonP2Audio` mix, `dungeonTutorial.ts` 3 nhóm + Skip, Settings Menu & Pause đầy đủ 8 điều khiển, blur/visibility auto-pause + fresh-press, tối ưu crowd `CODE-03`).
   - Giữ nguyên tuyến `?playtest=dungeon-p5` (hoạt động đầy đủ flow P5, không hồi quy) và giữ nguyên các tuyến `?playtest=dungeon-p1`, `dungeon-p2`, `dungeon-p3`, `dungeon-p4`.
2. **Bảo vệ Entry Mặc định `src/main.ts` (Arena cũ):**
   - Khi mở URL gốc **không có** tham số `?playtest=...`, [`src/entry.ts`](../../../../src/entry.ts) **bắt buộc** tiếp tục nạp `import('./main')` (Arena cũ).
   - **Không** tự chuyển entry mặc định từ Arena sang Dungeon trong phạm vi DR-P6. Việc đổi `src/entry.ts` mặc định sang Dungeon là quyết định phát hành riêng do user chốt bằng chỉ thị rõ ràng sau khi DR-P6 hoàn tất nghiệm thu.

### 6.4 Tách biệt 3 Kết quả Nghiệm thu Cuối Milestone (C32)

| Lớp nghiệm thu | Tiêu chí đạt | Quy tắc độc lập |
| --- | --- | --- |
| **1. Technical PASS** | `npm run typecheck`, `npm test`, `npm run build` đều PASS; full-run 9 node (`FR-01..FR-09`) PASS; 6 viewport + 4 góc + resize không overflow/che/nhỏ hơn `44px`; input `≤ 2` tick & `p95 ≤ 80 ms`; crowd `30–60 / 80 / 120` đạt `avg ≥ 55 FPS`, `p95 ≤ 25 ms`, simulation digest bit-identical; `main.ts` & save Arena nguyên vẹn. | Do Reviewer/QA & Orchestrator xác nhận qua lệnh và artifact đo tại `DR-P6-VERIFY-01`. **Không tự suy thành Visual Approval hay User Playtest.** |
| **2. Visual Approval** | Target `DR-P6-UI-T01` (mockup `DR-P6-CONCEPT-01`) được user duyệt **VÀ** ảnh chụp bản build tích hợp thật trên các viewport/thang xám khớp target được user chấp nhận. | Chỉ **user** có quyền cấp `USER VISUAL APPROVAL`. |
| **3. User Playtest Acceptance** | User trực tiếp chơi thử `?playtest=dungeon-p6` theo checklist bàn giao (gồm các mục thiết bị thật vốn đang ghi `NOT CHECKED`: cảm giác audio mix/duck, tutorial 3 nhóm, blur/pause, độ mượt cảnh đông, cảm nhận build yếu/mạnh C21). | Chỉ **user** có quyền cấp `USER PLAYTEST ACCEPTANCE`. |

## 7. Gap register chờ hoàn thiện trước lock DR-P6

| Gap ID | Phạm vi thiếu | Ticket xử lý | Điều kiện đóng trước `DR-P6_LOCK.json` |
| --- | --- | --- | --- |
| `G-P6-01` | Ngưỡng mapping clear progress / số quái aggro / Boss phase sang 7 track nhạc; hành vi menu/loading, duck `-3 dB`, freeze/hitstop và API `setVolume`/`setMuted` của `DungeonP2Audio`. | `DR-P6-SPEC-01` | **ĐÃ ĐÓNG (SPEC-01, rev2)** — chốt tại §2 và [8 vector U-01..U-08](../evidence/DR-P6-SPEC-01/README.md). |
| `G-P6-02` | State machine 3 nhóm hint Tutorial + Skip + `tutorialDismissed`, Settings live wiring (`reduceCameraShake`, volumes, locale, autoMain), lifecycle blur/visibility/fresh-press và bộ i18n keys `vi/en`. | `DR-P6-SPEC-01` | **ĐÃ ĐÓNG (SPEC-01, rev2)** — chốt tại §3 và [8 vector U-09..U-16](../evidence/DR-P6-SPEC-01/README.md). |
| `G-P6-03` | Thiết kế giao diện & mockup đa viewport (`vi`/`en`/thang xám) cho Settings Panel, Pause Overlay, Tutorial Banner và sửa nhãn `MỞ` 320px từ P5. | `DR-P6-CONCEPT-01` | **ĐÃ ĐÓNG (CONCEPT-01, rev1 ACCEPTED)** — [DR-P6-UI-T01](../references/DR-P6-CONCEPT-01/rev1/README.md) · [APPROVAL_R1.json](../references/DR-P6-CONCEPT-01/rev1/APPROVAL_R1.json) (`"ok duyệt 01"`, 2026-11-28). |
| `G-P6-04` | Protocol đo 6 viewport + 4 góc, protocol đo input `≤ 2 tick` / `p95 ≤ 80 ms`, benchmark 60s cho `30–60 / 80 / 120` quái, quy tắc tối ưu bit-identical và danh sách thiết bị đại diện. | `DR-P6-SPEC-02` | **ĐÃ ĐÓNG (SPEC-02, rev3)** — chốt tại §5 và [bằng chứng V-01..V-06](../evidence/DR-P6-SPEC-02/README.md). |
| `G-P6-05` | Bộ kịch bản cảm giác build yếu/mạnh (C21), chiến lược entry `?playtest=dungeon-p6` bảo vệ `main.ts`/save Arena, và ma trận nghiệm thu full-run 9 node. | `DR-P6-SPEC-02` | **ĐÃ ĐÓNG (SPEC-02, rev3)** — chốt tại §6 và [bằng chứng V-07..V-12](../evidence/DR-P6-SPEC-02/README.md). |
