# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality, combat nhanh, chính xác, melee/ranged synergy, chain reaction, Curse, Adaptive Evolution và run 5 phút có Boss. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Thiết lập nền tảng agent/handoff, chuẩn hóa game specification và triển khai tuần tự một bản game playable.

## IMPROVEMENT GOAL
Đưa prototype từ functional demo thành một action roguelike vertical slice có combat feel thỏa mãn, Fractured Geometry art và các cơ chế tương tác thực sự có chiều sâu.

## CURRENT — DR-P4 · SPEC SẾU KHÂM LIỆM REV5 · 2026-11-25

[K-B rev5](docs/dungeon-redesign/planning/specs/DR-P4_BOSSES.md#25-void-archer--sếu-khâm-liệm) đưa [concept Sếu Khâm Liệm rev2 đã duyệt](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json) vào luật chọn đòn, đinh và dây, sweep clip, cửa phản công 120 tick, wave và cleanup. SPEC-04 hoàn tất design-only. [Hồ sơ kiểm](docs/dungeon-redesign/planning/evidence/DR-P4-SPEC-04/README.md) có 24 datum, bảy vị trí và ba cấu hình. Khi sát mép, có thể cần đi tối đa 2D trước khi sếu khóa vị trí đinh. Đã kiểm hai lối thoát và thứ tự tường → đinh → Player khi hòa. Timing/damage, add động, actual và playtest là điều kiện kiểm sau triển khai.

Bản concept trên [Wi-Fi](http://192.168.1.12:4278/) là bản đã duyệt ngày 25-11, có 29 phân cảnh. P4 chờ hai target Binder và Regent trước audit/lock.

**DR-P4-CONCEPT-02 · ACCEPTED · USER CONCEPT APPROVAL · 2026-11-26.** User: “ok, concept đã duyệt” cho concept sheet rev2 và hướng trận Ấn Truy. [Biên bản](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json). PROGRESS đã ghi completion với hash. K-B rev5 vẫn giữ ba hàng Binder rev1, và DAG P4 chưa có ticket SPEC delta cho Binder. Đã ghi gap `P4-BINDER-SPEC-DELTA` vào planningAudit, nên status trả `repair_planning`.

**Trước đó, cùng ngày:** tạm ngưng theo user “chốt kết quả đang có, handoff r tạm ngưng đi”. Phạm vi đã đổi thành concept-only, không mockup. User: “chỉ cần concept đủ để m có thể vẽ lại, tạo sprite bằng code là đủ, t chỉ cần duyệt concept art là đủ, k cần mockup”. Codex headless (`gpt-6-luna`, phiên `01a217e8`) sinh [concept sheet rev2](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/concept-sheet.png): Khép/Bay lên, Giáng, Mở, Kẹt và Ấn tích, nền trong suốt. [prompt.json](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/prompt.json) có prompt nguyên văn, trace và ba lần bị loại. Claude đã kiểm hash output và input khớp file, sau khi sửa một lỗi gõ. Codex dùng Void Archer rev1 làm reference thay Warden. PROGRESS ghi review ready, status trả `request_task_review`. Chưa commit. Sprite vẽ bằng code là chỉ dẫn mới cho ART-02. Muốn đổi quy tắc art thì gọi `$design-decision` trước ticket đó. K-B §2.6 chưa viết.

**Bối cảnh rev2:** Người dùng nhận xét đòn quá dễ né, 3–5 move là được, và uỷ quyền agent tự quyết hướng sau khi tham khảo game tương tự. Agent đã chốt [Ấn Truy rev2](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/DIRECTION.md) sau khi đối chiếu Hecate, Bone Hydra, Witch of Urns và Siege Engine. Rev1 dư thời gian né gấp 2–4 lần. Rev2 có năm đòn: Ấn truy, Vành kép, Thập tự ấn, Giáng ấn và Kích ấn. Mỗi đòn còn dư 2–7 tick khi né đúng. Ấn tích ở lại trên sàn, Giáng ấn đè lên ấn tích thì Binder kẹt 120 tick ×1,5, pha 2 ghép combo. Đây chưa phải visual approval, K-B chưa sửa. Lượt next 26-11 chạy [probe dư tick](docs/dungeon-redesign/planning/evidence/DR-P4-CONCEPT-02-R2/README.md) trên phòng Warden thật với khoảng cách 0,25D và sửa nhịp. Giáng ấn đổi 26 → 28, lõi Vành kép đổi C+24 → C+28, Thập tự ấn 42 → 27, Kích ấn 48 → 44. Pha 2 chỉ rút Ấn truy xuống 28. Dư nhỏ nhất giờ là 2–5 tick. Phiên Claude Code không có ImageGen.

**Lịch sử trong ngày:** Gói Seal Binder rev1 đã đủ provenance: [manifest](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/manifest.json) và [prompt](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/prompt.json) chép từ log Codex 25-11, hash khớp. Người dùng xem [bản rev1](http://192.168.1.9:4279/) và không duyệt: “vẫn chỉ có 3 đòn thui hả, update thêm đi, thử thách xíu, đòn đánh vẫn còn đơn giản quá”. Đã soạn [hướng trận rev2](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/DIRECTION.md). Hướng này có ấn tích lưu trên sàn và năm đòn: Tam ấn, Vành kép, Thập tự ấn, Kích ấn và Giáng ấn. Giáng ấn đè lên ấn tích thì Binder kẹt 120 tick. Pha 2 ghép combo. Hướng rev2 thay ba hàng Binder của R08 theo tiền lệ Archer rev2.

**Planning sửa 2026-11-26:** đã thêm [DR-P4-SPEC-05](docs/dungeon-redesign/planning/tickets/DR-P4-SPEC-05.md) và [card A-H2](docs/combat-v2/tasks/DR-P4-SPEC-05.md). Ticket dependsOn CONCEPT-02 và SPEC-03. CODE-01 và ART-02 giờ phụ thuộc SPEC-05. Plan P4 và PROGRESS đã đồng bộ, gap `P4-BINDER-SPEC-DELTA` đã đóng, status trả `execute_task DR-P4-SPEC-05`.

**DR-P4-SPEC-05 · DONE · DESIGN PROBE PASS · 2026-11-26.** [K-B rev6 §2.6](docs/dungeon-redesign/planning/specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) thay ba hàng Binder. [Probe](docs/dungeon-redesign/planning/evidence/DR-P4-SPEC-05/README.md) chạy trên 24 datum × 7 vị trí × 3 cấu hình. Vị trí bắt buộc có witness mọi đòn, dư nhỏ nhất 1 tick ở Vành kép và Giáng ấn. Chỉnh so với DIRECTION:
- Lõi Vành kép nổ C+30.
- Thập tự ấn dùng ≤3 ấn tích mới nhất, kèm luật bỏ dần và thay lượt.
- D05 không áp Giáng ấn.
- Ấn tích gộp khi cách nhau <1,5D.

User chấp nhận các chỉnh này: “Accept tweaks” (2026-11-26), ghi tại `designAcceptance` trong PROGRESS. Đây là chấp nhận design, chưa phải lock hay playtest. Có 17 vector B-01–B-17 bàn giao CODE. CODE-01/02/05/06, VERIFY-01 và ART-02 đã đồng bộ. ART-02 chờ `$design-decision` cho sprite vẽ bằng code. Hash K-B trong SPEC-04 re-pin sang rev6, giữ `previousSha256` và ghi chú. Status trả `execute_task DR-P4-CONCEPT-03`. Chưa commit.

**Dọn repo 2026-11-26 (không đổi hành vi).** Xóa ~4,2 GB file tạm (`.tmp*`, `.test-build`), `public/assets/fractured-vessel.svg` không còn được code dùng. Chuyển entry phụ vào `src/playtest/` và `src/harness/`, thêm `tf` (i18n) và `clamp` dùng chung, tối ưu `rectHit/sweepDisc`. Digest mô phỏng 3600 tick trước/sau giống hệt; 437 test, typecheck, build PASS. Quy ước cấu trúc ở mục "Tổ chức source code" của AGENTS.md. Chưa commit.

**DR-P4-CONCEPT-03 rev1 · NEEDS REVIEW · 2026-11-27.** Đây là lần đầu Claude tự vẽ, theo flow Claude mới (user: “phải tự làm, k delegate phần tạo ảnh qua codex nữa”). CLAUDE.md, skill game-art/dungeon-planning và memory đã sửa theo. Lần chạy Codex trước đó bị dừng, không có output. [Concept rev1](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev1/README.md) có bảy pose SVG→PNG: đứng, Xuyên tuyến, Quạt, Hai ấn, chuyển pha 1,4s, Nện và chết. Kèm sheet màu và thang xám, nguồn `regent.mjs`/`render.mjs` và provenance. Ba game đối chiếu tái dùng từ SPEC-01. Rev1 chưa có mockup phòng thật và bốn góc/adds, theo tiền lệ concept-only của Binder. Rủi ro: áo obsidian có thể chìm trên sàn tối. PROGRESS đã ghi review.ready, status trả `request_task_review`. Chưa có approval, chưa commit.

**Phản hồi rev1 (27-11):** user “tạo hình thì ok r, nhưng mà vẽ xấu quá”. Giữ tạo hình, vẽ lại. [Mẫu rev2 pose Đứng](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev2/compare-idle.png) có tỷ lệ thon hơn, mão ôm quanh mũ trùm, giáp vai ba tầng, áo tách năm tấm lộ lõi void, cùng gradient, grain và glow cục bộ. PROGRESS vẫn trỏ review rev1; sau khi user chốt độ hoàn thiện mới cập nhật.

**Rev3 (27-11):** user kết luận “m k có khả năng vẽ concept, svg là k đủ để thể hiện” và chọn khôi phục Codex ImageGen (cách 1). CLAUDE.md và skill đã trả về flow giao Codex chỉ sinh ảnh, có ghi chú quyết định; memory đã sửa theo. [Concept rev3](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev3/README.md) có bảy pose painterly. Codex phiên `01a21a7f`; pose Quạt được sinh lại vì đầu giáo lệch. PROGRESS review đã trỏ rev3, status trả `request_task_review`. Rủi ro: obsidian ngả tím mận, gần tông Archer. Chưa có mockup phòng thật. Chưa commit.

**DR-P4-CONCEPT-03 · ACCEPTED · USER CONCEPT APPROVAL · 2026-11-27.** User: “Duyệt rev3”, palette giữ như trình bày. [Biên bản](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json). PROGRESS đã ghi completion kèm hash. Mockup phòng thật không được nêu riêng; ghi concept-only như Binder, kiểm tỷ lệ chơi chuyển sang ART-03/VERIFY. K-B §5/§6 còn ghi Regent “chưa có target”. Không sửa K-B ở lượt này vì hash K-B đang pin trong SPEC-04/05; cập nhật ở revision K-B kế tiếp. Chưa commit.

**DR-P4 audit_planning · NEEDS_REPAIR · 2026-11-27.** [Audit rev1](docs/dungeon-redesign/planning/DR-P4_READINESS_AUDIT.md) soát 19 ticket, DAG khớp, bốn target có approval, K-B rev6 khớp hash, 256 link nội bộ. Ba gap:
- **P4-AUDIT-01:** đồng bộ Regent rev3 vào K-B rev7 §5/§6, plan rev2 và ART-03/CODE-05/VERIFY-01, kèm sửa link fixture.
- **P4-AUDIT-02:** ghi binding concept-only cho Binder/Regent; Regent chưa có câu trả lời riêng về miễn mockup.
- **P4-AUDIT-03 · ĐÃ ĐÓNG:** [DD-0004](DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code) Approved: sprite Binder vẽ bằng code, chỉ áp dụng cho Binder. Đã ghi ngoại lệ trong Art Bible và đồng bộ ART-02.

PROGRESS planningAudit đã ghi issues. Chưa commit.

**Repair P4-AUDIT-01/02 · 2026-11-27.**
- [K-B rev7](docs/dungeon-redesign/planning/specs/DR-P4_BOSSES.md) chỉ đổi §5/§6: thêm target Regent rev3, binding mockup theo từng target, đóng G-P4-04. Luật §1–4 giữ nguyên rev6.
- Hash K-B trong SPEC-04/05 đã re-pin, có `previousSha256`.
- [Plan rev2](docs/dungeon-redesign/planning/DR-P4_PLAN.md) sửa link fixture, coverage R11/R12 và bước tiếp theo. Rev1 giữ ở `DR-P4_PLAN_R1_HISTORY.md`.
- ART-03, CODE-05 và VERIFY-01 có mục đồng bộ Regent rev3. CODE-05 và VERIFY-01 dẫn thêm DD-0004 cho Binder.
- 273 link P4 đều mở được. PROGRESS planningAudit hết issues, status vẫn NEEDS_REPAIR chờ audit rev2. Chưa commit.

**DR-P4-CODE-05 · DONE · TECHNICAL PASS · 2026-11-27.** Renderer ba Boss đọc snapshot live: [p4BossArt](src/game/dungeon/p4BossArt.ts) (pose, hở chuông/kẹt, transform t0–t4), [p4Cues](src/game/dungeon/p4Cues.ts) + [threatPaint](src/game/dungeon/threatPaint.ts) (cue clip tường/đinh), prop đinh/ấn tích và mảnh Quạt trong p2View/p2ThreatView. 476 test, typecheck, build PASS; test chạy run thật cho cả ba profile. [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-CODE-05/README.md). Chưa chụp actual đa viewport/bốn góc/thang xám/năm adds, chưa đối chiếu target. Archer wing/cord chưa phủ trong test live; Binder `burst` dùng pose open. CODE-06 re-pin hash fixture/package.json. Pane browser phải hiện (show_pane) mới chạy Phaser. Chưa commit.

Actual một phần (Archer 4 viewport; Regent/Binder một góc); user chọn chuyển phần còn lại sang VERIFY-01 (“Để VERIFY-01”). Entry chụp: `?playtest=dungeon-p4&profile=<id>&case=gate`.

**Sửa che khuất 2026-11-27 (user báo):** cổng không mờ khi người chơi đứng sau vì `environment.ts` đặt điều kiện `!gateClosing` (object luôn tồn tại) — đổi thành `gateClosing?.progress == null`. Boss/xác/pack đứng trước người chơi (y lớn hơn, chồng bounds) mờ còn 35% qua `fadeBehindBodies` ở p2View; alpha reset mỗi frame. Cổng đã xem trong browser; mờ boss chưa quan sát trực tiếp. 476 test, typecheck, build PASS. Chưa commit.

**NEXT ACTION DUY NHẤT:** `/dungeon-planning next` → DR-P4-VERIFY-01 (gồm các mục [~] của CODE-05 trong hồ sơ).

**DR-P4 · LOCKED rev1 · USER SPEC-LOCK APPROVAL · 2026-11-27** (“Duyệt khóa DR-P4 rev1”, Regent concept-only; [approval](docs/dungeon-redesign/planning/locks/DR-P4_LOCK_APPROVAL_R1.json)). Trước đó prepare_lock: [Lock DRAFT](docs/dungeon-redesign/planning/locks/DR-P4_LOCK.json) pin 19 artifact (K-B rev7, plan rev2, audit rev2, proof SPEC-02–05, bốn target kèm approval, baseline K-W/K-A/K-E), hash khớp; [hồ sơ duyệt](docs/dungeon-redesign/planning/locks/DR-P4_LOCK_REVIEW.md) và index SPEC_LOCK đã cập nhật. Status trả `request_lock_approval`. Chưa commit.

**DR-P4-CODE-06 · DONE · TECHNICAL PASS (logic/lifecycle) · 2026-11-27.** Entry chẩn đoán `?playtest=dungeon-p4&profile=warden|archer|binder|regent[&case=gate]` (không đổi `dungeon-p2`). [bossEntry.ts](src/game/dungeon/bossEntry.ts) có payload K-X v1 và `checkBossEntry` (LEGAL/REJECTED/UNVERIFIED) chạy trước khi dựng cảnh; `DungeonP2Run` nhận `profileId`, final depth không draft (`finishFinal` → `victory`), `injectMainProgress` là chẩn đoán có nhãn. Host có nhãn `injected`, vòng freeze Regent và `flushInput`. Typecheck/build PASS, 466/466 test (file mới [dungeon-boss-entry](tests/dungeon-boss-entry.test.mjs)); browser smoke Binder `case=gate` và `profile=nope`. Hash `encounterProgress`/`p2Run` của CODE-01/04 đã re-pin có `previousSha256`. [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-CODE-06/README.md), [card](docs/combat-v2/tasks/DR-P4-CODE-06.md).
- **Chưa kiểm (chuyển VERIFY-01):** ca dụ đinh/lao trượt/Giáng ấn và reset khi còn đinh/dây, freeze Regent trên host thật, KC03/KC04/KC08/KC09, touch/chuột-phím, `dungeon-p2` mặc định trên browser. Visual N/A, playtest NOT CHECKED. Chưa commit.
- **NEXT ACTION DUY NHẤT:** chạy `/dungeon-planning next` để thực hiện bước hợp lệ kế tiếp (status hiện trả `execute_task DR-P4-CODE-05`; kiểm ART-01/02/03 đã đủ trước khi làm).

**DR-P4-ART-01 · DONE · PRODUCTION SOURCE · technical PASS · 2026-11-27.** Codex ImageGen (`gpt-6-luna`) sinh 7 sheet Sếu Khâm Liệm bốn hướng (body, nail, beak, sweep, cord, stuck, prop đinh); nhận dạng khớp target rev2. Atlas 74 khung `public/assets/dungeon/p4/archer-v1.{png,json}` tái xuất bằng [export_archer.py](docs/dungeon-redesign/art/DR-P4-ART-01/export_archer.py). [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-ART-01/README.md) · [manifest](docs/dungeon-redesign/art/DR-P4-ART-01/manifest-v1.json) · [card A-H2](docs/combat-v2/tasks/DR-P4-ART-01.md). Giới hạn: scale/pivot ước lượng tự động, vài ô lệch hướng (hit Nam, đinh ở nail/active Bắc), chưa ảnh ghép tỷ lệ chơi/xám/adds (VERIFY-01), dây cung vẽ bằng code, beak không có traceName. Chưa visual approval, chưa commit. **NEXT ACTION DUY NHẤT:** `/dungeon-planning next` → DR-P4-ART-02 (Binder sprite bằng code, DD-0004).

**DR-P4-ART-02 · DONE · PRODUCTION SOURCE (DD-0004) · technical PASS · 2026-11-27.** Sprite Binder vẽ bằng code: [draw_binder.py](docs/dungeon-redesign/art/DR-P4-ART-02/draw_binder.py) tạo atlas 11 khung `public/assets/dungeon/p4/binder-v1.{png,json}` (idle/hit/rise/slam/open/open_active/stuck/death×3/seal), pivot (160,168), điểm neo core/tip/ringCenter trong [manifest](docs/dungeon-redesign/art/DR-P4-ART-02/manifest-v1.json). [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-ART-02/README.md) · [card A-H2](docs/combat-v2/tasks/DR-P4-ART-02.md) · [contact board](docs/dungeon-redesign/art/DR-P4-ART-02/contact-board.png) · [ảnh ghép 390](docs/dungeon-redesign/art/DR-P4-ART-02/composite-390-2x.png). Bốn hướng N/A (một góc). Giới hạn: tỉ lệ/scale chưa đo trên renderer, chi tiết thấp hơn painterly ImageGen, chưa ghép 320/844/1440/đông adds, chưa visual approval/playtest. Chưa commit. **NEXT ACTION DUY NHẤT:** `/dungeon-planning next` → DR-P4-ART-03 (Regent, ImageGen qua Codex).

**DR-P4-ART-03 · DONE · PRODUCTION SOURCE · technical PASS · 2026-11-27.** Codex ImageGen (`gpt-6-luna`, ref concept rev3) sinh 9 sheet Abyss Regent (p1/p2 body, Xuyên tuyến, Quạt, Hai ấn, Nện, transform) tại `docs/dungeon-redesign/art/DR-P4-ART-03/source/`; atlas 105 khung `public/assets/dungeon/p4/regent-v1.{png,json}` tái xuất bằng [export_regent.py](docs/dungeon-redesign/art/DR-P4-ART-03/export_regent.py). [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-ART-03/README.md) · [manifest](docs/dungeon-redesign/art/DR-P4-ART-03/manifest-v1.json) · [card A-H2](docs/combat-v2/tasks/DR-P4-ART-03.md) · [ảnh ghép 390](docs/dungeon-redesign/art/DR-P4-ART-03/composite-390-2x.png). Giới hạn: pose pha 2 Xuyên tuyến/Quạt và transform t1–t4 suy ra; transform chỉ hướng Nam; scale/pivot/neo ước lượng, chưa đo renderer; chưa ghép 320/844/1440, bốn góc, adds; chưa visual approval/playtest. Chưa commit. **NEXT ACTION DUY NHẤT:** `/dungeon-planning next` → DR-P4-CODE-01.

**DR-P4-CODE-01 · DONE · technical PASS (seam admission) · 2026-11-27.** [bossProfile.ts](src/game/dungeon/bossProfile.ts) thêm registry profile (`warden` mặc định), interface `BossEncounter`, preflight chung (token/mask/spawn ID) và `BossMarkers` token-owned cho đinh/ấn tích. `DungeonPackCombat` nhận `profileId`; profile chưa đăng ký bị từ chối trước khi cửa đổi. Warden không đổi: typecheck, build, 441/441 test PASS (437 cũ + 4 mới, gồm replay 808/42). [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-CODE-01/README.md) · [card A-H2](docs/combat-v2/tasks/DR-P4-CODE-01.md). Giới hạn: admission hành vi riêng Archer/Binder (witness, khóa L, bỏ dần ấn tích, vector B-01–B-17) chuyển CODE-02/03; chưa visual/playtest. Chưa commit. **NEXT ACTION DUY NHẤT:** `/dungeon-planning next` → DR-P4-CODE-02 (Archer).

**DR-P4-CODE-02 · DONE · technical PASS (logic/admission) · 2026-11-27.** [archer.ts](src/game/dungeon/archer.ts) + [archerGeometry.ts](src/game/dungeon/archerGeometry.ts) + [bossWaves.ts](src/game/dungeon/bossWaves.ts) đăng ký profile `archer`: đinh token-owned đặt cùng deadline pulse, Sải mỏ 0,25D/tick với thứ tự tường → đinh, mắc ở fraction thật, hở chuông ×1,5 chỉ hit gốc (hook `defenseFor` nhận time/echo/hop), bước chéo sau mắc ≤50% HP, Thu dây thu đúng đinh đã chụp, tiếp viện qua hàng đợi chung. 446/446 test (5 mới), typecheck, build PASS; Warden không đổi (hash CODE-01 re-pin có ghi chú). [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-CODE-02/README.md) · [card A-H2](docs/combat-v2/tasks/DR-P4-CODE-02.md). Giới hạn: chưa test từng ca vector SPEC-04 (tie, hai lần trượt → dây, bước chéo, wave theo thời gian), chưa nối route K-X/UI, snapshot ở `boss.archer` (trường Warden cũ để null nên chưa có cue). Phần Binder trong ticket CODE-02 chuyển CODE-03. Chưa visual/playtest, chưa commit.

**DR-P4 audit rev2 · PASS phân rã planning · 2026-11-27.** [Audit rev2](docs/dungeon-redesign/planning/DR-P4_READINESS_AUDIT_R2.md) xác nhận ba gap đã đóng: 19 ticket với DAG khớp, 85 proof hash, 273 link. PROGRESS planningAudit PASS. Chưa commit.

**DR-P4-CODE-03 · DONE · technical PASS (logic/admission) · 2026-11-27.** [binder.ts](src/game/dungeon/binder.ts) + [binderGeometry.ts](src/game/dungeon/binderGeometry.ts) đăng ký profile `binder`: ấn tích token-owned (4/5, gộp <1,5D), Ấn truy dấu đuổi S+14i, Vành kép hai lớp, Thập tự ấn (≤3 ấn tích mới nhất, bỏ dần), Giáng ấn (khóa L, kẹt ×1,5 qua `defenseFor`), Kích ấn, rotation hai pha/hai cặp không hồi giữa cặp, tiếp viện chỉ giữa các nhịp. Resolver thêm shape `ring`/`cross`. 454/454 test (8 mới), typecheck, build PASS; Warden/Archer không đổi (hash CODE-01/02 re-pin có ghi chú). [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-CODE-03/README.md) · [card A-H2](docs/combat-v2/tasks/DR-P4-CODE-03.md). Giới hạn: chưa test từng ca B-03/04/06–11/17; chọn recovery 120 + gap 24 sau kẹt (B-05) và ấn tích Giáng ấn khi không kẹt; chưa nối route K-X/UI, snapshot ở `boss.binder`, chưa cue/visual/playtest. Chưa commit.

**DR-P4-CODE-04 · DONE · technical PASS (logic/admission/clock) · 2026-11-27.** [regent.ts](src/game/dungeon/regent.ts) + [regentGeometry.ts](src/game/dungeon/regentGeometry.ts) đăng ký profile `regent`: Xuyên tuyến/Quạt/Hai ấn (pha 1), Xuyên tuyến/Quạt/Nện (pha 2), gap 36 sau Xuyên tuyến pha 2, vượt 50% chốt latch một lần và freeze 1.400 ms presentation. Clock thuộc encounter (`advanceFreeze(deltaMs, foreground)`; `PackCombat.bossFrozen`, `P2Run.frozen/advanceFreeze`); khi frozen `stepActions`/`step` từ chối nên không tăng tick. Đòn pha 1 đang dở giữ deadline, hồi và gap. Snapshot `boss.regent` có `kind` final-clear/normal-clear/defeat. 462/462 test (8 mới), typecheck, build PASS; hash CODE-01..03 re-pin có ghi chú. [Hồ sơ](docs/dungeon-redesign/evidence/DR-P4-CODE-04/README.md) · [card A-H2](docs/combat-v2/tasks/DR-P4-CODE-04.md). Giới hạn: chưa test KC04 hai nhánh deadline, KC08, KC09 (cùng chết ở final), cộng dồn D04/D05/D12; flush input host (`DungeonActionInput`) chưa nối vì nằm ở UI/CODE-06; chưa cue/visual/playtest. Chưa commit.

**ONE NEXT ACTION** Chạy `/dungeon-planning next` → DR-P4-CODE-06 (entry chơi bốn profile, nối `frozen/advanceFreeze` vào host, bổ sung test KC04/KC08/KC09).

## CONTEXT — DR-P2 · ĐÃ NGHIỆM THU TỔNG THỂ · 2026-11-25

Người dùng xác nhận “duyệt tổng thể DR-P2” cho Hầm Ấn Vỡ trên bản tích hợp rev4 cổng 4189, seed 808/42. Phạm vi từ bầy đầu, dùng bình, thưởng giữa hầm và cửa Boss đến Warden, tiếp viện, thưởng và Chiến thắng. Bản rev4 đã có build/typecheck, 437 test, replay xuyên hầm 6.043 tick trên Chrome desktop và touch mô phỏng. Thiết bị và trình duyệt của lượt duyệt chưa được nêu. [Biên bản nghiệm thu](docs/dungeon-redesign/evidence/DR-P2-MILESTONE-REVIEW/ACCEPTANCE.json) · [Hồ sơ kỹ thuật](docs/dungeon-redesign/evidence/DR-P2-MILESTONE-REVIEW/README.md).

## CONTEXT — DR-P2-CODE-11 REV3 · CHỜ SỬA PHẢN HỒI CHAIN · 2026-11-25

Lượt `next` cập nhật checklist theo Trang bị/Túi đồ và Đạn xuyên đã tích hợp. Chrome qua Wi-Fi đã chọn, thi triển đủ tám chiêu ở 390 touch và 1440 chuột/phím, kiểm thêm A1/A2 ở 320 Canvas/844 WebGL. [Checklist và bằng chứng bản hiện hành](docs/dungeon-redesign/evidence/DR-P2-CODE-11-R3/README.md).

## CONTEXT — DR-P2-A2-READABILITY · ĐÃ DUYỆT CHUYỂN ĐỘNG VÀ TÍCH HỢP · 2026-11-25

Người dùng phản hồi “chưa đủ đẹp, xem các game khác làm thế nào đi” sau mẫu A2 rev1. Đã đối chiếu khung chính thức của Torchlight: Infinite, Last Epoch và Diablo IV. Hướng rev2 đề xuất mũi nêm ngà với khe jade, lóe nòng gọn và chạm theo hướng bắn. [Nguồn, mốc cảnh và tiêu chí](docs/combat-v2/tasks/DR-P2-A2-READABILITY.md#revision-2--đối-chiếu-và-hướng-vẽ). Rev1 ở cổng 4190 là đối chứng cũ.

Người dùng “oki duyệt” [hình tĩnh rev2](docs/dungeon-redesign/evidence/DR-P2-A2-READABILITY/concept-r2.png), rồi “oki duyệt” lần hai sau bản chuyển động Wi-Fi `a2-motion-r2`. Đã tích hợp ba frame đúng pixel và các pha phát, bay, chạm vào P2. Typecheck/build, 436 test, parity 6.043 tick đến Victory và Chrome qua Wi-Fi 320 Canvas, 390/844 touch, 1440 chuột PASS. Thử A2 → A1 trên 390 đạt. Thiết bị thật và Safari chưa ghi nhận. [Nguồn và bằng chứng tích hợp](docs/dungeon-redesign/evidence/DR-P2-A2-READABILITY/motion-r2.md#tích-hợp-vào-bản-p2).

## CONTEXT — DR-P2-LOADOUT-UX · ĐÃ NGHIỆM THU TRONG GAME · 2026-11-25

**ACCEPTED — USER PLAYTEST APPROVAL.** Người dùng “ok duyệt” ngày 2026-11-25 trên bản Wi-Fi `loadout-game-r2` cho Trang bị chọn trực tiếp từ ô và Túi đồ có Kỹ năng, Hỗ trợ, Nâng cấp. Typecheck/build, 435 test, Chrome qua Wi-Fi ở 320/390/844 touch và 1440 chuột phím PASS. Đã kiểm pause P2 thường chỉ xem và draft P3 nhận thưởng rồi mở chỉnh build. Thiết bị và browser của người dùng chưa được nêu. [Thẻ công việc](docs/combat-v2/tasks/DR-P2-LOADOUT-UX.md) · [Cách thử và ảnh game](docs/dungeon-redesign/evidence/DR-P2-LOADOUT-UX/README.md#bản-trong-game).

## CONTEXT — DR-P2-CODE-11 REV2 · CHỜ DUYỆT BẢN WI-FI ĐỦ TÁM CHIÊU · 2026-11-24

Theo phản hồi người dùng, `review=vfx` sở hữu A1–A8 trong lượt thử, đổi chiêu qua Tạm dừng → Kỹ năng. P2 bỏ khung nón và nét kẻ đường đạn, giữ ngắm ngắn và thêm vệt đuôi thuôn sau lưỡi A1 theo arena production. Typecheck/build, 434 test và parity 6.043 tick PASS. Chrome xác nhận gắn và đánh đủ tám chiêu ở 390 touch/1440 chuột phím, thấy đuôi A1 và viên A2 ở 320 Canvas/844 WebGL. Wi-Fi `192.168.1.12:4189` trả HTTP 200, SHA-256 index/bundle/atlas khớp `dist`. Điện thoại thật và Safari còn chờ. [Bản và trace rev2](docs/dungeon-redesign/evidence/DR-P2-CODE-11-R2/README.md) · [Hồ sơ tích hợp rev1](docs/dungeon-redesign/evidence/DR-P2-CODE-11/README.md).

Cách thử VFX trên bản hiện hành. Trong Tạm dừng → Kỹ năng → Trang bị, bấm ô rồi chọn chiêu. Thử đuôi Liềm quét và Đạn xuyên ở lối trống rồi vào bầy. Đặt trụ gần quái để thấy lúc bắn. [Checklist đủ tám chiêu](docs/dungeon-redesign/evidence/DR-P2-CODE-11-R2/README.md#thử-kỹ-năng).

## CONTEXT — DR-P2-CODE-10 · ĐÃ NGHIỆM THU ÂM THANH · 2026-11-24

**ACCEPTED — USER PLAYTEST APPROVAL.** Người dùng xác nhận “ok, duyệt” ngày 2026-11-24 sau khi nhận bản nghe `audio-r2`. Phạm vi nghiệm thu là âm thanh rev2 cho tám kỹ năng và Player mất HP trong entry P2. Typecheck/build, 431 test, parity 6.043 tick seed 808/42 và Chrome 320/390/844/1440 đã đạt ở lượt tích hợp. Loa điện thoại và Safari/iOS chưa được xác minh riêng. [Biên bản nghiệm thu](docs/dungeon-redesign/evidence/DR-P2-CODE-10/ACCEPTANCE.json) · [Đặc tả đã khóa](docs/dungeon-redesign/planning/locks/DR-P2_COMBAT_AUDIO_DELTA_R1.json) · [Bằng chứng kỹ thuật](docs/dungeon-redesign/evidence/DR-P2-CODE-10/README.md).

## CONTEXT — DR-P2 · PHẢN HỒI KHI ĐÁNH TRÚNG QUÁI ĐÃ NGHIỆM THU · 2026-11-23

Người dùng “ok duyệt” cho phản hồi quái trúng đòn trên bản `hit-brighter` ngày 2026-11-23. Build và 431 test đạt trên bản đã giao. Chrome kiểm bốn kích thước và Canvas. Ca Chấn nổ giữ sáng cả 16 thân sau 50 ms và hiện đủ 16 số. [Bản Wi-Fi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi&v=hit-brighter) · [Bằng chứng](docs/dungeon-redesign/evidence/DR-P2-HIT-VISIBILITY/README.md).

## CONTEXT — DR-P2 · PHẢN HỒI TRÚNG ĐÒN REV1 ĐÃ TÍCH HỢP

Người dùng “duyệt làm như mẫu đi” cho [mẫu rev1](docs/dungeon-redesign/planning/references/DR-P2-HIT-RESPONSE/rev1/README.md). [Bản P2 trên Wi-Fi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi&v=hit-r1) dùng thân quái sáng ngà và giáp Player viền san hô thay dấu X, số trên đầu quái theo HP thực mất. [Kết quả và cách thử](docs/dungeon-redesign/evidence/DR-P2-HIT-RESPONSE/README.md) có ảnh 320/390/844/1440, trace 16 số cho một cú nổ, nhánh Canvas, pause/reset và tuyến Warden. Build, typecheck và 431 test đạt. Chờ nghiệm thu trong trận trên máy người dùng. Âm thanh và chất liệu VFX rev2 vẫn mở.

## CONTEXT — DR-P2 · PHẢN HỒI LƯỢT TRƯỚC · 2026-11-23

Người dùng thấy sprite đã ổn; yêu cầu hiệu ứng chém/bắn/skill, phản hồi Player/quái trúng đòn, âm thanh và số sát thương. Đã sửa cue rev1 hiện đúng lớp, giữ vệt/dấu trúng qua gap render và kiểm A1/A2/A5, Player nhận hit. VFX rev2 đã duyệt còn ở mẫu, P2 chưa có SFX và số sát thương. [Hồ sơ phản hồi](docs/dungeon-redesign/evidence/DR-P2-COMBAT-FEEDBACK/README.md).

Người dùng báo giật khi đông quái ngoài camera. Đã tối ưu pathfinding/cache cạnh, rà đạn/mục tiêu và sort sprite. Cùng route 808/42 hash combat khớp; p95 simulation Node 3,70 → 1,29 ms. Typecheck/build, 429 test và Chrome PASS. Bản sửa chạy trên [preview Wi-Fi cổng 4173](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi). Thiết bị người dùng chưa đo lại. [Benchmark](docs/dungeon-redesign/evidence/DR-P2-PERFORMANCE/README.md).

Người dùng yêu cầu thân quái chặn Player. P2 hiện sweep tường/cửa, còn arena production chặn khi đi bộ và cho Lướt xuyên thân. Scope movement cần khóa delta trước tích hợp và chạy lại route, ca sát tường/cửa, bầy đông và add lúc né Boss. [Delta va chạm rev1](docs/dungeon-redesign/planning/specs/DR-P2_BODY_COLLISION_DELTA.md).

## CONTEXT — DR-P2-VERIFY-01 · KẾT QUẢ KIỂM KỸ THUẬT TRƯỚC PHẢN HỒI · 2026-11-23

**DR-P2-VERIFY-01 DONE · Technical PASS.** Seed 808/42 phát lại qua entry Chrome desktop/touch mô phỏng, một mid draft, tự qua cửa, ba đợt 5 Grunt, hạ Warden tick 5048 và claim/gắn Ward một lần. Typecheck/build và 428 test PASS. Đối chiếu bốn target, sáu viewport, frame-time 60 giây ở headless, F/tap, đối chứng A2/A7 và D05. Thiết bị thật/Safari/FPS hiển thị và user visual/playtest đang chờ. Giáp tay Grunt lam khó đọc ở 320, cấp quái khó tách ở 120 thang xám, cụm touch còn che một phần cue góc dưới. [Hồ sơ và checklist](docs/dungeon-redesign/evidence/DR-P2-VERIFY-01/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-VERIFY-01.md).

Bản build `dist/index.html` SHA bắt đầu `d8bb993c3cf7`, preview cổng 4173. [Desktop](http://localhost:4173/a-new-game/?playtest=dungeon-p2&lang=vi) · [Điện thoại cùng Wi-Fi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi). Lượt thử tập trung kéo bầy, bình, draft/cửa, né Warden, năm dấu tiếp viện và claim một lần.

## CONTEXT — DR-P2-CODE-09 · ĐÃ BÀN GIAO HUD COMBAT P2 · 2026-11-23

**DR-P2-CODE-09 DONE · Technical PASS.** HUD P2 nối năm mặt nút, HP, charge, hồi dần, hai thanh, draft/retry và thưởng Warden với state thật. Chrome đối chiếu 320/390 dọc, 844 ngang, 1440 desktop, bốn góc và thang xám. F/touch, cooldown, giữ A1/A4, Auto, blur/cancel/fresh press, claim và gắn Ward đã kiểm. Typecheck/build, 428 test và smoke P1/P3/P2/arena PASS. HUD touch còn chồng một phần cue góc dưới. User visual/playtest và thiết bị thật chờ VERIFY-01. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-09/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-09.md).

## CONTEXT — DR-P2-CODE-08 · ĐÃ BÀN GIAO RENDERER COMBAT · 2026-11-23

**DR-P2-CODE-08 DONE · Technical PASS.** Entry P2 nạp 17 mẫu bầy bốn hướng và Warden, dùng tick chơi cho pose/dấu báo, đường bay đầu móc và năm slot tiếp viện. Chrome đối chiếu 320/390 dọc, 844 ngang, 1440 desktop, 30–60/80/120 quái, grayscale, bốn góc, pause, contact và tường. Typecheck/build và 428 test PASS. Hai atlas nạp riêng P2. HUD touch che một phần cue ở góc dưới, độ phân biệt cấp giảm trong bầy 120 thang xám. Ca chẩn đoán, ảnh, clip, số đo và giới hạn thiết bị thật tại [báo cáo](docs/dungeon-redesign/evidence/DR-P2-CODE-08/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-08.md). User visual/playtest bản tích hợp chờ VERIFY-01 sau HUD.

## CONTEXT — DR-P2-CODE-07 · ĐÃ BÀN GIAO ENTRY VÀ THƯỞNG BOSS · 2026-11-23

**DR-P2-CODE-07 DONE · Technical PASS.** Entry `?playtest=dungeon-p2` chạy seed 808/42 với starter, bầy, draft, bình và Warden thật. Chrome phát lại lệnh gameplay xuyên map, clear tại tick 8491, claim A7 và gắn ô phụ 2. Checkpoint lỗi giữ gate engaged/HP/charge, retry cùng offer và ID, claim/edit nguyên tử. Typecheck/build và 428 test PASS. Chuột/phím, touch mô phỏng, entry P1/P3/default và tách save đã kiểm. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-07/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-07.md).

## CONTEXT — DR-P2-CODE-06 · ĐÃ BÀN GIAO CHAIN WARDEN · 2026-11-23

**DR-P2-CODE-06 DONE · Technical PASS.** Chain Warden và white Grunt tiếp viện chạy cùng batch K-A với Player sau khi nhận cửa K-W. Đã kiểm Quét/Nện/Móc, lối né trên tám room mask, FIFO 75/50/25, full cap, cue hụt, pause/reset, cleanup và defeat khi chết đồng tick. Khi Player sống, verdict giữ `clearId` để CODE-07 xử lý. Typecheck/build và 425 test PASS. Entry/thưởng, renderer và playtest thiết bị thuộc tích hợp. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-06/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-06.md).

## CONTEXT — DR-P2-CODE-05 · ĐÃ BÀN GIAO BÌNH HỒI MÁU · 2026-11-23

**DR-P2-CODE-05 DONE · Technical PASS.** Bình dùng press edge K-A, trừ 40 charge, hồi tức thời/HoT trên actor Player trước damage, reuse 30 tick và HoT tối đa 240 tick. Snapshot cuối batch có HP, charge, deadline và HoT. Đã kiểm refresh, pause, defeat, Ward/Dash, charge từ add dùng ở tick sau và giữ tài nguyên khi qua cửa thật seed 808. Typecheck/build và 416 test PASS. Chrome headless kiểm F giữ/thả/nhấn lại và touch giả lập `pointercancel`/giữ/tap với adapter thật. HUD production, entry P2 và playtest thiết bị thuộc tích hợp. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-05/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-05.md).

## CONTEXT — DR-P2-CODE-04 · ĐÃ BÀN GIAO TIẾN ĐỘ, DRAFT VÀ CỬA · 2026-11-23

**DR-P2-CODE-04 DONE · Technical PASS.** K-E nhận kill/terminal từ batch, tính hai thanh và charge theo registry. Đạt 75% kill/45% elite cùng tick phát một draft và giữ cửa khóa. Claim giữ receipt, cửa sync khi resume. Cửa seed 808 hoãn đến cuối batch, hủy request khi có draft, defeat, pause hoặc lỗi. Tuyến chính có 551 Player kill qua K-A từ contact tiêm và 30 terminal Volatile tiêm, đạt 598/661 kill-weight và 80/80 elite rồi mở cửa sau claim. Typecheck/build và 410 test PASS. Entry P2, HUD và playtest thiết bị thuộc tích hợp. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-04/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-04.md).

## CONTEXT — DR-P2-CODE-03 · ĐÃ BÀN GIAO ĐÒN BẦY · 2026-11-23

**DR-P2-CODE-03 DONE · Technical PASS.** Đòn bầy/affix vào cùng batch K-A với đòn Player, dùng một bộ cấp cast ID. Contact `<1` xử lý trước commit, contact `=1` xử lý sau. Volatile tự nổ có terminal riêng. Đã kiểm Dash/i-frame/Ward, đạn chạm tường, guard khi leader chết, slow dây và cô lập khi qua cửa thật với seed 808. Typecheck/build và 403 test PASS. Entry chơi P2, renderer, FPS và playtest thiết bị thuộc các ticket tích hợp. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-03/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-03.md).

## CONTEXT — DR-P2-CODE-02 · ĐÃ BÀN GIAO AI BẦY · 2026-11-23

**DR-P2-CODE-02 DONE · Technical PASS.** AI nối roster sống với LOS/hit, relay một bước, đường K-W theo collider, tách thân và leash giữ HP. Kiểm hàng chờ windup 6/4/2, mất tuổi yêu cầu khi rời tầm, aura mất khi leader chết và hủy cue khi đổi zone. Seed 808 có 93 actor đổi vị trí, gồm actor ngoài khung ở cả bốn viewport. Cảnh tổng hợp 30–120 actor và giao dịch cửa K-W PASS. Typecheck/build và 393 test PASS. Đã bàn giao cue/deadline cho batch. Renderer, FPS và playtest thiết bị thuộc tích hợp. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-02/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-02.md).

## CONTEXT — DR-P2-CODE-01 · ĐÃ BÀN GIAO ROSTER SỐNG · 2026-11-23

**DR-P2-CODE-01 DONE · Technical PASS.** Tạo roster theo token/identity từ `packAnchors` K-W rev2. Seed 808 có 45 bầy/644 quái, seed 1 có 66 bầy/985 quái. Cả hai khớp digest, weight, placement, affix và draw đã pin. Đã kiểm reset, bốn viewport qua camera K-W, lỗi phiên/datum/occupancy và stat cap D01–D03. Đã sửa ba hệ số cấu hình quái thường theo R09 đã khóa. Typecheck/build và 385 test PASS. Entry P2, AI trong trận và playtest thiết bị thuộc các ticket sau. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P2-CODE-01/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-CODE-01.md).

