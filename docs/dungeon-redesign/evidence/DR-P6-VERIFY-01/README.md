# DR-P6-VERIFY-01 — Kiểm chứng Full-Run, Đo Input/FPS/6-Viewport & Bàn giao Nghiệm thu

2026-11-28 · **Technical: PASS (tự động Tầng A — Build/Tests/Traces/6-Viewport/4-Corners/Latency/FPS/Regressions PASS 100%)** · **Visual approval (bản tích hợp): NOT CHECKED** · **User playtest & thiết bị vật lý: NOT CHECKED**.  
[Ticket](../../planning/tickets/DR-P6-VERIFY-01.md) · [Card A-H2](../../../combat-v2/tasks/DR-P6-VERIFY-01.md) · [Lock DR-P6 rev1](../../planning/locks/DR-P6_LOCK.json) · [Target DR-P6-UI-T01 rev1](../../planning/references/DR-P6-CONCEPT-01/rev1/README.md) · [K-U rev4](../../planning/specs/DR-P6_EXPERIENCE.md) · [Protocol SPEC-02](../../planning/evidence/DR-P6-SPEC-02/README.md).

---

## 1. Bản dựng, môi trường và ranh giới kiểm chứng

| Hạng mục | Giá trị đã kiểm |
| --- | --- |
| Branch / Commit | `codex/dungeon-skill-rework` · `2e1ca9d` (`2e1ca9d60689df3f2427da8bd0f6ffce76525f64`) |
| Spec lock | `docs/dungeon-redesign/planning/locks/DR-P6_LOCK.json` rev1 · SHA-256 (raw & LF) `d4f8ebf068b830bff657dd20ba22a842170c54bbb4ccf975a5a2d7447f8723b5` |
| Bản build `dist/` | `dist/index.html` raw SHA-256 `0df0c156495011e7ff2d7a94c1f62e5ad794725f8dc02cdf96dba8be56378761` · LF SHA-256 `c0460363df54ec5361af075463c786d49e1562b54e7aff0e151a89eb89af1408` |
| Host đo tự động | Node `v25.2.1` · Windows x64 (`10.0.26300`) · `AMD Ryzen 5 3600 6-Core Processor` (12 luồng, 16 GB RAM) |
| Trình duyệt đo live | `HeadlessChrome/157.0.0.0` · WebGL: `ANGLE (NVIDIA, NVIDIA GeForce RTX 2060 (0x00001F08) Direct3D11 vs_5_0 ps_5_0, D3D11)` + DevTools touch emulation |
| Tầng B (`NOT CHECKED`) | Thiết bị vật lý Android Chrome, iOS Safari (`320×568` / `390×844` / safe area & WebAudio unlock), Tablet (`~768×1024`), cảm nhận nghe nhạc/SFX trên loa thật và User Playtest Acceptance trên chuột–phím/cảm ứng thật. |

---

## 2. Kiểm sạch build & unit tests

Đã xóa sạch `.test-build/` trước khi chạy toàn bộ biên dịch TypeScript, bộ unit test và build Vite:

| Lệnh kiểm tra | Kết quả |
| --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | **PASS** (`0` lỗi) |
| `npm test` (phần 4 lệnh `tsc` biên dịch `.test-build/`, `.test-build/p5-ui`, `.test-build/hud`, `.test-build/touch`) | **PASS** (lưu ý môi trường Windows Node `v25.2.1`: bước cuối `node --test tests/` trong script không phân giải được thư mục nên chạy trực tiếp qua `node --test tests/*.test.mjs`) |
| `node --test tests/*.test.mjs` | **PASS** (`535 / 535` pass, `0` fail, `0` skipped, `~41.42 s`) |
| `npm run build` (`typecheck && vite build`) | **PASS** (`159 modules transformed`, `dist/` sạch) |

---

## 3. Focused simulation traces & kịch bản C21 ([traces.json](traces.json))

Tất cả **8 / 8** nhóm kiểm chứng Node.js nhập trực tiếp từ `.test-build/` đạt **PASS**:

