# DR-P4-VERIFY-01 — Đối chiếu thực tế và chuẩn bị nghiệm thu DR-P4

2026-11-27 · **Technical PASS (trong phạm vi ca đã chạy)** · **Visual approval (bản tích hợp): NOT CHECKED** · **User playtest & thiết bị thật: NOT CHECKED**.  
[Ticket](../../planning/tickets/DR-P4-VERIFY-01.md) · [Card A-H2](../../../combat-v2/tasks/DR-P4-VERIFY-01.md) · [Lock DR-P4 rev1](../../planning/locks/DR-P4_LOCK.json) · [K-B rev7](../../planning/specs/DR-P4_BOSSES.md).

## 1. Bản dựng, môi trường và ràng buộc pin

| Hạng mục | Giá trị đã pin |
| --- | --- |
| Branch / Commit | `codex/dungeon-skill-rework` · `41ec2ee` (`41ec2eed437505578fb7791f2db0445ff063ae96`) |
| Spec lock | `docs/dungeon-redesign/planning/locks/DR-P4_LOCK.json` rev1 · LF SHA-256 `a95acd0cddc5b021ebf0cd18269edde619f6d13f45254652909a0063ed92d3e2` |
| Bản build `dist/` | `dist/index.html` SHA-256 `6c4aa355359a9f6ab8bd62b021714bd9ae7817fdaa39341c9bf633be89bfaa08` |
| Atlas P4 (`public/assets/dungeon/p4/`) | `archer-v1.png` (`66e9ae34…`) · `binder-v1.png` (`5dfb9b4e…`) · `regent-v1.png` (`bbd4a6ef…`) |
| Datum / Seed | K-W v3, `mapSeed = 808`, `rewardSeed = 42`, không modifier node mặc định (mod cap kiểm riêng ở trace mô phỏng) |
| Trình duyệt kiểm tự động | Chrome `157.0.8103.81` (HeadlessChrome Windows x64, SwiftShader WebGL) + giả lập touch/coarse-pointer DevTools |
| Chưa kiểm trên thiết bị thật | Điện thoại/tablet vật lý, Safari/iOS, cảm nhận âm thanh trực tiếp và cân bằng/cảm giác tự chơi |

**Phân biệt ca chẩn đoán và lượt tự chơi:** entry `?playtest=dungeon-p4&profile=<archer|binder|regent>&case=gate` tiêm `depth`, `previous`, `progress` (counter main = budget) và `position` (đặt sát cổng), đồng thời hiển thị nhãn `.p4-label` để phân biệt. Lượt hồi quy Warden (`?playtest=dungeon-p2` và trace `W-01`) đi từ đầu map (`layout.entry`), không tiêm tiến độ.

## 2. Kiểm tự động và focused traces

- `npm run typecheck`: **PASS** (`tsc --noEmit`).
- `npm run build`: **PASS** (`vite build`, 145 modules).
- Unit tests: **476 / 476 PASS** qua `node --test tests/*.test.mjs` (3,94 s). *Ghi chú công cụ:* `package.json` đang ghi `node --test tests/`, trên Node v25.2.1 Windows gặp `MODULE_NOT_FOUND` nếu không có glob; giữ nguyên `package.json` vì hash đã pin ở CODE-06.
- Focused traces ([traces.json](traces.json)): **13 / 13 nhóm kiểm PASS**.

