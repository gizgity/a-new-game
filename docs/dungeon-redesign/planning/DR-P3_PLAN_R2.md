# DR-P3 — Skill, build và reward trong lượt

Revision 2 · 2026-11-20 · **Đã đồng bộ HUD/input và duyệt visual desktop/panel, chờ chuẩn bị spec lock**. Người chơi có thể đổi cách đánh qua draft, gắn support và đầu tư cấp vào ô kỹ năng, rồi mang build sang map sau. Deliverable của milestone là một bản thử P3 trên world rev2 cho phép thực hiện và quan sát các lựa chọn đó. [Planning rev1 đã pin](DR-P3_PLAN.md) · [Audit đầu vào](DR-P3_READINESS_AUDIT.md).

[Intent milestone](MILESTONE_DRAFTS.md) · [R01–R12 V1](../REVIEW_V1.md) · [Thứ tự và hợp đồng P0 §5–6](DR-P0_PLAN.md) · [Nghiệm thu world rev2](../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) · [S3 revision 1](specs/DR-P3_BUILD.md).

## 1. Phạm vi và nguồn

P3 sở hữu K-A gồm 8 active, 9 support, targeting/commit/cancel/CD, stat/hit/kill, starter và thưởng, túi/ô/mảnh, nút thao tác và panel build/draft của bản thử. P3 dùng hình học và transform K-W với ngoại lệ `playRect` phủ sân, phân vùng input theo HUD rev4. [Delta HUD/input](specs/DR-P3_HUD_INPUT_DELTA.md) bổ sung Actions §2–3 cho P3. Bản mặc định của game và world fixture P1 có điểm vào riêng. Full encounter/AI/flask thuộc P2, Boss thuộc P4, unlock/mod roll/save/meta thuộc P5 và shell/tutorial/audio/full loop thuộc P6. Không đưa mana, crit/kháng, gear hoặc permanent stats vào K-A.

R01–R12 V1, C09 “all y” ngày 2026-11-14 là baseline thiết kế. Lock P1 rev2 có SHA-256 LF `764a734a24a6f268b9503a4aa8b8758f45c558a85e03c00c3945dca3884061a3`. “Nghiệm thu DR-P1 rev2” áp dụng cho world. Quyết định về timing chi tiết, state/ID và target mới của P3 cần đúng revision khi khóa. Phần này theo [WORKFLOW](WORKFLOW.md) và [Spec lock](SPEC_LOCK.md).

## 2. Audit source ở working tree

| Nguồn đã đọc | Điều P3 có thể dùng / phần phải viết |
| --- | --- |
| [entry.ts](../../../src/entry.ts), [dungeonFixture.ts](../../../src/dungeonFixture.ts) | Query `playtest=dungeon-p1` mount world fixture, nhánh còn lại import main. Fixture sample aim/move, đổi playing/pending bằng session. Tạo đường thử P3 cô lập và dùng lại world, phân biệt target/progress giả lập với skill thực thi |
| [WorldQueries](../../../src/game/dungeon/queries.ts), [WorldSession](../../../src/game/dungeon/session.ts) | Có lineOfSight, firstWallHit, canOccupy, sweepDisc theo zone/gate. ProgressSnapshot có alive/draftPending và hai tiến độ. Dùng mask đang hiệu lực cho targeting/cast, giữ identity/token/sequence qua reset |
| [DungeonInput](../../../src/game/dungeon/input.ts), [camera](../../../src/game/dungeon/camera.ts) | Input.sample trả vector aim/move, hiện chuyển cursor qua screenToWorld rồi chuẩn hóa, mất khoảng cách tới điểm đất. Giữ điểm world cho A5/A6/A8. Input hiện có reset khi blur và hai touch pad, thiếu commit/cancel phụ và fresh press xuyên panel |
| [autoAimTarget](../../../src/game/autoAim.ts), [touchAim](../../../src/game/touchAim.ts) | Desktop cũ ưu tiên Rupture/role; touch tìm địch sống gần hoặc dùng hướng tay. Cả hai thiếu sticky/range/LOS/camera đồng nhất của Q38 |
| [CombatWorld](../../../src/game/combat.ts), [LegacyEffects](../../../src/game/LegacyEffects.ts), [BuildEffects](../../../src/game/BuildEffects.ts) | CombatWorld tạo build, legacy, anomaly, ascension ngay trong world và dùng raw input melee/shoot/heavy/charged/ultimate. Không gọi pipeline hit cũ cho dungeon. Dùng R09 cho Dash/Perfect Dodge; giữ legacy cho game mặc định |
| [Draft](../../../src/game/Draft.ts), [builds](../../../src/game/builds.ts), [progression](../../../src/game/progression.ts), [RNG dungeon](../../../src/game/dungeon/random.ts) | buildDraft chọn Mutation/Curse, progression có SAVE_KEY/PENDING_KEY production. Tách pool/claim của dungeon; streamSeed/WorldRandom là điểm tái dùng cho RNG độc lập khi SPEC-03 xác nhận |
| [DraftInteractionGuard](../../../src/ui/DraftInteractionGuard.ts), [CombatHUD](../../../src/ui/CombatHUD.ts), [i18n](../../../src/i18n.ts) | Guard có held/blocked key, pointerdown và ready sau 1s. Chỉ tái dùng phần khớp lifecycle đã duyệt, không mặc nhiên nhập thời gian khóa cũ. UI mới lấy state/CD/cost từ K-A và dịch đủ vi/en |