| Mã kiểm | Phạm vi kiểm | Kết quả chính quan sát được |
| --- | --- | --- |
| `FR-01` & `FR-06` | Full-run 9 node (`D1..D8` → `D9 Abyss Regent` → `finalVictory` → A1 + mua Unlock) | `D1..D8` không lặp Boss thường ở 2 node kề nhau (`binder → warden → binder → archer → binder → archer → warden → archer`); mỗi node `D1..D8` đủ 1 mid-draft + 1 post-boss draft (2 draft), `D9` đủ 1 mid-draft, Boss gate mở ở `≥ 75%` kill-weight & `draftPending === false`. `D9` gặp `Abyss Regent` kích hoạt adds `75/50/25%`, transform freeze đúng **`1400 ms`**, `regentPhase2Triggered = true`, `bossDeathHold = 1150 ms`. `finalVictory` bank **`108` điểm**, mở `maxUnlockedAscension = 1`, `dungeonMusicState('finalVictory') === 'victory'`; mua `A3` và khởi tạo `A1` mới có `A3` trong `catalogSnapshot.actives`. |
| `FR-02` & `FR-03` | Reload giữa `inNode` & reload tại `postBossPending` | Reload `inNode` khôi phục nguyên vẹn `entrySnapshot` node `d1-0`; reload `postBossPending` giữ nguyên `claimId` (`["dr-run-1","d1-0","boss"]`) & `offers` (`A7, P7, P9`), gọi lại `settleNodeOutcome` **không** double-bank (`3` điểm), claim xong chuyển `postBossTree`. |
| `FR-04` | Thất bại (`defeat`) gồm đồng tick Player & Boss cùng chết tại `D2` | `nodeOutcome()` trả `kind = 'defeat'`, `playerAlive = false`; giữ nguyên `3` điểm từ `D1` (`+0` điểm `D2`), reload vẫn giữ terminal `defeat`. |
| `FR-05` | Chủ động kết thúc (`abandoned`) tại `postBossTree` | Chuyển `abandoned`, bảo toàn `3` điểm đã bank, `leaveSummary()` về `menu` sạch. |
| `FR-07` & `FR-08` | Giả lập `storage-write-failed` + `retryCommit()`, JSON `corrupt` backup 1 lần + reset | Khi `setItem` ném `QuotaExceededError`, giữ nguyên màn `inNode` và `hasPendingCommit() === true`; phục hồi ghi và gọi `retryCommit()` chuyển `postBossPending` nguyên vẹn. JSON hỏng backup đúng 1 lần vào `cursebreak.dungeon.profile.corrupt.v1` (không ghi đè ở lần hỏng thứ 2), `resetCorruptProfile()` khôi phục sạch. |
| `FR-09` (`U-01..U-16`) | Tương thích profile v1 cũ, Tutorial 3 nhóm + Skip + Replay, hysteresis nhạc `3.0 s`, `setDucked(-3 dB)`, `DungeonP2Audio`, 32 key i18n | Profile v1 thiếu `tutorialDismissed` load hợp lệ (`false`); Nhóm 1 (`movedPx >= 48 && dash >= 1`) → Nhóm 2 (`skills`) → Nhóm 3 (`flask_draft_tree`) → `completed`, `reset(false)` → `skip()`; `DungeonMusicTracker` giữ tầng cao `< 3.0 s` (`2.9 s`) và hạ tầng sau `≥ 3.0 s` (`3.1 s`); đủ `32/32` key `vi`/`en`. |
| `V-10` (C21-A/B/C) | Quan sát sức mạnh build & `adaptiveScale` (chỉ quan sát, không hard-timer) | • `C21-A` (`D5`, `A1 Lv3+P4+P7`, `A5 Lv2+P8`, power `171`): `adaptiveScale = 1.00 / 1.00 / 1.00`, fodder 13 con hết `2.78 s` (`167` tick), Boss `warden` (9.660 HP) hết `65.38 s` (`3.923` tick).<br>• `C21-B` (`D4`, `A2 Lv1+P5`, `D01+D02`, power `127`): `adaptiveScale` giữ **`1.00 / 1.00 / 1.00`**, không phạt build yếu; Boss `warden` (8.315,16 HP) vẫn hạ được trong `44.37 s` (`23` lần dash né); pack 15 con có directional guard chưa clear hết trong cửa sổ `30 s` khi giữ vị trí kiting đơn giản.<br>• `C21-C` (full unlock `9/9`, `A2 Lv5+P1+P7+P9`, `A8 Lv4`, `A7 Lv4`, `B01/B02/B09`, power `1567`): kích hoạt đúng cap `1.65 / 1.85 / 1.30`; tại `D8` (`warden` 29.526 HP) fodder 17 con `10.07 s` / Boss `33.72 s`; tại `D9` (`regent` 44.400 HP) fodder 14 con `5.55 s` / Boss `53.38 s` (nằm trong dải tham chiếu mềm `~35–80 s`). |
| `V-11` | Cách ly save Arena cũ | `cursebreak.save.v1` và `cursebreak.pending.v2` **0 lần đọc/ghi/xóa**, byte-identical trước & sau toàn bộ lượt chạy. |

