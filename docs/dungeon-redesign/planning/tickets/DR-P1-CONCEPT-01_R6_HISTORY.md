# DR-P1-CONCEPT-01 — Target biome dungeon và module/gate registration

Parent milestone: DR-P1
Kind: CONCEPT
Status: PARTIAL
Revision: 6 · 2026-11-16 — ENV V1 inventory/material study; full ENV target chưa ready, approval NONE.
Session assignment: user `$dungeon-planning next`,2026-11-16; selector execute_task CONCEPT-01. Một bước concept design-only, không production/integration.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §2/4/5/9.
G2 binding: [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. CAMERA-T01 V7/C2rev1/Addendumrev1 đã user duyệt design/visual theo [approval](../references/DR-P1-CONCEPT-02/v7/APPROVAL_V7.json); ENV/MINIMAP/lock/acceptance vẫn NONE.
G2 crowd case: C07 pocket tối đa150members tĩnh; concept/world evidence cần phân biệt static placement với actual active/visible30–60/stress80–120 R06. P2/P6 mới đo aggro/activation/feel/FPS, không tự cap/xóa quái hoặc suy PASS từ geometry.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — **NOT_LOCKED**, chưa manifest; không global gate.
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CONCEPT-01.md) — DESIGN/PARTIAL, không APPROVED FOR IMPLEMENTATION.

## Intent và scope

Before: Arena floor accepted không có wall/door/pocket kit.
Outcome: ENV-T01 thể hiện một biome đọc collision được, gate4state và sheet export/pivot đủ để sản xuất riêng.
IN: Concept10families/gate4states, mapping ba biến thể kiến trúc R06 trong cùng biome/bộ art, scale/occlusion study và mockup geometry DR-WORLD-808-G2; không dùng một fixture làm target đủ ba biến thể.
OUT: Production source/crop board/runtime, Boss/actor redesign, đổi collision/biome direction/Bible.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 rev được review §2/4/5/9 + generationrev1; camera geometry theo C2rev1/Addendumrev1 đã user duyệt design/visual; R11 và Bible giữ direction.
Artifact/task dependencies: SPEC-03 và CONCEPT-02 hoàn tất trước target; ảnh baseline thật plan§2 + source floor/Q7A manifests; CONCEPT-02 camera/lanes P1 trước final target lock, không cần renderer dungeon.
Input binding: DR-BL-ENV/M390/D1440/G390 đã mở; lúc execution mở thêm320/844/corners và đúng actor source nếu cần ImageGen input.
Output hiện có: [V1](../references/DR-P1-CONCEPT-01/v1/README.md) tại planning/references/DR-P1-CONCEPT-01/v1, manifest A3/concept sources/prompts/hashes/rights/checklist/registration draft/83static floor composites. ENV-T01 chưa có target approved.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Dùng game-art; mở approved images thực và truyền vào ImageGen; ghi exact prompts/negative constraints/provenance.
2. Vẽ environment-only concept inventory S1§9; gate locked/open/engaged/cleared, inner/outer corner, join/rim/backdrop; không tự thêm hazard/reward shrine.
3. Chốt proposed pixel dimensions/world footprint/anchor/padding/orientation/occlusion cho từng family/state để ART không đoán.
4. Ghép trên baseline renderer thật cùng actor scale, annotation geometry DR-WORLD-808-G2/camera mới; label COMPOSITE CONCEPT, phần world chưa runtime; không sửa scene để tạo mockup.
5. So mobile/desktop/crowd/grayscale/4góc; sửa lệch palette/threat/collider-readability, bàn giao user visual approval đúng revision.