## 3. Inventory và dependency

Mỗi dòng là một ticket có output, acceptance và cách kiểm riêng. Dependency trong bảng là đầu ra thực sự cần. C10 cấp quyền SPEC/CONCEPT trước lock P3. Mọi ART/CODE/VERIFY còn cần manifest P3 khóa đúng revision và card A-H2. PLAN-01 chỉ hoàn tất việc phân rã. Audit trước lock và nghiệm thu milestone do workflow điều phối.

| Ticket | Outcome | Phụ thuộc trong P3 |
| --- | --- | --- |
| [DR-P3-PLAN-01](tickets/DR-P3-PLAN-01.md) | Mở planning skill/build/reward | K-W rev2, P0 và draft |
| [DR-P3-SPEC-01](tickets/DR-P3-SPEC-01.md) | Chốt đề xuất state và input của tám active | PLAN-01 |
| [DR-P3-SPEC-02](tickets/DR-P3-SPEC-02.md) | Đặc tả resolver support và quyền sở hữu kill | SPEC-01 |
| [DR-P3-SPEC-03](tickets/DR-P3-SPEC-03.md) | Đặc tả giao dịch build và offers có thể khôi phục | PLAN-01 |
| [DR-P3-CONCEPT-01](tickets/DR-P3-CONCEPT-01.md) | Target tám family skill và pose Player | SPEC-01 SPEC-02 |
| [DR-P3-CONCEPT-02](tickets/DR-P3-CONCEPT-02.md) | Target glyph kỹ năng và điều khiển | SPEC-03 SPEC-01 |
| [DR-P3-CONCEPT-03](tickets/DR-P3-CONCEPT-03.md) | Target HUD touch rev4 đã duyệt | SPEC-01 SPEC-03 CONCEPT-02 |
| [DR-P3-CONCEPT-04](tickets/DR-P3-CONCEPT-04.md) | Thẩm định visual desktop và panel, giữ scope touch rev4 | CONCEPT-03 |
| [DR-P3-ART-01](tickets/DR-P3-ART-01.md) | Source production cho skill và pose mới | CONCEPT-01 |
| [DR-P3-ART-02](tickets/DR-P3-ART-02.md) | Bộ glyph dùng trong draft và control | CONCEPT-02 |
| [DR-P3-ART-03](tickets/DR-P3-ART-03.md) | Nguồn runtime cho portrait HP, minh họa panel và mặt ấn | CONCEPT-03 CONCEPT-04 |
| [DR-P3-CODE-01](tickets/DR-P3-CODE-01.md) | Clock và điều phối hành động dungeon | SPEC-01 |
| [DR-P3-CODE-02](tickets/DR-P3-CODE-02.md) | Resolver stat, hit-family và support | SPEC-02 |
| [DR-P3-CODE-03](tickets/DR-P3-CODE-03.md) | Bốn kiểu main trong world rev2 | CODE-01 CODE-02 |
| [DR-P3-CODE-04](tickets/DR-P3-CODE-04.md) | Bốn phụ manual với CD độc lập | CODE-01 CODE-02 |
| [DR-P3-CODE-05](tickets/DR-P3-CODE-05.md) | Giao dịch túi, socket và nâng ô | SPEC-03 CODE-02 |
| [DR-P3-CODE-06](tickets/DR-P3-CODE-06.md) | Roll starter và draft theo checkpoint | CODE-05 SPEC-03 |
| [DR-P3-CODE-07](tickets/DR-P3-CODE-07.md) | Nối K-A vào một bản thử dungeon riêng | CODE-03 CODE-04 CODE-06 |
| [DR-P3-CODE-08](tickets/DR-P3-CODE-08.md) | Hiển thị pose và VFX khớp commit/hit | CODE-07 ART-01 |
| [DR-P3-CODE-09](tickets/DR-P3-CODE-09.md) | Điều khiển và panel build/draft vi–en | CODE-07 ART-02 ART-03 CONCEPT-03 CONCEPT-04 |
| [DR-P3-VERIFY-01](tickets/DR-P3-VERIFY-01.md) | Đối chiếu K-A và bàn giao bản chơi thử P3 | CODE-08 CODE-09 |

## 4. Coverage và gói cần khóa

