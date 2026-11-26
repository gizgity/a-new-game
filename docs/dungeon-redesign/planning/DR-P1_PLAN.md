# DR-P1 — Planning world/camera/minimap

Revision: **23 · 2026-11-19 · DR-P1 rev2 ACCEPTED**. Người dùng xác nhận “Nghiệm thu DR-P1 rev2” cho world fixture đã khóa và tái kiểm. [Bản ghi nghiệm thu](../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) · [Báo cáo](../evidence/DR-P1-REV2-REVIEW/REPORT.md) · [Manifest rev2](locks/DR-P1_LOCK_R2.json).

S1 rev4 và bộ spec đã khóa rev1 là nền. Delta rev2 có ưu tiên cho generator v3 và các binding phụ thuộc mask. Các mục planning/closure bên dưới ghi lịch sử tới lock rev1. [S1 rev4](specs/DR-P1_WORLD.md) · [Delta phòng và seed](specs/DR-P1_ASYMMETRIC_RUN_DELTA.md).

Approval user “y”,2026-11-15 chỉ cho plan/S1 rev2: giữ nguyên bytes tại [plan rev2](DR-P1_PLAN_R2_HISTORY.md), [S1 rev2](specs/DR-P1_WORLD_R2_HISTORY.md), [PLAN-01 rev2](tickets/DR-P1-PLAN-01_R2_HISTORY.md). C10 supersede quy trình global lock; không suy approval cũ cho interface, targets hoặc lock mới. Hash snapshot và delta tại report.

## Approval khóa baseline rev1

User ngày2026-11-17 **“Duyệt khóa DR-P1 rev1”** theo [recordrev1](locks/DR-P1_LOCK_APPROVAL_R1.json). [Manifestrev1](locks/DR-P1_LOCK.json) LOCKED;24artifacts giữ exact hashes,8specs/3targets đủ binding. [Planrev18 snapshot](DR-P1_PLAN_R18_LOCK_SNAPSHOT.md) và [draftreview](locks/DR-P1_LOCK_R1_DRAFT.json) giữbytes. Các trạng thái DRAFT/NONE/chưa lock trong body và ticket/spec cũ là snapshot trước approval; trạng thái hiện hành theo manifest +record này. Không hỏi lại spec lock hoặc ba visual targets.

Approval chỉ khóa spec P1; không runtime/playtest acceptance, tự tune/đổi geometry/Bible/DDR, hoặc giao chạy child/cả milestone/main/deploy. Mỗi next tiếp theo thực hiện một ticket đủdeps với A-H2 và source re-audit; concern đủ khoảng né phải kiểm runtime theo owner đã chốt.

## 1. Goal, scope và acceptance lượt này

User ngày2026-11-15, hội thoại hiện tại không permalink: “Mở planning DR-P1. Audit source/assets liên quan, hoàn thiện specs và tạo các ticket chi tiết cần thiết cho code, concept, art và verify. Nêu dependencies, acceptance và phần còn thiếu. Chưa implement; bàn giao để t review rồi dừng.”

Một outcome: hồ sơ P1 có source audit thật, candidate K-W đủ cụ thể để planning consumer, danh sách công việc có dependencies/AC/evidence và gap có owner. Giữ R01–R12 V1/C09 và [P0 rev1 approved planning](DR-P0_PLAN.md), không hỏi lại baseline. Các quyết định chi tiết mới trong S1 là PROPOSED để review.

- IN: world units/seed/layout/route budgets/collision/navigation/LOS, camera transforms/bounds, exploration/minimap, biome inventory/target contracts, tickets và verify scenarios đúng P1.
- OUT: CODE/ART execution, tạo ảnh/concept/source, chọn combat slice P2, skill/AI/Boss/economy/tuning, UI toàn game, DDR/Bible/approval lịch sử, main/production/save, build/test game/deploy/commit/push/shutdown. Không chạy sibling planning P3.
- AC bàn giao C10: plan/S1/tickets/index thống nhất lock P1, design gaps có owner/output/dependency thật, không chờ planning P2–P6; readiness phân rã PASS khác spec readiness/lock.
- AC bàn giao rev2 (lịch sử): mỗi requirement P1 map tới spec+tickets; source paths có evidence; seed/route/queries/gate/camera/fog/error/lifecycle cụ thể; art có source/target/rights plan; contract deps tách artifact deps không vòng; missing không giấu; handoff một next action review.
- AC milestone tương lai giữ R12: một dungeon seed cố định đúng route/collision/camera/minimap, target visual đúng scale được user duyệt; technical/visual/playtest riêng. **Ba visual targets đã approved; runtime chưa đạt**, không dùng docs PASS làm P1 ACCEPTED.

## 2. Audit source/assets

Audit read-only trên `codex/dungeon-skill-rework`, HEAD `0ee02af70ab530ad81c0ff84069b7e4fbf68fd9a`, 2026-11-15. Source dưới đã đọc/rg xác nhận; proposed modules ở §3 chưa tồn tại. Working tree đã có tài liệu P0 và package-lock diff trước task, không reset/stage.