Audit source thực tế: ArenaScene.drawArena, ActorArt, asset hashes/manifests trong plan§2; planned module source chưa có.
Data/state/input-output/lifecycle: Must match route/collision footprint/palette P0–P3/gate semantics; flexible ornament yên/packing nguồn trong target; must not infer hitbox/rules/FPS từ ảnh.
Thông số: dẫn S1 §2/4/5/9; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Target dự kiến DR-ENV-T01/NONE; reference scope cũ không approve dungeon. Viewports R12, gồm320/390/844/768×1024/1440×1000/1920×1080; baseline1440×900 phải ghi đúng, capture baseline mới nếu cần. Gate/edge/corner states đầy đủ.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref version mới/target approval: **NONE** hiện tại.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: 10families đủ geometry/registration/export sheet, các state gate phân biệt không chỉ màu; có bảng variant1–3→family dùng chung/khác, target chứng minh ba biến thể kiến trúc R06 trong cùng bộ art, không chỉ xoay/lật fixture. Visual differences chưa được thiết kế/duyệt vẫn OPEN.
- [ ] AC2: Wall/gate art không che Player/cue ở edge/corner; crowd/grayscale so cùng scene, không gán PASS phần chưa có.
- [ ] AC3: Concept có before/after scale/context/prompt/input/rights/binding, không production crops.
- [ ] AC4: Dừng AWAITING USER VISUAL APPROVAL, quote/revision NONE tới khi user duyệt.

Verify plan: Consistency/scale/mockup QA theo game-art; không code/build/deploy, motion/device/FPS NOT CHECKED.
Evidence cần có: Manifest+prompts+images+same-scene comparisons+checklist; user quote/version khi có.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Readiness và approval

Blocking closure: **ENV-REG-01** — module/gate images còn là inventory, thiếu registered10families/required orientations/gate4states và chốt occlusion/fade bằng guide/actual-scale images. **ENV-ARCH-01** —3floor joint organizations đã có nhưng chưa full3architecture assemblies hoặc module mockup trên baseline runtime thật. [Gap/fix/doneWhen/suggestedPrompt](../references/DR-P1-CONCEPT-01/v1/README.md). Camera/lane đã approved design-only, không hỏi duyệt lại.
Spec ready audit: **NOT SPEC_READY**; xem plan§7 và SPEC_LOCK, chỉ trình lock P1 sau design closure đủ, không chờ P2–P6 planning.
Approved spec/ref revisions: R01–R12/C09 baseline, P0 plan rev1 và P1 plan/S1 rev2 approved planning qua “y”,2026-11-15 giữ nguyên. CAMERA-T01 V7/C2rev1/Addendumrev1 user design/visual approval2026-11-16; không approve toàn S1rev4/G2/ENV/MINIMAP/lock. ENV V1 PROPOSED/PARTIAL, chưa visual approval.
Milestone lock: DR-P1 NOT_LOCKED; chưa tạo manifest.
Execution authorized: YES cho đúng một bước design-only CONCEPT-01 từ next; không sibling/production. Artwork theo game-art, approval ENV riêng sau package đủ.
STOP nếu: thiếu quyền/task/dependency/target revision, ref không mở được, lock STALE/NOT_LOCKED khi CODE/ART, hoặc phải thay scope để PASS. Vẫn có thể bàn giao planning độc lập đã được giao.

## Kết quả hiện tại

Changed files/evidence: [V1 report](../references/DR-P1-CONCEPT-01/v1/README.md), [gallery](../references/DR-P1-CONCEPT-01/v1/index.html), [manifest](../references/DR-P1-CONCEPT-01/v1/manifest.json), [audit](../references/DR-P1-CONCEPT-01/v1/audit.json), [registration draft](../references/DR-P1-CONCEPT-01/v1/REGISTRATION_DRAFT.md). Hai concept sources mới qua ImageGen built-in/actual refs.83PNG/8layouts/83V7comparisons0drift,0alpha/local priority mismatch,252protected files nguyên bytes. Floor-only composition giữ wall6anchors V7; không full ENV hoặc runtime A/B. Không runtime/source/public/Bible/DDR/build/tests/commit/push/Pages.
Technical: **PARTIAL** toàn ticket; PASS_STATIC_FLOOR_PORTION_ONLY không DONE/ACCEPTED hoặc reviewReady. ENV visual/user runtime playtest: **NONE / NOT CHECKED**.
NEXT ACTION: Lần user gọi next sau, làm một repair step CONCEPT-01 ưu tiên ENV-REG-01 theo report: registered module/gate guide/illustrations và occlusion/fade contract, giữ camera V7/G2; cập nhật proof/issues rồi dừng, chưa CONCEPT-03/lock/production.