| Requirement P0 | Spec và owner | Evidence phải có |
| --- | --- | --- |
| C01–02, C30 · action/input | S3 §1, SPEC-01 + delta HUD → CODE-01/03/04/09 | Trace A1–A8 và H01–06 cho touch và keyboard/mouse, cùng world point, capture/flush và mép HUD. Kết quả cho ≤2 tick đến simulation, p95 event→feedback nếu đo được |
| C03–04 · support, stat và proc | S3 §2, SPEC-02 → CODE-02/03/04/05 | 72 ô compatibility (35 hợp lệ), tradeoff, bucket/caps, family không shotgun/đệ quy, đúng một kill |
| C05 · đầu tư vào ô | S3 §3, SPEC-03 → CODE-05/09 | Before/after slot, copy, CD, mảnh. Đổi qua lại, reject, nâng từ Lv1 đến Lv5 |
| C06, phần giao C22–23 · reward | S3 §3–4, SPEC-03 → CODE-06/07 | Hai catalog, replay cùng offers, 17 draft, phụ Boss đầu, final và claim retry. Ghi rõ P5 mới kiểm atomic disk write |
| Phần giao C08/C16/C19/C20–21 | S3 §2/§4, SPEC-02 → CODE-02/07 | Trace stat depth/Asc, shield/slow, HP ratio, kill-owner/batch. R09 cho trị số, consumer cấp mod/rarity. Cảm giác build mạnh/yếu cần playtest |
| Phần giao C24–25 | S3 §1/§3–4, SPEC-01/03 → CODE-07/09 | Profile production và legacy proc không bị gọi ở đường thử. Manual fresh press, panel pause, vi/en |
| Phần giao C27/C29/C30–31 · visual | R11–12, CONCEPT-01/02/03/04 → ART-01/02/03 → CODE-08/09 | 8 VFX, pose mới, glyph reuse/new, HUD phủ sân, panel và phím ở tỷ lệ chơi. Before/target/actual, crowd/gray/4 góc và giới hạn thiết bị |
| C32 · nghiệm thu lát cắt P3 | VERIFY-01, [WORKFLOW](WORKFLOW.md) | Kiểm K-A thật trên fixture, user thử hai nền tảng theo checklist. Full expedition thuộc P6 |

Lock P3 cần pin [S3](specs/DR-P3_BUILD.md), [Actions](specs/DR-P3_ACTIONS.md), [Resolution](specs/DR-P3_RESOLUTION.md), [Rewards](specs/DR-P3_REWARDS.md) và [delta HUD/input](specs/DR-P3_HUD_INPUT_DELTA.md). Delta chỉ có precedence với `playRect`, vùng thao tác trực tiếp và vòng đời gesture theo phạm vi nêu trong tài liệu. Consumer P2–P6 nhận K-A sau nghiệm thu P3.

| Target cần duyệt | Reference baseline / phạm vi cần đối chiếu | Owner |
| --- | --- | --- |
| DR-P3-SKILL-T01 | [Player Q7C](../../q7c/runtime-assets.json), [world M390](../evidence/DR-P1-REV2-REVIEW/M390-touch-hall.png), [world D1440](../evidence/DR-P1-REV2-REVIEW/D1440-engaged.png), [reference index](../../art-reference/README.md). Pose/8 family với hit geometry và lớp threat | CONCEPT-01 |
| DR-P3-GLYPH-T01 | [Glyph HUD](../../../public/assets/ui/hud-icons.svg). Map blade/gun/Dash theo R11, 17 glyph mới, gồm bình/auto ở đường thử | CONCEPT-02 |
| DR-P3-BUILD-T01 | [HUD touch rev4 đã duyệt](references/DR-P3-CONCEPT-03/rev4/manifest-v4.json). Bố cục năm nút, Auto, HP và joystick nổi | CONCEPT-03 |
| DR-P3-DESKTOP-PANEL-T01 | [Target rev1 đã duyệt](references/DR-P3-CONCEPT-04/manifest-v1.json) gồm desktop chơi/ngắm và foreground panel ở các viewport | CONCEPT-04 |

Giữ đúng phạm vi approval ở từng manifest. Sau quyết định visual desktop/panel mới chuẩn bị lock P3. Khi một target cần đổi sau khóa, ghi delta, đánh dấu binding bị ảnh hưởng và xin duyệt đúng revision đó.

## 5. Bàn giao và cách nghiệm thu dự kiến

1. Trên world seed cố định, giữ main lúc đang di chuyển, đổi mục tiêu bằng tay rồi thả, thử phụ sát tường và Dash hai phía điểm commit. So trace hai nền tảng cùng tọa độ và tick.
2. Kích hoạt mốc thưởng giả lập. Pending xuất hiện, người chơi mở panel khi sẵn sàng. Kiểm CD/HP không trôi lúc xem, đổi support và nâng ô từ số mảnh thật. Tiếp tục, thả input cũ, đánh lại để thấy build mới tác động đúng skill.
3. Thử Boss đầu với ô phụ 2 trống, mở lại cùng pending, chọn một lần rồi đi tiếp. Dùng ledger tính 17 lượt chọn và ca final. Ghi phần nào do fixture cấp. Chụp trước/sau cùng seed/viewport và đính kèm hướng dẫn mở bản đã kiểm.
4. VERIFY-01 ghi kết quả kỹ thuật, ảnh so với target, giới hạn thiết bị thật và checklist user playtest. Chạy H01–06 với camera/HUD P3 và kiểm regression entry P1. K-A chuyển cho P2 sau nghiệm thu P3 theo P0.

**Bước kế tiếp:** Chuẩn bị hồ sơ khóa spec DR-P3 trong lượt `$dungeon-planning next` sau.
