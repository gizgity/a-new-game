# DR-P1 — Hồ sơ khóa spec rev1

Revision: **1 · 2026-11-17 · READY FOR USER SPEC-LOCK REVIEW**.
Task [DR-P1-LOCK-01](../../../combat-v2/tasks/DR-P1-LOCK-01.md), assignment `$dungeon-planning next` → `prepare_lock`. [Manifest](DR-P1_LOCK.json) **DRAFT**, approval null. Không tự khóa từ next hoặc visual approval.

## 1. Quyết định cần duyệt

Khóa riêng **P1 world/camera/minimap** theo exact artifacts trong manifest để triển khai từng ticket khi được giao. Một dungeon world memory-only có geometry/roster annotation thật, queries, di chuyển, camera/input, exploration/gate state, minimap và môi trường đúng target. Đây là mốc world trước combat, không phải full expedition.

Không thêm combat/skills/AI/Boss patterns/progression/save/rewards/full HUD/audio. Giữ default game và profile hiện hành. Không cần planning P2–P6 để khóa P1; thứ tự P0 vẫn **P1→P3→P2→P4→P5→P6**. Không merge/main/deploy/shutdown từ approval lock hoặc next.

## 2. Exact spec set và precedence

| Artifact | Revision | Phần có hiệu lực khi khóa |
| --- | --- | --- |
| [S1 world](../specs/DR-P1_WORLD.md) |4| Units/data, queries/movement/LOS, budgets, gate/fog/session, W-I01–06 và W01–09; đọc cùng các delta dưới |
| [Atlas memo](../specs/DR-P1_ATLAS_REFERENCE.md) |2| Kết luận planning tương đối theo amendment user; không số đo PoE hoặc bằng chứng runtime |
| [Placement input](../specs/DR-P1_PLACEMENT_INPUT.md) |2| Roster/member IDs/radii/rarity/weights/D06 single-floor/Hamilton/encounters order giữ nguyên; placement cũ bị G2 thay |
| [Generation/feasibility G2](../specs/DR-P1_GENERATION_FEASIBILITY.md) |1| §2 có precedence: generatorVersion2/count→layout/graph+mask/budgetDP/82slot carrier/endpoint attachment/retry freeze |
| [C2 camera](../specs/DR-P1_CAMERA_PROPOSAL.md) |1| q=.75, uniform billboards, z/inverse/7D guard/follow/lifecycle/lanes theo approval V7; thay S1§7/W-I05 uniform fallback đúng scope |
| [C2 Addendum V7](../references/DR-P1-CONCEPT-02/v7/C2_ADDENDUM_V7.md) |1| Cues trên enemy/environment, dưới Player; fixed anchors và occlusion boundaries; không đổi threat events/timing |
| [ENV contract](../references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md) |1|10families/gate4states/3architectures, world/source roots/dimensions/orientations, declared cut18% group/order; chốt ENV kit thay envelope minh họa camera |
| [MINIMAP contract](../references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md) |1|112²slot/content96², fixed north-up bounds,6glyphs/9states/vi-en, discovered độc lập eligibility, passive input |

**Không dùng G1** template808/t2/8main pockets/relocation/circular-envelope placement thay G2. C00 G2 seed808/t1 có45packs/644members, main-to-gate149.792156D; C01–08 synthetic extrema có nhãn, không natural-run/RNG/save acceptance. S1/placement cũ giữ những đoạn G1 lịch sử theo banner precedence, không là blocker G2 hoặc lựa chọn implementation khác.

Các nhãn pending/NONE trong package/spec/card là snapshot trước approval. Trạng thái visual hiện hành theo records dưới; phần spec mới chưa được duyệt bởi visual và đang trình khóa trong packet này. Không sửa bytes artwork/spec/approval để đổi nhãn.

## 3. Ba approved targets

| Stable ID / version | Bằng chứng user | Binding |
| --- | --- | --- |
| DR-CAMERA-T01 / V7 | [APPROVAL_V7rev1](../references/DR-P1-CONCEPT-02/v7/APPROVAL_V7.json),2026-11-16| C2rev1/Addendumrev1/manifestV7, camera/layout/cue priority design/visual |
| DR-ENV-T01 / PACK-V1 | [APPROVAL_V1rev1](../references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json), “oki duyệt”,2026-11-17| ENVcontractrev1 và unchanged PACKV1manifest nguồn/ảnh/registration/ba kiến trúc |
| DR-MINIMAP-T01 / PACK-V1 | Cùng APPROVAL_V1rev1 | MINIMAPcontractrev1/SVG/stateboards/native bounds/fullcontexts |

