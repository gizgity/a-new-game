# DR-P5-VERIFY-01 — Kiểm chứng Full-Loop 9 Node, Reload/Corruption & Bàn giao Playtest

2026-11-28 · **Technical PASS (trong phạm vi ca đã chạy)** · **Visual approval (bản tích hợp): NOT CHECKED** · **User playtest & thiết bị thật: NOT CHECKED**.  
[Ticket](../../planning/tickets/DR-P5-VERIFY-01.md) · [Card A-H2](../../../combat-v2/tasks/DR-P5-VERIFY-01.md) · [Lock DR-P5 rev1](../../planning/locks/DR-P5_LOCK.json) · [Target DR-P5-UI-T01 rev1](../../planning/references/DR-P5-CONCEPT-01/rev1/README.md) · [K-X rev4](../../planning/specs/DR-P5_EXPEDITION.md).

## 1. Bản dựng, môi trường và ràng buộc pin

| Hạng mục | Giá trị đã kiểm |
| --- | --- |
| Branch / Commit | `codex/dungeon-skill-rework` · `4141bbc` (`4141bbcf8264c76e31488a1e0d05942b3717865f`) |
| Spec lock | `docs/dungeon-redesign/planning/locks/DR-P5_LOCK.json` rev1 · SHA-256 (LF & raw) `b28ee758cccd7d08d3072f08bf514f85e4f912fe8f8163a566455e936aa1e8ba` |
| Bản build `dist/` | `dist/index.html` raw SHA-256 `1d19541990d45196dc6de52162e9eb27659858e283bc06d050dfed97e2b7cc55` · LF SHA-256 `0d1da06708a85c577315c5c95c34778ae58d05993d43d1ffc166fb80804387f8` |
| Trình duyệt kiểm tự động | `Chrome/157.0.8103.81` (HeadlessChrome Windows x64, SwiftShader WebGL) + giả lập touch/mobile DevTools |
| Phần `NOT CHECKED` | Thiết bị di động/tablet vật lý, Safari/iOS, Visual Approval cho bản tích hợp, User Playtest Acceptance, và cảm giác cân bằng dài hạn (theo ghi nhận DR-P4 / SPEC-03) |

## 2. Kiểm sạch build & unit tests

Đã xóa `.test-build/` trước khi chạy toàn bộ 4 lệnh biên dịch `tsc` trong `package.json`, toàn bộ test suite và Vite build:

| Lệnh kiểm tra | Kết quả |
| --- | --- |
| `tsc ... --outDir .test-build` (core + dungeon) | **PASS** |
| `tsc src/ui/DungeonExpeditionUi.ts src/i18n.ts ... --outDir .test-build/p5-ui` | **PASS** |
| `tsc src/ui/HUDFeedback.ts ... --outDir .test-build/hud` | **PASS** |
| `tsc src/game/touchAim.ts ... --outDir .test-build/touch` | **PASS** |
| `node --test tests/*.test.mjs` | **PASS** (`511 / 511` pass, `0` fail, `0` skipped, `~5.16 s`) |
| `npm run typecheck` (`tsc --noEmit`) | **PASS** |
| `npm run build` (`typecheck && vite build`) | **PASS** (`156 modules transformed`) |

## 3. Focused simulation traces ([traces.json](traces.json))

Tất cả **6 / 6** nhóm trace mô phỏng nhập trực tiếp từ `.test-build/` đạt **PASS**:

| Nhóm trace | Phạm vi kiểm | Kết quả chính quan sát được |
| --- | --- | --- |
| `T1_FULL_9_NODE_A0_TO_A1` | Hành trình 9 node A0 (`expeditionSeed = 123456`) → Victory → mua unlock → khởi tạo A1 | Qua đủ D1..D9 không lặp Boss kề (`binder → warden → binder → archer → binder → archer → warden → archer → regent`), mỗi bước `checkBossEntry = LEGAL`, `finalVictory` bank đủ `108` điểm Meta và mở `maxUnlockedAscension = 1`; mua `A3` (45) + `P2` (25) còn `38` điểm; lượt A1 mới có `A3` trong `catalogSnapshot.actives` và `P2` trong `catalogSnapshot.supports`. |
| `T2_COMBAT_POWER_ADAPTIVE` | `computeCombatPower`, `computeAdaptivePowerScale` & khóa `entrySnapshot` | `P-01` (`100` power, ratio `0.77`) → `1.00 / 1.00 / 1.00`; `P-04` (`283`, ratio `1.01`) → `1.00 / 1.00 / 1.00`; `P-05` (`377`, ratio `1.27`) → `1.03 / 1.04 / 1.01`; `P-12` (`2098`, ratio `3.32`) chạm trần `1.65 / 1.85 / 1.30`; đơn điệu `P-10` (`613`) > `P-14` (`540`); `entrySnapshot` (node `d1-0`, `powerRating = 103`) giữ nguyên bất biến sau reload. |
| `T3_RELOAD_CHECKPOINTS` | Reload `ExpeditionController` tại mọi checkpoint | Xác nhận khôi phục nguyên vẹn tại 6 mốc `prep`, `inNode`, `postBossPending` (kèm idempotent `settleNodeOutcome` không double-bank), `postBossTree`, `defeat`, `finalVictory`. |
| `T4_SIMULTANEOUS_DEATH` | Đồng tử trận tại Boss D2 sau khi đã bank D1 (`3` điểm) | `nodeOutcome()` trả `kind = 'defeat'`, `playerAlive = false`; `settleNodeOutcome` chuyển `defeat`, giữ nguyên `3` điểm D1 (`bossesDefeated = 1`), không bank Boss D2. |
| `T5_STORAGE_RETRY` | Giả lập `QuotaExceededError` khi ghi `normal-clear` D1 | `settleNodeOutcome` trả `storage-write-failed`, storage vẫn giữ `phase = 'inNode'`, RAM `pendingCommit` giữ `postBossPending` + `3` điểm; gọi `retryCommit()` lưu thành công và reload khôi phục đúng `postBossPending` + `pendingBossReward`. |
| `T6_CORRUPT_AND_LEGACY_ISOLATION` | JSON hỏng, backup 1 lần, reset & cách ly save Arena cũ | JSON hỏng được backup đúng 1 lần vào `cursebreak.dungeon.profile.corrupt.v1` (lần tải hỏng thứ 2 không ghi đè backup), giữ key chính cho tới `resetCorruptProfile()`; `cursebreak.save.v1` và `cursebreak.pending.v2` **byte-identical** và không hề bị đọc/ghi trong toàn bộ vòng đời. |

## 4. Chrome live capture, đối chiếu `DR-P5-UI-T01` & hồi quy ([browser.json](browser.json))

Telemetry từ bản build `dist/` phục vụ qua static HTTP server (`/a-new-game/`): **0 console error, 0 pageerror, 0 HTTP 404**.

- **Đo bố cục đa viewport & vùng chạm:** `0 / 10` ca tràn ngang (`overflowX: false` trên `320×640`, `390×844`, `844×390`, `1440×900`, cả `vi` và `en`); `0 / 10` ca có nút dưới 44 px (`minH = 44`, `minW >= 60.4`).
- **Đổi ngôn ngữ `vi` ↔ `en`:** xác nhận đổi từ `HÀNH TRÌNH HẦM NGỤC` sang `DUNGEON EXPEDITION`, mở lại Tree + Preview ở `1440×900` sạch (`overflowX: false`, `25` nút `>= 44 px`).
- **Vào trận thật & reload checkpoint:** bấm **Vào Hầm (Khóa nhánh)** từ node `d1-0` (`warden`) mở combat Phaser (`overlayMode = 'combat'`, `phase = 'playing'`, `session.gate = 'locked'`), reload tại `inNode` khôi phục lại trận sạch; seed trạng thái `finalVictory` (9/9, `108` điểm, mở A1) và `defeat` vào `cursebreak.dungeon.profile.v1` rồi reload đều khôi phục đúng màn Summary tương ứng.

| Màn hình / Trạng thái | Bằng chứng actual | Đối chiếu `DR-P5-UI-T01` rev1 |
| --- | --- | --- |
| **Menu + Ascension 0–4 (390 / 1440)** | [Menu 390](p5-menu-390.png) · [Menu 1440](p5-menu-1440.png) | Khớp target `M390-menu-vi` / `D1440-menu-vi`: bảng A0–A4 + hệ số điểm/HP/Damage, cài đặt tóm tắt, nút hành động chính nổi bật, không tràn ngang. |
| **Unlock Catalog 9 mục (390)** | [Unlock 390](p5-unlock-390.png) | Khớp target `M390-unlock-vi`: đủ 9 mục (`A3/A4/A6/A8/P1/P2/P3/P5/P6`, tổng 365 điểm), tách rõ nhãn vai trò và trạng thái `Thiếu điểm · <giá>`. |
| **Tree 9 nấc + Node Preview (320 / 390 / 844 / 1440)** | [Tree 320](p5-tree-preview-320.png) · [Tree 390](p5-tree-preview-390.png) · [Tree 844](p5-tree-preview-844.png) · [Tree 1440](p5-tree-preview-1440.png) | Khớp target `DR-P5-UI-T01`: đáy `D1` → đỉnh `D9`, cạnh nối SVG phẳng `24` nét, tách `Modifier mới` và `Tổng tích lũy`, 1 cột dưới 820 px (`320/390`) và 2 cột cạnh nhau từ 820 px (`844/1440`), không icon mod trang trí (R11). *Ghi chú quan sát 320 px:* tại hàng 3 node ở độ rộng tối thiểu `320 px`, nhãn góc `MỞ` chạm sát chữ đầu dòng tên Boss (`Void`/`Seal`); `390/844/1440` thoáng rõ. |
| **Combat Node 1 thật (1440)** | [Combat 1440](p5-combat-1440.png) | Vào Phaser + HUD desktop `Độ sâu 01 / 09`, `Cửa Boss khóa · 0%`, dải phím `W A S D · Chuột trái · Space · Q · E · F` sạch, 0 lỗi. |
| **Summary Victory (390)** | [Summary 390](p5-summary-390.png) | Khớp target `M390-victory-vi`: breakdown `9/9`, `+83` điểm Boss, `+25` thưởng hoàn thành, `+108` tổng nhận, mở `ASCENSION 1`, 3 nút rời màn hình. |

