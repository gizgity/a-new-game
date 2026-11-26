# DR-P2 — Một map combat hoàn chỉnh

Revision: 3 · 2026-11-23 · **PLANNING · NOT LOCKED**. Đồng bộ đầu ra production và phạm vi duyệt theo [audit P2](DR-P2_READINESS_AUDIT.md). [Card mở planning](../../combat-v2/tasks/DR-P2-PLAN-01.md) · [Intent](MILESTONE_DRAFTS.md#dr-p2--một-map-combat-hoàn-chỉnh).

## 1. Đích và phạm vi

Từ lối vào an toàn, người chơi tự kéo và dọn bầy đông, quản lý Dash/bình, nhận draft giữa map, chủ động qua cửa, hạ một Boss rồi nhận thưởng an toàn. Cùng luật và kết quả combat giữa touch và keyboard/mouse. Lượt này hoàn thành audit source, hai bản nháp S2, DAG ticket và ma trận kiểm.

Nguồn theo thứ tự [P0 §5–6](DR-P0_PLAN.md#5-dependencies-hợp-đồng--tránh-vòng-p2p3p4), [R06–R12](../REVIEW_V1.md#r06), [K-W rev2](locks/DR-P1_LOCK_R2.json) và [K-A rev1](locks/DR-P3_LOCK.json). Hai mốc input đã nghiệm thu bằng [biên bản P1](../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) và [biên bản P3](../evidence/DR-P3-VERIFY-01/ACCEPTANCE.json).

- **IN:** bầy/leader/rarity và sáu affix, AI/path/telegraph, tiến độ rõ hai ngưỡng, bình/HoT, admission cửa và một Boss R08, safe reward với checkpoint bộ nhớ. Một map tự chơi trọn vẹn bằng runtime thật. Có thể dùng ca chẩn đoán có nhãn để tái lập edge case.
- **OUT:** toàn roster Boss/final P4, tree/settlement bền vững/progression P5, tutorial/audio/shell P6, tuning ngoài baseline, đổi dungeon geometry/skill contract đã khóa, thay arena mặc định, đụng profile đang chơi hoặc triển khai lên main/Pages.
- **Đề xuất lát cắt:** nấc 1/A0, seed 808/42 để audit, starter/draft thật của K-A. Hai bộ đối chứng A1+A5 và A2+A7 cho combat gần/xa. Chain Warden chạy ba đòn R08 với adds và cửa thật. [Lý do, ranh giới và tiêu chí](specs/DR-P2_SLICE.md). Đây là phần con K-B cần cho P2. C10 cho phép khóa P2 bằng binding hẹp này, P4 lấy K-E làm input và chốt binding toàn roster sau.

## 2. Audit source trong working tree

| Source | Đã có / ranh giới còn thiếu |
| --- | --- |
| [roster](../../../src/game/dungeon/roster.ts), [world](../../../src/game/dungeon/world.ts) | `rollRoster` tạo vai trò, leader, rarity, radius và weight. `assembleWorld` xuất roster có home, ID, vị trí và tổng đã đóng băng. Affix/stat sống/AI chưa có trong payload đó. Giữ digest và draw của K-W. |
| [queries](../../../src/game/dungeon/queries.ts), [session](../../../src/game/dungeon/session.ts), [gate visual](../../../src/game/dungeon/gateClosing.ts) | Query có occupancy, sweep, LOS, path và mask version theo gate. Session xác thực identity/token/sequence, nhận snapshot progress, request khi đi qua cửa và clear khi engaged/sống. Chủ sở hữu combat cần tạo snapshot/proof từ hit thật. |
| [damageResolver](../../../src/game/dungeon/damageResolver.ts), [K-A Resolution](specs/DR-P3_RESOLUTION.md), [stat config](../../../src/game/config/dungeonResolution.ts) | Resolver có hostile emissions, wall/contact ordering, guard/ward và kill identity/owner. Đường `hit()` hiện chưa áp protection time của Player. Chốt vị trí kiểm đúng một lần tại tiếp xúc, giữ thứ tự batch, không tái dùng combat arena có timing khác. |
| [actions](../../../src/game/dungeon/actions.ts), [action fixture](../../../src/dungeonActionFixture.ts), [fixtureRun](../../../src/game/dungeon/fixtureRun.ts) | K-A phát press edge bình, các skill/Dash theo tick. Fixture dùng mục tiêu tĩnh, inject mốc và báo `checkpoint: memory`. `progressSnapshot` đọc tiến độ tiêm; `injectMilestone` giả Boss clear. Entry P2 cần encounter/session thật, fixture P1/P3 giữ để hồi quy. |
| [rewards](../../../src/game/dungeon/rewards.ts), [S3 Rewards](specs/DR-P3_REWARDS.md), [HUD P3](../../../src/ui/DungeonP3Hud.ts) | Dùng lại starter/offer/claim và panel K-A, nhận pending từ tiến độ thật. P3 vẽ glyph bình, charge/HoT và lỗi bình thuộc P2. Không viết lưu đĩa trong P2. |
| [ActorArt](../../../src/game/ActorArt.ts), [EnemySprites](../../../src/game/EnemySprites.ts), [EnemyVisual](../../../src/game/EnemyVisual.ts) | Q7C có atlas/pose cho 4 họ và Chain Warden. Renderer arena gắn state `Enemy`/CombatWorld; reuse atlas và phần vẽ thích hợp, chọn mapping dungeon từ target mới. Không nhập spawn/phase/Enraged của arena. |

**Trước khi trình lock.** SPEC-01 đã kiểm tiến độ khi Volatile tự hủy bằng roster thật, SPEC-02 đặc tả thứ tự bình/damage/terminal và lỗi draft/checkpoint, SPEC-03 kiểm hình học né, vị trí adds và binding Boss. Các approval đã có được dẫn theo đúng scope trong [bảng visual](references/DR-P2-CONCEPT-04/README.md). Phần còn chờ là dấu báo bầy, tiếp viện và các phản hồi HUD bổ sung.

## 3. Tickets và DAG

| Ticket | Đầu ra | Dependency trong P2 |
| --- | --- | --- |
| [PLAN-01](tickets/DR-P2-PLAN-01.md) | Plan, audit, S2 nháp | K-W và K-A đã nghiệm thu |
| [SPEC-01](tickets/DR-P2-SPEC-01.md) | Roster sống, AI/affix, progression Volatile, vector và ca hình học | PLAN-01 |
| [SPEC-02](tickets/DR-P2-SPEC-02.md) | Progress, flask, thứ tự event và giao dịch safe reward | SPEC-01 |
| [SPEC-03](tickets/DR-P2-SPEC-03.md) | Lát cắt một Boss, queue adds, phòng có lối né | SPEC-02 |
| [CONCEPT-01](tickets/DR-P2-CONCEPT-01.md) | `DR-P2-PACK-T01`, nhận diện leader/rarity và attack cue | SPEC-01 |
| [CONCEPT-02](tickets/DR-P2-CONCEPT-02.md) | `DR-P2-WARDEN-T01`, pose/cue Boss và adds | SPEC-03 |
| [CONCEPT-03](tickets/DR-P2-CONCEPT-03.md) | `DR-P2-FLASK-T01`, HP/bình/draft/gate qua HUD P3 | SPEC-02 |
| [CONCEPT-04](tickets/DR-P2-CONCEPT-04.md) | `DR-P2-CUES-T01`, dấu báo bầy/tiếp viện và phản hồi HUD bổ sung | CONCEPT-01, CONCEPT-02, CONCEPT-03 |
| [ART-01](tickets/DR-P2-ART-01.md) | Source production, atlas và mapping bốn hướng của 17 mẫu PACK-T01 rev2 | CONCEPT-01 |
| [CODE-01](tickets/DR-P2-CODE-01.md) | Khởi tạo encounter từ world và resolved stat | SPEC-01 |
| [CODE-02](tickets/DR-P2-CODE-02.md) | Aggro, di chuyển, leash và admission | CODE-01 |
| [CODE-03](tickets/DR-P2-CODE-03.md) | Đòn/affix quái và hostile hit trong resolver chung | CODE-02 |
| [CODE-04](tickets/DR-P2-CODE-04.md) | Kill ledger, progress, draft/gate thật | CODE-03, SPEC-02 |
| [CODE-05](tickets/DR-P2-CODE-05.md) | Bình/HoT thật theo clock và kill eligibility | CODE-04 |
| [CODE-06](tickets/DR-P2-CODE-06.md) | Chain Warden và adds theo batch thật | CODE-03, CODE-05, SPEC-03 |
| [CODE-07](tickets/DR-P2-CODE-07.md) | Entry một map, outcome và reward an toàn | CODE-04, CODE-05, CODE-06 |
| [ART-02](tickets/DR-P2-ART-02.md) | Source và atlas riêng cho Chain Warden theo WARDEN-T01 · yêu cầu tạo hình mới 2026-11-22 | CONCEPT-02, SPEC-03 |
| [ART-03](tickets/DR-P2-ART-03.md) | Source production và export mặt đá HUD | CONCEPT-03 |
| [CODE-08](tickets/DR-P2-CODE-08.md) | Renderer dungeon cho 17 mẫu, Boss, cue đòn và tiếp viện | ART-01, ART-02, CONCEPT-02, CONCEPT-04, CODE-07 |
| [CODE-09](tickets/DR-P2-CODE-09.md) | Mặt nút sẵn sàng/hóa đá và HUD tài nguyên/tiến độ/reward từ state thật | ART-03, CONCEPT-03, CONCEPT-04, CODE-07 |
| [VERIFY-01](tickets/DR-P2-VERIFY-01.md) | Actual-side-by-side, gameplay/device/evidence bàn giao | CODE-08, CODE-09 |

Specs/concept design-only trước lock. ART/CODE/VERIFY cần lock P2 với đúng spec/target, sau đó mở một A-H2 card mỗi lần. ART-01/02/03 lần lượt giao nguồn bầy, Boss và mặt đá. CODE-08 kiểm tỷ lệ phòng Boss ở zoom 1 là 80/40/40 px cho Boss/Player/Grunt tiếp viện. [Plan rev1](DR-P2_PLAN_R1_HISTORY.md) giữ giả định ban đầu.

## 4. Coverage và điều kiện đóng

| P0 / kỹ năng cần thấy | Contract và ticket | Bằng chứng cần có trước nghiệm thu |
| --- | --- | --- |
| C11/C12 · mật độ, route, tiến độ riêng | [S2 §1, §3](specs/DR-P2_ENCOUNTERS.md), SPEC-01/02, CODE-01/04 | Giữ roster/hash P1. Cảnh 2–3 bầy, 30–60 hoạt động, ca 80/stress 120. Main route mở đúng 75%, draft 45%, cửa không khóa vì Volatile. Quan sát Atlas trong runtime, không coi mật độ trên giấy là số đo footage. |
| C14/C15 · bốn role, 6 affix, rarity, guard, ngăn chain aggro/leash farm | [S2 §1–2](specs/DR-P2_ENCOUNTERS.md), SPEC-01, CONCEPT-01, ART-01, CODE-01–03/08 | Vector roster/stat/affix, trace từng role, blue escort variant, active budget 6/4/2, góc/tường và leader chết. Target cảnh động, crowd/grayscale. |
| C16 · flask / charge / adds / refill | [S2 §3](specs/DR-P2_ENCOUNTERS.md), SPEC-02, CODE-04–07/09 | Trace refresh/fullHP, pause, fractional charge, commit/reuse và retry. Kill add nạp, cleanup không nạp. Cùng batch chết hai phía không thắng. |
| C06/C17/C19/C20/C23 (phần P2) · starter, cửa, một Boss, reward | [Slice §1–4](specs/DR-P2_SLICE.md), SPEC-02/03, CONCEPT-02, CODE-01/06–08 | Hình học/cửa né có version, cue khớp hit, cả ba mốc adds, verdict sau batch và một receipt từ map thật. P4/P5 giữ phần rộng/settlement. |
| C21 · build yếu/mạnh và cảm giác | [Slice](specs/DR-P2_SLICE.md), VERIFY-01 | So starter tự roll, hai bộ đối chứng và ít nhất một ca modifier bất lợi có nhãn. Ghi thời gian/cảm nhận; số R09 là dấu hiệu tuning mềm. |
| C25/C27/C29–32 (phần P2) · visual, R12, parity, user acceptance | CONCEPT-01–04, ART-01–03, CODE-08/09, VERIFY-01 | Capture 320/390 dọc, 844 ngang, tablet 768×1024, desktop 1440×1000/1920×1080, resize, bốn góc/biên, crowd/grayscale. Đối chiếu cue và nhịp mặt nút đá trong combat, A1/A4, Auto và Lướt. Ghi FPS và p95 frame-time/input theo R12 trên đại diện nếu đo được. |

### Nguồn đối chiếu để phát triển concept

| Game / cảnh | Quan sát hoặc dữ liệu đã có | Vận dụng và giới hạn |
| --- | --- | --- |
| Path of Exile 1, Strand 3.10 (00:18–02:20) và 3.1 (00:12–01:10) | Hồ sơ P1 đã quan sát chuyển nhóm, quái xen VFX và phần gây nhiễu do Delirium/Breach. Nguồn chính thức mô tả cấu trúc map có Boss riêng. [Audit P1](specs/DR-P1_ATLAS_REFERENCE.md) · [Atlas of Worlds](https://www.pathofexile.com/atlasofworlds) | Đối chiếu cảm giác bước qua pocket và dừng lại đánh Boss. Giữ giới hạn đo P1, không suy số quái chuẩn từ clip hoặc lấy league mechanic. |
| Diablo IV, dev update tháng 02-2020, phần Cannibals | Tài liệu minh họa các nhóm áp sát với dáng và vũ khí khác nhau, mô tả cách đòn quét của một vai trò hỗ trợ loại khác. [Blizzard](https://news.blizzard.com/en-gb/article/23308274/diablo-iv-quarterly-update-february-2020) | Đặt mục tiêu đọc vai trò qua silhouette/cử động khi trộn bầy. Context phát triển PC/console, dùng làm gợi ý về phân vai. Các cử động/phối hợp cụ thể của CURSEBREAK đi theo R07. |
| Hades iOS, ảnh combat bản ra mắt 19-03-2024 | Audit P3 ghi nút điều khiển bao quanh cảnh và vị trí thông tin HP. [Audit P3](references/DR-P3-CONCEPT-03/rev3/README.md) · [Supergiant](https://www.supergiantgames.com/blog/hades-netflix-games-ios-now-available/) | Giữ cụm HP và nút bình đọc được trong cảnh động trên touch. HUD đã duyệt của CURSEBREAK là baseline; ảnh Hades không chứng minh cue Boss/crowd hoặc input desktop. |

Trước trình visual, từng ticket bổ sung mẫu đúng tình huống ở tỷ lệ chơi (đặc biệt Boss+adds và HUD bình khi bị thương), frame/timestamp hoặc hình gốc, điều quan sát và giới hạn. Capture mục tiêu mới phải gắn vào P1/P3 renderer reference, phân biệt ảnh ghép với gameplay thật. Ưu tiên dùng Q7C/P3 và code cho cue động, giữ goal giảm số ảnh ImageGen đã ghi ở P3.

## 5. Lock và bàn giao

Lock P2 cần S2 [Encounters](specs/DR-P2_ENCOUNTERS.md) và [Slice](specs/DR-P2_SLICE.md) bản hoàn chỉnh, plan với coverage và K-W/K-A bindings. Pin PACK-T01 rev2, WARDEN-T01 rev1, FLASK-T01 rev2 và CUES-T01 rev1 theo revision/hash và scope duyệt. Kết quả runtime và thiết bị hiện **NOT CHECKED**.

**Một bước kế tiếp:** User xác nhận ảnh bổ sung tại CONCEPT-04.