| Nhóm / ID | Phạm vi kiểm | Kết quả chính |
| --- | --- | --- |
| `W-01` · Warden regression | Đi từ đầu map (`layout.entry`), dọn bầy, mid draft, qua cửa thật, đủ 3 đòn Warden (`sweep`/`slam`/`hook`), 3 đợt 5 Grunt, claim postBoss một lần + idempotent | PASS · 15 add kills, +4 charge/add khi bình chưa đầy, `victory` |
| `A-01` · Archer Đóng đinh | Pulse tick `C = S + 54` ở ba nhánh trúng / né / chặn Dash | PASS · cả 3 nhánh đều cắm đinh tại C, giữ cửa 60 tick |
| `A-02` · Archer Sải mỏ & Hở chuông | Mắc tại fraction dự đoán (`J = 233`, `f = 0,85`), ×1,5 chỉ base hit (`21,5 → 32,25`), echo thật `8,6` giữ nguyên, cửa 120 tick, lượt mới `≥ J+144` | PASS · `at119 = 32,25`, `at120 = 21,5`, `nextStart = 399` |
| `A-04-05-06-09` · Archer toàn bộ pattern & frame | 2 cú lao trượt → ưu tiên `cord` kể cả khi sát thân; `wing` ở `≤ 2,25D`; `step` chéo sau mắc `≤ 50%` HP + cleanup trong `step`; đóng gap CODE-05 cho `wing`/`cord` live | PASS · đủ 4 pattern (`nail`/`lunge`/`wing`/`cord`) có cue và 24 khung atlas hợp lệ |
| `A-08` · Archer modifiers | D03 +15% cap, D05 +15% chỉ tăng radius Đóng đinh/Quét cánh (`27,6`), không tăng bề rộng Sải mỏ (`25,6`), D04/D12 không đổi đinh/lao | PASS |
| `B-01-02-04-13` · Binder Ấn truy & Kích ấn chèn | Di chuyển để lại 3 ấn tích (`seq 0,1,2`), deadline `30/44/58`; đủ 3 ấn tích chèn `burst` không tăng `rotation` | PASS · `rotation = 1`, `burstStrikes = 3` |
| `B-05-06` · Binder Giáng ấn & Kẹt | `0,59D` → kẹt 120 tick, base `21,5 → 32,25`, echo thật `8,6`, lượt mới `+153 ≥ 144`; `0,65D` → không kẹt, tạo ấn tích tại `L` | PASS |
| `B-09-10-14-15-16-17` · Binder Vành kép, Thập tự, Pha 2, D05 & Cleanup | Vành kép lõi an toàn lớp 1/trúng lớp 2; pha 2 ghép cặp `seal → descend`; D05 cap +15% (`seal 55,2`, `ring outer` ×1,15, `core` & `descend 51,2` giữ nguyên); cleanup dọn ấn tích & kẹt | PASS · đủ pattern + cue + khung atlas hợp lệ |
| `KC01-02-04-08` · Regent Freeze, Wave deadline & Combo gap | KC04 đủ 2 nhánh (deadline `== T` dời sang `T+1 = 204`; deadline `> T` giữ đúng `203`); KC07 5 add cho `+20` charge; KC08 wave 50 không xen vào gap 36 tick giữa `pierce → fan` pha 2 | PASS |
| `KC06` · Wave hụt | Player đứng `< 4D` slot ở deadline → `outcome = missed`, không spawn một phần, giữ head `[75]` | PASS |
| `KC09-10-11-12` · Cùng chết, Final clear & Stale reset | KC09 cùng chết trên cả Warden và Regent → `defeat`, không `clearId`/freeze/reward; KC11 hạ Regent đúng tick deadline wave hủy wave và trả `final-clear`; KC12 hủy freeze khi discard | PASS |
| `R-SCALE` · Regent A4 + cap mod | A4 + D01(75%)/D02(40%)/D04(+1)/D05(15%)/D12(30%) → `39.200 HP`, Nện `62,72`, Quạt `6` viên, tốc độ đạn `291,2` (+30%) | PASS |
| `KX-01` · Preflight K-X v1 | 4 profile hợp lệ `LEGAL`; sai depth, lặp liền kề, datum chưa chứng minh, mod chưa chứng minh bị từ chối đúng mã | PASS |

## 3. Đối chiếu Actual vs Target (Chrome 157 trên bản `dist/`)

Telemetry đầy đủ tại [browser.json](browser.json): **0 lỗi console, 0 lỗi JS trang, 0 HTTP 404**.