Không hỏi duyệt lại hình. Production artwork cần source riêng sau lock/assignment; không crop concept sheet thành runtime sprites. SVG minimap do CODE-05 xuất theo approved source, không thêm bitmap ART ticket. Manifest target ràng buộc ảnh/SVG và provenance bằng hashes; lock audit đã kiểm transitive proofs, không chỉ ba filename.

## 4. Delta cụ thể đang trình khóa và rủi ro cần giữ

- Geometry candidate: grid16worldpx, pocket18D, corridor6D, Boss22D; N45–70 theo chặng, budgets main80%kill/45%elite. G2 tăng/giảm main-region count theo N và chọn branch/loop/profile, không lấy D4 làm đường mới.
- Roster integer details: Hamilton ties amber→blue→white; D06 floor một lần sau cộng/cap; source radii và encounter draws theo placementrev2. G2 đổi homes bằng budgetDP, không tăng count hoặc reroll roster để chữa fit.
- Queries: bounded swept sliding, A*4neighbors/3×3endpoint attachment, LOS/wall-first/gate version; real action/AI adapters thuộc P3/P2/P4.
- C2 là đổi projection/zoom/input inverse và lane có ảnh đã duyệt, không tăng range/đổi collider. ENV dùng authored orientations và opacity18% đúng group; static alpha metrics không thành tiêu chuẩn combat mới.
- **Concern phòng nhỏ/không gian né:** hình đã duyệt chỉ design/visual. Lock lấy geometry trên làm baseline để implement và thử; chưa nghiệm thu đủ chỗ né với quái/đạn/Dash. World thường cho kéo/lùi; Boss khóa cửa. Nếu runtime bí, trình delta diện tích/hình dạng/bố trí +impact/affected STALE/revalidation, không tự tăng phòng/giảm quái hoặc hứa slider runtime.
- **Crowd150** là spawn/readability stress tĩnh, không active cap hoặc chứng minh mục tiêu30–60active/stress80–120. Geometry pair-clearance không chứng minh đường né khi actors/attacks chuyển động.
- Atlas exact6transitions chưa có, user đã cho provisional conclusion; cập nhật theo actual lúc nghiệm thu. Không dùng waiver Atlas miễn feasibility hoặc coverage core P1.

## 5. Semantic audit / coverage

| Kiểm | Kết quả trước khóa / evidence | Runtime còn phải làm |
| --- | --- | --- |
| Identity/RNG/route diversity/budgets | PASS design: G2§2–6,9cases/8canonicalgraphs/8,714coordinates/181gap bounds và exact C00 encounters; ledger/catalog/audit pin trong lock | CODE-01 +VERIFY-01 tạo definition/mask/digests/reject traces thật, không dùng worksheet hash làm runtime hash |
| Collision/nav/LOS/movement | PASS contract: S1§5/W-I01 +G2§4.1,5radius classes/82attachedslots; no alpha collider | CODE-02/07 +VERIFY-01 swept corner/wall/gate/NO_PATH/real movement; query PASS không action hit PASS |
| Entry/error/gate/fog/lifecycle | PASS contract: S1§6/8/10, injected commands có token/sequence/whole-batch/rearm, memory-only isolation | CODE-04/07 +VERIFY-01 state traces/fog/reset/pause/retry/no production reads-writes; chưa Boss encounter/save |
| Camera/input/lanes/minimap | PASS design +user visual records, C2/Addendum/MINIMAP có exact math/keys/state/bounds | CODE-03/05/07 +VERIFY-02 actual touch/keyboard–mouse/resize/shake/fresh-press,8layouts/vi-en/4góc, không suy desktop từ mobile |
| Biome/registration/occlusion | PASS design +user visual:10families/3primary bindings/gate states/guides/metadata/nativecrowd/gray; failed source đã loại | ART-01 source riêng/QA; CODE-06 và VERIFY-02 actual renderer/source-vs-target/cut continuity, không concept-as-runtime |
| Scope/tickets/dependencies | PASS17tasks/10pendingimplementation tickets; no design→runtime dependency; baseline/supersede/owners rõ | A-H2 execution card +source re-audit khi mỗi child được giao; lock valid trước ART/CODE/VERIFY |