## CONTEXT — DR-P2-ART-03 · ĐÃ BÀN GIAO MẶT ĐÁ CHO NÚT COMBAT · 2026-11-23

**DR-P2-ART-03 DONE.** Mặt đá dùng chung cho năm nút khi chưa dùng được, theo FLASK-T01 rev2 đã duyệt. Nguồn ImageGen riêng và WebP lossless 192×192 có alpha, 22.278 byte. [Nguồn, prompt và manifest](docs/dungeon-redesign/art/DR-P2-ART-03/manifest-v1.json) · [Ảnh và bàn giao CODE-09](docs/dungeon-redesign/evidence/DR-P2-ART-03/README.md).

Tái xuất, typecheck/build và hash asset trong dist PASS. Đối chiếu 16 cặp ảnh fixture P3 ở 320/390 dọc, 844 ngang và 1440 desktop, có thang xám, cảnh đông và bốn góc. Glyph/số/phím đọc được ở 46/64 px. HUD có thể che một phần Player sát góc. CODE-09 và VERIFY-01 còn kiểm state, nhịp đổi mặt, độ che trong trận, input và thiết bị thật.

## CONTEXT — DR-P2-ART-02 · ĐÃ BÀN GIAO SPRITE CHAIN WARDEN · 2026-11-23