- **Hồi quy P2 mặc định (`?playtest=dungeon-p2&lang=vi`):** [p2-regression-1440.png](p2-regression-1440.png) — vào `phase = playing`, không có nhãn `.p4-label`, HUD và bầy đầu giữ nguyên baseline P2.
- **Từ chối entry P4 lỗi (`?playtest=dungeon-p4&profile=nope`):** chặn trước khi tạo world (`phase = error`, `hasCanvas = false`, hiện thông báo i18n `Không mở được ca thử Boss (INVALID_IDENTITY).`).
- **Tách nền tảng input:**
  - *Desktop (1440×900 keyboard–mouse):* bật/tắt Auto (`aria-pressed`), bấm `F` lúc đầy máu hiện thông báo `Máu đã đầy.`, mở Tạm dừng đổi ngôn ngữ `vi ↔ en` (`Tạm dừng` / `Pause`) và Tiếp tục sạch.
  - *Touch mô phỏng (390×844 `hasTouch` + `pointer: coarse`):* kích hoạt `.p3-touch`, kéo cảm ứng nửa trái di chuyển nhân vật sạch ([archer-touch-hud-390.png](archer-touch-hud-390.png), [regent-touch-hud-390.png](regent-touch-hud-390.png)), mở/đóng Bản đồ hoạt động.

| Target đã khóa | Bằng chứng actual | Kết quả đối chiếu & nhận xét |
| --- | --- | --- |
| **DR-P4-ARCHER-T01** rev2 (Sếu Khâm Liệm) | [4 viewport](archer-viewports.png) · [6 trạng thái 1440](archer-states-1440.png) · [4 góc 390](archer-corners-390.png) · [Touch HUD](archer-touch-hud-390.png) · [5 adds 390](archer-adds-390.png) · [Thang xám adds](archer-adds-390-gray.png) | Khớp tạo hình sếu-nỏ, cánh tím, lồng ngực đồng, mỏ ngà, đinh sàn. Bắt được thực tế Đóng đinh → đinh cắm sàn → Sải mỏ cắt đúng đinh → gục hở chuông (`stuck`), Thu dây nối đinh (góc NE), làm mờ cổng/thân khi đứng sau, và 5 Grunt tiếp viện cùng lúc trên sàn. Đọc rõ trên màu và thang xám. |
| **DR-P4-BINDER-T01** rev2 (Ấn Truy, code sprite DD-0004) | [4 viewport](binder-viewports.png) · [6 trạng thái 1440](binder-states-1440.png) · [4 góc 390](binder-corners-390.png) · [Thang xám 390](binder-390-gray.png) · [5 adds 390](binder-adds-390.png) · [Thang xám adds](binder-adds-390-gray.png) | Khớp ba phiến đá ngà, bevel obsidian, lõi son kim cương, ấn tích vuông đỏ. Bắt được Ấn truy + nhiều ấn tích sàn, bóng tím đuổi Giáng ấn (`rise`), Giáng xuống, Vành kép tách lõi an toàn (`open` ở góc NE), và 5 Grunt tiếp viện. Độ tách tương phản thang xám cao nhất trong ba Boss mới. |
| **DR-P4-REGENT-T01** rev3 (Abyss Regent, concept-only) | [4 viewport](regent-viewports.png) · [6 trạng thái 1440](regent-states-1440.png) · [4 góc 390](regent-corners-390.png) · [Touch HUD](regent-touch-hud-390.png) · [Thang xám 390](regent-390-gray.png) | Khớp pha 1: Đứng, Xuyên tuyến (lane cắt đúng cổng), Quạt (5 tia báo + 5 mảnh void bay thật), Hai ấn (hai đĩa vàng r=2D). **Giới hạn đã ghi nhận ở §4:** chưa bắt được clip chuyển pha 50% / Nện pha 2 / 5 adds Regent trực tiếp trong browser tự động; tương phản áo obsidian trong thang xám thấp. |
| **DR-P2-WARDEN-T01** rev1 (Hồi quy) | [P2 1440](p2-regression-1440.png) · trace `W-01` | Giữ nguyên entry, sprite và luồng Warden P2 đã nghiệm thu. |

## 4. Gap và điểm cần theo dõi trước khi xin nghiệm thu

