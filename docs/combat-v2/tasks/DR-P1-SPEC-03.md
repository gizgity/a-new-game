# DR-P1-SPEC-03 — Route và feasibility world P1

Status: DONE — DESIGN OUTPUT; candidate PROPOSED
Kind: DESIGN
Revision: 1
Owner approval: NONE cho candidate mới
Last updated: 2026-11-16
Related phase: Dungeon DR-P1; previous task: DR-P1-SPEC-01/02
Source request: user `$dungeon-planning next`,2026-11-16; selector SPEC-03/execute_task, hội thoại hiện tại không permalink.
Docs read: HANDOFF/AGENTS, WORKFLOW/SPEC_LOCK, A-H1/A-H2/MASTER_PLAN/DESIGN_BIBLE/A3 (đã đọc trong task chain); R06/C09, S1 rev3, placement rev1, Atlas rev2, ticket SPEC-03.

## 1. One change / Outcome

Before: S1 fixture8pockets và circle envelope không có worked fit; PL-FIT-01 đã biết.
After: [generation/feasibility rev1](../../dungeon-redesign/planning/specs/DR-P1_GENERATION_FEASIBILITY.md) và4static data artifacts có tọa độ/geometry/budgets/margins; G1 failures giữ lịch sử, G2 candidate xử lý trong cùng pocket9D. Không production generator.
Why: khóa world/density bằng dữ liệu trước code, giữ baseline mass slaughter và hai route budgets.
Scope IN: generation/feasibility spec, coordinate worksheet/evidence, explicit candidate deltas S1/placement và ticket/ledger/handoff.
Scope OUT: runtime/generator implementation/prototype, AI/combat/art/Bible/DDR, baseline number changes, sibling execution, commit/push/deploy.
Dependency: SPEC-01 DONE provisional theo user; SPEC-02 DONE design, current contracts PROPOSED.

## 2. Design choices — PROPOSED

Baseline: R06 C09; S1 rev3§3/4, placement rev1§4/5.
Candidate: kiểm failure trước; chỉ thay thuật toán/envelope candidate nếu có delta/phạm vi supersede rõ và arithmetic thật. Không tăng pocket9D, giảm count/escorts/gap/budgets để PASS.
Unknown: runtime đúng spec/performance/feel/device chưa kiểm; worksheet geometry đã PASS. G2 cần user review trong lock, không tự approve từ arithmetic.
Platform: cùng geometry/collider/RNG touch và keyboard–mouse, không artwork/UI ở lượt này.

## 3. Reference bindings

Baseline refs: [S1 rev3](../../dungeon-redesign/planning/specs/DR-P1_WORLD.md), [placement rev1](../../dungeon-redesign/planning/specs/DR-P1_PLACEMENT_INPUT.md), [Atlas rev2](../../dungeon-redesign/planning/specs/DR-P1_ATLAS_REFERENCE.md); hashes pin trong output.
Concept/target/manifest: N/A; worksheet không là visual target hoặc actual renderer evidence.
Must match: R06 count/diameter/route/gap/budgets, member radius/weights/D06 frozen, immutable identity/retry.
Flexible: candidate algorithm trước lock, phải ghi delta và review cùng P1.
Must not infer: fixture arithmetic là runtime/FPS/experience accepted hoặc direction art.
Source/rights: repository specs, không asset mới.

## 4. Acceptance

- [x] AC1:6layout draws/graph/budget DP/slot subseed/attempt order pin;8distinct graphs trong9cases sau D4, không lấy art variant/different roster thành graph mới.
- [x] AC2:9cases/8,714member coordinates,4,926,311pair checks và181gap bounds PASS. Mainroute149…209.792D, minwall0.130911px>epsilon0.01, gap lower≥3D/upper≤5.625709D, witness path mask margin≥16px. Budget before-fail/after-pass rõ.
- Navigation finding:6containing-cell centers invalid, đã thêm3×3+swept-disc attach và82navAnchors/5radius connected components; không snap hoặc dịch entity để chữa.
- [x] AC3: S1rev3/placementrev1 snapshots nguyên bytes; current S1rev4+placementrev2+generationrev1 có delta/precedence rõ; Atlasrev2 provisional giữ nguyên. P1 vẫn thiếu3targets, không SPEC_READY/lock.
- [x] AC4: Chỉ docs/static coordinate data; dependency bindings13PLANNED tickets không execution. No baseline/runtime/assets/Bible/DDR/approval mới.
Evidence: static coordinate worksheet/ledger + arithmetic checks; không build/game tests hoặc generator prototype.

## 5. Approval gate

Approval status: NOT APPLICABLE cho non-visual design execution; candidate spec approval NONE.
Approved spec/target mới: NONE; P1 NOT_LOCKED.
STOP nếu cần đổi baseline để fit; ghi conflict/impact, không tự làm hoặc trình package thiếu để khóa.

## 6. Verification

Implementation commit/runtime evidence: NONE. Build/typecheck/game tests NOT CHECKED — docs-only.
Source/geometry/seed/budget: PASS theo memo/audit JSON; finite coordinate worksheet rebuild identical hashes (không runtime replay). Navigation82attachments/5components/3,927swept graph edges PASS.28Markdown/264links/21proofs/diff PASS; status CONCEPT-02/execute_task/reasons rỗng, chưa execution. Đây arithmetic design evidence, không runtime replay hoặc comprehensive QA.

## 7. Review / handoff

Technical: PASS design/worksheet; visual/user playtest NONE mới.
Known gaps: ENV/CAMERA/MINIMAP targets và user lock còn thiếu; actual generator/mask/query/render/feel chưa kiểm. DP reject path giữ,9cases không chứng minh mọi mod history. Pocket cap có thể150members tĩnh; không active30–60/stress80–120 PASS. G2 formation/activation/visible count cần review/đo đúng mốc P2/P6, concept/world crowd cần case này.
Final status: DONE design output; candidate PROPOSED/approval NONE. Không milestone acceptance.
NEXT ACTION: user gọi `$dungeon-planning next` lần sau; selector chọn một bước, dự kiến CONCEPT-02; chưa thực hiện concept/sibling.