---

## 4. Chrome live: 6 Viewport, Lifecycle, Input Latency & Benchmark Crowd ([browser.json](browser.json), [perf.json](perf.json))

### 4.1 Telemetry lỗi, Lifecycle, Input Latency & Benchmark 60s

- **Lỗi runtime & network (`browser.json`, `perf.json`):** **`0` console error, `0` pageerror, `0` HTTP 404** trên `?playtest=dungeon-p6`, `?playtest=dungeon-p1..p5`, `/a-new-game/` (DR-P6 rework) và `/a-new-game/?playtest=arena` (`src/main.ts` Arena).
- **Tutorial, Settings, Blur & Fresh-press (`browser.json`):**
  - Menu Settings đủ 8 điều khiển R10: đổi `vi` ↔ `en` tức thì, bước `±5%` Master/Music/SFX (`75% / 50% / 75%`), toggle `muted`, `autoMain`, `reduceCameraShake` (`shakeScale = 0`), nút `Replay Tutorial` hiện `Tutorial reset to Group 1.` và đặt lại về Nhóm 1.
  - Combat Tutorial: Nhóm 1 (`move_dash`) chuyển sang Nhóm 2 (`skills`) sau khi đi `>= 48 px` + `Dash`, sang `awaiting_group3` sau `Q`, và `Skip` lưu `tutorialDismissed: true`.
  - Blur auto-pause: mất focus (`blur` khi `!document.hasFocus()`) chuyển ngay `phase = 'paused'`, `pausedByBlur = true`, hiện banner `Đã tự tạm dừng khi rời cửa sổ. Nhấn Tiếp tục để chơi tiếp.`; quay lại focus giữ nguyên `paused`; click ngoài nút Tiếp tục giữ nguyên `paused`; mở `Settings` trong Pause rồi bấm `Quay lại` vẫn ở `paused` (không nhảy thẳng combat); bấm `Tiếp tục` mới resume `playing` (`pausedByBlur = false`).
- **4 góc & Resize (`browser.json`):** `NW / NE / SW / SE` ở cả `390×844` và `1440×1000` có `playerCovered = []`, `overflowX = false`; xoay đột ngột `390×844 → 844×390` khi đang giữ `KeyD` reset `aimPoint = null`, `overflowX = false`.
- **Input Latency (`V-03`, `V-04` trong `perf.json`):**
  - **Desktop (`1440×1000`, `hasTouch: false`, `48` mẫu hỗn hợp):** `event → frame p95 = 7.5 ms` (`avg = 5.45 ms`, `min = 1.4 ms`, `max = 49.5 ms`, đạt `≤ 80 ms`); `simTick - enqueueTick` tối đa **`1` tick** trên `34/34` mẫu (`100% ≤ 2 tick`).
  - **Touch emulation (`390×844`, `hasTouch: true`, `46` mẫu hỗn hợp):** `event → frame p95 = 7.1 ms` (`avg = 6.40 ms`, `min = 4.6 ms`, `max = 12.4 ms`, đạt `≤ 80 ms`); `simTick - enqueueTick` tối đa **`1` tick** trên `31/31` mẫu (`100% ≤ 2 tick`).
- **Crowd Benchmark (`V-05` trong `perf.json` — HeadlessChrome RTX 2060 ANGLE D3D11):**