**Không còn blocker core-design được biết sau đối chiếu nội dung.** “PASS” ở bảng là readiness của contract/evidence, không PASS runtime hoặc user milestone acceptance. Chưa thực hiện build/typecheck/game tests/browser/device/performance/playtest vì task chỉ docs/metadata.

## 6. Work sau lock — chưa thực hiện

| Ticket / revision tại review | Outcome / dependency artifact |
| --- | --- |
| ART-01 /6| Source/export kit mới; CONCEPT-01 approved +lock, chưa renderer integration |
| CODE-01 /6| Deterministic annotated G2 definition; SPEC-03 +lock |
| CODE-02 /6| Queries/nav/LOS/slide; CODE-01 |
| CODE-03 /6| C2 camera/input bridge; CODE-01 +CONCEPT-02 |
| CODE-04 /6| Fog/gate live reducer; CODE-01/02 |
| CODE-05 /6| Minimap SVG/view/i18n; CODE-03/04 +CONCEPT-03 |
| CODE-06 /6| Static environment renderer/cut/state; CODE-01/02/03/04 +ART-01 |
| CODE-07 /6| Isolated memory-only playable world entry; CODE-01…06 |
| VERIFY-01 /7| Actual seed/queries/session/isolation report; CODE-07 |
| VERIFY-02 /7| Actual-vs-target/input/world playtest handoff; CODE-07 +VERIFY-01 +ART-01 |

Mọi hàng còn **PLANNED** và cần lock +next assignment, không auto execution từ packet. Spec/target/plan snapshot là design binding bất biến; ticket status/results, live plan/progress/handoff là workflow metadata có thể cập nhật khi làm. Các cập nhật ấy không cấp quyền thay contract đã khóa. [Planrev18 snapshot](../DR-P1_PLAN_R18_LOCK_SNAPSHOT.md) pin scope/deps/coverage tại lúc review, tránh khóa hash của file workflow sẽ đổi status mỗi child.

Consumer checks vẫn bắt buộc ở mốc họ: **P3** Dash/knockback/cast/projectile actual; **P2** aggro/activation/clear cadence/space-to-dodge với combat thật; **P4** Boss+adds legal escape và boundary; **P5** persisted identity/entry/claim/reload integrity; **P6** final shell/audio/full combat device/FPS/latency. P1 vẫn phải đạt toàn core W01–09 đúng fixture scope trước xin user nghiệm thu world, không gọi PARTIAL để bỏ qua core.

## 7. Integrity và quyết định tiếp

[Auditrev1](DR-P1_LOCK_AUDIT.json) ghi checks/hash counts/link/DAG/unchanged-spec-target proof. Lock pin exact8specs/3targets,2approvalrecords, nguồn số R01–R12, G2 evidence và plan snapshot; binary hash bytes, text chuẩn hóa LF đúng schema selector. Không khóa source runtime bằng artifact hash sẽ thay khi implementation, không self-hash manifest hoặc khóa live progress/handoff.

**Một historical-path issue đã đối chiếu:** manifest camera V2 field `card` còn trỏ live `docs/combat-v2/tasks/DR-P1-CONCEPT-02.md` với hash của rev2. Live card nay rev7; [snapshot rev2](../../../combat-v2/tasks/DR-P1-CONCEPT-02_R2_HISTORY.md) khớp exact expected LFhash `28a8a4e41f4c41151f9bff744b36f8195f5f5a14b3723d534a733d8d7d59af5f`. Lock/audit ghi resolution chỉ cho tuple manifestV2/field/card/expectedhash này. Không đổi manifestV2 hoặc V7 đã duyệt, không alias toàn bộ path hoặc bỏ qua hash failure khác. Đây là evidence lịch sử, không thay camera target/spec.

**Đề nghị xác nhận: “Duyệt khóa DR-P1 rev1”.** Khi user xác nhận mới ghi LOCKED +quote/date/source đúng manifest revision. Approval lock chỉ cho spec P1 và tiến hành từng ticket theo flow đã duyệt, không user world/combat acceptance hoặc tự chạy cả milestone. Thiếu user approval thì dừng trước production theo workflow.

**ONE NEXT ACTION: User review/duyệt/sửa/từ chối DR-P1_LOCK rev1.**