| Path/call site đã audit | Hiện trạng / tác động planning |
| --- | --- |
| `src/game/movement.ts:1–20` · ARENA/movePlayer | Arena1600×1000/inset64, circle Player radius16; normalize vector rồi clamp chữ nhật. Chưa world wall/collision/navigation. Cần query theo world definition; không sửa constant global cho production |
| `src/game/combat.ts:60` · clampPosition; step/move/dash/knockback; stepProjectiles | Clamp actor nhiều call sites, overlap bodies; projectile có swept segment→circle nhưng chưa wall hit. P1 định query/placement, P3/P2/P4 chịu action/enemy collision integration; không coi sửa movePlayer là đã phủ hết walls |
| `src/game/ArenaScene.ts:172,265,375,455` · camera/resize/updateDesktopAim/drawArena | Follow body lerp0.12/frame; camera bounds arena, zoom minimum fit arena; floor1Image tint/depth0. Pointer dùng getWorldPoint, shake render matrix có restore. Rework cần bỏ fit-whole-arena trong entry riêng, follow theo time, backdrop, một transform không shake; không copy toàn scene thành engine mới |
| `src/game/autoAim.ts` / `touchAim.ts` | Desktop ưu tiên Rupture/role rồi nearest; touch nearest sống. Không range/LOS/camera/sticky. S1 cấp geometry filters; K-A P3 thay selector đúng R01, không port priority cũ |
| `src/game/run.ts` · RunDirector.start/step | Edge spawn/wave cap/adaptive pressure/deadline300s, milestones theo timer/kill; không dungeon packs/route/progress độc lập. P2/P5 phải orchestration rework; không tái dùng deadline để mở Boss P1 |
| `src/game/Draft.ts:5` · DraftRandom | Xorshift32 có state, gắn draft catalog; chỉ dùng thuật toán tham khảo cho stream world, không coupling RNG vào offer/render |
| `src/ui/TouchControls.ts` · reset/sample/bind; `ArenaScene.setPhase/resize` | Contacts CSS/angle, release/cancel và input flush tồn tại. P1 camera bridge phải giữ semantics; action mapping ba skill thuộc P3/P6 |
| `src/style.css:320,352,358,365,480` | Canvas trừ lanes HUD/controls; touch landscape side172/164, portrait controls216 override cũ284. Bible có số lịch sử; target mới phải đo actual playRect, không dùng full window/chép số cũ |
| `src/main.ts` · profile/buildTrial/Phaser bootstrap/UI; `src/game/progression.ts:7,58,73` | Current profile/pending keys và memory-only playtest path có thật; rework entry không được đọc/ghi hai production keys. P5 sở hữu namespace/entry transaction, P6 shell; S1 không cấp migration |
| `src/i18n.ts:1,411,819` | Hiện cả vi/en + setLocale/t trong một file, chưa cây `src/i18n/`. P1 keys phải đi qua API thật; không bịa file dictionaries đang có |
| `src/game/ActorArt.ts` / `PlayerVisual.ts` | Body40worldpx, container/pose lấy simulation; circle khác sprite. Giữ actor baseline, không scale actor theo dungeon collider |
| `tests/routes.test.mjs` / tests auto-aim/touch-aim/run/combat | “routes” hiện là build draft routes, **không** dungeon connectivity coverage. Node tests focused có sẵn; package scripts compile explicit file list, CODE cần thêm module thực dùng khi được giao; không dựng QA framework |

Repository search `minimap/lineOfSight/walkable/pathfind/navmesh/fog/wall` trong `src` chưa có subsystem world tương ứng (kết quả comment wall-clock không phải wall geometry). Không có environment module kit trong `public/assets`; chỉ floor và Arrival edge, actors/UI/VFX/music hiện hành.

### Baseline image/source đã mở và binding

Đã đọc game-art/Bible/[reference index](../../art-reference/README.md), mở trực tiếp 4ảnh dưới. Đây là audit baseline, **không review/tạo artwork mới**, không cần duyệt lại baseline.