- **Hồi quy (`browser.json`):**
  - `?playtest=dungeon-p2&lang=vi`: **PASS** (`phase = playing`, canvas OK, 0 console/JS/404).
  - `?playtest=dungeon-p4&profile=regent&lang=vi`: **PASS** (`phase = playing`, canvas OK, 0 console/JS/404).
  - Arena mặc định (`/a-new-game/`): **PASS** (canvas boot OK, 0 console/JS/404).

## 5. Checklist bàn giao playtest DR-P5

**Cách mở bản chơi cục bộ (sau `npm run build`):**
```powershell
npm run preview
```
Mở `?playtest=dungeon-p5` trên desktop (`http://localhost:4173/a-new-game/?playtest=dungeon-p5`) hoặc điện thoại cùng Wi-Fi (`http://<IP-LAN>:4173/a-new-game/?playtest=dungeon-p5`).

1. **Menu, Ascension & ngôn ngữ (`vi`/`en`):**
   - *Thao tác:* Kiểm tra số điểm Meta ban đầu (`0`), dãy `A0` mở / `A1–A4` khóa, bấm **Ngôn ngữ: VI (Đổi sang EN)** rồi đổi lại **VI**, bấm **Bắt đầu hành trình mới**.
   - *Mong đợi:* Chữ chuyển mượt hai chiều không vỡ khung; tạo được hành trình A0 và vào màn Cây hành trình (`NẤC 1/9`).
2. **Cây hành trình, Preview, Chỉnh Build & Reload trong trận:**
   - *Thao tác:* Chọn 1 node ở `D1` để mở panel Xem trước, kiểm tra phần **Modifier mới** và **Tổng tích lũy**, thử bấm **Chỉnh Build** rồi đóng lại, sau đó bấm **Vào Hầm (Khóa nhánh)**. Khi đang ở đầu node 1, thử nhấn `F5` / tải lại trang.
   - *Mong đợi:* Vào combat dungeon sạch (`Độ sâu 01 / 09`), khi tải lại trang phải vào lại đúng node `D1` ban đầu (full máu/bình) mà không mất tiến độ.
3. **Full-loop 9 nấc, lưu điểm Boss & Thua (`Defeat`):**
   - *Thao tác:* Hạ Boss `D1`, nhận thưởng Boss sau trận (`postBossPending`), kiểm tra quay lại cây (`NẤC 2/9`, nút **Kết thúc sớm** khả dụng), điểm Meta tăng tương ứng (`+3` ở A0). Thử một lượt để thua ở node bất kỳ (`Defeat`) và một lượt đi trọn `D1 → D9` hạ `Abyss Regent`.
   - *Mong đợi:* Thua giữa chừng vẫn giữ nguyên điểm các Boss đã hạ trước đó (`+0` cho Boss đang đánh dở); thắng `D9` nhận đủ `108` điểm A0, mở `A1` và quay lại **Mở khóa Kỹ năng** mua được item mới cho lượt sau.
4. **Hồ sơ riêng & lỗi Storage / Corrupt (kiểm nhanh trên DevTools nếu muốn):**
   - *Mong đợi:* Save Arena cũ (`cursebreak.save.v1`) không bị ảnh hưởng; nếu làm hỏng JSON `cursebreak.dungeon.profile.v1` thì hiện hộp thoại khôi phục có nút đặt lại hồ sơ hầm ngục.
5. **Chưa kiểm tự động (cần người dùng xác nhận trên thiết bị thật):**
   - Cảm giác chạm/cuộn cây 9 nấc và bảng Unlock trên điện thoại vật lý (đặc biệt Safari/iOS và màn hình nhỏ ~320–390 px).
   - Visual Approval cho bản tích hợp thực tế và cân bằng độ khó thực chiến (Lực chiến ẩn / late-game).

**Cách báo lỗi ngắn:** `<thiết bị/trình duyệt> · <màn hình/nấc (Menu/Tree/Node X/Unlock/Summary)> · <thao tác> · <điều quan sát được>`.