| Mức benchmark | Viewport | Thời lượng / Trạng thái | `visibleSprites` (avg / peak) | `avg FPS` | `p95` / `p99` / `max` frame time (ms) | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| `normal_30_60` (`D1`, `autoMain=false`) | `1440×1000` | `43.54 s` (`2.607` sim ticks, dừng do player hết HP khi không bắn) | `75.6` / `104` | **`143.99`** | `6.96` / `6.96` / `7.12` | Mật độ thực tế kéo qua nhiều pack đạt tới 104 sprite; ổn định vsync 144 Hz. |
| `crowd_80` (`D9 + D06/D07/D01`, `autoMain=true`) | `1440×1000` | `58.67 s` (`3.520` sim ticks, hết 60s) | `14.7` / `61` | **`143.96`** | `6.96` / `6.97` / `7.66` | Lượt chạy trước (`task-287`, `autoMain=false`, `39.82 s`) đạt avg `64.1` / peak **`92`** sprite với `avg FPS = 143.99`, `p95 = 6.96 ms`. |
| `stress_120` (`D9 + D06/D07/D08/D01`, `autoMain=true`) | `1920×1080` | `58.74 s` (`3.524` sim ticks, hết 60s) | `10.3` / `69` | **`143.92`** | `6.96` / `6.97` / `7.65` | Lượt chạy trước (`task-287`, `autoMain=false`, `31.28 s`) đạt avg `118.7` / peak **`136`** sprite với `avg FPS = 143.99`, `p95 = 6.96 ms`, `max = 6.97 ms`. |

### 4.2 Kết quả kiểm tra lại `V-01` trên Portrait hẹp (`320×568` & `390×844`)

Tất cả `22` lượt đo `overflowX` đều **`false`** và toàn bộ `button` / `input[type="range"]` đều **`≥ 44×44 CSS px`**. Sau 2 vòng sửa CSS trong [`src/ui/dungeonP5.css`](../../../../src/ui/dungeonP5.css) (lần 1 dời `.tut-banner-slot` và lần 2 nâng specificity lên `.p5-shell .p5-tree-node`), cả 2 ca portrait hẹp đều **ĐÃ PASS** trên bản `dist/` mới:

1. **Tutorial Banner (`320×568` & `390×844` — ĐÃ PASS):**
   - Trong [p6-combat-tut-320.png](p6-combat-tut-320.png): banner nằm tại `top: 126 px .. 230 px` (dưới `.p3-chapter` đáy `112 px` và trên hộp trung tâm Player `256 px`), **`overlapsCenter: false`, `overlapsHud: []`**.
   - Trong [p6-combat-tut-390.png](p6-combat-tut-390.png): banner nằm tại `top: 126 px .. 239 px` (dưới `.p3-chapter` đáy `112 px`, trên trung tâm `394 px`), **`overlapsCenter: false`, `overlapsHud: []`**.