| ID | Vấn đề & vị trí | Mức độ / Đề xuất sửa & điều kiện đạt |
| --- | --- | --- |
| **G-V01** | **Nhãn chẩn đoán `.p4-label` chồng lên nút/chú thích phím ở chế độ bàn phím** (`src/ui/dungeonP3.css`): trên 1440×900 `.p4-label` đè chữ `W A S D · Di chuyển · Chuột ngắm`; nếu nhấn phím trên màn hình hẹp 320/390 sẽ đè `Chuột trái` / `Space`. Chế độ `.p3-touch` thuần không bị đè ([archer-touch-hud-390.png](archer-touch-hud-390.png)). | Chẩn đoán-only (không ảnh hưởng `dungeon-p2`). **Đề xuất:** dời `.p4-label` lên dưới `.p3-chapter` hoặc thêm `bottom` phía trên dải phím. **Đạt khi:** `.p4-label` không giao bbox với `[data-p3-keys]` hay cụm nút ở 320/390/844/1440. |
| **G-V02** | **Regent chuyển pha 50% (`t0–t4`), Nện pha 2 và 5 adds chưa chụp live trên browser:** Regent 14.000 HP hạ nhân vật chạy tự động trước khi chạm 50% HP. Logic + toàn bộ 5 khung `t0–t4` + KC01–KC12 đã qua kiểm mô phỏng/atlas (`traces.json`, `dungeon-p4-view.test.mjs`), nhưng mắt người chưa kiểm bản chạy trực tiếp pha 2 trên browser. | **Đề xuất:** kiểm trực tiếp trong lượt playtest của người dùng (hoặc thêm tham số chẩn đoán tùy chọn nếu người dùng muốn tự động chụp pha 2 trước). **Đạt khi:** có xác nhận trực tiếp chuyển pha 1,4 s, pause giữ đồng hồ chuyển pha và Nện pha 2 trên renderer thật. |
| **G-V03** | **Tương phản thang xám của áo Regent & vùng kích hoạt `fadeBehindBodies`:** Trong [regent-390-gray.png](regent-390-gray.png) áo choàng obsidian chìm gần sàn tối (đúng rủi ro đã cảnh báo ở CONCEPT-03 rev3), chủ yếu đọc qua mặt nạ ngà, mão đồng và 5 mảnh tím. Ngoài ra `fadeBehindBodies` trong `src/game/dungeon/p2View.ts` dùng toàn khung `getBounds()` (384×384) nên Regent mờ còn 35% khi Player đứng sát cổng ở góc NE ([regent-corners-390.png](regent-corners-390.png)). | **Đề xuất:** để người dùng quyết định khi xem thực tế xem có cần thu gọn vùng kiểm `fadeBehindBodies` theo bán kính thân thật (`1D`) hoặc tăng viền sáng Regent không. |
| **G-V04** | **Ghi chú art mang sang từ ART-01/02/03 & CODE-05:** Archer hướng hit Nam hơi nghiêng / đinh ở `nail/active` Bắc mờ (ART-01); Binder `burst` dùng lại pose `open`/`open_active` (CODE-05); dây Archer và mảnh Quạt Regent vẽ bằng Graphics. | Người dùng xác nhận chấp nhận hay yêu cầu chỉnh trong lượt visual review P4. |
| **G-V05** | **Thiết bị thật & nghiệm thu:** Điện thoại/tablet vật lý, Safari/iOS, âm thanh trực tiếp, **Visual Approval** và **User Playtest Acceptance** đều **NOT CHECKED**. | Chỉ đóng sau khi người dùng chơi thử và xác nhận trực tiếp. |

## 5. Checklist bàn giao playtest DR-P4

**Cách mở bản chơi cục bộ (từ gốc repo sau khi đã build `dist/`):**
```powershell
npm run preview
```
Mở trên máy bàn (`http://localhost:4173/a-new-game/...`) hoặc điện thoại cùng Wi-Fi (`http://<IP-LAN>:4173/a-new-game/...`):