| Ref ID / path | Revision / quyền / binding |
| --- | --- |
| DR-BL-ENV · [broken-seal-v2.webp](../../../public/assets/arena/broken-seal-v2.webp) | Q7A accepted floor; SHA256 `71B8D5B2B0850D40CD7C39A795A8CAEE129E4B14DC7F08F20093D17C18FEA70A`;1600×1000. Mood/material, không là module/wall kit. Source/prompt/quyền [manifest](../../q7a/runtime-asset.json); generated output terms, không CC0/độc quyền |
| DR-BL-M390 · [after-crowd-390](../../q7c/runtime/after-crowd-390.png) | Q7C accepted screenshot390×844, fixture33enemies; hash `1B6B1A91C04363BE680AB087B9A08C0788823D9FFABDA169DBEA1CBE6713DE92`. Combat hierarchy/scale/reference HUD; không new layout/FPS proof |
| DR-BL-D1440 · [after-crowd-1440](../../q7c/runtime/after-crowd-1440.png) | File thực1440×900, Q7C fixture, hash `D53E1E3C749C2FC05C4E44E390D63BBBCA57C60A2432B8A4FBB8642BCB50923E`. Không gọi screenshot này1440×1000 R12; concept sau phải có target viewport đúng |
| DR-BL-G390 · [after-grayscale-390](../../q7c/runtime/after-grayscale-390.png) | Q7C same fixture grayscale, hash `61608A41B87AB91688035DE9BCA1995A212E3B95BA1761DB61309A564190CD7A`; hierarchy, không wall/target mới |
| Reuse actors / UI provenance | [Q7C manifest](../../q7c/runtime-assets.json), [Q7B manifest](../../q7b/runtime-assets.json), [ActorArt](../../../src/game/ActorArt.ts). Runtime actors atlas hash `E5C40AC0851BE3F1147719C79EED3E574A6664510406A5DE7EB7CB83F4542A71`; metadata hash `473B58F57757F00E6A9A0C8A35DB0A902096815A57A5807C1A09F1C742F1554C`. Chưa mở từng actor source lượt này vì không tạo/review actor art; concept owner phải mở đúng ảnh làm ImageGen input nếu dùng |

Existing Arrival edge/VFX không thành wall/gate art; SVG frame/glyph có provenance project, dùng lại theo approved scope mới. Candidate environment10families/gate4states và targets ở S1 §9. Source pixel sizes/anchors/occlusion sheet phải do concept chốt; không bịa export sẵn.

### Snapshot source để audit lại khi mở execution

SHA256: movement `4EAE84A6BFEF01F2610D3606D97D6AEA3B98BFD974B53442488E96E7B5839DE2`; ArenaScene `36631EC8C09F9D2DDBBD6ABF3E08281C0368069DA3FB9DEF9ED3FE5A92DE9C58`; combat `86E49C29B6434DB1E07EE9F78FCB7D3732F78CA254D6675E04408572090402B8`; run `3B3FCB61203BEDB05334E9A8D496F6C7539681FF62E348DA62FC038FB6ADC546`. Không thay source để khớp spec; source khác hash khi execution phải audit delta đúng scope.

## 3. S1 được bổ sung và giới hạn readiness

- §2–4: S1rev4 giữ schema/query/session, generationrev1§2 thay G1 bằng G2 count→layout/graph+mask/budgetDP/slot82; fixture C00seed808/t1, main-to-gate149.792156D,8canonical graph hashes trong9workedcases. Placementrev2 giữ roster/radii/weights/encounters order, không circular-sampler G1. [Lock reviewrev1](locks/DR-P1_LOCK_REVIEW.md) chỉ rõ precedence và evidence limits.
- §5–6: swept collision/sliding/pathfinding/LOS/wall-first, main budgets riêng kill/elite, gate request/accept không refill/bank; SPEC-02 chốt lát cắt K-E placement ngay trong P1; P2 giữ AI/combat/kill owner.
- §7–8: playRect CSS↔world, follow0.08s/aim offset/7D ring guard/ngoài biên, minimap fog/state/lifecycle/reload/vi-en; CONCEPT-02/03 chốt lane world P1; P6 đối chiếu shell cuối.
- §9–11: inventory source/target/binding, consumer handshakes, scenarios với expected failures và actual evidence tương lai.

**Proposed file boundaries sau lock**, chưa tạo runtime file: world definition/generation/config nhỏ trong `src/game/` và `src/game/config/`; geometry query module riêng cùng navigation thực sự cần; camera bridge tách input transform khỏi render; minimap view trong `src/ui/`; renderer environment nhận placements readonly. Chỉ đặt tên/file khi execution re-audit, không khóa một framework/class giả. Existing touch/actor art/i18n là API đã audit; state ở S1 là proposal mới. P1 không sửa toàn combat.ts/main.ts để tiện tích hợp.

Một P1 world fixture sau lock có entry memory-only, geometry/render/camera/minimap và di chuyển thật; không có combat/draft/rewards giả. Đây là outcome P1 R12, **không được làm trước lock P1 dưới nhãn prototype**. Dùng bridge scene hiện có khi hợp lý; không tạo preview app mới. P2 tích hợp combat thực riêng; Dash thật cần core K-A của P3, không bật CombatWorld legacy đầy đủ để lách catalog mới. Production default tiếp tục giữ ngoài entry rework cho tới task tích hợp được giao.

## 4. Atlas/reference audit và protocol đóng G01