**DR-P2-ART-02 DONE.** Atlas 52 khung thân bốn hướng và đầu móc riêng, kèm điểm neo xích ở ổ phóng. Tỷ lệ đứng tại zoom 1 là Warden 80 px, Player 40 px, Grunt tiếp viện 40 px. [Atlas, mapping, nguồn và ảnh đối chiếu](docs/dungeon-redesign/evidence/DR-P2-ART-02/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-ART-02.md).

Tái xuất khớp byte, kiểm alpha, mapping, hash, asset dist và typecheck/build PASS. Đã so WARDEN-T01 rev1 trên capture P1/P3 tại 320/390 dọc, 844 ngang, 1440 desktop, thang xám, năm tiếp viện, bốn góc và ca đầu móc sát cửa. HUD touch còn che một phần vòng nện ở góc trái. Nhịp đòn, contact, render thực và nghiệm thu thiết bị thuộc CODE-08 và VERIFY-01.

## CONTEXT — DR-P2-ART-01 · ĐÃ BÀN GIAO SPRITE BẦY QUÁI · 2026-11-23

**DR-P2-ART-01 DONE.** Bàn giao 17 tạo hình, bốn hướng, 492 khung và mapping các trạng thái S2, gồm pose affix và hai cách kết thúc của Volatile. Grunt trắng tiếp viện cao 40 world px ở zoom 1. [Atlas, nguồn và bằng chứng](docs/dungeon-redesign/evidence/DR-P2-ART-01/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P2-ART-01.md).

Kiểm atlas/mapping, tái xuất khớp byte, typecheck/build và asset trong dist PASS. Đối chiếu tĩnh trên capture P1/P3 ở 320/390 dọc, 844 ngang và 1440 desktop, bầy đông, thang xám và bốn góc. Giáp tay Grunt lam khó thấy từ phía Bắc ở 320 px, HUD touch che một phần cue ở góc dưới trái. CODE-08 và VERIFY-01 kiểm tiếp trong bản tích hợp. Visual target PACK-T01 rev2 đã duyệt. Kiểm gameplay P2 và nghiệm thu thiết bị thật còn chờ.

## CONTEXT — DR-P2-LOCK-01 · ĐÃ KHÓA DR-P2 REV1 · 2026-11-23

[Hồ sơ trình khóa](docs/dungeon-redesign/planning/locks/DR-P2_LOCK_REVIEW.md) và [manifest LOCKED](docs/dungeon-redesign/planning/locks/DR-P2_LOCK.json) pin Encounters/Slice rev3, bốn target đã duyệt, K-W rev2/K-A rev1, plan và snapshot 13 ticket thực thi. Đã kiểm hash nguồn và dependencies của 21 ticket. P2 gameplay, timing/visual tích hợp và thiết bị thật chờ VERIFY-01 sau lock.

User xác nhận “Duyệt khóa DR-P2 rev1” ngày 2026-11-23. [Bản ghi duyệt](docs/dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json).

## CONTEXT — DR-P2-CONCEPT-04 · ĐÃ DUYỆT DẤU BÁO VÀ HUD BỔ SUNG · 2026-11-23

[Audit rev2](docs/dungeon-redesign/planning/DR-P2_READINESS_AUDIT_R2.md) đã đồng bộ 21 ticket. ART-01 giao 17 mẫu bốn hướng, ART-03 giao nguồn mặt đá, CODE-08/09 và VERIFY-01 dùng mapping, scale, state và ca kiểm mới. Ba approval cũ giữ đúng scope. [CUES-T01 rev1](docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-04/README.md) đã được duyệt cho dấu báo đòn thường/affix, năm dấu tiếp viện và phản hồi cửa/bình. User xác nhận “ok duyệt” ngày 2026-11-23 sau khi xem các ảnh bổ sung của CUES-T01 rev1. Đã kiểm ba cảnh affix theo K-W. P2 chưa khóa, runtime chưa triển khai.

## CONTEXT — DR-P2-CONCEPT-03 · ĐÃ DUYỆT NÚT HÓA ĐÁ REV2 · 2026-11-23

[FLASK-T01 rev2](docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-03/rev2/README.md) làm lại theo phản hồi dấu gạch khó thấy. Bình, Chính, hai Phụ và Lướt dùng mặt đá xám sứt cạnh khi chưa dùng được. Thời gian, điểm nạp, phím và lượt vẫn đọc được. Lướt còn một lượt giữ mặt sáng. Đã kiểm bốn viewport, thang xám, bầy đông và DOM 46 px/64 px. Ra trận cần kiểm nhịp đổi mặt nút Chính và độ che tại góc trên. HUD gameplay và production asset chờ lock P2.

User xác nhận “ok duyệt” ngày 2026-11-23 cho hai trạng thái mặt nút của FLASK-T01 rev2.

## CONTEXT — DR-P2-CONCEPT-02 · ĐÃ DUYỆT CHAIN WARDEN REV1 · 2026-11-22

[Bộ ảnh rev1 đã duyệt](docs/dungeon-redesign/planning/references/DR-P2-CONCEPT-02/README.md) thiết kế lại Chain Warden với cùm đối trọng và tay phóng móc. Boss đứng cao 80 px so với 40 px cho nhân vật/Grunt tiếp viện tại zoom 1. Đã kiểm 320/390/844/1440, ba đòn, năm dấu tiếp viện và điểm cắt móc ở cửa. Touch stress góc trái còn bị HUD che một phần vòng nện. P2 chưa khóa, chưa tích hợp hoặc playtest. ART-02 đã lên kế hoạch cho source bốn hướng. PACK-T01 rev2 đã được user duyệt qua “ok đúng r”.

User xác nhận “duyệt” ngày 2026-11-22 ngay sau khi xem DR-P2-WARDEN-T01 rev1.

## CONTEXT — DR-P2-SPEC-03 · HOÀN TẤT ĐẶC TẢ NHÁP CHAIN WARDEN · 2026-11-22

[S2 Slice rev3](docs/dungeon-redesign/planning/specs/DR-P2_SLICE.md) đặc tả ba đòn R08, cách áp sát, chỗ né, queue 75/50/25% và bàn giao cuối batch. [Probe](docs/dungeon-redesign/planning/evidence/DR-P2-SPEC-03/README.md) PASS trên tám hướng phòng K-W, với seed 808/42 dùng starter A1/A5/P9 và ca D05 +3,5% riêng. 336 tuyến né trong probe cơ sở/stress, 21 tuyến trong ca D05. Trace scheduler và terminal là expected. P2 còn DRAFT. Runtime, visual và playtest P2 chưa kiểm.

## CONTEXT — DR-P2-SPEC-02 · TIẾN ĐỘ, BÌNH VÀ CHECKPOINT · 2026-11-22

[S2 Encounters rev3](docs/dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) và Slice §3 giữ ledger, bình/HoT, draft, xác nhận cửa sau damage batch và checkpoint bộ nhớ trước khi công bố refill/receipt. Cùng batch Player/Boss chết thì defeat. [Probe 808/42 và vector E03–E06](docs/dungeon-redesign/planning/evidence/DR-P2-SPEC-02.md) kiểm API K-W/K-A và số học bình, runtime P2 còn chờ.

## CONTEXT — DR-P2-SPEC-01 · BẦY QUÁI · 2026-11-22

G1 đóng ở mức đặc tả. Volatile tự nổ cộng điểm dọn tuyến và elite units theo roster, với 0 charge/kill credit. [Vector seed 808 và 1](docs/dungeon-redesign/planning/evidence/DR-P2-SPEC-01/README.md) dùng K-W thật và terminal mô phỏng. Hai seed đạt hai ngưỡng, digest 808 khớp P1 review. Đề xuất AI/leash, affix và cue còn chờ lock P2.

## CONTEXT — DR-P3-SKILL-VFX-R2 · ĐÃ DUYỆT VISUAL REV1 VÀ REV2 · 2026-11-22

Người dùng chốt cả phiên rev1 đã review và bước làm lại rev2 cho tám chiêu A1–A8, với nhận xét “tạm, t chưa thật sự hài lòng nhưng vẫn xem như đã có”. [Card và nguyên văn approval](docs/combat-v2/tasks/DR-P3-SKILL-VFX-R2.md). [Rev1](docs/dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/manifest.json) là mốc đối chiếu. [Rev2](docs/dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/manifest.json) là mẫu hiện hành cho chuyển động và màu VFX. SKILL-T01 và K-A tiếp tục điều khiển các phần còn lại.

[Clip tám chiêu và cảnh phối hợp](docs/dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md) đã được kiểm trong Chrome ở 320/390 dọc, 844 ngang và 1440 desktop. Tại góc dưới phải, VFX mẫu có thể chồng lên mặt nút trong ảnh HUD. Tích hợp vào combat, thiết bị thật và nghiệm thu playtest bản tích hợp còn ở bước sau.

Phạm vi tích hợp VFX A1–A8 theo target rev2 với sự kiện thật của K-A chờ giao riêng.

## CONTEXT — DR-P3-SKILL-VFX-01 · BẢN SỬA MẤT CUE · 2026-11-22

User báo bản chơi thử chỉ thấy vòng nhấp nháy. Chrome tái hiện A1/A3/A5 có hit và mất cue nếu dồn sáu tick vào khung 100 ms. Bản sửa giữ cue đã commit đến lần vẽ đầu, sau đó dọn theo clock. Typecheck/build, 380 test, đối chiếu trước/sau Chrome (desktop A1/A3, touch giả lập A5) và smoke bundle `dungeonActionFixture-OLYTrOYu.js` PASS. SKILL-T01 rev1 tiếp tục là target, A5 vẫn có vòng theo hình duyệt. Chưa kiểm máy/điện thoại thật của người dùng. Lượt này chưa commit/push/deploy. [Card](docs/combat-v2/tasks/DR-P3-SKILL-VFX-01.md) · [Ảnh, trace và cách thử](docs/dungeon-redesign/evidence/DR-P3-SKILL-VFX-01/README.md).

Theo yêu cầu người dùng, đã dừng preview cũ PID 3388 trên cổng 5173 và mở build mới qua Wi‑Fi `192.168.1.4:5173` (PID 1524). HTTP trả 200 cho trang và bundle. Chrome giả lập 390×844 qua IP Wi‑Fi vào đúng P3 với atlas skill và Phụ 2 Chấn nổ.

[Bản P3 qua Wi‑Fi](http://192.168.1.4:5173/a-new-game/?playtest=dungeon-p3&seed=808&rewardSeed=42&actions=field&touchPause=1) giữ bản sửa mất cue. Người dùng yêu cầu xem lại hướng VFX ở mẫu mới.

## CONTEXT — DR-P2 · PLANNING MỘT MAP COMBAT · 2026-11-22

**DR-P2-PLAN-01 DONE · PLANNING ONLY.** Lượt `$dungeon-planning next` mở đúng DR-P2 sau khi DR-P1 rev2 và DR-P3 rev1 được nghiệm thu. [Plan](docs/dungeon-redesign/planning/DR-P2_PLAN.md) có audit source, ma trận kiểm và 18 ticket. [S2 Encounters](docs/dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) và [S2 Slice](docs/dungeon-redesign/planning/specs/DR-P2_SLICE.md) ở trạng thái DRAFT. Đề xuất một map nấc 1/A0 với starter và draft thật của K-A, Chain Warden theo R08 và checkpoint thưởng bộ nhớ. Các bộ A1+A5/A2+A7 là ca đối chứng.

Ba target bầy, Boss và HUD/bình còn phải làm và duyệt trước khóa P2.

## CONTEXT — DR-P3 · ĐÃ NGHIỆM THU REV1 · 2026-11-21

**DR-P3 ACCEPTED · USER MILESTONE PLAYTEST APPROVAL.** Người dùng xác nhận “duyệt tổng thể” ngày 2026-11-21 cho lát cắt K-A trên bản LAN `touchPause=1`, bundle `dungeonActionFixture-BJsTB3eF.js`. Scope gồm tám active, chín support, build/thưởng, HUD/panel và bản sửa Tạm dừng. Spec lock rev1 có hiệu lực. Evidence giữ 379 test, typecheck/build, Chrome giả lập và giới hạn fixture, thiết bị/browser theo báo cáo. [Biên bản nghiệm thu](docs/dungeon-redesign/evidence/DR-P3-VERIFY-01/ACCEPTANCE.json) · [Báo cáo và bằng chứng](docs/dungeon-redesign/evidence/DR-P3-VERIFY-01/README.md).

**DR-P3-TOUCH-PAUSE-01 ACCEPTED · USER PLAYTEST APPROVAL.** Người dùng xác nhận “oki duyệt” ngày 2026-11-21 cho bản sửa Tạm dừng tự mở khi chạm joystick hoặc ngắm Phụ 1, trên bản LAN `touchPause=1` (`dungeonActionFixture-BJsTB3eF.js`). Chrome kiểm blur lúc pointerdown ở 390 dọc và 844 ngang, chuyển tab thật và Escape. Build/typecheck và 379 test PASS. Mẫu điện thoại và trình duyệt chưa được nêu. [Card và approval](docs/combat-v2/tasks/DR-P3-TOUCH-PAUSE-01.md) · [Trace](docs/dungeon-redesign/evidence/DR-P3-VERIFY-01/touch-pause.json).

**DR-P3-VERIFY-01 DONE · Technical PASS.** Người dùng giao “fix đi” và đã sửa hai sai lệch GLYPH-T01 rev1. Panel hiện dấu cấm cạnh glyph khi K-A trả `incompatible`. Vòng hồi thật theo tick từng ô, ẩn ở ready và giữ tỷ lệ trong pause. Chrome đối chiếu 320/390 touch và 1440 desktop. Typecheck/build và 378 test PASS trước lượt sửa Tạm dừng. Evidence gồm H01–H06, hai map mô phỏng, hồi quy P1 và đo loopback/rAF. Checklist seed 808 có Chính→Phụ→Dash, draft→đổi support→nâng ô và Boss1 retry. [Báo cáo, ảnh và cách thử](docs/dungeon-redesign/evidence/DR-P3-VERIFY-01/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-VERIFY-01.md).

**DR-P3-CODE-09 DONE · Technical PASS.** HUD touch rev4 và HUD desktop gắn HP, hồi chiêu, Dash, độ sâu và tiến độ thật. Panel bản đồ, pause, draft và build dùng cùng state vi/en. Chrome kiểm H01–H06, điểm A6 tương đương chuột/touch, gắn/tháo hỗ trợ, nâng/phân giải, và retry Boss rồi gắn A7. Ca SE mobile/desktop giảm opacity phần HUD giao Player/Ward, giữ hitbox. Sáu viewport đã đo, gồm bốn góc và grayscale đại diện. Typecheck/build và 378 test PASS. Charge/hồi máu bình thuộc P2. Thiết bị thật, cold start/FPS, visual integrated và playtest acceptance còn chờ. [Ảnh và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-09/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-09.md).

**DR-P3-CODE-08 DONE · Technical PASS.** Bản thử P3 nối pose và VFX A1–A8 vào tick thật. Chrome kiểm clip tường A4, hit/miss, Dash ngắt A1, pause trong A5, hết hạn A6/A7/A8, reset và atlas lỗi rồi retry. Typecheck/build và 378 test PASS (3 ca mới). Đã đối chiếu với SKILL-T01 rev1 tại 320/390 dọc, 844 ngang và 1440 desktop. Nhóm nút chẩn đoán che Player/viền A7 ở SE khi ép camera trên 390 và 1440, đưa vào H05 của CODE-09. Chưa user visual/playtest, chưa đo cold start và FPS thiết bị. Người dùng yêu cầu xem chuyển động trước khi đánh giá. [Mockup phát lại A1–A8, có ¼×](docs/dungeon-redesign/evidence/DR-P3-CODE-08/motion/index.html) dùng clip renderer thật, loadout và quái tĩnh seed 808. [Báo cáo và so sánh](docs/dungeon-redesign/evidence/DR-P3-CODE-08/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-08.md).

**DR-P3-CODE-07 DONE · Technical PASS.** Bản thử P3 nối combat/build/thưởng chung session. Chrome kiểm đi đánh/hạ mục tiêu, mở lại mid giữ offer, pause giữ tick, claim mở cửa khi tiếp tục, Boss checkpoint lỗi rồi retry và gắn A7 vào ô phụ 2. Kiểm touch giả lập dọc/ngang, reset cùng seed và entry P1/default độc lập. Typecheck/build và 375 test PASS (3 ca mới). Mốc/target/mod và checkpoint bộ nhớ có nhãn fixture. Renderer/HUD và thiết bị thật còn chờ. [Báo cáo, trace và cách thử](docs/dungeon-redesign/evidence/DR-P3-CODE-07/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-07.md).

**DR-P3-CODE-06 DONE · Technical PASS.** Starter và offer cố định khớp cả hai vector seed 42. Claim trả build/receipt cùng một snapshot. Đã kiểm pool nhỏ, phụ Boss đầu, replay entry với token mới, checkpoint Boss lỗi rồi retry và 17 lượt chọn qua chín nấc. Typecheck/build và 372 test PASS (8 ca tập trung). Nguồn sự kiện và checkpoint dùng fixture bộ nhớ. CODE-07 nối session/clock, ghi đĩa và settlement thuộc P5. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-06/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-06.md).