1. **Hồi quy Warden (từ đầu map):** `?playtest=dungeon-p2&lang=vi`
   - *Kiểm:* Đi từ đầu map, kéo bầy, nhận thưởng giữa map, qua cửa đánh Chain Warden + 3 đợt 5 Grunt, nhận thưởng sau Boss một lần và đóng panel tới Chiến thắng.
2. **Void Archer · Sếu Khâm Liệm:** `?playtest=dungeon-p4&profile=archer&case=gate&lang=vi`
   - *Vào trận:* Bấm **Mở thưởng** → chọn 1 món → **Nhận** → **Tiếp tục**, đi xuống qua cổng Boss.
   - *Thao tác kiểm (desktop WASD + chuột/Space/Q/F và mobile cảm ứng dọc/ngang):*
     - Né **Đóng đinh** (vòng vàng) rồi quan sát đinh cắm trên sàn.
     - Thử cả 2 lối với **Sải mỏ**: (a) né ngang bình thường, (b) đứng sau đinh để sếu khóa hướng rồi bước lệch cho mỏ mắc đinh → sếu gục mở chuông (×1,5 sát thương đòn trực tiếp trong 2 giây).
     - Áp sát sườn để kích **Quét cánh**; giữ xa/lệch hoặc để trượt 2 cú lao để xem **Thu dây** thu đinh.
     - Kéo HP xuống dưới 75% (đợt 5 Grunt) và dưới 50% (xem **Bước chéo** sau lần gục ở nửa sau máu), thử lối đi bộ ở hốc/mép phòng khi có add.
3. **Seal Binder · Ấn Truy:** `?playtest=dungeon-p4&profile=binder&case=gate&lang=vi`
   - *Thao tác kiểm:*
     - Chạy né 3 dấu **Ấn truy** liên tiếp để tạo 3 ấn tích vuông đỏ trên sàn; kiểm tra **Kích ấn** tự chèn khi có ≥ 3 ấn tích.
     - Trong **Giáng ấn**, kéo bóng tím đè lên một ấn tích đang có rồi bước ra → kiểm tra Binder **kẹt** 2 giây (×1,5 sát thương).
     - Trong **Vành kép**, thử đứng ở lõi giữa trong lớp 1 rồi bước ra ngoài trước khi lõi nổ lớp 2.
     - Đẩy xuống ≤ 50% HP để kiểm cặp pha 2 (**Ấn truy → Giáng ấn** không nghỉ giữa cặp) và mật độ ấn tích cùng 5 Grunt.
     - Xác nhận chất lượng sprite vẽ bằng code (DD-0004) và pose `open`/`open_active` dùng cho Kích ấn.
4. **Abyss Regent (Trận cuối, độ sâu 09/09):** `?playtest=dungeon-p4&profile=regent&case=gate&lang=vi`
   - *Thao tác kiểm:*
     - Pha 1: né **Xuyên tuyến** (lane cắt theo tường/cổng), **Quạt** (5 mảnh tím), **Hai ấn** (2 đĩa vàng).
     - Mốc 50% HP: quan sát **chuyển pha đóng băng 1,4 giây**; thử bấm **Tạm dừng** giữa lúc chuyển pha rồi **Tiếp tục** (đồng hồ đóng băng phải giữ nguyên, không bị nhảy cóc đòn hay nhận phím cũ).
     - Pha 2: kiểm combo **Xuyên tuyến → Quạt → Nện**, tương phản áo Regent ở pha 1/2, 5 Grunt tiếp viện và kết thúc trận (**Chiến thắng** trực tiếp, **không** mở panel draft/thưởng sau Boss).
     - Kiểm thử tình huống thua (`Defeat`): không mở thưởng, nút Chơi lại reset sạch.

**Cách báo lỗi ngắn:** ghi rõ `<profile> · <thiết bị/trình duyệt> · <tình huống/mốc HP> · <điều quan sát được>` (ưu tiên báo: cue khó đọc, hitbox lệch hình, nút touch/phím không nhận, hoặc lỗi đóng băng chuyển pha Regent).