Đã truy cập lại ngày2026-11-15: [trang GGG Atlas of Worlds](https://www.pathofexile.com/atlasofworlds) hỗ trợ ý tưởng cấu trúc map/Boss/modifier; không có thống kê mật độ theo gameplay sample. Trang trỏ trailer [YouTube embed 92SpXUJEIVs](https://www.youtube.com/embed/92SpXUJEIVs?rel=0&showinfo=0), công cụ fetch báo **Cache miss**. Không đã xem/đếm clip; không dùng trailer montage thay mapping liên tục. [PoEDB Maps](https://poedb.tw/us/Maps) mở được nhưng là nguồn phụ, không dùng làm footage hoặc chứng cứ số bầy/scale; không thêm số từ trang vào S1. Không lấy asset PoE.

**Amendment hiệu lực2026-11-16:** user “cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu” (hội thoại hiện tại không permalink). Riêng Atlas reference được kết luận gần đúng để đi tiếp planning; yêu cầu continuous≥90s/6unique transitions exact của protocol trước không còn blocking SPEC-01. Chưa có ledger6transitions exact vẫn ghi đúng như vậy, không dựng số/footage. Protocol strict/history giữ trong memo rev1 và plan rev2 snapshot.

Protocol hiện hành: pin source/context/checkpoints thật → ghi observations/lower bounds/UNKNOWN và inference tương đối có khoảng/độ chắc chắn → so R06 ở mức baseline thử, không gọi số PoE đã đo → cập nhật actual placements/geometry/nhịp clear/active-visible/feel lúc nghiệm thu đúng scope P1/P2. Feasibility SPEC-02/03, route budgets, approved targets và lock P1 **vẫn cần trước production**, không được dời cùng waiver Atlas.

**G01 CLOSED FOR PLANNING — PROVISIONAL:** [memo rev2](specs/DR-P1_ATLAS_REFERENCE.md), SPEC-01 rev6 DONE theo amended AC1. Khoảng3–5vùng giao chiến lớn trong122s ở source B là inference độ tin cậy thấp, không pack count; giữ số R06 làm baseline thử. ATLAS-SAMPLE-01 chuyển revalidation khi nghiệm thu, không khóa bước design tiếp. Không user visual/spec-lock/milestone acceptance mới.

## 5. Task inventory và dependencies

Hiện **17 tickets**: PLAN/SPEC design DONE, ba CONCEPT ACCEPTED design/visual;10ART/CODE/VERIFY giữ PLANNED. Lượt prepare_lock đồng bộ bindings của10ticket (ART/CODErev6, VERIFYrev7); [lock reviewrev1](locks/DR-P1_LOCK_REVIEW.md) pin scope/deps và phân biệt live workflow metadata với spec/target bất biến. Chưa thực hiện child hoặc khóa P1 từ next.

| Ticket | Một outcome | Spec dependency | Artifact/task dependency khi execution (khớp index) |
| --- | --- | --- | --- |
| [PLAN-01](tickets/DR-P1-PLAN-01.md) | Planning P1 và migration C10 | R06/R11/R12/C10 | Không dependency; rev2 approval giữ history |
| [SPEC-01](tickets/DR-P1-SPEC-01.md) | Atlas comparison memo | S1 §1/3/4, plan§4 | PLAN-01; footage thật đủ điều kiện |
| [SPEC-02](tickets/DR-P1-SPEC-02.md) | Contract roster/geometry cho placement P1 | R05–R07/R09, S1§2–4/10 | PLAN-01; source collider audit; không chờ P2 plan/code |
| [SPEC-03](tickets/DR-P1-SPEC-03.md) | Release routes và worked feasibility world | S1§3/4/10, reference+placement contract | SPEC-01/02; không renderer/ART/combat |
| [CONCEPT-01](tickets/DR-P1-CONCEPT-01.md) | Biome/module+gate target | S1 §2/4/5/9, generation geometry | SPEC-03, CONCEPT-02; baseline refs/camera rectangles, không renderer mới |
| [CONCEPT-02](tickets/DR-P1-CONCEPT-02.md) | Camera/playRect target + lane P1 | S1 §7/10, R12 | PLAN-01; baseline captures, không P6 runtime/planning |
| [CONCEPT-03](tickets/DR-P1-CONCEPT-03.md) | Minimap target/state/glyph | S1 §8/10, bounds release | CONCEPT-02, SPEC-03; slot và baseline refs |
| [ART-01](tickets/DR-P1-ART-01.md) | Environment source/export kit | Approved S1 §9 / DR-ENV-T01 | CONCEPT-01 approved; lock P1 |
| [CODE-01](tickets/DR-P1-CODE-01.md) | Deterministic world definition | S1+placement+generation specs locked | SPEC-03; lock P1; không ART/P2 code |
| [CODE-02](tickets/DR-P1-CODE-02.md) | Collision/navigation/LOS queries | S1 §5/10, radius input contract | CODE-01; lock P1 |
| [CODE-03](tickets/DR-P1-CODE-03.md) | Camera/input transform bridge | S1 §7/10, lane P1 | CODE-01, CONCEPT-02 approved; lock P1 |
| [CODE-04](tickets/DR-P1-CODE-04.md) | Exploration/gate world state | S1 §6/8/10, injected event contract | CODE-01/02; lock P1; actual combat chuyển P2/P4 |
| [CODE-05](tickets/DR-P1-CODE-05.md) | Minimap view trong lane | S1 §8/10 | CODE-03/04, CONCEPT-03 approved; lock P1 |
| [CODE-06](tickets/DR-P1-CODE-06.md) | Static environment renderer | S1 §9 / DR-ENV-T01 | CODE-01/02/03/04, ART-01; lock P1 |
| [CODE-07](tickets/DR-P1-CODE-07.md) | World entry/session bridge playable | S1 §3/5–8/10 | CODE-01…06; lock P1; không full expedition |
| [VERIFY-01](tickets/DR-P1-VERIFY-01.md) | Seed/route/query/entry report | S1 §11, placement/generation specs | CODE-07; lock P1; combat adapters chuyển P2–P4 |
| [VERIFY-02](tickets/DR-P1-VERIFY-02.md) | Actual-vs-target/world playtest package | S1 §11 W07–09, R12 | CODE-07, VERIFY-01, ART-01; lock P1/3 approved targets |

**Contract trước lock P1:** S1§10 định nghĩa input/output tối thiểu query, entry memory-only, gate events và shell; SPEC-02 cung cấp roster hình học có collider/weights thật, SPEC-03 giải thuật route+worked feasibility; CONCEPT-02/03 chốt rectangles/slot trong P1. Không cạnh tới plan/code chưa tồn tại của P2–P6. P2 AI/damage/kill batching, P3 action resolver, P4 Boss pattern/mod escape, P5 persisted transactions, P6 full shell/audio/device combat protocol chỉ là consumer revalidation ở mốc họ. Nếu phần họ đề xuất sau này phá contract world đã lock, phải delta/affected STALE+review lại, không âm thầm sửa world.

**DAG design:** PLAN→SPEC-01/02→SPEC-03; PLAN→CONCEPT-02; SPEC-03+CONCEPT-02→CONCEPT-01/03. Không concept chờ renderer hay ART. **DAG implementation:** SPEC-03→CODE-01→CODE-02/03;01+02→04;03+04+CONCEPT-03→05;01+02+03+04+ART→06;01…06→07→VERIFY-01→VERIFY-02. ART chờ CONCEPT-01+lock P1. Mọi CODE/ART/VERIFY đều có gate lock P1 riêng trước DAG này.

## 6. Coverage P1 → spec/ticket/evidence

`Cxx` là coverage P0, không log Cxx. Mỗi hàng có evidence **cần có**, hiện NONE trừ docs audit ở §2/9.

| Requirement / AC | S1 rev3 section | Tickets | Evidence / gap |
| --- | --- | --- | --- |
| C11 R06 Atlas layout/density/spacing + random đường/phân bố bầy | §1/3/4; plan§4 | SPEC-01/02/03, CODE-01, VERIFY-01/02; P2 combat density | Observation/comparison có timestamp; release graph khác sau loại đối xứng và placement seed ledger; G1 DONE provisional theo user; G2 design complete theo SPEC-03, runtime verify còn bắt buộc |
| C12 R06 seed/main/optional/budgets | §2–4/6 | SPEC-02/03, CODE-01/02/04, VERIFY-01; P2 kill owner | Same-seed digest, connectivity/weights valid+invalid, no optional requirement; G2 |
| C13 R06/R11 camera/fog/Boss discovery | §6–8 | CONCEPT-02/03, CODE-03/04/05/07, VERIFY-02 | Target+actual6viewports/4góc, discover/locked/open riêng; G3/G4 |
| C15 P2 navigation/LOS/home/leash input | §5/10 | CODE-02, VERIFY-01; P2 AI consumer | Wall/corner/NO_PATH/return-home cases; AI timing do P2 |
| C17–19 P4 room/gate/adds boundary | §4–6/10 | CODE-02/04/07, VERIFY-01; P4 patterns/adds | Boundary2chiều, room envelope/escape compatibility; G5 |
| C23–24 P5 seed/reload/isolation | §2/3/8/10 | CODE-07, VERIFY-01; P5 persistence | Entry rebuild/error, fog reset/no production key writes, no bank/refill ngoài owner; G6 |
| C28 R06/R11 biome/ba biến thể kiến trúc/new sources | §3/9 | SPEC-03, CONCEPT-01, ART-01, CODE-01/06, VERIFY-02 | Mapping variant→family/source/state, target đủ3biến thể trong cùng bộ art, export/registration/crowd/grayscale; G3 design target approved; runtime separate |
| C29 minimap/HUD content giao thoa | §7–9 | CONCEPT-02/03, CODE-05, VERIFY-02; P6 shell | Lane/state/legend2locale, không overlay gameplay; G4 |
| C30 R12 input/viewport/parity | §5/7/11 | CODE-02/03/07, VERIFY-01/02; P3 input/P6 devices | Roundtrip, fresh-press, move/aim/cancel, sixviewport+safearea; G4/G7 |
| C31 R12 crowd/readability/performance | §7/9/11 | CONCEPT-01/02/03, VERIFY-02; P2/P6 combat measurements | Crowd composited chỉ visual, runtime/device measurements riêng; G7 |
| C32 R12 amended planning/lock | §1/10/11 + plan này | PLAN-01 + readiness + lock P1; P0 chỉ điều phối | Tickets/coverage/manifest có hash+approval thật, không partial lock |

## 7. Missing/closure register

Closure register dưới phân biệt design đã đóng, consumer runtime checks và lock approval còn thiếu; không dùng status lịch sử làm blocker đã được giải. Không đưa issues này vào planningAudit như lỗi phân rã để selector lặp repair thay vì làm design; task giữ PLANNED tới khi được next chọn, BLOCKED chỉ khi execution gặp input/tool/decision thật.

| Gap / file cần bổ sung | Việc sửa / owner | Điều kiện đạt | suggestedPrompt cho lần được chọn |
| --- | --- | --- | --- |
| G1 Atlas / specs/DR-P1_ATLAS_REFERENCE.md rev2 DONE provisional | SPEC-01 đã kết luận tương đối theo amendment; VERIFY-01/02 và P2 cập nhật lúc nghiệm thu | Planning đạt theo amended protocol§4; exact6transitions chưa có/deferred, không miễn feasibility trước lock | $dungeon-planning next — chọn task design tiếp; cập nhật Atlas estimate bằng actual khi nghiệm thu |
| G2a roster/collider/envelope / specs/DR-P1_PLACEMENT_INPUT.md rev2 DONE — PROPOSED | Roster source/weights/D06 giữ nguyên; position envelope theo generationrev1 delta | Contract set S1rev4+placementrev2+generationrev1 có precedence rõ, G1 snapshots giữ nguyên | $dungeon-planning next — chọn một bước còn thiếu; không execution lại SPEC-02 |
| G2b release routes/fit / specs/DR-P1_GENERATION_FEASIBILITY.md rev1 DONE — PROPOSED | SPEC-03 có G2 graph/budget DP/82slot carrier;9cases/8,714coordinates/181gap bounds và margins | PL-FIT-01 RESOLVED_IN_PROPOSED_DESIGN; pocket18D/count45–70/escorts/gap3–6D/budgets không đổi. Actual runtime/feel chưa kiểm | CAMERA-T01 V7 đã approved design/visual; G2 chưa lock/art/code |
| G3 DR-ENV-T01 / CONCEPT-01 ACCEPTED design/visual | [PACKV1](references/DR-P1-VISUAL-PACK/v1/README.md): đủ10families/16gateviews/guides/registration/3primaryseed architectures/fullcontexts; ENV-REG-01/ENV-ARCH-01 resolved | User “oki duyệt”2026-11-17 theo [approval recordrev1](references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json), gồm ENVcontractrev1; không geometry-density/runtime acceptance | Target sẵn để prepare_lock khi được giao; giữ concern không gian né, không tự production |
| G4 DR-CAMERA-T01 approved; MINIMAP CONCEPT-03 ACCEPTED design/visual | Camera V7/C2/Addendum approval giữ nguyên; [MINIMAP PACKV1](references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md) SVG/glyph/9states/vi-en/nativebounds/fullviewports | User “oki duyệt”2026-11-17 theo cùng recordrev1, gồm MINIMAPcontractrev1; không runtime/input/LOS acceptance | Không hỏi duyệt lại camera/ENV/minimap; chưa lock/production |
| G5 Boss-mod legality (consumer P4/P5) | P1 giữ room/mask/gate query contract S1§10; P4/P5 kiểm patterns/escape/mod sau | Không là prerequisite P1 lock; before integration cần actual legal escape và delta/re-lock world nếu bị ảnh hưởng | $dungeon-planning Khi mở P4, kiểm Boss+mods với lock world P1, không tự sửa phòng |
| G6 full-save transactions (consumer P5) | P1 chốt entry memory-only/failure/reset ngay S1§10; P5 mới chốt persisted entry/pending/terminal | P1 không đọc/ghi save production; P5 có storage/claim/retry traces trước nghiệm thu P5 | $dungeon-planning Khi mở P5, đối chiếu entry contract P1 và đặc tả persisted transactions |
| G7 combat device/full-shell protocol (consumer P6) | P1 VERIFY kiểm browser world/input/camera riêng hai nền tảng; P6 actual combat60s+devices/audio | Không đòi device combat measurements trước P1 code; NOT CHECKED ghi rõ, không suy desktop từ mobile | $dungeon-planning Khi mở P6, bổ sung thiết bị/method và kiểm regression contracts P1 |
| G8 lock P1 / locks/DR-P1_LOCK.json rev1 DRAFT | [Reviewrev1](locks/DR-P1_LOCK_REVIEW.md) semantic audit/proofs đủ, đã tạo DRAFT | Đủ8specs/3approvedtargets/supporting evidence; chỉ thiếu user lockrev1, không runtime acceptance | User review/duyệt/sửa/từ chối DR-P1_LOCKrev1, chưa production |

Giữ R01–R12 baseline và approval rev2; không xin duyệt lại baseline. Core P1/budgets/feasibility/camera/minimap/visual/user world vẫn bắt buộc theo S1§11. P2–P6 integration có owner/expected evidence, không miễn core P1 bằng nhãn PARTIAL.

## 8. Readiness/manifest

[Readiness C10 rev1](DR-P1_READINESS_C10.md): là snapshot audit phân rã trước design. [Lock reviewrev1](locks/DR-P1_LOCK_REVIEW.md) audit lại nội dung hiện hành: **READY FOR SPEC-LOCK REVIEW**, không blocking core-design issue được biết. CAMERA-T01 V7 và ENV/MINIMAP PACKV1 đã user approved design/visual; [lockrev1](locks/DR-P1_LOCK.json) DRAFT/approval null. PROGRESS đăng ký8requiredSpecs (gồm C2 Addendumrev1 và ENV/MINIMAP contractrev1) và đúng IDs DR-ENV/CAMERA/MINIMAP-T01; không dùng camera approval để tự khóa milestone. P0/global audit giữ nguyên lịch sử, không gate cho P1.

## 9. Delta và validation

2026-11-17 prepare_lock / DR-P1-LOCK-01: đóng gói exact8specs/3approvedtargets và evidence. Không đổi bytes spec/art/approval hoặc gameplay. Đồng bộ stale bindings trong10plannedtickets, giữ status PLANNED và execution gate. Concern không gian né phải kiểm runtime; chưa tự tăng phòng/giảm quái. User review scope/delta/limits trong lock reviewrev1 rồi quyết định khóa; không ART/CODE/VERIFY/production/commit/push/deploy/shutdown.

2026-11-17 user **“oki duyệt”** sau giải thích gallery/phòng/không gian né: [approval PACKV1rev1](references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json) pin exact unchanged package/ENVcontractrev1/MINIMAPcontractrev1. CONCEPT-01rev8/03rev7 ACCEPTED design/visual only. Giữ lưu ý đủ chỗ né khi actualcombat; không geometry/density/P1lock/production/playtest approval. Các dòng batch pending phía dưới là lịch sử trước approval. Lượt này chỉ ghi nhận approval, không tự chuẩn bị lock hoặc mở implementation.

2026-11-17 user-authorized all-image batch: [ENV +MINIMAP PACKV1](references/DR-P1-VISUAL-PACK/v1/README.md) ready for user design/visual review.10selected ImageGen sources/1rejected source,48module illustrations/56doc isolations,195G2C2PNGs/16actualbaselinewallcomposites,9minimapstates×2locales/6SVGglyphs.3primaryseed bindings C01/C08/C00, camera/bodyroot checks và735protected files PASS. ENV-REG-01/ENV-ARCH-01 resolved in proposed design, cả01/03 NEEDS_REVIEW. DirectionV1approved để gen không approve hình mới; chưa lock/production/runtime/playtest. User giao shutdown sau lưu review package/handoff, không mở implementation.

2026-11-16 CONCEPT-01 V1: [inventory/material study](references/DR-P1-CONCEPT-01/v1/README.md) qua2ImageGen calls/actual refs,10families/gate4states/triptych.83static floor composites/8layouts,83V7comparisons0drift/252protected files; không full ENV module/architecture proof. Ticket PARTIAL, reviewReady=false, ENV-REG-01/ENV-ARCH-01 có fix/doneWhen/prompt; không xin user duyệt bản thiếu. Camera V7 approval giữ nguyên; không sibling/runtime/production/lock.

2026-11-16 approval: user **“Duyệt CAMERA-T01 V7 cùng C2rev1/Addendumrev1 — chỉ design/visual”**; [record rev1](references/DR-P1-CONCEPT-02/v7/APPROVAL_V7.json) bind exact hashes, nguồn hội thoại hiện tại không permalink. CONCEPT-02 ACCEPTED design-only; C2§1/Addendum thay đúng design camera S1§7/W-I05, không đổi spec bytes/Bible/DDR hoặc approval lịch sử. V7 artifacts/card giữ snapshot pending nguyên bytes; đọc approval bổ sung cho trạng thái hiện hành. Không ENV/MINIMAP approval/P1lock/production/playtest hoặc execution sibling.

2026-11-16 next/V7: [camera review package](references/DR-P1-CONCEPT-02/v7/REVIEW.md) hoàn tất artifact repair: south exact-guide ImageGen source,6fixed illustrations/full9pose×8layout matrix,crowd150 under/top color-gray.126exports/66V3comparisons0drift/460protected files; local alpha/priority PASS. Cue65.2–72.9%→100%local samples; C2 Addendumrev1 PROPOSED. CAM-ARPG-02 resolved in proposed design; NEEDS_REVIEW/approval NONE, không accepted/target/lock/sibling/production.

2026-11-16 next/V6: [missing storyboard contexts](references/DR-P1-CONCEPT-02/v6/README.md),4fixed illustrations/5poses,SW/SE chung source-anchor;90exports/8layouts,90worksheet+30V3comparisons0drift,111G2edges/324protected files PASS. NW/gateA rejected cap drift→B selected bằng exact guide edit/Q7C palette; affected36exports chạy lại. Full ticket PARTIAL: southV4planes,crowd150gray/continuity còn thiếu; chưa target/lock/sibling/production.

2026-11-16 next/V5: [shared entry/NE artwork](references/DR-P1-CONCEPT-02/v5/README.md), một north-boundary raster/anchor giữ C2/G2;36exports/8layouts/36worksheet+12V3comparisons0drift,267protected files nguyên bytes. NEocclusion/cut priority giữ0mismatch; local north planes consistent qualitative, không exact pixel/art approval. Full ticket PARTIAL: V4south planes/turn/gate/NW/SW/SE/crowd150 chưa đóng; chưa target/lock/sibling/production.

2026-11-16 next/V4: [local alpha coverage repair](references/DR-P1-CONCEPT-02/v4/README.md) bằng opaque material plate ImageGen+G2 clip cũ;18exports/8layouts,255…3912low-alpha interior pixels→0/leak0/alpha mismatch0; Player/cue priority giữ nguyên.18root/camera comparisons0diff,187historical proofs. Chỉ local coverage PASS, painted bevel/planes còn PARTIAL, full storyboard/crowd hierarchy chưa đủ; target/lock NONE. V1–V3/C2/G2 giữ nguyên, cardrev3 snapshot; chưa sibling/production/runtime/Bible/DDR/push/Pages.

2026-11-16 next/V3: [local artwork-backed occlusion experiment](references/DR-P1-CONCEPT-02/v3/README.md),58full-size canvas exports/8layouts/3,038roots+frame checks0error/97protected proofs. Player/cue local cutaway proof PASS; source B thiếu8.588worldpx theo uniform registration, artwork continuity và150crowd/gray hierarchy còn PARTIAL. Full CAMERA-T01 chưa ready, không user approval/lock. V1/V2/C2/G2 giữ nguyên; cardrev2 snapshot giữ proofs. Không sibling/production/runtime/Bible/DDR/push/Pages.

2026-11-16 lượt next tiếp: [C2rev1](specs/DR-P1_CAMERA_PROPOSAL.md)/[V2report](references/DR-P1-CONCEPT-02/v2/README.md) đóng numeric portion CAM-ARPG-01 với q.75plane/uniform billboard/inverse/7Dguard +8lanes/header44/map slot;400cases/32,400analytic roundtrips,50native stills, G2coords/atlas exact. Đây là candidate delta S1§7/W-I05, không supersede active contract hoặc user approval. CAM-ARPG-02 visual bridge/occlusion/crowd vẫn thiếu, full ticket PARTIAL/review.ready=false. V1/artifact proofs nguyên bytes, cardrev1 snapshot; không production/source/assets/engine/DDR/Bible/runtime hoặc sibling execution. C2 được index như required proposal cho P1 trước lock, không là lock/approval.

2026-11-16 CONCEPT-02 next: user chọn “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu”. [Direction study rev1](references/DR-P1-CONCEPT-02/README.md) có source2/baseline6/rects/composite6+gray6; chỉ proposal, full ticket PARTIAL. CAMERA-T01 chưa có, review-ready false; CAM-ARPG-01 có fix/doneWhen/prompt trong progress. Không supersede S1/Bible/DDR hoặc scope geometry/G2 bằng ảnh illustrative. Không mở CONCEPT-01/03 hoặc implementation. Lane/scale/projection phải đặc tả lại để đóng target; không dùng số S1 cũ chứng minh ảnh mới.

Rev3 supersede **quy trình/dependency** rev2 theo C10: global→lock P1; contracts tối thiểu world tại S1§10; thêm SPEC-02/03 để không đẩy design vào CODE/P2; CONCEPT-02/03 sở hữu world lanes; đổi DAG/coverage/index tương ứng. Không đổi số R06, fixture geometry, RNG/rounding/retry, combat/art direction/Bible/DDR; interface bổ sung **PROPOSED**, sẽ review cùng lock.

Snapshot source/assets audit rev2 §2 giữ lịch sử; lượt này chỉ đối chiếu paths/call sites liên quan, không mở/review ảnh mới. Checks/hashes/scope thực tế tại report và card C10-P1-FLOW. Không game build/typecheck/tests, không footage/concept/production assets/runtime evidence mới.

**ONE NEXT ACTION: User review CAMERA-T01 candidate V7 cùng C2rev1/Addendumrev1 theo REVIEW.md: duyệt/sửa/từ chối camera/layout/occlusion và cue priority trên enemy bodies, dưới Player. Chỉ design/visual; chưa P1 lock, sibling, production hoặc playtest acceptance.**