**DR-P3-CODE-05 DONE · Technical PASS.** `editDungeonBuild` kiểm session/cửa sổ/revision, equip/swap, chuyển support, nâng Lv1→5 và phân giải một lần. Đã kiểm swap giữ hai CD và Ward qua clock thật, checkpoint lỗi/retry trong bộ nhớ. Typecheck/build và 364 test PASS (7 ca tập trung). CODE-06 dùng payload build. Nối session/clock và panel ở CODE-07/09, lưu đĩa thuộc P5. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-05/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-05.md).

**DR-P3-CODE-04 DONE · Technical PASS.** A5–A8 nối clock 60 Hz với batch resolver. Đã kiểm Dash trước/đúng/sau commit, điểm tường và gate đổi mask, hai CD độc lập, field/slow/expiry, Ward refresh/cạn và trụ giữ owner qua thay nguồn. Typecheck/build, 8 ca tập trung trong 357 test PASS. Chrome kiểm chuột và touch giả lập dọc/ngang, pause/reset và entry P1. Fixture dùng mục tiêu tĩnh. Visual tích hợp thuộc CODE-08, thiết bị thật và nghiệm thu P3 thuộc VERIFY-01. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-04/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-04.md).

**DR-P3-CODE-03 DONE · Technical PASS.** A1–A4 nối clock 60 Hz với resolver, xuất vùng quét/vòng xung, đoạn đường đạn thực đi và dải tia cắt tại tường. Hit/miss ở biên, góc bất đối xứng và gate engaged trên seed 808 PASS. Chrome 157 cho A2 cùng hai hit 75 damage bằng chuột desktop và touch giả lập dọc/ngang. Pause/tiếp tục/reset và hồi quy entry P1 PASS. Typecheck/build, 7 focused và 349 test toàn suite PASS. Fixture dùng mục tiêu tĩnh HP chẩn đoán. Renderer thuộc CODE-08, thiết bị thật và nghiệm thu P3 thuộc VERIFY-01. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-03/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-03.md).

**DR-P3-CODE-02 DONE · Technical PASS.** Resolver K-A tính timing/stat/cap cho 8 kỹ năng và 9 support, chạy batch hit/kill với world queries, giữ family qua pierce/chain/echo và Ward theo session. Oracle 72 cặp, S01–S07, W01–W05, wall/tie, echo và batch song tử PASS. Typecheck/build, 18 focused và 342 test toàn suite PASS. CODE-05 dùng API compatibility. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-02/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-02.md).

**DR-P3-CODE-01 DONE · Technical PASS.** Fixture riêng `?playtest=dungeon-p3&seed=808` chạy clock 60 Hz, nhận input desktop/touch, xuất start/commit/pulse, Dash và lệnh bình. Chrome kiểm H01–04 trên 390 dọc, 844 ngang và 1440 desktop. Chuột và touch đặt cùng điểm A6 với sai số chiếu dưới 0,5 CSS px và cùng CD. Typecheck/build và 324 test PASS. Entry P1 vẫn dùng layout riêng, Chrome xác nhận P1 di chuyển và không tải module thao tác P3. HUD chẩn đoán và target tĩnh dùng cho kiểm input. [Báo cáo và trace](docs/dungeon-redesign/evidence/DR-P3-CODE-01/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-CODE-01.md).

**Ưu tiên sản xuất hình ảnh:** Người dùng xác nhận “goal là gen image ít nhất có thể” ngày 2026-11-20 sau thử nghiệm A1. Ưu tiên tái dùng asset đã duyệt và tạo bằng code khi đạt target. Vẽ cue theo gameplay, dùng SVG cho glyph/khung phù hợp, xuất sẵn hoặc cache texture cho hình tĩnh. Chỉ cân nhắc ImageGen khi cần concept mới hoặc còn thiếu hình mà reuse và code chưa đạt chuẩn. Đây là mục tiêu giảm số ảnh sinh mới. Đánh giá tốc độ tải theo lượng byte trên đường tải ban đầu và thời gian đo được.

**DR-P3-ART-03 ACCEPTED · USER VISUAL APPROVAL cho source/export.** Người dùng xác nhận “duyệt” ngày 2026-11-20 trong hội thoại hiện tại cho header, chân dung HP và mặt ấn production rev1. Một frame ImageGen production cho hai WebP, một mặt ấn SVG tĩnh. Ba export tổng 46.311 B. Chrome kiểm 13 ảnh ghép trên capture P1 seed 808 ở 320/390 dọc, 844 ngang có inset và 1440 desktop. Typecheck/build và byte dist PASS ở lượt bàn giao. Ca 390 SE có bounds Player giao nút Bình trong ảnh ghép, CODE-09 H05 kiểm lại với camera/hitbox tích hợp. Entry/cold start, HUD tích hợp và playtest thiết bị còn chờ. [Bàn giao và ảnh](docs/dungeon-redesign/evidence/DR-P3-ART-03/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-ART-03.md).

**DR-P3-ART-02 DONE · Technical PASS cho source/export.** Bàn giao 20 glyph cho CODE-09. A1/A2/Dash dùng Q7B, 17 glyph mới gộp trong một SVG 3.352 B, dùng 0 ImageGen. Chrome kiểm 18/24 CSS px ở DPR 1/2 và đối chiếu target trên capture P1 seed 808 ở 320/390 dọc, 844 ngang, 1440 desktop, grayscale, crowd và bốn góc. Typecheck/build PASS. HUD tích hợp, tải lúc entry và thiết bị thật còn chờ. [Bàn giao và ảnh](docs/dungeon-redesign/evidence/DR-P3-ART-02/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-ART-02.md).

**DR-P3-ART-01 DONE · Technical PASS trong phạm vi source/export.** Tái dùng atlas Q7C cho A1/A2/A7, một sheet ImageGen cho pose cast/ghì súng còn thiếu, trụ và cue vẽ bằng code. Atlas mới gồm 16 pose và 16 hướng nòng, tổng 74.019 B PNG + JSON. Đã đối chiếu bốn hướng, 320/390 dọc, 844 ngang và 1440 desktop, crowd/grayscale và tám ca góc trên capture P1 seed 808. Typecheck/build và kiểm export/hình học PASS. Gói này giao cho CODE-08; preload, runtime P3, cold start và playtest thiết bị còn chờ tích hợp. [Bàn giao và ảnh so sánh](docs/dungeon-redesign/evidence/DR-P3-ART-01/README.md) · [Card A-H2](docs/combat-v2/tasks/DR-P3-ART-01.md).

**DR-DUNGEON-WALK-01 ACCEPTED · USER PLAYTEST APPROVAL.** Người dùng xác nhận “duyệt” ngày 2026-11-20 cho nhịp bước Player trên bản thử dungeon P1 rev2 local seed 808. Đã khôi phục vòng hai pose Q7C theo quãng đường thực, độ nhún và trở về idle khi dừng. Chrome kiểm WASD bốn hướng, joystick 390 dọc/844 ngang, thả/cancel, tường, pause/resume và reset. Typecheck/build và 313 test PASS ở lượt sửa. Thiết bị/browser người dùng thử chưa được nêu. [Card và trace](docs/combat-v2/tasks/DR-DUNGEON-WALK-01.md).

Thử nghiệm `DR-P3-CODE-ART-STUDY` theo yêu cầu user đã hoàn tất. Pose A1 hướng đông và cung chém được vẽ bằng code, so với Q7C/target đã duyệt trên cảnh Phaser P1 seed 808. Cue đọc được trong crowd/grayscale. Pose chưa khớp chi tiết và động tác quét Q7C. PNG thử 1.423 B, so với 3.325 B của pose Q7C tách riêng. Chrome headless ghi trung vị 1,9 ms cho 120 lượt vẽ dùng lại texture và 36,7 ms nếu dựng lại từng pose rồi đọc khung. Atlas chung vẫn thuộc đường tải ban đầu. Lượt này chưa đo cold start/thiết bị thật. Approval, lock và ticket production chưa đổi. [Hồ sơ thử nghiệm](docs/dungeon-redesign/evidence/DR-P3-CODE-ART-STUDY/README.md).

Người dùng xác nhận **“Duyệt khóa DR-P3 rev1”** ngày 2026-11-20 ngay sau khi xem hồ sơ. Manifest chuyển **LOCKED** với đúng 20 artifact đã trình, gồm 5 spec, 4 target visual cùng manifests, Plan rev2 và K-W rev2. Actions/Resolution/Rewards cụ thể hóa S3. Delta HUD/input áp dụng ở entry P3 với touch rev4. Desktop/foreground panel dùng target rev1 riêng. [Manifest đã khóa](docs/dungeon-redesign/planning/locks/DR-P3_LOCK.json) · [Approval](docs/dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json) · [Bản DRAFT đã trình](docs/dungeon-redesign/planning/locks/DR-P3_LOCK_R1_DRAFT.json).

Khi chuẩn bị hồ sơ đã kiểm thứ tự P0, dependency của 21 ticket và hai vector RNG thưởng seed 42. Lượt khóa tái kiểm SHA-256 của 20 artifact và các binding trong bốn manifest visual. Selector chọn DR-P3-ART-01. Lượt này ghi nhận spec lock. Runtime K-A, đối chiếu hình tích hợp và nghiệm thu thiết bị thật thuộc các ticket sau khóa.

Người dùng xác nhận **“Duyệt visual DR-P3-SKILL-T01 rev1”** ngày 2026-11-19 trong hội thoại hiện tại, cho pose hướng đông, dấu hiệu A1–A8, thứ tự thị giác với threat và tỷ lệ trụ. DR-P3-CONCEPT-01 ACCEPTED ở phạm vi visual. ART-01 cần spec lock P3. Hướng bắc trong bộ ảnh dùng pose Q7C, hướng nam/tây và chuyển động thật còn chờ production. [Manifest pose và approval](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json).

Người dùng xác nhận **“Duyệt visual DR-P3-GLYPH-T01 rev1”** ngày 2026-11-19 trong hội thoại hiện tại. DR-P3-CONCEPT-02 ACCEPTED ở phạm vi hình, nghĩa và độ dễ đọc của 20 glyph tại 24/18 px, cùng dấu hiệu ready/CD/incompatible và bản trùng. Đã đối chiếu bốn viewport, grayscale, crowd và bốn góc. Ảnh khớp SHA-256 bản đã trình. ART-02 cần spec lock P3. Tương tác runtime, build và thiết bị thật chưa kiểm. [Bảng glyph và ảnh ghép](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-02/README.md) · [Manifest và approval](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json).

User giao thay cụm phím mobile theo ảnh, viền Auto vàng xoay trên Chính và joystick dời đến bất kỳ điểm chạm trống trong nửa trái. Rev4 giữ HUD phủ trên sân và HP góc trên trái. [Vị trí và contract touch](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/README.md) · [HTML offline](C:/Users/trida/.codex/visualizations/2026/11/19/01a1f40f-49fb-75d1-8b4a-f2413f328c91/CURSEBREAK-HUD-rev4.html).

Chrome đã thử nhân vật P1 di chuyển thật với joystick và kiểm 320/390 dọc, 844 ngang, hai ngón, kéo qua vạch giữa, up/cancel, pause và Auto. Combat/HP/tiến độ P3 là minh họa trong fixture. Thiết bị vật lý chưa thử. [Trace](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/browser-v4.json).

Người dùng xác nhận **“duyetj”** ngày 2026-11-20 cho visual HUD mobile rev4 và bố cục/joystick đã trình. Kết quả duyệt áp dụng cho bản thử. Playtest P3 trên thiết bị thật còn chờ. [Target và approval](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/manifest-v4.json).

Đã xử lý findings P3-AUDIT-01/02 về hồ sơ. Plan rev2 và delta có precedence riêng cho Actions §2–3: camera phủ sân, HUD định tuyến input riêng, joystick giữ pointer qua trung tuyến và flush khi hủy/đổi panel. CODE-01/CODE-09/VERIFY-01 rev2 có ca H01–06. Nội dung và hash spec rev1/target mobile rev4 giữ làm bằng chứng. [Plan rev2](docs/dungeon-redesign/planning/DR-P3_PLAN_R2.md) · [Delta HUD/input](docs/dungeon-redesign/planning/specs/DR-P3_HUD_INPUT_DELTA.md) · [Audit lịch sử](docs/dungeon-redesign/planning/DR-P3_READINESS_AUDIT.md).

Bộ `DR-P3-DESKTOP-PANEL-T01 rev1` đã được người dùng xác nhận **“duyệt”** ngày 2026-11-20 trong hội thoại hiện tại. CONCEPT-04 ACCEPTED cho bố cục desktop và foreground panel draft/build/pause/bản đồ, gồm hình thức header, chân dung HP và mặt ấn. SHA-256 của 11 ảnh khớp manifest lúc trình. ART-03 sở hữu nguồn production sau lock. Planning audit PASS. Runtime P3 và thiết bị thật chưa kiểm. [Approval](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1.json) · [Manifest lúc trình](docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1-review.json).

Bản build đã kiểm được bàn giao qua Wi-Fi cổng `5173`, đường vào `playtest=dungeon-p3&seed=808&rewardSeed=42&actions=field&touchPause=1`.

## CONTEXT — DR-P1 · WORLD REV2 ĐÃ NGHIỆM THU · 2026-11-19

User giao “next tới khi ra bản chơi thử đc, k cần dừng lại hỏi, feedback trên bản thử của spec only”. Đã bàn giao candidate fixture local trên nhánh `codex/dungeon-skill-rework`, nền `dc16744`. [Phạm vi và quyền thử](docs/combat-v2/tasks/DR-P1-REV2-PLAYTEST.md) · [Checklist và ảnh renderer](docs/dungeon-redesign/evidence/DR-P1-REV2-PLAYTEST/README.md).

- Concept bất đối xứng và seed đã được user chốt. Generator v3 đưa sảnh/cánh lệch, cửa nối, đoạn ngoặt và Boss vào renderer thật. **Mới** tạo seed mới, **Đặt lại** giữ seed và cùng mask, **Cửa** mở ca thử với cùng seed. `rev=1&seed=808` mở baseline. [Delta](docs/dungeon-redesign/planning/specs/DR-P1_ASYMMETRIC_RUN_DELTA.md) · [Audit 72 mask](docs/dungeon-redesign/evidence/DR-P1-ROOM-SHAPES-R2/README.md).
- Ca Boss chặn ngay khi engaged, hai tấm trượt 300 ms khi đang chơi, pause giữ frame và clear/reset hủy pose. Tiến độ là mô phỏng trong fixture. P5 còn sở hữu identity/persistence của expedition thật và các mốc combat vẫn theo P0. Thứ tự P1→P3→P2→P4→P5→P6.
- 313/313 tests, typecheck/build và sweep 104 seed đạt. Chrome đã chơi file offline, đi vào sảnh qua touch 390, đi qua gate touch 320 và WASD đủ bốn hướng, kiểm đổi seed/reset, pause, đường quay lại, pending và clear. [Trace](docs/dungeon-redesign/evidence/DR-P1-REV2-PLAYTEST/browser-check.json).
- Bản HTML offline đã chạy bằng Chrome và SHA-256 khớp lock rev2. Wi-Fi là đường thử đã dùng trước đó. Lệnh mở lại server nền LAN bị auto-review từ chối vì sẽ chia sẻ HTML/code/asset với các thiết bị trên mạng nội bộ. [Bản offline](C:/Users/trida/.codex/visualizations/2026/11/18/01a1ef48-9c0a-7b52-8d3f-9db433c17afc/DR-P1-rev2-playtest.html).
- Người dùng xác nhận “duyệt r” ngày 2026-11-19 cho bản thử spec rev2 gồm phòng bất đối xứng, seed/reset và animation cửa Boss. [Approval bản thử](docs/combat-v2/tasks/DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử) · [Lock rev1](docs/dungeon-redesign/planning/locks/DR-P1_LOCK.json) · [Baseline verify](docs/dungeon-redesign/evidence/DR-P1-VERIFY-02/REPORT.md). Chưa commit/push/deploy.

- **LOCKED — USER SPEC-LOCK APPROVAL.** Người dùng xác nhận “Duyệt khóa DR-P1 rev2” ngày 2026-11-19. Lock áp dụng đúng 37 artifact đã trình, gồm precedence với S1/G2, catalog v3, lifecycle seed, motion 300 ms, binding ENV/fog/minimap và coverage W01–09. [Manifest rev2](docs/dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json) · [Approval](docs/dungeon-redesign/planning/locks/DR-P1_LOCK_APPROVAL_R2.json) · [Review rev2](docs/dungeon-redesign/planning/locks/DR-P1_LOCK_R2_REVIEW.md).
- **Technical PASS cho world rev2.** Đã tái kiểm 16 bố cục vi/en, 8 pose góc phòng có cutaway, 3 smoke browser, 6 reject v3 và 24 test tập trung. Hướng dẫn thử qua sảnh, Mới/Đặt lại và cửa Boss ghi trong report. Thiết bị thật/iOS/Safari và combat động chưa có coverage. [Báo cáo và checklist](docs/dungeon-redesign/evidence/DR-P1-REV2-REVIEW/REPORT.md) · [Trace](docs/dungeon-redesign/evidence/DR-P1-REV2-REVIEW/browser.json).
- **ACCEPTED — USER MILESTONE APPROVAL.** Người dùng xác nhận “Nghiệm thu DR-P1 rev2” ngày 2026-11-19 cho world fixture đã bàn giao. K-W rev2 là input của DR-P3 theo P0 §5. [Bản ghi nghiệm thu](docs/dungeon-redesign/evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) · [Thứ tự và hợp đồng P0](docs/dungeon-redesign/planning/DR-P0_PLAN.md).

Đã bàn giao K-W rev2 cho planning DR-P3.

## CONTEXT — DUNGEON-PLAN-FLOW-03 / C11 (2026-11-16, task đồng thời)

**Goal hiện tại:** giữ dungeon rework plan→lock→implement→nghiệm thu từng milestone; sửa selector để follow planning order/dependencies P0 đã duyệt. Goal rework tổng thể chưa hoàn tất. Task correction chỉ tooling/docs, không thực hiện action milestone được dry-run đề xuất.

- **Nguồn order:** [DR-P0_PLAN rev1](docs/dungeon-redesign/planning/DR-P0_PLAN.md) §6: P1→P3→P2→P4→P5→P6; contracts §5 kiểm producer trước consumer. P0 approval user y2026-11-15 giữ nguyên file/bytes; C11 user làm đi giao correction sau khi agent nhận sai lệch array numeric.
- **Tool:** [next.mjs](docs/dungeon-redesign/planning/next.mjs) đọc PROGRESS.orderSource path/revision/LFhash/approval và bảng P0, resolve records theo ID; array order không là authority. Missing/stale nguồn/IDs hoặc dependency mâu thuẫn trả repair_progress kèm prompt, không fallback hoặc tự đổi approved order. Report có planningOrder/orderSource.
- **Nguồn đọc tiếp:** [WORKFLOW rev3](docs/dungeon-redesign/planning/WORKFLOW.md), [PROGRESS](docs/dungeon-redesign/planning/PROGRESS.json), [format](docs/dungeon-redesign/planning/PROGRESS_FORMAT.md), [skill](.agents/skills/dungeon-planning/SKILL.md), [card](docs/combat-v2/tasks/DUNGEON-PLAN-FLOW-03.md), [log C11](docs/dungeon-redesign/DESIGN_CHECKLIST.md).
- **Quyền/gates:** next giao một bước tự chọn, status chỉ kiểm; spec/target/lock/acceptance thật vẫn cần đúng scope. Không phục hồi global lock từ P0 prose cũ. Thiếu/sai thì sửa cụ thể + prompt/điều kiện đạt, không trình review bản biết thiếu. Không tự push/main/deploy/shutdown từ lệnh một lần đã kết thúc ở session trước.
- **Progress/sửa đồng thời:** task này chỉ reorder/bind nguồn order, không reset record/approval. Session C10-P1-FLOW đồng thời đang cập nhật plan/S1 rev3, snapshots rev2 và design tickets/ledger cho migration P1; [readiness](docs/dungeon-redesign/planning/DR-P1_READINESS_C10.md)/[card C10](docs/combat-v2/tasks/C10-P1-FLOW.md) là nguồn scope đó. Không gộp hoặc hoàn tác những edits đó trong correction selector. P0 rev1 không đổi; user y cho P1 rev2 không tự approve rev3/lock/targets. Action milestone cụ thể đọc actual PROGRESS/status sau khi dữ liệu session đó cập nhật.
- **Validation:**35focused Node tests PASS (27regression+8P0source/order/deps/CRLF), actual next/status đúng order/source; protected hash/links/diff kiểm cuối. Không game build/typecheck/tests, runtime/assets/DDR/Bible/dependency mới. Log giữ đủQ01–Q61/C01–C11; Q61 thu hồi.
- **Git:** branch codex/dungeon-skill-rework; baseline dc16744; main63f4f3b88826eb556664bf240e8be538e8f654e6. Package-lock diff có trước/hash42f4579f... giữ nguyên, không stage/reset. Task này không giao push/shutdown; chỉ correction local và handoff, commit xem gitlog.