2. **Badge `MỞ` trên Tree tại `320×568` (`badgeGap320 = +12.1 px` — ĐÃ PASS):**
   - Với selector `.p5-shell .p5-tree-node` (specificity `(0, 2, 0)`, thắng `.dungeon-fixture button` `(0, 1, 1)` trong [`src/ui/dungeon.css`](../../../../src/ui/dungeon.css#L8)), cả 3 node D1 (`d1-0`, `d1-1`, `d1-2`) trên bản `dist/` mới đều nhận **`paddingTop: 18px`**, **`minHeight: 66px`** và đạt **`gapPx = +12.1 px`** (`boss.top - state.bottom > 0`), tách biệt rõ badge `MỞ` khỏi tên Boss trong [p6-tree-320.png](p6-tree-320.png).

### 4.3 Bảng đối chiếu `DR-P6-UI-T01` rev1 & bộ ảnh actual

| Màn hình / Trạng thái | Bằng chứng actual | Đối chiếu `DR-P6-UI-T01` rev1 |
| --- | --- | --- |
| **Menu (`390×844`)** | [Menu 390](p6-menu-390.png) | Khớp layout DR-P5/P6, `overflowX: false`, nút `≥ 44 px`. |
| **Settings Menu (`320 / 390 / 844 / 1440`) & Pause Settings (`1440`)** | [Settings 320](p6-settings-320.png) · [Settings 390](p6-settings-390.png) · [Settings 844](p6-settings-844.png) · [Settings 1440](p6-settings-1440.png) · [Pause Settings 1440](p6-pause-settings-1440.png) | Khớp `DR-P6-UI-T01`: đủ 8 điều khiển R10, nút bước `−`/`+` `44×44`, 1 cột ở `320/390`, 2 cột ở `844×390` và `1440`, badge ngữ cảnh Menu/Pause rõ ràng. |
| **Pause Overlay (`390 / 1440`)** | [Pause 390](p6-pause-390.png) · [Pause 1440](p6-pause-1440.png) | Khớp `DR-P6-UI-T01`: hiện notice blur-pause, metadata nấc/Boss/Ascension/cửa Boss, nút `Tiếp tục` nổi bật và `Rời về Menu` kèm ghi chú. |
| **Tree (`320 / 768 / 1920`)** | [Tree 320](p6-tree-320.png) · [Tree 768](p6-tree-768.png) · [Tree 1920](p6-tree-1920.png) | **PASS cả `320 / 768 / 1920`**: tại `320 px` hàng D1 đạt `badgeGap320 = +12.1 px`, badge `MỞ` tách sạch khỏi chữ tên Boss. |
| **Tutorial Banner (`320 / 390 / 844 / 768 / 1440 / 1920`)** | [Tut 320](p6-combat-tut-320.png) · [Tut 390](p6-combat-tut-390.png) · [Tut 844](p6-combat-tut-844.png) · [Tut 768](p6-combat-tut-768.png) · [Tut 1440](p6-combat-tut-1440.png) · [Tut 1920](p6-combat-tut-1920.png) | **PASS cả 6/6 viewport** (`overlapsCenter: false`, `overlapsHud: []`), khớp target `DR-P6-UI-T01`. |
| **4 Góc & Resize (`390×844` / `844×390`)** | [NW](p6-corner-nw-390.png) · [NE](p6-corner-ne-390.png) · [SW](p6-corner-sw-390.png) · [SE](p6-corner-se-390.png) · [Resize 844](p6-resize-844.png) | Player, vòng mục tiêu và telegraph không bị che ở cả 4 góc (`playerCovered: []`), resize không kẹt joystick/aim. |
| **Đông quái & Thang xám (`V-05`, `1440×1000`)** | [Crowd Color 1440](p6-crowd-1440.png) · [Crowd Grayscale 1440](p6-crowd-grayscale-1440.png) | Bản grayscale đọc rõ silhouette Player + khiên Ward, đạn bay, đường ngắm Archer, khiên Bulwark và cụm quái tách biệt với nền sàn. |

---

## 5. Hồi quy các tuyến cũ & Entry Boundary (`V-11`)

| Tuyến | URL kiểm | Kết quả |
| --- | --- | --- |
| `?playtest=dungeon-p1` | `/a-new-game/?playtest=dungeon-p1&lang=vi` | **PASS** (canvas OK, 0 console/pageerror/404) |
| `?playtest=dungeon-p2` | `/a-new-game/?playtest=dungeon-p2&lang=vi` | **PASS** (canvas OK, 0 console/pageerror/404) |
| `?playtest=dungeon-p3` | `/a-new-game/?playtest=dungeon-p3&lang=vi` | **PASS** (canvas OK, 0 console/pageerror/404) |
| `?playtest=dungeon-p4` | `/a-new-game/?playtest=dungeon-p4&profile=regent&lang=vi` | **PASS** (canvas OK, 0 console/pageerror/404) |
| `?playtest=dungeon-p5` | `/a-new-game/?playtest=dungeon-p5&lang=vi` | **PASS** (0 console/pageerror/404) |
| Route mặc định (DR-P6 rework sau release directive) | `/a-new-game/` | **PASS** (`experienceP6 = true`, `screenState = 'menu'`, 0 console/pageerror/404) |
| Arena cũ (`?playtest=arena`, `src/main.ts`) | `/a-new-game/?playtest=arena` | **PASS** (canvas boot OK, `p6Debug = false`, 0 console/pageerror/404) |

---

## 6. Checklist bàn giao Playtest DR-P6

**Cách mở bản chơi cục bộ (sau `npm run build`):**
```powershell
npm run preview
```
Mở route mặc định `/` (`http://localhost:4173/a-new-game/`) hoặc `?playtest=dungeon-p6` trên Desktop (`http://localhost:4173/a-new-game/`) hoặc điện thoại cùng Wi-Fi (`http://<IP-LAN>:4173/a-new-game/`). Bản Arena cũ truy cập qua `?playtest=arena`.

### 6.1 Checklist Desktop (Chuột + Phím, `1440×1000` / `1920×1080`)
1. **Menu & Cài đặt (8 điều khiển R10):** Mở **Cài đặt** từ Menu; thử đổi **Ngôn ngữ** (`VI` ↔ `EN`), chỉnh âm lượng Tổng/Nhạc/SFX, bấm **Tắt toàn bộ âm thanh**, bật **Giảm rung camera** và bấm **Xem lại hướng dẫn**.
   - *Mong đợi:* Chữ đổi tức thì, thanh trượt và nút `−`/`+` hoạt động mượt, có phản hồi xác nhận đặt lại hướng dẫn.
2. **Tutorial 3 nhóm & Skip trong trận:** Bắt đầu hành trình A0 → vào node `D1`.
   - *Mong đợi:* Hiện **Hướng dẫn 1/3** (WASD + Space) ở lane trên không che nhân vật; đi đủ & nhấn `Space` chuyển sang **2/3** (`Q`/`E` hoặc Auto); khi có Draft đầu tiên / dùng bình máu `F` / sang cây sau Boss hiện **3/3**; nút **Bỏ qua** tắt gọn và giữ tắt ở node sau (cho tới khi bấm **Xem lại hướng dẫn**).
3. **Audio thích ứng, Duck `-3 dB`, Blur Auto-Pause & Fresh-press:** Đánh từ vùng an toàn vào đám đông quái → mở Draft giữa trận → chuyển sang tab khác hoặc click ra ngoài cửa sổ (`blur`) → quay lại tab.
   - *Mong đợi:* Nhạc chuyển mượt từ `early` → `tension`/`anomaly` → `boss`/`enraged` (không nhảy giật khi quái tản ra < 3s); mở Draft nhạc dịu xuống `-3 dB` nhưng không đứng nhịp; khi mất focus game **tự tạm dừng**, hiện thông báo mất focus, quay lại tab **không tự chạy tiếp**, bấm ra nền ngoài không vào trận, chỉ bấm **Tiếp tục** mới chơi tiếp và không tự tung chiêu theo cú click đó.
4. **Full-run 9 nấc (`D1 → D9 Abyss Regent`) & C21:** Chơi trọn 9 node hạ `Abyss Regent` (pha 2 transform freeze `1.4 s`, adds `75/50/25%`, `bossDeathHold` `1.15 s`), kiểm tra cảm giác độ khó/nhịp build yếu vs build mạnh và kiểm tra `?playtest=arena` vẫn vào Arena cũ.

### 6.2 Checklist Mobile (Touch, dọc `390×844` / `320×568` & ngang `844×390`)
1. **Touch HUD, Cài đặt & Pause dọc/ngang:** Mở Cài đặt ở chế độ dọc (1 cột) và xoay ngang `844×390` (2 cột); mở Pause và thử `Cài đặt → Quay lại`.
   - *Mong đợi:* Không tràn ngang, mọi nút chạm dễ (`≥ 44×44 px`), không kẹt joystick khi xoay màn hình đang giữ tay.
2. **Audio unlock & cảm nhận trên thiết bị thật (`NOT CHECKED`):** Chạm nút bất kỳ để kích hoạt WebAudio trên Android Chrome / iOS Safari; kiểm tra âm lượng nhạc/SFX trên loa/tai nghe, thao tác đa ngón (kéo joystick trái + nhấn Phụ 1/2/Lướt/Bình máu bên phải) và độ mượt thực chiến ở cảnh đông quái.

### 6.3 Phần bắt buộc giữ nhãn `NOT CHECKED`
- **Visual Approval (bản tích hợp):** Chưa có duyệt từ người dùng (2 lỗi portrait `320×568` / `390×844` đã được sửa và xác nhận PASS kỹ thuật).
- **User Playtest / Thiết bị vật lý (`NOT CHECKED`):** Android Chrome, iOS Safari (`320–390 px` & safe area notch), Tablet vật lý, cảm nhận nghe nhạc/SFX và cảm giác cân bằng build yếu/mạnh C21 trên phần cứng thật.

**Cách báo lỗi ngắn:** `<thiết bị/trình duyệt> · <màn hình/nấc> · <thao tác> · <điều quan sát được>`.
