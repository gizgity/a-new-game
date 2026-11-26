# DR-P1-SPEC-02 — Dữ liệu roster cho placement world

Status: DONE — DESIGN OUTPUT; contract PROPOSED
Kind: DESIGN
Revision: 2
Owner approval: NONE cho contract mới
Last updated: 2026-11-16
Related phase: Dungeon DR-P1; previous task: DR-P1-PLAN-01
Source request: user `$dungeon-planning next`,2026-11-16, hội thoại hiện tại không permalink; selector chọn SPEC-02/execute_task.
Docs read: AGENTS/HANDOFF, WORKFLOW/SPEC_LOCK, MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2; Review V1 R01/R05–07/R09, S1 rev3 và ticket SPEC-02.

Dependency reconciliation trong SPEC-03,2026-11-16: [placement rev2](../../dungeon-redesign/planning/specs/DR-P1_PLACEMENT_INPUT.md) giữ roster/radii/weights; G2 delta chuyển offset/envelopes/placement draws sang [generation rev1](../../dungeon-redesign/planning/specs/DR-P1_GENERATION_FEASIBILITY.md). [Card rev1 nguyên bytes](DR-P1-SPEC-02_R1_HISTORY.md) và placement rev1 snapshot giữ audit/PL-FIT-01 G1. Không execution sibling; original technical result giữ scope, current candidate approval NONE. G2 worksheet validation thuộc SPEC-03, không dùng408hex cases cũ để claim G2 fit.

## 1. One change / Outcome

Before: P1 thiếu roster/radius/rounding/offset làm input feasibility, còn chờ contract P2.
After: [Placement input rev1](../../dungeon-redesign/planning/specs/DR-P1_PLACEMENT_INPUT.md) có provenance, schema, phân bổ integer, draw order, hình học và worked totals; SPEC-03 nhận dữ liệu ngay trong P1.
Why: khóa dữ liệu mật độ/collider có thể kiểm để giữ mass slaughter và route readability, không đẩy lựa chọn thiết kế vào code.
Scope IN: một contract design, source/arithmetic audit, ticket/progress/index/handoff.
Scope OUT: generator/runtime/AI/combat/art/save/Bible/DDR, execution SPEC-03 hoặc sibling, lock/commit/push/deploy.
Dependency: PLAN-01 DONE; baseline C09, không chờ P2.

## 2. Design choices — CHƯA tự khóa

Baseline fallback: R01/R05–07/R09 C09; S1 rev3§3/10 là candidate chưa lock.
Proposed change: collider escort dựa body collision đã audit; Hamilton rarity, D06 floor một lần, composition và seed order, hex offsets/bao tròn conservative. Mọi lựa chọn mới PROPOSED tới P1 lock, không approval từ next.
Keep: N45–70 theo chặng, base8–18escorts, caps/rarities/weights, budget và gap R06; mobile/desktop chung roster.
Supersedes: NONE baseline; bổ sung chi tiết còn thiếu, không thay các snapshot đã duyệt.
Unknown: fit world/grid/gap/release routes thuộc SPEC-03; construction có thể fail ở cap, không tự giảm density hoặc nới pocket.

## 3. Reference bindings

Baseline ref: [Review V1](../../dungeon-redesign/REVIEW_V1.md), [S1 rev3](../../dungeon-redesign/planning/specs/DR-P1_WORLD.md). Source files/hashes/call sites tại memo§2.
Concept/target/manifest: N/A — dữ liệu hình học, không artwork hoặc visual target.
Must match: phân biệt body radius với projectile/melee/VFX; conserve member/pack/weights và snapshot trên retries.
Must not infer: production đã dùng radius/schema mới, map fit, FPS/feel/visual/user acceptance.
Source/rights: source code repository; không asset/reference ảnh mới.

## 4. Acceptance

- [x] AC1: Memo§2–3 có body/hit-query audit,7source hashes, schema/radius/weight/rounding source hoặc PROPOSED rõ.
- [x] AC2:11roster rows/4D06/2draw-count cases PASS;408constructed pack cases/60,384pair checks và bounds PASS, gap nội bộ tối thiểu2px (numeric epsilon). Đây scratch arithmetic/docs, không runtime tests.
- [x] AC3: Memo§4–7 pin offsets/seed/order/budgets và PL-FIT-01; ticket SPEC-03 nhận input, vẫn PLANNED.
- [x] AC4: Docs/ledger only, không source/assets/package-lock edits ở lượt này hoặc thay baseline/device rules.
Evidence plan: memo source hashes + arithmetic tables/proofs + local links/status/diff. Không game build/tests vì docs-only.
Non-goals: chứng minh fit cả map, production RNG/generator, experience acceptance.

## 5. Approval gate

Approval status: NOT APPLICABLE (non-visual design execution); **contract approval NONE, P1 NOT_LOCKED**.
Approved scope/revision/refs mới: NONE. C09 baseline giữ nguyên.
STOP if: cần đổi baseline để fit hoặc production; proposal chỉ vào review sau package P1 đủ, không xin duyệt bản thiếu.

## 6. Verification

Implementation commit/runtime evidence: NONE; không implementation.
Build/typecheck/game tests: NOT CHECKED — docs-only.
Source/arithmetic: PASS,7source hash bindings và baseline diff;6envelope rows kiểm theo công thức PASS.9Markdown/144local links/13ledger proofs/git diff --check PASS; package-lock giữ nguyên. Status trả SPEC-03/execute_task/reasons rỗng; chỉ kiểm, không thực hiện. Không thay user approval.

## 7. Review and handoff

Technical: PASS — design contract/docs; actual-fit chưa kiểm.
Visual review: NOT APPLICABLE. User playtest: NONE mới.
Known gaps: G1 circle finding giữ lịch sử; SPEC-03 đã có G2 coordinate/grid/gap/route feasibility worksheet. G2 chưa user lock/visual/runtime/feel acceptance.
Final status: DONE design output; contract PROPOSED, P1 NOT_LOCKED, user acceptance NONE.
NEXT ACTION: đọc CURRENT HANDOFF/selector; rev2 này chỉ reconcile dependency trong SPEC-03, không giao lại task khác.