**ONE NEXT ACTION: User gọi $dungeon-planning next ở session mới; agent thực hiện một bước repair/planning theo order P0 đã duyệt.**

## LỊCH SỬ TRƯỚC C10 — DR-P0-VERIFY-01 / AUDIT TOÀN REWORK (2026-11-15)

**Goal hiện tại:** chốt và planning đầy đủ dungeon/skill/build/reward trước implementation; goal rework tổng thể chưa hoàn thành. User giao “Rà soát planning toàn rework. Kiểm coverage, dependencies, specs và approved targets. Chuẩn bị bản spec-lock hoàn chỉnh để t review; chưa implement.” Phase lock-readiness review, chỉ docs. Audit/report hoàn tất; **closure BLOCKED / AWAITING USER REVIEW**, chưa đủ artifacts để cung cấp spec-lock hoàn chỉnh đủ điều kiện khóa.

- **Baseline/quyền:** R01–R12 Design V1/C09 tại cc6f54c, R12 amended; P0 plan rev1 và P1 plan/S1 rev2 user “y”,2026-11-15 APPROVED — PLANNING ONLY, giữ nguyên bytes. Giữ Q01–Q61/C01–C09, Q61 thu hồi. User mở audit sớm không tự mở detailed planning P2–P6/child SPEC-CONCEPT/implementation hoặc hủy approval cũ.
- **Artifacts:** [DR-P0_CLOSURE rev1](docs/dungeon-redesign/planning/DR-P0_CLOSURE.md), [exact inventory rev1](docs/dungeon-redesign/planning/DR-P0_LOCK_INVENTORY.md), [SPEC_LOCK audit packet rev1](docs/dungeon-redesign/planning/SPEC_LOCK.md), [ticket audit rev2](docs/dungeon-redesign/planning/tickets/DR-P0-VERIFY-01.md). Lock DR-LOCK-01 **revision0 NOT_LOCKED**, packet revision1 không phải lock revision1; approval packet/global lock NONE, không đề nghị khóa bản thiếu.
- **Coverage/deps:** đọc R01–R12/C09/P0/P1/S1 và17tickets.32/32coverage có owner,0/32đóng đủ chuỗi release spec→ticket→refs/AC; không phủ nhận lát cắt S1.2plans(P0/P1),1spec(S1),17tickets(P0×2/P1×15);0/6spec packages SPEC_READY,0TARGET dungeon mới approved. P1 artifact DAG không vòng; full release DAG/payload audit PARTIAL/UNVERIFIABLE phần thiếu, không dùng thiếu runtime trước code làm gate vòng.
- **Blockers L01–L08:** detailed P2–P6; release random-route algorithm/3architecture coverage; K-E collider/member/offset/envelope/D06/placement-order/worked feasibility45–70 + route budgets; Atlas continuous sample/timestamps/comparison; targets mới; Boss escape↔mod legality; K-X entry/pending/terminal/storage/claim/refill; K-U HUD lanes/input/audio/tutorial/device/full-loop protocol. Owner/output/cách đóng theo report§3–5. Không tự giảm density/nới geometry/cắt scope hoặc dời thiết kế sang CODE sau lock.
- **Sửa consistency:**14ticket con P1 revision3 chỉ sửa metadata approval lỗi thời (trước ghi P1/S1 chưa approved); requirements/deps/AC giữ rev2. Không gán user approval mới cho rev3, targets/global lock vẫn NONE. PLAN-01/P0/P1/S1 approved bytes giữ nguyên; prior/current hashes tại inventory. L09/L10 FIXED không đóng blocker thiết kế L01–L08.
- **Targets/evidence:**3P1 target IDs ENV/CAMERA/MINIMAP vẫn path/rev/hash/approval NONE; scope actor/rarity/skill/Boss/HUD/build/tree/result khác chưa target inventory/tickets thật. Baseline floor/crowd/atlas-metadata hash/path kiểm lại, không visual QA mới; screenshot desktop Q7C1440×900. Không footage/concept/artwork/production mới, không target giả hoặc tự approval.
- **Validation PASS:**28Markdown/300local links/39anchors/46current hashes/32coverage rows/15node P1 DAG không vòng;14child reverse metadata khớp input rev2 hashes, approved P1 bytes/Review commit hash/protected tracked paths/package-lock giữ nguyên, git diff --check PASS. P0 approved plan/PLAN-01 không sửa. Không game build/typecheck/tests hoặc runtime/device/FPS/latency/audio audition/visual/user playtest mới. Không ACCEPTED P0-VERIFY-01/milestone vì AC closure còn thiếu; audit complete khác spec readiness.
- **Flow:** WORKFLOW rev1 giữ gates; drafts rev5 chỉ progress. Planning order P1→P3→P2→P4→P5→P6→closure giữ nguyên; các task SPEC/CONCEPT để đóng gap khi user giao. CODE/ART production/integration cần global lock valid + exact approved spec/target/deps + execution assignment/A-H2 trong session mới. B1 vẫn PAUSED/REVERTED; Boss production trial riêng bên dưới.
- **Git:** branch codex/dungeon-skill-rework, HEAD0ee02af70ab530ad81c0ff84069b7e4fbf68fd9a; main63f4f3b88826eb556664bf240e8be538e8f654e6. Chỉ Markdown, không commit/push/Pages/shutdown. Existing package-lock SHA25642F4579FD99A0D649C9918E0EAE48821AA23A2CEC57AEDD71C105841AAD1359D giữ nguyên, không stage/reset. Runtime/assets/tests/Review/log/Harness/DDR/Bible/skills không sửa.

**ONE NEXT ACTION: User review audit packet rev1 tại SPEC_LOCK.md và findings L01–L08; dừng chờ giao planning/design-only đóng gap, chưa implementation.**

## THEO DÕI RIÊNG — BOSS-EASE-01 V1 DEPLOYED (2026-11-13)

User **“ok triển đi”** duyệt V1 sau [proposal +720fixtures/15run](docs/boss-balance/PROPOSAL.md). Cho phép implementation/production trong scope Boss hiện tại, không V2/B1. [Bàn giao/validation](docs/boss-balance/IMPLEMENTATION.md). Tích hợp trên remote46c45bb, giữ nguyên B1 REVERTED / PAUSED BY USER.

