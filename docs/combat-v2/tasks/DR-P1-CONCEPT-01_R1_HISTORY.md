# DR-P1-CONCEPT-01 — Biome/module/gate concept P1

Status: PARTIAL
Kind: DESIGN
Revision: 1
Owner approval: NONE cho ENV; CAMERA-T01 V7/C2rev1/Addendumrev1 đã user duyệt design/visual.
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-CONCEPT-02
Source request: user `$dungeon-planning next`,2026-11-16; selector execute_task CONCEPT-01. Hội thoại hiện tại, không permalink.
Docs read: CURRENT HANDOFF/WORKFLOW/SPEC_LOCK/ticket/S1rev4/generationrev1; MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2; game-art/imagegen/handoff/Art Bible/DDR/ref index; R06/R11 V1 và CAMERA approval record.

## 1. One change / Outcome

Before: camera target đã duyệt, chưa ENV-T01. After dự kiến: một bộ concept môi trường Hầm Ấn Vỡ đủ 10families, gate4states, ba architecture variants cùng biome, registration và static composites đúng C2/G2 để user review. Một thay đổi: thiết kế môi trường; không gameplay.

Scope IN: concept sources ImageGen, guide/metadata/registration, exact prompts/rights, static context/scale/crowd/gray/corners và review artifacts trong docs.
Scope OUT: source/public/runtime/production assets, engine/generator/input/AI/balance/save, minimap concept, camera redesign, Bible/DDR/main/commit/push/Pages/shutdown. Không crop concept board thành runtime assets.
Dependency: SPEC-03 DONE và CONCEPT-02 ACCEPTED design/visual. Lock P1 chưa có; CONCEPT được design-only, không production.

## 2. Design choices — chưa tự khóa

Baseline: Q7A floor, Q7C crowd/gray/atlas, CAMERA-T01 V7. Proposed: 10families S1§9; variants1–3 khác nhịp tổ chức mảng obsidian/viền/khắc trong cùng geometry, không biome hoặc collider mới. Dimensions/anchors/fade là proposal ENV cần user duyệt; camera giữ q=.75/lanes/billboard/cue priority.
Keep: G2 geometry, static pack150 coordinates/count/scale, role art và Player P0. Supersedes: NONE ngoài đúng thiết kế ENV nếu được user duyệt.
Unknown/gaps sau execution: ENV-REG-01 (module/gate registration và fade contract) và ENV-ARCH-01 (full3architecture assemblies/runtime composites). Inventory/triptych đã có, chưa đủ full ENV target.

## 3. Reference bindings

Baseline: public/assets/arena/broken-seal-v2.webp; docs/q7c/runtime/after-crowd-390.png, after-crowd-1440.png, after-grayscale-390.png; camera V7 actual approved images.
Approved camera: docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/APPROVAL_V7.json.
ENV target: NONE. [Manifest V1](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-01/v1/manifest.json) bind inventory1254², triptych2172×724, prompts/inputs/source hashes và83static floor composites.
Must match: camera/geometry/roots/counts, môi trường P3 dim gray-blue, cues trên enemy/environment dưới Player; gate physical states khớp collision semantics.
Flexible: ornament/packing/caching tối giản theo proposal. Must not infer: procedural artwork/renderer đã có, gameplay/motion/fade/device/FPS từ static images.
Source/rights: project approved image inputs; ImageGen built-in generated concept theo service terms; model/seed NOT_PROVIDED, không gán CC0/độc quyền/asset third-party.

## 4. Acceptance

- [ ] AC1:10families/gate4state/variant1–3 có images và dimension/footprint/pivot/orientation/occlusion/export contract đủ.
- [ ] AC2: cùng C2/G2, phone/landscape/tablet/desktop/crowd/gray/4corners, Player/cue và collision readability được kiểm bằng ảnh.
- [ ] AC3: before/after thực, source/prompt/rights/hash/scale rõ; nhãn concept khác runtime, production source riêng sau approval+lock.
- [ ] AC4: package đủ mới trình user visual review; thiếu thì PARTIAL/issues+repair prompt.

Kết quả: AC1 PARTIAL (inventory có đủ10families/gate4states, metadata mới là draft); AC2 PARTIAL (83floor-only contexts/8layouts, không fullENV); AC3 PARTIAL (source/rights/baseline thật rõ, actual runtime screenshot composite cho modules chưa có); AC4 giữ PARTIAL đúng thực tế, không xin duyệt bản thiếu. [Report/issues](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-01/v1/README.md), [registration draft](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-01/v1/REGISTRATION_DRAFT.md).

## 5. Approval gate

ENV approval NONE; cần user duyệt đúng revision/refs trước production. Camera approval giữ nguyên scope. STOP nếu source/ref/tool không có, output lệch spec, phải đổi scope/camera/geometry để PASS; không fallback procedural illustration.

## 6. Implementation

Runtime/production/commit/deploy NONE. Build/typecheck/game tests NOT RUN vì design-only. Static portion PASS:83exports/83V7root-camera-rect-z-q-slot-frame-count comparisons0drift, alpha/local priority0mismatch,252protected files nguyên bytes; [audit](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-01/v1/audit.json). Không gọi đó là full registration/visual approval. Hai ImageGen calls built-in/actual refs; source1 mini-variants chưa rõ được bổ sung bằng triptych, không sửa Bible/camera để hợp output.

## 7. Review and handoff

Technical PARTIAL (floor portion PASS); visual approval NONE; user runtime playtest NOT CHECKED. Full target reviewReady=false. Ngôn ngữ annotation ở landscape có thể crop trong HUD worksheet; không player-facing production text hoặc proof full HUD.
NEXT ACTION: Khi user gọi next, làm một repair step CONCEPT-01 ưu tiên ENV-REG-01: guide/source registered cho module/gate và occlusion/fade contract; cập nhật issues/evidence rồi dừng. Không CONCEPT-03/lock/production.
