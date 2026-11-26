# DR-P1-CONCEPT-02 — Camera ARPG có projection và lane kiểm được

Status: PARTIAL
Kind: DESIGN
Revision: 2
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: user `next` tiếp tục repair; steering gốc “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu”,2026-11-16, hội thoại hiện tại không permalink. Next chỉ giao một repair step, không approval.
Docs read: CURRENT HANDOFF, dungeon skill/WORKFLOW/SPEC_LOCK/PROGRESS_FORMAT, HARNESS/MASTER_PLAN/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2, Art Bible/reference index/DDR rules, R01/R06/R11/R12, S1rev4+placementrev2+generationrev1 và đúng ledger/CSV; game-art. [Card rev1 nguyên bytes](DR-P1-CONCEPT-02_R1_HISTORY.md).

## 1. One change / Outcome

Before: V1 là ảnh hướng ARPG không exact projection/scale/G2 geometry. After: [C2 camera proposal rev1](../../dungeon-redesign/planning/specs/DR-P1_CAMERA_PROPOSAL.md) và [V2 worksheet](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/README.md) có numeric projection/inverse/7D/lanes và static scale/crowd/storyboard. Why: tách design kiểm được khỏi hình minh họa đẹp.

IN của repair: q=.75 proposal, z/visible/inverse/guard/registration/follow/lifecycle;8layout fixtures/header44/map slot;G2 C00/C07 coordinates,50static exports; verify và gap visual. OUT: production/source assets/runtime/engine migration/save/balance/collider/RNG, UI combat toàn game, ENV module/gate production hoặc sibling CONCEPT-01/03, DDR/Bible/approval/commit/push/deploy. Dependency PLAN-01 DONE; G2 data thật đủ design worksheet, không lock để làm design.

## 2. Design choices — CHƯA tự khóa

Baseline fallback: S1rev4 uniform projection + Q7A/Q7C accepted art và current screenshots. Candidate: fixed orthographic oblique ground q=.75, upright atlas scale(z,z), world40px Player, foot registration offset; C2§1 exact delta S1§7/W-I05. Keep: simulation/geometry/collider/range/RNG và sprite source identities, source pixels. Supersedes **NONE** trước review; không silently nâng candidate thành active contract.

Scope impact: new CSS actor sizes và input inverse có thể ảnh hưởng feel; no engine choice hoặc newfacings. Unknown: artwork-backed wall/occlusion và cùng camera giữa V1/V2, crowd/priority/animation actual; runtime/real device chưa kiểm. Platform:6R12viewports +2notch fixtures, touch/fine riêng.

## 3. Reference bindings

- Baseline refs: Q7A floor/Q7C atlas/crowd/grayscale, baseline6screenshots từ V1. [Manifest V1](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/manifest.json) giữ bytes; không dùng pixel audit V1 cho reflowV2.
- Concept refs: V1 direction images PROPOSED; V2 technical reflow/scale studies **CONCEPT/PROPOSED**, không ENV hoặc runtime evidence. [Manifest V2](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/manifest-v2.json), [gallery](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/index.html).
- Target ref/approved spec/refs: **NONE**. Must match khi review candidate: C2 phép chiếu/7D/world coords và atlas scale; không actor relocation/fit/crop có chủ đích để giấu lỗi. Flexible: review annotations, floor mood không target module art. Must not infer: actual input/motion/AI/aggro/damage/FPS/real-device hoặc artwork approval.
- Rights: assets approved project provenance Q7A/Q7C/Q7B; V1 ImageGen theo service terms, model/seed không cung cấp. V2 không artwork mới; static clip/project approved raster và annotation, không procedural wall/floor illustration hoặc concept→runtime crops.

## 4. Acceptance

- [x] Repair scope: projection/inverse/guard và8layout fixture có số, delta/impact/bilingual label contract rõ, source coords/sprites không đổi.
- [x] Static camera evidence:50exports/Player standing bbox inside, G2 entry-turn-wall-gate/corners vàcrowd subsets có label/visibility counts thật; không fake actual runtime.
- [ ] Full ticket AC1/2: artwork-backed cùng angle/scale và near-wall/cue occlusion còn thiếu; numeric/still geometry PASS không thay full visual PASS.
- [ ] Full ticket AC3/4: crowd/readability và full camera target chưa semantic-ready/approved. Actual input/motion/device sau lock vẫn phải kiểm riêng.

Evidence: [numeric audit](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v2/audit-v2.json)400camera cases/32,400roundtrips, maxerror<1.47e−12CSSpx; static exports/player boxes, exact source hashes, links/diff. Non-goals: static worksheets không simulation generator/prototype, smoothing feel hoặc natural combat.

## 5. Approval gate

**NOT READY FOR FULL TARGET REVIEW**. Approval quote/date/source/spec/refs **NONE cho ARPG camera**. Không request user khóa target thiếu. Scope user đã giao là proposal và repair; không cho code. STOP trước production khi thiếu spec/target/lock; không update DDR/Bible từ next hoặc status PASS.

## 6. Implementation

Implementation commit/runtime evidence/new assets: **NONE**. Changed files: C2 proposal + V2report/data/stills/review source, ticket/card/progress/index/handoff; V1 artifacts nguyên bytes và rev1 card snapshot giữ proofs. Build/typecheck/game tests NOT RUN vì design-only. Numeric/native static checks PASS trong phạm vi, full task PARTIAL. Runtime/visual/playtest không được suy từ browser export.

## 7. Review and handoff

Technical **PARTIAL full ticket**, numeric/layout repair PASS. Visual approval NONE, user playtest NOT CHECKED. CAM-ARPG-01 numeric portion đã có evidence; remaining **CAM-ARPG-02** có detail/fix/doneWhen/suggestedPrompt tại V2report/progress. Source/targets/lock không tự ready.

NEXT ACTION: User gọi next lần sau → repair CONCEPT-02/CAM-ARPG-02: nối artwork-backed ARPG camera mockup với C2/G2/V2 scale, near-wall cutaway/crowd/gray/matrix; giữ numeric proof, chưa sibling/production, audit đủ mới request visual review.