- Config production đúng candidate: damage32/36/14 cả2phase; phase2 windup.8/recovery.48/cooldown.65/chase×1.05/followup gap.45/windup.8/combo recovery1.05. Giữ HP2400/threshold50%/transform1.4s/geometry15shots/player/build/spawn/deadline/art/audio/progression. Chỉ production file `src/game/config/balance.ts`; sửa focused tests/GAME_BRIEF/docs tương ứng, không DDR.
- PASS npmtest33files +typecheck/build. Production measurements144fixtures/3runs/combo probe khớp JSON candidate đã duyệt hoàn toàn, seed808 thắng242.70s/12HP. Không suy human winrate. Experiment runner pin git baseline78bc558, không lấy V1 làm baseline lần sau.
- Chromium390×844/1440×1000 PASS native touchDash/keyboardmovement, phase1.62/phase2.8/gap.45/followup.8/aimlock/transform, renderer vi/en/nooverflow/0pageerror; dist smoke cả2viewport clock/input/boot PASS. Evidence/screenshot trong docs/boss-balance/evidence. Fixture cấp Boss/positions/HP và step/render có kiểm soát; chưa humanfeel/device/iOS/Safari/FPS hoặc fullrunbrowser. Giữ rủi ro quá dễ build mạnh đã nêu trong proposal.
- Đã push main **b0c3760**, [Pages43335714506](https://github.com/gizgity/a-new-game/actions/runs/43335714506) **completed/SUCCESS**, job131591239279 đúng headSHA. [Game](https://gizgity.github.io/a-new-game/?v=b0c3760) / [Boss trial](https://gizgity.github.io/a-new-game/?playtest=boss&v=b0c3760). Curl live proxyCONNECT403 nên chưa liveHTTP/hash; xác nhận deploy qua GitHubconnector. Commit bàn giao sau chỉMarkdown, khôngredeploy. Bản duyệt implementation không phải user playtest acceptance.
- Cách thử sau deploy: `?playtest=boss` bắt đầu3:40/1150kills/build cấp sẵn/không lưu; thêm50kills hoặc chờ4:00 để Boss xuất hiện, đánh đến50%HP. Mobilejoystick/Lướt, desktopWASD/Space: né slam rồi sweep, tận dụng recovery; mong đợi báo đòn/khoảng phản công rõ và damage thấp hơn. Thử thêm run thường để kiểm tài nguyên thực; phản hồi đòn/build/HP/thiết bị nếu quá khó/dễ.

**ONE NEXT ACTION: User thử Boss phase2 trên bản b0c3760 và phản hồi độ khó; dừng, không tự tune thêm hoặc mở V2/B1.**

## PAUSED — B1 REVERTED / PAUSED BY USER (2026-11-12)

User: “revert hết đi, k đúng ý t, để t suy nghĩ lại”, hội thoại hiện tại, không permalink. Đã hoàn tác toàn bộ sáu commit exploration B1 của phiên (e298978,8c9a76c,aa531cc,bff03d8,788a941,78bc558) về baseline41407d5; gỡ toàn bộ concept/research/prompts mới khỏi cây hiện hành. Giữ lịch sử git và các thay đổi/approval đã có trước phiên, gồm Gate A cho design. Không có artwork/spec nào của phiên được approved.

B1 **PAUSED BY USER**. Task card cũ được khôi phục để giữ lịch sử, không phải lệnh tiếp tục hoặc hướng đã chọn. Không tạo concept mới, không khôi phục proposal vừa bỏ, không gameplay/Three.js/production/B2. Game code/production assets chưa từng thay trong phiên; không build/deploy ở lượt hoàn tác. Chỉ thêm snapshot tạm dừng vào tài liệu đã khôi phục.

**ONE NEXT ACTION: DỪNG, chờ user suy nghĩ và đưa chỉ dẫn mới.**

## LỊCH SỬ — A-H4 DRY RUN (2026-11-12)

**A-H4: PASS — kiểm tình huống trên tài liệu, chưa user acceptance.** [DRY_RUN_REPORT.md](docs/combat-v2/DRY_RUN_REPORT.md): TC-01/02/03/04 PASS, audit consistency sau sửa PASS. Không chứng minh tuân thủ trong implementation thực tế.
- A-H1 Revision 2, A1 Revision 1, A2 Revision 1, A3 v1, A-H2 v1 đã được user duyệt; A-H3 nối AGENTS ở `1630896`. Giữ approval cũ; không tự cấp approval mới.
- Sửa nhãn approval/tiến độ cũ trong Experience Vision, Design Bible, Reference Protocol, Master Plan; bỏ tiến độ cũ ở đầu Harness, giữ nguyên contract. Chi tiết/evidence tại báo cáo.
- Validation: đọc lại bốn TC và audit toàn bộ sau sửa, kiểm links cục bộ/diff/scope Markdown; không chạy game/build/tests/deploy, không tạo refs/assets/task B1, không sửa ART_BIBLE/DDR.
- **Gate A: READY FOR USER REVIEW**, chưa APPROVED. B1 chưa mở; A-H4 chưa được user nghiệm thu. Commit của lượt này chứa báo cáo và snapshot CURRENT này; SHA được bàn giao trong phản hồi cuối.
- **NEXT ACTION DUY NHẤT: DỪNG, chờ user review A-H4 và quyết định Gate A.** Mục CURRENT này ưu tiên hơn mọi trạng thái/NEXT ACTION lịch sử bên dưới; không tự bắt đầu B1 kể cả sau resume.

## LỊCH SỬ COMBAT V2 — không phải chỉ thị hiện hành

## CURRENT — COMBAT V2 DOCUMENT AUDIT / A-H2 REVIEW (2026-11-12)

**Ưu tiên mục này hơn mọi NEXT ACTION lịch sử bên dưới.** Theo user yêu cầu sửa lỗi sau audit và rà lại một lượt:
- `docs/combat-v2/HARNESS.md` A-H1 APPROVED: đã bỏ NEXT ACTION/trạng thái tiến độ cũ khỏi harness cố định; Harness chỉ là process/boundaries/verify, camera/art/style/balance chỉ là baseline có thể thay (commit `ec05156`).
- `AGENTS.md`: **đã thêm chỉ dẫn bắt buộc cho task V2** đọc Harness/spec/refs, gate/STOP/audit; không khóa art direction (commit `1630896`).
- `docs/combat-v2/MASTER_PLAN.md`: bỏ câu four facings/phase 50% như tiêu chí cứng; đồng bộ DOC → ART → CODE → REVIEW, trạng thái A-H3 linked (commit `edb212b`).
- A1/A2/A3 được user chấp nhận theo từng lượt; **A-H2 TASK_CARD_TEMPLATE.md vẫn PROPOSED**, user chưa duyệt template. **A-H4 dry run chưa làm; Gate A chưa hoàn tất.**
- V2-01/02 là **Preview App**, không phải Harness. Chưa production redesign, chưa B1 concept/implementation; sửa tài liệu chỉ docs, không chạy build/deploy.
- **NEXT ACTION DUY NHẤT:** user rà/duyệt A-H2 task template; sau đó A-H4 dry run (A-H3 đã nối AGENTS). Nếu audit thấy lỗi thì sửa trong scope tài liệu, không tự nhận đã đạt Gate A.

## COMBAT EXPERIENCE V2 — KẾ HOẠCH ĐỀ XUẤT (2026-11-12)

Master roadmap: [docs/combat-v2/MASTER_PLAN.md](docs/combat-v2/MASTER_PLAN.md), commit `fd38cba`. **A0 APPROVED TO PROCEED — user cho bắt đầu A-H1 ngày 2026-11-12; chưa duyệt Design Bible, artwork, gameplay.** Thứ tự (đã sửa): A0 roadmap → A-H1 Harness Contract → A1 Experience Vision → A2 Visual Language → A3 Reference Protocol → A-H2/H3/H4 Design Card / Enforcement / Dry Run (Gate A) → B Combat Core → C Evolution → D Enemies/Boss → E HUD/Audio/Full-run. Mỗi thay đổi: design card → visual approval → một task implementation → preview app review → acceptance & handoff. V2-01/V2-02 là preview app implemented, chưa user acceptance; Design Harness thực sự chưa tạo. **A-H1 đã được duyệt ở Revision 2; chuyển sang A1 PROPOSED, chờ user duyệt, không mở A2/B1.**

## ĐÍNH CHÍNH V2 — DESIGN HARNESS KHÁC PREVIEW APP (2026-11-12)

User: “harness là bộ khung bắt buộc codex tuân theo, k phải preview, chưa có 1 harness nào đc tạo ở thời điểm hiện tại, chỉ có 1 app preview”. **Nguồn đúng:** [MASTER_PLAN.md](docs/combat-v2/MASTER_PLAN.md), revision `297c126`. V2-01/02 là **PREVIEW APP** đã triển khai, không phải Design Harness. **Design Harness = NOT CREATED / NOT APPROVED**: hệ contract Codex phải theo (spec, refs đã duyệt, 1 task 1 thay đổi, gate, compliance, stop, handoff). Giữ tên file/URL `design-harness.html` lịch sử để tránh breaking change, nhưng không dùng tên ấy để tuyên bố có Design Harness.

**Lịch sử:** A0 cho phép tiếp tục; A-H1 đã được duyệt Revision 2 và A1 hiện PROPOSED (xem CURRENT ở dưới). Chưa enforcement. A1/B1/artwork/gameplay chưa mở. Không tự ghi decision DDR hoặc coi preview success là approval.

## ACTIVE COMBAT-V2 WORK — A-H1 DESIGN HARNESS CONTRACT (2026-11-12)

User “ok, bắt đầu lại đi” cho phép tiến từ A0 roadmap sang A-H1, **không phải duyệt Harness/visual**. A0: [MASTER_PLAN.md](docs/combat-v2/MASTER_PLAN.md) revised `4356c10`. Đã tạo [HARNESS.md](docs/combat-v2/HARNESS.md) **DRAFT PROPOSED**, commit `de07e03`: source priority, 1 prompt/1 change, design/reference/approval/implementation/review gates, STOP cases, audit/acceptance, separation preview app. **A-H1 mới là tài liệu đề xuất; chưa nối AGENTS/enforce; A1/A2/A3/A-H2/H3/H4 và artwork chưa bắt đầu.**

**NEXT ACTION DUY NHẤT: user review/chỉnh/duyệt A-H1 HARNESS.md.** Không mở A1 Experience Vision hoặc B1 cho tới khi A-H1 được chốt. V2-01/02 vẫn là preview app, không phải Design Harness. Lượt này docs-only; không build/deploy/DDR.

## A-H1 REVISION 2 — PROCESS-ONLY HARNESS (2026-11-12)

Theo phản hồi user, đã sửa [HARNESS.md](docs/combat-v2/HARNESS.md) revision `463ce59`: **Harness chỉ khóa phương thức làm việc, boundaries, quyền approval, STOP và verify; không khóa top-down ¾, 4 hướng, art direction, palette, silhouette, HP hay VFX**. Những thứ này là baseline fallback trong Art Bible/brief cho tới khi một design mới được user duyệt thay đổi scope tương ứng; được phép đổi ý, phải ghi revision/supersedes và impact. **A-H1 PROPOSED — awaiting user review**; chưa enforce AGENTS, chưa A1 hoặc production. **NEXT ACTION: user duyệt/chỉnh A-H1 revision 2.**

## COMBAT-V2 CURRENT — A1 EXPERIENCE VISION (2026-11-12)

User “ok, làm tiếp đi” sau A-H1 Revision 2 cho phép chốt **A-H1 process-only contract**, không chốt art/gameplay. [HARNESS.md](docs/combat-v2/HARNESS.md) đã ghi A-H1 APPROVED ở commit `aa4f1e9`; **Design Harness tổng thể chưa hoàn chỉnh** (A-H2/H3/H4, A2/A3 còn thiếu; chưa nối AGENTS). Đã tạo **A1 Experience Vision — PROPOSED** tại [EXPERIENCE_VISION.md](docs/combat-v2/EXPERIENCE_VISION.md), commit `f0ba7bd`; [MASTER_PLAN.md](docs/combat-v2/MASTER_PLAN.md) cập nhật `da80eae`. Đây là outcome/anti-goal và mốc quan sát đầu/giữa/cuối run, không khóa art style, góc nhìn, camera, damage hoặc animation; không sửa production, balance, preview, DDR. **NEXT ACTION DUY NHẤT: user review/chỉnh/duyệt A1; chưa mở A2 hoặc B1.** Docs-only, không build/deploy.

## COMBAT V2 — CURRENT: A2 VISUAL LANGUAGE (2026-11-12)

User chấp nhận A1 Experience Vision: “phần này thì được r á”; tiếp đó chỉ đạo làm ngay A2. Đã tạo [DESIGN_BIBLE.md](docs/combat-v2/DESIGN_BIBLE.md) **PROPOSED Revision 1**, commit `90ba5e6`; cập nhật [MASTER_PLAN.md](docs/combat-v2/MASTER_PLAN.md) commit `3c04854` với lịch DOC → REFERENCE → APPROVAL → CODE → VERIFY → ACCEPTANCE. **Harness A-H1 approved; harness tổng thể chưa enforce.** Các lựa chọn art style/top-down ¾/palette/camera đều là baseline có thể thay, không phải luật cố định. Docs-only, không sửa production/code/assets/DDR, không build/deploy.

**NEXT ACTION DUY NHẤT: user review/chỉnh/duyệt A2 DESIGN_BIBLE.md.** Sau đó A3 References Protocol → A-H2 template → A-H3 enforcement → A-H4 dry-run → thiết kế & duyệt B1 → CODE B1 → nghiệm thu. Không mở A3/B1 trước approval.

## CURRENT V2 — A3 REFERENCE PROTOCOL (2026-11-12)

User “ok tiếp đi” duyệt **A2 Visual Language revision 1**, chỉ creative direction, không duyệt production artwork. [DESIGN_BIBLE.md](docs/combat-v2/DESIGN_BIBLE.md) đánh dấu APPROVED. Đã tạo [REFERENCE_PROTOCOL.md](docs/combat-v2/REFERENCE_PROTOCOL.md) **A3 PROPOSED revision 1**, commit `51c3933`; quy định loại ref, metadata, trạng thái approval, binding và đối chiếu target/runtime. **NEXT ACTION DUY NHẤT: user review/chỉnh/duyệt A3; kế tiếp A-H2 task template.** Chưa tạo asset/code, chưa nối AGENTS, không build/deploy.

## CURRENT V2 — A-H2 TASK CARD TEMPLATE (2026-11-12)

User “ok, tiếp đi” duyệt **A3 Reference Protocol v1**, chỉ protocol quản lý refs, không phê duyệt artwork/gameplay. [REFERENCE_PROTOCOL.md](docs/combat-v2/REFERENCE_PROTOCOL.md) được cập nhật commit `122b2c9`. Đã tạo [TASK_CARD_TEMPLATE.md](docs/combat-v2/TASK_CARD_TEMPLATE.md) **A-H2 PROPOSED v1**, commit `b1c82aa`; mẫu một task/một thay đổi: approved target/spec, scope/anti-scope, binding, acceptance, evidence, status và one NEXT ACTION. [MASTER_PLAN.md](docs/combat-v2/MASTER_PLAN.md) đã cập nhật commit `21210b2`. Docs-only, không sửa game/code/art/AGENTS/DDR, không build/deploy. **NEXT ACTION DUY NHẤT: user duyệt/chỉnh A-H2; sau đó A-H3 — AGENTS enforcement.**

## ACTIVE TASK
**V2-02 — Preview App Playback & Autoplay (tên task lịch sử: Harness Playback & Autoplay) — HOÀN TẤT — DEPLOYED, CHỜ USER REVIEW**, user giao ngày 2026-11-11, baseline main `fc38224` / V2-01. Goal/acceptance: Bắt đầu → hai preview tự chiến đấu bằng simulation thật, tự chọn Draft/Mutation/Curse đến Boss hoặc kết thúc; playback riêng 0.25×/0.5×/1×/Pause/Step 1 fixed tick (1/60s), Combat/Boss/Restart, mặc định autoplay, chuyển manual khi cần, memory-only. Không redesign, gameplay/balance/art/HUD/input production hoặc dependency; commit/push main/Pages rồi dừng V2-02.

Đã commit/push main **f81f33e**; [Pages43067036347](https://github.com/gizgity/a-new-game/actions/runs/43067036347) **completed/SUCCESS**, job130684650371 gồm npm ci/build/typecheck/upload/Deploy. [Review V2-02](https://gizgity.github.io/a-new-game/design-harness.html?v=f81f33e). Livecurl bị proxy CONNECT403 nên chưa liveHTTP/hash verification; xác nhận deploy qua GitHub connector. Commit bàn giao sau chỉ Markdown, không redeploy. DỪNG V2-02, không redesign; không tự gán user acceptance.

### V2-02 implementation / validation

- Entry riêng `harness-preview.html` + `src/harnessPreview.ts` ép memory-only/seed808 trước khi import bootstrap production. Combat là run mới, bỏ build cấp sẵn chain; Boss giữ preset V2-01 và ghi rõ trên harness: 3:40/1150 kills/4 Mutation + 2 Curse. Không cấp thêm HP, tài nguyên hoặc buff trong run. `harnessAutoplay.ts` chỉ gửi CombatInput/aim: tiếp cận/di chuyển vòng/tránh biên, Light chain, Basic, Heavy finisher, Charged khi đủ charge, Dash trước đe dọa, Surge/Detonate khi đủ tài nguyên. Chọn offer0 bằng `run.choose`, không sửa offers/RNG/balance.
- Preview dừng native Phaser loop, RAF tích lũy fixed tick và gọi toàn bộ `game.step` với delta1/60s, gồm Scene/animation/VFX/feedback/tweens; thay riêng tween wall-clock delta bằng fixed delta. Pause không gọi step; Step gọi đúng một lần rồi giữ Pause. Mute âm review vì native audio không time-stretch. Xử lý focus chỉ ở entry preview để toolbar/sibling không làm ngừng autoplay. Playback độc lập, không claim frame sync. Restart/đổi scenario reload hai iframe → autoplay/1×/ready sạch.
- PASS typecheck/build và33 testfiles; warning Phaser chunk>500kB có sẵn. Simulation seed808/policy thật: Combat6 Draft,1229 kills, gặp Boss, defeat237.18s; Boss preset defeat243.25s. Combat có impact Light1/2/3/Heavy/Charged/chainBlast,925 shots/49 dashes/395 detonations; không phải winrate/human balance.
- Chromium390×844/1920×1080: Start autoplay, Pause/Step, layout không overflow,0 pageerror. Clock kiểm thử2s: 0.25×≈30tick,0.5×≈60tick. Browser mobile tự qua Draft đầu, Boss tự đánh đến defeat243.25s, manual/reset autoplay1×/ready và storage chỉ có sentinel PASS. Dist production cả hai viewport boot tutorial, không có harness API; dist Boss cả hai preview tự combat PASS. Desktop cũng tự qua Draft đầu; dist manual/đổi scenario/Restart reset autoplay1×/ready PASS. Script mở rộng có một timeout khi thao tác select sau2100tick render; kiểm riêng trên dist đã PASS, không suy device performance. Screenshot và script kiểm tạm tại `/tmp/v202-*`, `/tmp/check-v202*.cjs`, simulation tại `/tmp/v202-sim/` (không commit).
- Cách review: mở harness → Bắt đầu hai preview (hoặc Bắt đầu trong từng preview); mặc định autoplay1×. Pause một bên → Step tiến1tick; chọn speed chạy tiếp, bên kia độc lập. Chọn Boss → Bắt đầu; Restart reset cả hai. Chuyển Manual để dùng input cũ trong preview. Không bảo đảm thắng; chưa device/iOS/Safari/FPS/audio quality/human acceptance. Giữ Q13 accepted/gate balance651e3bf; dừng V2-02, không redesign.

**V2-01 — Preview App (tên task lịch sử: Design Review Harness) — HOÀN TẤT**, user giao 2026-11-11, baseline main694162e. Goal/acceptance: `/design-harness.html` với Combat/Boss, BASELINE/CANDIDATE cùng runtime/assets production, fixture chain/boss + draftSeed808, desktop cạnh nhau/mobile xếp dọc, viewport/revision thật, clock/input độc lập, memory-only progression. Không gameplay/balance/HUD/sprite/VFX/camera/input/framework/dependency/redesign. Kiểm390×844/1920×1080, typecheck/build/production regression; commit/push main/Pages và dừng.

**Q13 ACCEPTED — USER PLAYTEST APPROVAL**. User xác nhận **“q đã đạt”** ngày **2026-10-31** trong hội thoại hiện tại (không có permalink), ngay sau bàn giao Q13 revision **26b9736** (handoff **a94d98d**), [Pages41157677678](https://github.com/gizgity/a-new-game/actions/runs/41157677678) completed/SUCCESS. Approval gồm Tutorial5bước/HeavyR, Skip/Replay/saveisolation, hướng dẫnBoss/PerfectDodge và revision flowDash→bảng hoàn tất→nút Về menu. Không suy thêm full-run browser Boss/Victory, device/iOS/Safari/FPS/latency hoặc liveHTTP/hashverification; giữ gatebalance651e3bf riêng.

Đã push main **b96e52b**, [Pages43063326232](https://github.com/gizgity/a-new-game/actions/runs/43063326232) **completed/SUCCESS**, job130671502360 npmci/build/typecheck/upload/DeploySUCCESS. [Mở harness](https://gizgity.github.io/a-new-game/design-harness.html?v=b96e52b). CLIAPIForbidden, đã kiểm bằng GitHubconnector; livecurl bị proxyCONNECT403 nên chưa liveHTTP/hashverification. Commitbàngiao sau chỉMarkdown, khôngredeploy. Dừng đúngV2-01, khôngredesign; Q13accepted vàgatebalance651e3bf giữnguyên.

### V2-01 validation / cách review
- Entry riêng `design-harness.html` + `src/designHarness.ts/.css`; thêm Vite input và build revision từ GITHUB_SHA (local có thể dùng VITE_REVIEW_REVISION, mặc định local-unversioned). Hai preview cùng URL production `?playtest=chain|boss&draftSeed=808`; không dùng feedback=baseline cũ, không pin baseline lịch sử. Revision hiển thị là bản build đang deploy của cả hai.
- PASS typecheck/build; Chromium trên dist390×844 và1920×1080, cảchain/boss, layoutstack/side-by-side, khônghorizontaloverflow, canvasnativepixels bằngdisplaypixels, Start/Pause/Resume/keyboardD+R, reloadhaiiframe vàlocalStorage sentinel khôngđổi; production boot/tutorial cả2viewport, 0pageerror. NativeCDPtouch390 trongiframe: pointercoarse/touch-enabled, Heavygiữ450ms→thả tiêuhao2/2→1/2 PASS; khôngchặnpointer. Preview thật390×844mobile; desktop936×1080mỗiiframe (viewportngoài1920×1080). Header ở ngoàiiframe; chiều cao preview bằngviewportngoài, trang cóscroll chủý, không scale đểnhét.
- Source production/gameplay/HUD/input/assets khôngsửa; so build baseline: main/audition logic khớp sau chuẩn hóaimport/hash; Vite tách preloadpolyfill vàminifier đổi tênlocalởsharedchunk do thêm entry. Khôngclaim toànbundle byte-identical. Không thêmdependency/testsframework. Screenshot/temporarybrowsercheck ở /tmp/harness-{390,1920}-{chain,boss}.png và /tmp/check-harness.cjs (khôngcommit).
- Cách thử: chọnCombat/Boss→Bắtđầu ở từngpreview→click/chạmđểfocus, chơi bằnginputhiệnhữu; đổifocus cóthểpause theo production. Hai clock/inputđộclập, draftSeed808 chỉseedbuild, khôngsync/replaytấtđịnh; fixtureBoss bắtđầu3:40/1150kills theo preset cũ. Reloadhai preview đểresetmemory. Chưa humanfeel/device/iOS/Safari/fullrun; khôngsuy useracceptance từkiểmkỹthuật. Khôngredesign hoặc mởmilestone mới.

Q13 feedback2026-10-31: user báo “hướng dẫn chưa rõ ràng, vừa bấm nút dash đã văng trở lại menu”. Đã sửa, push/deploy **26b9736**, [Pages41157677678](https://github.com/gizgity/a-new-game/actions/runs/41157677678) **completed/SUCCESS**, job124407972879 build/typecheck/upload/Deploy. [Chơi bản sửa](https://gizgity.github.io/a-new-game/?v=26b9736). **Đã được user duyệt theo nguồn phía trên**. Thay đổi: Dash chạy hết→bảng hoàn tất riêng→nút chủ động Về menu; thêm tên bài/viền control/hướng dẫn hành động-kết quả vi/en; giữ chiều cao banner ổn định để đổi bài không resize/hủy Heavy; đồng bộ canvas ngay khi start/end để không hủy input đầu tiên trễ. PASS build/typecheck/33testfiles, matrix4viewportvi/en, banner5bài×2locale khôngđổichiềucao, native390touch/1440desktop single-hold ngay sauBắtđầu vàHeavy/Dash thật, dist390/1440. Bảng hoàn tất giữđếnclick, Space/Esc khôngđóng, totals/history/rewardkhôngtăng; tutorialDone lưu ngay khi đủ5bài.

Bản trước: Q13 Follow-up — Tutorial + Heavy R — **HISTORICAL — được revision26b9736 thay thế**, code a722d03, [Pages41151759487](https://github.com/gizgity/a-new-game/actions/runs/41151759487) completed/SUCCESS (job124389653424, npmci/build/typecheck/upload/Deploy). [Chơi thử](https://gizgity.github.io/a-new-game/?v=a722d03). User giao ngày2026-10-31, baseline latest main0472c4a. Goal: Heavy desktop Shift→R giữ-thả; tutorial gameplay thật5bước, Skip/Replay, lưu trạng thái bằng save hiện hữu, không run/reward/history/progression; sửa hướng dẫn Boss/Perfect Dodge vi/en mobile/desktop. Không balance/combat mechanics/art/framework/audioQ12/progression economy/DDR/milestone mới.

Đã triển khai; build/typecheck và33testfiles PASS. Chromium320/390/844touch+1440desktop vi/en5bài/Skip/Replay/reload/isolation/Rrelease-cancel/Shiftnegative/touchHeavy PASS. Native tutorial390touch/1440desktop5bài bằng input thật PASS, totals0; dist390/1440 PASS. Browser run tự nhiên thua79.417s/384kills,2Draft/1Perfect, chưaBoss/Victory; simulation tự nhiên tớiBoss222.45s rồi thua232s, chưaVictory. Baseline không códocs/q13, đã tạo [FOLLOWUP](docs/q13/FOLLOWUP.md) ghi implementation/evidence/lỗi và checklistplaytest. Chưa devices/iOS/Safari/humanfeel hoặc liveHTTP/hashverification. Lỗi/workaround đều ghi FOLLOWUP; commit bàn giao cuối chỉMarkdown, khôngredeploy.

Q12E vẫn **ACCEPTED — USER PLAYTEST APPROVAL**, user “oki r”2026-10-30 trên0859d08/08d7a11, Pages41081881459SUCCESS. Giữ Q12A–D accepted và gatebalance651e3bf riêng. Scope mới của user supersede gate lịch sử “không Q13” chỉ trong follow-up đã giao.

## Q12D PHASE C — GIỮ ACCEPTED
User “oki r nha” ngày2026-10-30 trên7ead766/ca4105a, Pages41075785933SUCCESS. Giữ PhaseA V2/B156BPM, DraftMutation/Curse+hitstop music continuity; Selection/Pause/transform/hidden/suspend freeze. [Approval/evidence](docs/q12d/INTEGRATION.md). Không yêu cầu duyệt lại. User giao Q12E supersede gate khôngQ12E lịch sử trong đúngscope này; balance651e3bf vẫn cógate riêng.

## BALANCE STATUS — giữ nguyên chờ user playtest
**DEPLOYED — AWAITING USER PLAYTEST APPROVAL — win rate quanh50%, 2026-10-30.** User yêu cầu “tỉ lệ thắng quá cao khoảng 8/16 là đc”, sau đó chốt không cần giữ balance cũ; Archer nhắm theo player, số lượng quái giữ nguyên, cân HP/nhịp quái và damage/chống chịu player; Tank giảm damage, Ranged tăng Barrier/cơ động. Baseline81f5ec6/bàn giao5be7194. [Thông số/evidence](docs/early-run-balance/win-rate-50.md). Không Q12D–E/art/audio/DDR.

Bản cuối: Boss2400HP, sweep46/slam50/đạn18; Aegis outgoing×.75, Oath×.7, kết hợp×.525 thay×.6. Specialist18Barrier/CD2/cap30, đi bộ×1.2, hồiDash×.8 (1.76s), Charged trực tiếp×1.1; Glassmax90; sharedheal/Bloodcap8/10s. Archer liveaim cả cuốiwindup/stagger, không aimLock; đạn giữ hướng sau release. Không sửa count/spawn/limits/RunDirector, timing attack hoặc damage common. Đã sửa BossHUD đọc maxHp thật. Các trial Phantom mitigation, attack/growth/HP khác đã bỏ; final không thêm mitigation Phantom.

Kết quả final256run =64seed/hướng, observed300ms cùng policy/draft/progression thật: Tank38/64=59.38%, Sustain33/64=51.56%, Counter34/64=53.13%, Ranged37/64=57.81%; tổng55.47%, spread7.81điểm%. Quy đổi8.25–9.5thắng/16, trongmục tiêu6–10/16 vàspread≤3/16 trên tỷlệgộp. Hai nhóm32 đã được xem khi chỉnh, không gọi làholdout độc lập; Ranged nhóm23/32 so14/32 cho thấy dao động, không ép mỗi nhóm16 đúng8, không là winrate người. [Raw cuối/verification](docs/early-run-balance/evidence/half-verification.json);56trial summary giữ cả lầnchưađạt.

30testfiles/typecheck/build PASS, focused liveaim cuối/stagger/projectileheading, mobility thực, Charged/Static/blast khôngdoublebuff, bossdamage15projectile, sharedcaps/cost/freeze/reset. Chromium320/390/844touch+1440desktop PASS vi/en, input Charged thật18Barrier/pause, walk×1.2/Dash1.76, BossHUD2400/1800. Fixture cógrant để kiểm cơchế, khôngnaturalrun. Playtest ngắn Ranged sourcecuối46.3swall→33.1srun,97kills/100HP/0dash, Specialist đạt tự nhiên20s, khôngpageerror, chưaCurse/Boss; khôngdevice/iOS/Safari/FPS/humanacceptance. Q12A/B/C accepted/audio/art/DDR giữ nguyên. Code651e3bf đã push main fast-forward5be7194; [Pages40980017891](https://github.com/gizgity/a-new-game/actions/runs/40980017891) completed/SUCCESS, build/typecheck/upload/Deploy. [Chơi](https://gizgity.github.io/a-new-game/?v=651e3bf). Chưa liveHTTP/hash verification; chờ user thử, không tựaccepted.

## Q12C STATUS
Q12C đã được user duyệt theo ACTIVE TASK; gate chờ audio/playtest hoàn tất. Lượt ghi nhận này chỉ Markdown, không runtime/build/tests/deploy.
Implementation22cue/6Core/12Branch qua ProceduralAudio hiện hữu, typed elementalEvents output-only; status apply/refresh/threshold/consume/tick phân biệt, delayed damage chỉ positive hit, lethal Ambush exception đúng DD-0002. Giữ resolver/damage/RNG/CD/proc budgets/BuildEffects, Arrival generator/policies/mute/combatGain và toàn bộ Q12B feedback/camera. Cap8/5frame/3regular giữ nguyên; elemental priority1/0,1primary+2secondary/root, bounded dedup/cooldown/attenuation, không queue/replay. Config/audit/semantics/cách thử tại [docs/q12c](docs/q12c/README.md).
Build/typecheck/30testfiles PASS (6focused Q12C). Full-world parity126/126:18loadout×none/6Anomaly, Seal0–4 phân bố,4Mutation+2Curse, cùngseed/input, chỉ loại elementalEvents; gồm audioQ12A vàfeedbackQ12B. Browser audition4viewport PASS22cue/cap/rootflood/danger/mute/suspend/cleanup/no storage. Input390touch/1440keyboard hold/cancel/release, Q12B feedback4viewport và crowd18loadout×3viewport/24enemy+FracturedStorm+Arrival PASS; evidence tại docs/q12c/evidence. User đã duyệt audio/playtest; automation vẫn không chứng minh audio quality hoặc coverage real-device/iOS/Safari/latency/FPS/thermal.
Code/deploy **3013c9d** đãpushmain; [Pages40911173801](https://github.com/gizgity/a-new-game/actions/runs/40911173801) **completed/SUCCESS**, job123579227760 npmci/build/typecheck/upload/Deploy/cleanupSUCCESS, kiểm quaGitHubconnector (ghCLIAPIForbidden, đã có đường kiểm hợp lệ). Chưa liveHTTP/hashverification. Commit bàn giao sau chỉMarkdown, khôngredeploy.
Review: [audition.html?v=3013c9d](https://gizgity.github.io/a-new-game/audition.html?v=3013c9d) có6Sigil/22cue riêng, dropdown18loadout +24enemy crowd/Arrival/Pause/Mute/Stop; entry khôngprofile/progression, khôngsave. Gameplay fixture memory `?playtest=legacy-<sigil>-core` hoặc`?playtest=legacy-<sigil>-<branch>`; Bắt đầu→chờ1s→chọnbộ. Nghe identity từngCore/Branch, crowd/Arrival rõ, refresh/DoT/miss/cancel không spam/sai; portrait/landscape/desktopWASD+mouse/Shift/E giữ feedback/aimQ12B. Phản hồiSigil/Branch/bước/âm/thiết bị-browser.

## Q12B STATUS
**ACCEPTED — USER PLAYTEST APPROVAL Q12B** theo nguồn tại docs/q12b/README.md. Code/deploy revision **b2042e8** đã push main fast-forward; [Pages40908358381](https://github.com/gizgity/a-new-game/actions/runs/40908358381) **completed/SUCCESS**, job123569206824 npmci/build/typecheck/upload/DeploySUCCESS. Chưa liveHTTP/hash verification. Baseline accepted893d744/runtimec30248a=591fa0e. Revision theo feedback tăng rung2026-10-29: chỉ player Heavy/Detonate trúng Elite/Boss mới rung, ≤6pxdesktop/2.4mobile/100ms, ít nhất450ms giữa2lần bắt đầu (≥350ms nghỉ). Quái thường/Light/L3/Basic/Charged không rung, giữ flash45/70/90ms. Giữ telegraph/ActorPose, Perfect100ms, fixture A/B baseline. Audio/Arrival giữ nguyên bytes. [Audit/code/test/review checklist](docs/q12b/README.md).
User2026-10-29 chọn **“Giữ simulation baseline; cap phần presentation mới, ghi ngoại lệ”** (hội thoại hiện tại, không permalink). Giữ hitstop simulation kế thừa Heavy85ms/L3 65ms/Blast25–50ms và các loại khác; không tuyên bố legacy đạt≤35ms. Q12B thêm0ms hitstop (≤35ms), không đổi gameplay clock/Boss warning/input buffering; không DDR hoặc Q12C–E.
Build/typecheck/29testfiles và15case full-world parity gồm audio/trừ2metadata mới PASS. Browser4viewport/crowd/Boss/renderpure/aim matrix restore/pause/resume/storage, input390touch+1440keyboard hold/cancel/release PASS; evidence docs/q12b. Movement/manualaim A/B touch+desktop giống nhau, rotate390→844/resize1440→1100 xóa tail và input, world mapping ổn định. User đã duyệt theo ACTIVE TASK; không suy coverage device/iOS/Safari/FPS/naturalrun từ kiểm kỹ thuật hoặc approval chung.
Review: A `?playtest=chain&draftSeed=808&feedback=baseline`, B `?playtest=chain&draftSeed=808`; memory riêng không ghi progression. Thử dọn common/Light/L3/Basic/Charged camera đứng; Heavy/Detonate vào Elite/Boss rung rõ nhưng cókhoảngnghỉ; miss/cancel khôngimpactgiả. Touch di chuyển+kéo/thả, desktopWASD+mouse/Shift/E; pointer/reticle đúng. Boss `?playtest=boss` (A thêmfeedback=baseline), warning/telegraph rõ dù spam; Perfect ngắn; pause/resize/Replay khôngtail/kẹtinput. Phản hồi tìnhhuống/quan sát/thiếtbị-browser.

## Q12A STATUS
Khôi phục `src/game/audio.ts` đúng591fa0e; toànruntime `src/`, Vite config và audition entry không khác591fa0e. Build/typecheck và28testfiles chạy lại PASS. [Pages40882653011](https://github.com/gizgity/a-new-game/actions/runs/40882653011) **completed/SUCCESS**; build/typecheck/upload/Deploy. Chưa liveHTTP/hash verification. Commit bàn giao tiếp theo chỉMarkdown, không redeploy.
Evidence tại [docs/q12a](docs/q12a/README.md): cap8/5cueframe(3regular), priority/cooldown/cache/root-hop/stack/buildup/lifecycle;15case gameplay parity, browser390/320/844touch+1440desktop và input390CDP/1440keyboard đã PASS trên runtime591fa0e tươngứng. Không chạy lại browser vì source runtime đã trở về đúng bản đã kiểm. Không suy thêm thiết bị/iOS/Safari/latency/thermal/FPS/naturalrun từ approval chung. Q9A–Q9E accepted giữ nguyên; không yêu cầu user duyệt lại Q12A.

## Q9E STATUS
Baseline remote a4ea34b đã fast-forward, bảo toàn Q9D VFX V1.1 accepted. PhaseA `e2c1b92` đã commit/push origin/q9e-final: profile3/migration/journal/dedup/allowlist, Codex/Challenges/History/Recap vi/en đã triển khai; tests27files/typecheck/build PASS; browser evidence và giới hạn tại [docs/q9e](docs/q9e/README.md). Nhánh q9e-final để commit/push từngphase không autoPages. PhaseC6trail đã production/integration, dropdownmax1/None persistderivecollection.sigilWins; khôngcombat/RNG mới.

PhaseB hoàn tất proposalV1: ImageGen6motif, refs acceptedQ7C/currentQ9D,24exactcomposite6×4viewport320/390/844/1440 +grayscale; baseline24enemy/2windup,4góc390baseline. [Board/review/checklist/prompts/manifest](docs/q9e/art/README.md). ContactsheetImageGen bị redraw giữ nhãn FAILgeometry, thay reviewchính bằng baseline nguyênpixels +CSSclip motifconcept screenblend58%, footprint52×32world; chỉdocs, không productioncrop. Staticreadability đạt định tính; productionalpha/motion/FPS/device/iOS/Safari và proposedcorners cònUNKNOWN PhaseC. User “oki duyệt. làm tiếp đi” ngày2026-10-28 trên a60f256 đã **VISUAL APPROVED V1**, cho phépC. Snapshotchecks PhaseB giữ làm lịch sử; currentcoverage ở PhaseC bên dưới. ArtBible/DDR giữ nguyên; visualapproval không là userplaytestacceptance.

## Q9E PHASE C STATUS
ProductionPNG riêng ImageGen/alpha/atlas6frames, khôngcropboard, source/prompt/hash/evidence tại [docs/q9e/production](docs/q9e/production/README.md).1Image/depth0.8/52×22/alpha≤.58/fade.3s, purepresentation. Mở bằngVictorySigil journalPhaseA, settings.trail allowlist/null; recaptrailUnlocked; trial6URL memory riêng. Khôngbalance/combat/Boss/economy changes.
PASS27testfiles (5focusedcollection), typecheck/build; renderer6×4viewport/crowd/grayscale/fullJSONworldunchanged/4góc390+1440/sharedfootprint/freeze/lifecycle/objectcountstable; CPU6000movingsteps~2.8–6.1ms worker khôngdeviceFPS; inputtouch+desktop, productionflowunlock/equip/None/refresh/dedup/defeat/reset/corruptmetadata; dist2platform/assets200+hashes. FinalPhaseA4viewport regression PASS. Chưa naturalfullrun/iOS/Safari/deviceFPS/thermal/humanfeel trong coverage kỹ thuật; user đã duyệt playtest theo ACTIVE TASK. Code/deploy **2fcdfd2** đã cập nhật fast-forward main/q9e-final bằngGitHubconnector (CLIauth unavailable; không phải approvalblocker). Cây cb9adcb16c3700539ce89bf501bb6a72aa5e0ec9 giống100% bản localđãtest92a9146; workspace đã checkout remotecommit tươngứng, backup localgiữriêng. [Pages40671706957](https://github.com/gizgity/a-new-game/actions/runs/40671706957) **completed/SUCCESS**, job122759836928 npmci/build/typecheck/upload/DeploySUCCESS. [Chơi Q9E](https://gizgity.github.io/a-new-game/?v=2fcdfd2). Chưa liveHTTP/hashverification từmôi trường; previewdist/assets200/hashes không thay liveverification. Bàn giao sau chỉMarkdown, không redeploy.

## Q9D VFX STATUS
**ACCEPTED — USER PLAYTEST APPROVAL**, gồm VFX V1.1; nguồn/version tại ACTIVE TASK. Visual approval “duyệt, làm đi” và playtest approval “duyệt 9d” là hai bước riêng, đều đã hoàn tất.

Đã tạo9motif production riêng bằng ImageGen, không crop board; atlas1254² alpha thật, metadata9frames/gutter, PNG giữ nguyên bytes, pool≤48 Image. [Spec/provenance/checklist](docs/q9d/vfx-production/README.md). Ripple/scar, Hunter eye, local lavender fork+penalty ticks, Warden chain/crown; geometry và clock thật. Render chỉ đọc; thêm impact metadata theo actual trigger, không đổi gameplay/save/progression/input/slots. V1.1 được user duyệt, không cần visual approval lại. Draft goldfork/plateburst đã sửa lavender/chainlinks trước final.
- PASS26testfiles (4VFXcases mới), typecheck/build;15cases full combat-state parity so compiled afd084a, trừ presentation impacts. Renderer9states×4viewport320/390/844touch+1440desktop,24quái/2windup, pure render/pool/freeze/reset/layers/grayscale/4góc390+1440; input2platform hold-release/cancel/fresh/move+Basic/pause-locale-resume; dist2platform actualFracturedChoice/vi-en/details/assets200/hashes/isolation. Raw/screenshots tại docs/q9d/vfx-production/evidence. Không suy deviceFPS/iOS/Safari/human feel hoặc playtest acceptance từ fixtures/tests/deploy.
- Proposal [board/mockupsV1.1](docs/q9d/vfx-art-v1/README.md) giữ làm provenance, không runtime proof. Q9A–Q9C accepted giữ nguyên; ArtBible/DDR/gameplay config không đổi. Code `ffd39a9` đã push main fast-forward; [Pages40629442727](https://github.com/gizgity/a-new-game/actions/runs/40629442727) completed/SUCCESS, job122622110158 gồm npmci/build/typecheck/upload/Deploy. [Chơi VFX V1.1](https://gizgity.github.io/a-new-game/?v=ffd39a9). Chưa liveHTTP/hash verification từ môi trường; preview dist/hashes không thay live verification. Commit bàn giao sau chỉMarkdown, không redeploy.

## Q9D STATUS
**ACCEPTED — USER PLAYTEST APPROVAL** trên ffd39a9, gồm progression/stack modifiers0–4 và VFX V1.1; nguồn tại ACTIVE TASK.

Baseline trước VFX (lịch sử): Implementation đã có tại src/game/ascension.ts, AscensionEffects.ts, config/ascension.ts và lifecycle/UI hiện hữu. Receipt/journal Q9B dùng chung để chống double reward; Fracture allowlist V1 chỉ Static Riposte (proc damage an toàn), không có trong Draft Mutation thứ2 thì skip cảrun. Không artwork production mới, chỉ primitive telegraph. [Spec/checklist/preset/giới hạn](docs/q9d/README.md). PASS25testfiles (11focused Q9D cases), typecheck/build; browser320/390/844touch+1440keyboard/mouse, vi/en/Pulse/pause/CDPjoystick/WASD/HUDlane/isolation; production ticket refresh/Victory3→4/receipt no-double. Raw/screenshots tại docs/q9d/evidence. Chưa thiết bị thật/iOS/Safari/human feel; không suy acceptance từ tests/deploy. Code `43c4e26` +guard `afd084a` đã push main fast-forward; [Pages40538754967](https://github.com/gizgity/a-new-game/actions/runs/40538754967) completed/SUCCESS (build/typecheck/upload/Deploy), job122311064072. [Chơi](https://gizgity.github.io/a-new-game/?v=afd084a). Chưa liveHTTP/hash verification; không coi preview/build là live verification. Commit bàn giao sau chỉMarkdown, không redeploy.

## Q9C VFX PROPOSAL STATUS
**VISUAL APPROVED — V1.1**, user “visual ok, làm đi” ngày2026-10-27, hội thoại hiện tại không permalink. Approval cho6motif/common signature và mockupV1.1; production/integration đã hoàn tất; user “đạt r” ngày2026-10-27 đã duyệt playtest trên59b9a61. Đã tạo board6motif +4composite trên current runtime320/390/844/1440, cảnh24quái/2Grunt windup, before/after vàCSSgrayscale trên cùngảnh; approved Q7C Charged/crowd/grayscale +Q8C Arrival dùng làm image inputs thật. [Review/spec/checklist](docs/q9c/vfx-art-v1/README.md), [board](docs/q9c/vfx-art-v1/source/concept-v1.1.png), [reviewHTML](docs/q9c/vfx-art-v1/review.html), prompts/manifest cùng thư mục.
- Đề xuất4ngoặc ấn gãy ivory ngoài biêntròn để nhận diện Anomaly, dangerrose→gold→ivory chuẩn Bible;6motif bolt/crescent-energy/crackedplates/zigzag-forkedshots/seal-footglyph/echoarcs. V1.1 final sửa nhãn phase, xóa warning sai sau nổ, không fake Static target-lock/HP heal; common footprint/damage/timing không đổi.
- Review tĩnh palette/material/hierarchy/source-shape/crowd4viewport/grayscale đạt định tính. UNKNOWN production alpha/pivot/exactregistration/motion/FPS/device;4góc chỉ baseline, proposedcorner còn phải kiểm; chỉ Storm warning có runtimecomposite,5motif khác ở board. ImageGen có redraw/resample, không coi là renderer hoặc gameplay/effect acceptance.
- Snapshotproposal trướcapproval: không đổi src/public/assets/config/Art Bible/DDR/progression/HUDlayout; lúc đó chưa production/integration/deploy và không build/tests gameplay lại. Lưu raw ImageGen ở /workspace/generated_images, copyreview tại docs; model/seed không cung cấp, provenance/hash/giới hạn trong manifest. User “làm tiếp đi” trong lúc hoàn thiệnproposal là tiếp tục scope, chưa là visual approval đúngV1.1.

## Q9C VFX PRODUCTION STATUS
Đã tạo PNG production riêng +atlasmetadata, alpha/gutters và motif kiểm trước integration; source/prompt/hash/provenance tại [docs/q9c/vfx-production](docs/q9c/vfx-production/README.md). Common source brackets/dashedcircle và6motif tích hợp qua AnomalyVisual, pool≤96, pure rendering; combat chỉ thêm presentation events/metadata từ actual triggers. Không đổi balance/configAnomaly/gameplay/input/progression/art đã accepted ngoài scope.
- PASS239tests +typecheck/build;28/28run summary fields giốngbaselinea489279. Runtime14scenario/4viewport renderer/pool/purerender/freeze/Boss/reset/crowd/4góc/grayscale PASS; input2platform PASS. Normalflow4viewport/proddist2platform PASS. Code `59b9a61` đã push main fast-forward; [Pages40509711771](https://github.com/gizgity/a-new-game/actions/runs/40509711771), job122208075138 completed/SUCCESS (npmci/build/typecheck/upload/Deploy). [Chơi VFX V1.1](https://gizgity.github.io/a-new-game/?v=59b9a61). Chưa xác minh liveHTTP/hash; previewdist/hashes PASS. Commit bàn giao sau chỉMarkdown, không redeploy. User đã duyệt playtest qua “đạt r” ngày2026-10-27; dừng, không Q9D.

## Q9C STATUS
**ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “đạt r” ngày2026-10-27 trên code/deploy `59b9a61` (bàn giao `3268f15`), Pages40509711771 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Approval cho Q9C Arena Anomalies gồm VFX V1.1; giữ approval Q9A/Q9B và giới hạn coverage kỹ thuật đã ghi, không suy thêm thiết bị/browser hoặc chốt balance config từ approval chung. Không tự mở Q9D. Baseline origin/main278f439 đã fast-forward; Q9A/Q9B accepted giữ nguyên.
- Đủ6benefit/drawback, tunableconfig riêng, không tuning baseline/artwork/dependency/framework. Ticket RNG/offers/choice giữ Restart/refresh; run#1 khôngAnomaly, run#2+~135s, hàng đợi Draft/encounter/menu, phase/input guard/vi-en/HUD/details/save retry. Dynamic outlines/bolt/relayline hợp lệ, không thay artwork chuẩn hoặc tự gán visual approval.
- PASS236tests (18Q9C), build/typecheck;108loadout+72build/Curse subcases,8kseed;28bot runs kết thúc hợp lệ≤300s/24offers đúng135s, không dùng bot tự cân bằng. [Spec/config/evidence/checklist](docs/q9c/README.md). Browser320/390/844touch+1440desktop,6fixture×2platform/crowd24/4góc/refresh/save error; input390CDP/1440keyboard-mouse Heavy hold-release/move+Basic/Charged cancel-fresh/pause-locale-resume PASS. Dist production6×2platform PASS, kèm hash bundle tại docs/q9c/evidence/dist.json. Fixtures/bot/softwareWebGL không là human/device/iOS/Safari/FPS/latency/thermal/audio acceptance.
- Cách thử: normal run#2 đến2:15, chọn1/2 và thử refresh cùngchoice;6link `?playtest=anomaly-<ID>` trong docs/q9c mở2:14, chọn card đầu sau1s, profile memory riêng không cấp unlock thật. Storm/Ground né vòng; Blood Light3; Static Perfect/tiaArcher; Seal Heavy rồi đổi mục tiêu khi có footglyph ivory; Echo mark2nhóm/nối xa/né phản công. Touch+keyboard cần dễ đọc khi đông/Boss, không lẫn nút hoặc kẹt input; phản hồi Anomaly/bước/quan sát/thiết bị-browser.
- Giữ Q9C tunable config hiện tại; approval milestone không tự chốt thông số balance trong DDR. DD-0001/0002 giữ nguyên, không tự tune/Q9D. Code `a489279` đã push main fast-forward; [Pages40460402265](https://github.com/gizgity/a-new-game/actions/runs/40460402265), job122043367885 completed/SUCCESS (build/typecheck/upload/Deploy). [Chơi Q9C](https://gizgity.github.io/a-new-game/?v=a489279). Chưa xác minh liveHTTP/hash từ môi trường; preview dist/hash PASS không thay live verification. Commit bàn giao sau chỉMarkdown, không redeploy.

## AUTO AIM STATUS
Implementation hoàn tất: selector Rupture→option→nearest, desktop reticle + tick aim + Heavy/Charged release; toggle OFF mặc định/ẩn dropdown khi OFF, vi/en và save v2 allowlist. Đồng bộ remote39e9025, giữ toàn bộ Q9B accepted/save journal; không Q9C.
- PASS build/typecheck,22testfiles, browser1440desktop/390touch fixture: Settings bật/ẩn/vi-en/refresh, priority tier/reticle hướng, Heavy/Charged hold-release và pause cancel, touch không đổi; không pageerror. Browser loop dừng để đo hướng/input event, không natural run/deviceFPS. Chi tiết/cách thử [docs/auto-aim/README.md](docs/auto-aim/README.md). Chưa user playtest/thiết bị thật/iOS/Safari. Warning Phaser chunk có sẵn.
- User xác nhận “deploy đi” ngày2026-10-27: đã push main fast-forward `991be96` (code `bd82bb7`), [Pages40450971377](https://github.com/gizgity/a-new-game/actions/runs/40450971377) job122013355078 completed/SUCCESS gồm build/typecheck/upload/Deploy. [Chơi Auto Aim](https://gizgity.github.io/a-new-game/?v=991be96). Blocker auto-review cũ đã được giải quyết bằng xác nhận trực tiếp của user. Chưa xác minh liveHTTP/hash từ môi trường; không giả PASS. Commit bàn giao sau chỉMarkdown, không redeploy.
- **AWAITING USER PLAYTEST APPROVAL — Auto Aim desktop**. Chưa user playtest/thiết bị thật; giữ approval Q9A/Q9B/mobile cũ. Không mở Q9C.

## Q9B STATUS
**ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “duyệt 9b xong” ngày2026-10-27 trên code/deploy `c0a8247` (bàn giao `e9cc11c`), Pages40444521840 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Đây là approval trực tiếp của user; không suy thêm device/iOS/Safari coverage từ approval chung hoặc tests/build/deploy. Giữ Q9A accepted và toàn bộ tuning. Không tự mở Q9C.

Code `c0a8247` đã push main fast-forward; [Pages40444521840](https://github.com/gizgity/a-new-game/actions/runs/40444521840), job121992491794 completed/SUCCESS gồm build/typecheck/upload/Deploy. [Chơi Q9B](https://gizgity.github.io/a-new-game/?v=c0a8247). Chưa xác minh liveHTTP/hash từ môi trường. Commit bàn giao sau chỉMarkdown, không redeploy. Chi tiết [docs/q9b/README.md](docs/q9b/README.md).214tests PASS; build/typecheck PASS;4viewports browser normal flow PASS; failure-injection UI/pending refresh/Victory thứ2 PASS. User đã nghiệm thu Q9B; giới hạn coverage kỹ thuật/thiết bị thật giữ nguyên. Giữ các approval lịch sử bên dưới; gate khôngQ9B được user supersede bằng taskQ9B hiện tại.


## MOBILE LAYOUT STATUS
- User xác nhận rõ **“Cho phép push và deploy”** cho follow-up Shoot72/Melee76/header40. Đã fetch remote, push fast-forward code3b726e9/bàn giaoe1edd63; [Pages40438958223](https://github.com/gizgity/a-new-game/actions/runs/40438958223) job121974380153 completed/SUCCESS, gồm build/typecheck/upload/Deploy. Link thử https://gizgity.github.io/a-new-game/?v=e1edd63 . Approval blocker cũ đã được giải quyết bằng xác nhận trực tiếp của user; không còn chờ quyền deploy. Chưa xác nhận liveHTTP/hash từ môi trường. Commit bàn giao sau chỉ Markdown, không redeploy.
- Follow-up mới: counter-scale riêng Shoot/Melee về72/76px trong parent75%, dịch từng nút±10.5screenpx theo chiều dọc để giữ gap11.5px, không chồng nhau; icon light cũng về38px. Bốn nút phụ giữ nguyên bounding rect so9c5666b. Header40px/icon20px/brand24px, lane216px giữ nguyên. PASS build/typecheck và browser320/390/844touch+1440desktop (geometry/nooverflow/pause-locale-resume/CDPhold-release-cancel). Screenshot/checks đã cập nhật, chưa kiểm thiết bị thật; không chạy lại gameplay suite vì chỉ CSS. Pages follow-up SUCCESS; số44px và scale cả6nút dưới đây là baseline lượt trước.
- Concept đã duyệt qua “oki, thu nhỏ header ở mobile luôn, chỉ giữ lại icon là được”: `/workspace/generated_images/exec-c2875c60-87ae-42bc-a40f-81db3d3874c1.png`; [prompt/provenance](docs/mobile-layout-concept.md). User bác bản dịch Dash; chỉ scale toàn cụm75%, không chuyển Dash.
- Đã đồng bộ remote main9db8191; giữ toàn bộ Q9A accepted/legacy indicator. Implementation: transform toàn cụm75% giữ offset, Dash45px vẫn dưới Heavy; lane portrait216px/joystick204px, ring78px. Header mobile44px icon-only; language giữ native select44px, pause/resume có aria-label/title vi/en và icon theo phase. Desktop header giữ100px. Portrait arena tăng84px (68controls+16header); landscape header giảm4px, giữ side lanes.
- PASS typecheck/build và20testfiles trên baseline mới. [Runtime screenshots/checks](docs/mobile-layout-runtime/README.md):320×740,390×844,844×390 touch+1440×900 desktop; không overflow/error, đúng scale45px Dash/không lấn Heavy, canvas lane riêng, pause→locale→resume vi/en và CDPmove+shoot hold/release, Heavy/Charged/Dash cancel. Browser fixture dừng loop để đo layout, không là natural run/deviceFPS hay user playtest. Chưa iOS/Safari/thiết bị thật. Vite chunk warning có sẵn.
- Code9c5666b đã push main fast-forward, [Pages40436474411](https://github.com/gizgity/a-new-game/actions/runs/40436474411) completed/SUCCESS. Link chơi https://gizgity.github.io/a-new-game/?v=9c5666b . Approval review push lần đầu từ chối vì thiếu quyền deploy; đã kiểm chứng AGENTS89–90 và lời user trong handoff, reviewer cho phép lần sau. gh API bị Forbidden; xác nhận Pages qua GitHub connector GET. Chưa xác nhận liveHTTP/hash từ môi trường; không giả PASS. Commit bàn giao sau chỉ Markdown, không redeploy.
- **AWAITING USER PLAYTEST APPROVAL — mobile layout**. Scope thử: mobile dọc giữ joystick+Shoot, bấm Dash/Heavy xem có hụt/lẫn, thử icon ngôn ngữ và pause/resume; mong đợi nút tách nhau, arena rộng hơn, không kẹt input. Phản hồi tình huống/thiết bị/browser; chưa tự nghiệm thu trải nghiệm.

## Q9A STATUS
**ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “duyệt 9a, nếu cần cân bằng sẽ mở issue mới” ngày2026-10-27 trên code/deploy `1a08448` (bàn giao `49394c0`), Pages40428188955 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Đây là nghiệm thu trực tiếp của user, không suy từ tests/build/deploy; giữ giới hạn coverage kỹ thuật đã ghi. Nếu cần cân bằng, user sẽ mở issue mới; không tự tune hoặc mở Q9B. DD-0002 Approved — Design Only theo quote user “duyệt dd-0002. bắt đầu triển khai q9a”; DDR append mới, draft Proposed giữ lịch sử. Code1a08448 đã push main fast-forward, Pages40428188955/job121939115034 completed/SUCCESS gồm build/typecheck/upload/Deploy. https://gizgity.github.io/a-new-game/?v=1a08448 . Commit bàn giao tiếp theo chỉMarkdown, không redeploy.
- Đủ6Core/12Branch, root ledger/origin/death dedup, on-kill synergy, lethalAmbush/Nightfall, catalog/RNG/ticket/save allowlist, selection phase/guard/vi-en/HUD text. Không auto-unlock/reward, không production art changes. Giữ tuning hiện tại của bản Q9A đã nghiệm thu; thay đổi cân bằng sau này chờ issue mới của user.
- PASS:20testfiles,25focused elemental cases+72loadout subcases; typecheck/build; selection320/390/844touch+1440desktop; input390CDPtouch/1440keyboard-mouse (Heavy hold/release, movement+Basic, aim,4corners HUD lanes); dist390/1440(two-offer/refresh keeps seed/offers/choice/run count/no unlock). Vite Phaser chunk warning có sẵn. Không suy softwareWebGL/emulation/fixture thành deviceFPS/inputlatency/iOS/Safari/thermal/audio/user acceptance; chưa liveHTTP/hash verification từ môi trường.
- Bảng18fixture links/cách thử/kết quả mong đợi và raw reports tại [docs/q9a/README.md](docs/q9a/README.md). Fixture profile riêng không ghi progression thật; normal pool rỗng không tự có Legacy vì unlock economy thuộc Q9B+. Fire/Ice cần enemy sống qua primary; dùng Elite từ2:05/fallback2:30 hoặcBoss để thấy rõ status/stack.
- User đã nghiệm thu milestone Q9A; không suy thêm thiết bị/browser hoặc full-device coverage mà user chưa cung cấp. Checklist6/12/touch+keyboard-mouse giữ làm reference cho issue sau, không yêu cầu duyệt lại Q9A. Giữ approval Q2–Q8D; không Q9B.

## DEPLOY FOLLOW-UP
User yêu cầu “làm xong deploy luôn nha”. gh workflow dispatch bị Forbidden; rerun40360458461/attempt2 build/typecheck PASS nhưng Deploy fail vì2artifact cùng tên github-pages. Sửa workflow tối thiểu dùng tên artifact theo run_id/run_attempt cho upload và deploy; không thay game/assets. Đã push cf95428 lên main; Pages40364932127/job121719944587 completed/SUCCESS gồm build/typecheck/upload/Deploy. URL https://gizgity.github.io/a-new-game/?v=cf95428 . Livecurl proxy CONNECT403 nên không xác nhận liveHTTP từ môi trường này; không giả thành PASS. Commit bàn giao sau chỉ Markdown, không redeploy.

## LEGACY V1 STATUS
- DDR có2decision: DD-0001 Legacy V1 và DD-0002 Elemental Mechanics Contract, đều Approved — Design Only; ID tiếp theo DD-0003. DD-0001 giữ nguyên, DD-0002 bổ sung theo approval trực tiếp27/10 cho revision09267ed. Snapshot draft giữ nhãn Proposed lịch sử, hiệu lực approval đọc từ DDR.
- Q9A/Q9B/Q9C đã được user nghiệm thu ngày2026-10-27; Q9D Ascension gồm VFX V1.1 được nghiệm thu qua “duyệt 9d” ngày2026-10-28 trên ffd39a9. Cosmetic/reaction chưa triển khai; không tự mở Q9E hoặc tuning. Chi tiết tại các STATUS hiện hành.

## DESIGN MEMORY STATUS — CHECKPOINT KHỞI TẠO
- Đã tạo DESIGN_DECISIONS.md (0entry, next DD-0001), ART_BIBLE.md, docs/art-reference/README.md và2skills design-decision/game-art; cập nhật AGENTS/handoff skill. Không backfill hoặc phê duyệt artwork/decision mới.
- Fetch phát hiện checkout cũ30e7cdc; fast-forward origin/main bcd148b trước khi audit. Q8C đã accepted7625fa2; không giữ nhầm pending từ checkout cũ. Release v0.1.0 tại4770bf6 là boundary DDR, không dời tag.
- References đủ Player/Enemy/Boss/Environment/UI/VFX, link production source/runtime/prompt/hash/provenance và ảnh arena/HUD/crowd/grayscale thật. Thiếu message permalink gốc, model/seed, raw HUD chat ref, full Enraged4facing, dedicated sheet mọi dynamic VFX và lighting/Arrival swatches có approval riêng; không tự bịa. Coverage device/iOS/Safari giữ giới hạn cũ.
- Validation PASS:98local Markdown links không gãy, DDR0entry/nextDD-0001, hashes Q7A/Q7B/Q7Csource/Q8Csource+Arrival runtime khớp manifests; diff chỉ8Markdown, không runtime/assets/roadmap. Không build/deploy theo task. Commit14b2c42 đã push main fast-forward; remote SHA xác nhận14b2c422859c375b2cedc6e6b9c701e11c5d4621, working tree sạch sau push. Task hoàn tất; commit bàn giao sau chỉ cập nhật dòng này.

## RELEASE STATUS
**HOÀN TẤT — RELEASE v0.1.0**. Đã tạo/push annotated tag `v0.1.0` (tag objectea53dc6), peeled commit `4770bf617f292c407685c4fbed1ebf5d3c6cb84f` khớp bản Q8D đã duyệt. GitHub Release published2026-10-26T16:46:46Z, không draft/prerelease, đặt latest: https://github.com/gizgity/a-new-game/releases/tag/v0.1.0 . Release notes tiếng Việt có scope/approval/link chơi/evidence/giới hạn coverage. Không đổi runtime/package hoặc tái deploy; Pagescbdb131 giữ nguyên. Commit bàn giao release sau tag chỉMarkdown, không dời tag sang commit mới.

## ACCEPTANCE / CURRENT STATUS
**Q13 ACCEPTED — USER PLAYTEST APPROVAL** — “q đã đạt”, 2026-10-31, revision26b9736/handoffa94d98d, Pages41157677678SUCCESS. Giữ Q12A–E và các approval cũ, cùng giới hạn kỹ thuật và gate balance651e3bf riêng. Dừng sau Q13; không DDR hoặc milestone mới.

## BASELINE ACCEPTANCE — Q8D (LỊCH SỬ)
**ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “q8d đạt” ngày2026-10-26 trên bản deploy `cbdb131` (handoff `4791b27`), Pages40360458461 SUCCESS. Đây là approval trực tiếp của user, không suy ra từ bot/tests/build/deploy. Giữ baseline và lịch sử approval Q2–Q8C, cùng giới hạn coverage kỹ thuật. Dừng, không mở Q9.

Đã đo4hướng/build thường và synergy2Curse, hai cadence/policy; không grantsHP/kills/clock/build trong run (offers điều khiển).32ô,20trajectory khác nhau; không suy ra winrate/human balance. Density/killrate/6Draft/Elite/Boss/run/HP/damage/TTK/result/rawtimeline tại [Q8D](docs/q8d/README.md).
- Không đổi runtime: chưa có evidence tune vượt ảnh hưởngbot. Ranged pursuit thua nhưng orbit thắng; Curse thứ2 không luôn mạnh hơn. Fast role-aware8lượt thắng228–239.82s, Boss5.52–13.45s; moderateCounterthường thuaBoss, thêmParasitic thắng. Mean13–21/peak30, không quá30 trong mẫu; trống chủ yếuopening. Victory4:30–5:00 vẫn mục tiêu mềmQ8B.
- Giữ Q8A dynamic spawn, Q8B floors/fallbacks, Q8C warning2s/Enraged1.4s world freeze/HP1500/combo, Q2–Q8C builds/input/art và5:00.
- Tests18files/typecheck/build PASS, warningPhaser>500KB có sẵn. Browser4sizes + freeze390/1440 + Arrival/crowd24 + lifecycle6Draft/deadline/Replay + dist390/1440 PASS; không gọi device/iOS/Safari/thermal/audio acceptance.
- Đã push main fast-forward `cbdb131`; Pages40360458461/job121704168388 completed/SUCCESS gồm Deploy. https://gizgity.github.io/a-new-game/?v=cbdb131 . LiveHTTP5resources200/SHA256 khớp tested dist; không thay deviceplaytest. Commit bàn giao sau chỉMarkdown. Không mở Q9.

## DECISIONS / APPROVAL CONTEXT
- Q8A394341c “q8a đạt yêu cầu”; Q8Beb6fbbe “oki duyệt q8b”, user cho thắng sớm; Q8C8cbff77 “q8c đạt”, Pages40357489627 SUCCESS/handoff8e70df3, approval commit7625fa2.
- Q8C transform0.8s/vulnerability đã SUPERSEDED bởi1.4s/84ticks dừng toànworld/run (1302474); warningGraphics5px superseded ArrivalV2 asset/4beat (8cbff77). Không đòi duyệt lại.
- Q8A/B/C spec, oldevidence/giới hạn vàsource/license giữ tại docs/q8a,b,c; bảng approval dưới giữ nguyên. Q8D không thêm superseded thông số nào.
- Bot đọc Perfect predicate/aim chính xác, không đại diện độ khó người chơi. CPUdraw softwareWebGL không là deviceFPS. Các screenshot/boundary fixtures có grants phải ghi rõ.

## PROGRESS
M0–M6 là functional implementation, không phải chứng nhận chất lượng toàn MVP.

| Checkpoint | Trạng thái | Còn thiếu |
| --- | --- | --- |
| Mobile-first | Nền tảng triển khai; UX Q7B ACCEPTED | Giới hạn coverage device/iOS/Safari kỹ thuật giữ, không đòi duyệt lại Q7B |
| Q1 — Player art/animation/readability | HISTORICAL — artwork được Q7C thay thế | Artwork được thay bằng Q7C đã user accepted; giữ lịch sử Q1 |
| Q2 — Combat feel/impact | ACCEPTED — USER PLAYTEST APPROVAL | User xác nhận “ok q2 ổn đó” trên bản84fb33a |
| Q3 — Enemy identity/precision | ACCEPTED — USER PLAYTEST/VISUAL APPROVAL | User xác nhận “oki q3 r” trên bảnfa55057 |
| Q4 — Chain depth | ACCEPTED — USER PLAYTEST/VISUAL APPROVAL | User xác nhận “thấy ok r” trên bản daee80a; phát sinh sau theo issue mới |
| Q5 Design Contract | APPROVED | User xác nhận “ok làm đi, xong thì deploy để test play luôn” |
| Q5A — Barrier / Juggernaut | ACCEPTED — USER PLAYTEST APPROVAL | User xác nhận “q5a ok” trên fa4045d |
| Q5B — Rework existing pool | ACCEPTED — USER PLAYTEST APPROVAL (task Q6 xác nhận tổng thể) | Tank/sustain trên d42cdaf đã được duyệt; các vòng counter/chain/echo chưa có xác nhận riêng |
| Tank trade-off | ACCEPTED — USER PLAYTEST APPROVAL | User xác nhận “oki, ổn r á” trên d42cdaf |
| Q5C — New pool tới12/8 | ACCEPTED — USER PLAYTEST APPROVAL | User xác nhận “oki r, làm tiếp đi” trên b5ba138 |
| Q5D — Weighted Draft | ACCEPTED — USER PLAYTEST APPROVAL | User xác nhận “oki r, làm tiếp đi” trên514063a |
| Q5E — Diversity/balance | ACCEPTED — USER PLAYTEST APPROVAL | User xác nhận “playtest oki” trên8b1571d ngày2026-10-26 |
| Draft đầu4hướng | ACCEPTED — USER PLAYTEST APPROVAL | User “approve” trên7843b98 ngày2026-10-26 |
| Q6 — Curse Stacking | ACCEPTED — USER PLAYTEST APPROVAL | User “aprroved q6 lun nha” ngày2026-10-26 trên7843b98, stacking b534315; remote bc07fd4 |
| Q7A — Arena art/contrast | ACCEPTED — USER PLAYTEST APPROVAL | User “nếu vậy thì t approved” ngày2026-10-26 sau làm rõ floor-only; code0e0a9af/board2e48166 |
| Q7B — HUD & Combat Readability | ACCEPTED — USER PLAYTEST APPROVAL | User “q7b đã đạt” trên5ee970e; Pages40292060536 SUCCESS |
| Q7C — Character & Enemy Art | ACCEPTED — USER PLAYTEST APPROVAL | User “duyệt q7c đạt” trên deploy2ef6d48; visual approved trước đó |
| Q7D — Full Run Experience Polish | ACCEPTED — USER PLAYTEST APPROVAL | User “đã đạt q7d” ngày2026-10-26 trên66e0799; Pages40311723418 SUCCESS |
| Q8A — Dynamic Spawn | ACCEPTED — USER PLAYTEST APPROVAL | User “q8a đạt yêu cầu” ngày2026-10-26 trên394341c; Pages40338795004 SUCCESS |
| Q8C — Boss Challenge & Enraged / ArrivalV2 | ACCEPTED — USER PLAYTEST APPROVAL | User “q8c đạt” trên8cbff77; Pages40357489627 SUCCESS; giữ coverage kỹ thuật |
| Q8B — Run Pacing & Milestone Balance | ACCEPTED — USER PLAYTEST APPROVAL | User “oki duyệt q8b” ngày2026-10-26 trêneb6fbbe; Pages40341327061 SUCCESS; Victory là mục tiêu mềm |
| Q8D — Balance Validation & Final Tuning | ACCEPTED — USER PLAYTEST APPROVAL | User “q8d đạt” trên cbdb131, handoff4791b27; Pages40360458461 SUCCESS; không Q9 |
| Q9A — Elemental Legacy Core | ACCEPTED — USER PLAYTEST APPROVAL | User “duyệt 9a, nếu cần cân bằng sẽ mở issue mới” ngày2026-10-27 trên1a08448; Pages40428188955 SUCCESS; balance theo issue mới, không Q9B |
| Q9B — Victory Rewards & Legacy Progression | ACCEPTED — USER PLAYTEST APPROVAL | User “duyệt 9b xong” ngày2026-10-27 trên c0a8247; Pages40444521840 SUCCESS; không Q9C |
| Q9C — Arena Anomalies + VFX V1.1 | ACCEPTED — USER PLAYTEST APPROVAL | User “đạt r” ngày2026-10-27 trên59b9a61; Pages40509711771 SUCCESS; không Q9D |
| Q9D — Ascension System V1 + VFX V1.1 | ACCEPTED — USER PLAYTEST APPROVAL | User “duyệt 9d” ngày2026-10-28 trên ffd39a9, bàn giao a985145; Pages40629442727 SUCCESS; không Q9E |
| Q9E — Codex / Cosmetics / Challenges / History–Recap | ACCEPTED — USER PLAYTEST APPROVAL | User “duyệt 9e” ngày2026-10-28 trên2fcdfd2, bàn giao44e202f; Pages40671706957 SUCCESS; giữ giới hạn coverage kỹ thuật, không Q10 |

## NEXT ACTION
V2-02 đã triển khai/deploy, link/cách review tại ACTIVE TASK. DỪNG, chờ phản hồi hoặc yêu cầu mới; không redesign/milestone mới. Giữ Q13 accepted và gate balance651e3bf riêng.

## VALIDATION APPROVAL Q13
Lượt ghi nhận chỉ sửa Markdown (AGENTS/HANDOFF/FOLLOWUP): kiểm quote/version/link/diff; không chạy lại build/tests hoặc deploy. Giữ evidence33testfiles/build/typecheck/4viewport/native/dist và lỗi/workaround tại FOLLOWUP; approval chung không mở rộng coverage kỹ thuật.

## VALIDATION APPROVAL Q12D PHASE B
Chỉ sửa README/HANDOFF ghi quote/ngày/commit/artifact và kiểm diff/tính nhất quán. Giữ signal/deterministic/grid/FLAC exactPCM/hash/protected paths/4×peak, typecheck/build/reviewbuild và Chromium PASS từ fe7438d; không chạy lại tests/build hoặc deploy, không suy coverage mới từ approval chung.

## VALIDATION APPROVAL Q12C
Chỉ sửa Markdown ghi nhận quote/version/approval và kiểm diff/tính nhất quán. Giữ build/typecheck/30testfiles, parity126/126, browser/input/crowd và Pages3013c9d đã PASS; không chạy lại tests/build hoặc redeploy, không suy coverage mới từ approval chung.

## VALIDATION APPROVAL Q9E
Chỉ sửa Markdown ghi nhận approval trực tiếp; kiểm diff, nguồn/version, links và tính nhất quán. Không chạy lại build/tests hoặc deploy. Giữ27testfiles, typecheck/build, renderer/input/flow/dist và Pages2fcdfd2 đã PASS; không suy coverage thiết bị mới từ acceptance chung. DD-0003 append-only và Art Bible không đổi.

## VALIDATION APPROVAL Q9D
Chỉ sửa Markdown ghi nhận approval trực tiếp; kiểm diff, nguồn/version, links và tính nhất quán. Không chạy lại build/tests hoặc deploy. Giữ26testfiles, typecheck/build,15case parity và browser/input/dist/Pages ffd39a9 đã PASS; không suy coverage thiết bị mới từ acceptance chung.

## VALIDATION APPROVAL Q9C
Chỉ sửa Markdown ghi nhận approval trực tiếp; kiểm diff/tính nhất quán/links, không chạy lại tests/build/deploy. Giữ239tests, typecheck/build,28/28parity và Pages59b9a61 đã PASS. Không đổi runtime/assets/config/DDR/Art Bible.

## VALIDATION APPROVAL Q9B
Chỉ sửa Markdown (HANDOFF, AGENTS, GAME_BRIEF, docs/q9b/README); kiểm diff/consistency/links, không thay runtime/DDR/artwork/balance. Không chạy lại tests/build/deploy cho lượt ghi nhận approval; giữ validation và Pages c0a8247 đã PASS.

## VALIDATION APPROVAL Q9A
Chỉ sửa4Markdown (HANDOFF, AGENTS, GAME_BRIEF, docs/q9a/README), kiểm nguồn/version/consistency/links/diff; không đổi runtime/DDR/balance/artwork, không tests/build/deploy. Kết quả kỹ thuật và Pages1a08448 giữ nguyên.

## VALIDATION LƯỢT APPROVAL Q8D (LỊCH SỬ)
Chỉ đồng bộ Markdown sau xác nhận “q8d đạt”; kiểm diff/tính nhất quán, không đổi runtime hoặc chạy lại tests/build/deploy. Kết quả kỹ thuật và Pages của cbdb131 giữ nguyên.

## VALIDATION RELEASE
`git ls-remote` xác nhận annotated tag/peeledSHA; `gh release view` xác nhận published/non-draft/non-prerelease. Diff runtime so4770bf6 rỗng, chỉ sửa Markdown bàn giao; không chạy lại tests/build. Lịch sử checks/Pages và user approval Q8D giữ nguyên.
