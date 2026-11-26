# DR-P1-CONCEPT-02 — Camera ARPG: artwork-backed occlusion experiment

Status: PARTIAL
Kind: DESIGN
Revision: 3
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: user `$dungeon-planning next`, một repair step CAM-ARPG-02; steering gốc “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu”,2026-11-16, hội thoại hiện tại không permalink. Chỉ proposal/repair, không approval.
Docs read: CURRENT HANDOFF, WORKFLOW/SPEC_LOCK/PROGRESS_FORMAT, MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2, Art Bible/reference index/DDR, ticket/C2/V2/G2 data và source binding; dungeon-planning/handoff/game-art/imagegen skills.

## 1. One change / Outcome

Before: V2 numeric camera có mask/AABB, chưa wall raster để thử che khuất. After: [V3report](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3/README.md) có một illustration wall fragment đặt tại G2 exposed south edges, opaque/cutaway với Player/cue và crowd/gray/matrix. Why: kiểm actual raster alpha ở scale C2, không gọi diagram là artwork proof.

IN: source2/prompt2/technical guide, một local wall experiment, valid foreground pose,58static full-size canvas exports, audit/manifest/gallery. OUT: runtime/production/source assets/engine migration/save/balance/collider/RNG/input/HUD toàn game, ENV module kit/gate hoặc sibling CONCEPT-01/03, DDR/Bible/approval/commit/push/deploy. PLAN-01 DONE; C2/G2/V2 là candidate data đủ design-only, chưa lock production.

## 2. Design choices — CHƯA tự khóa

Baseline: S1rev4 và Q7A/Q7C accepted refs; [C2rev1](../../dungeon-redesign/planning/specs/DR-P1_CAMERA_PROPOSAL.md) vẫn PROPOSED, không đổi. Keep q=.75/z/lanes/atlas/foot registration/world coords/mask/roster/source assets. Supersedes NONE; không silently nâng C2 thành active contract.

Proposal local: foreground pose C00(1560,816), wallface64+bevel12worldpx chỉ stress choice; whole-fragment fade18% + Player/cue priority re-composite là thí nghiệm theo C2§4, không world wall-kit spec/runtime fade logic. C07 cùng pocket geometry, dịch fragment bằng chênh world center thật. Eight layouts giữ numeric fixtures; export PNG canvas không là browser/device viewport measurement.

Unknown: sourceB contour/height thiếu8.588worldpx theo uniform registration, continuity artwork ở entry/turn/gate/4corners và full crowd hierarchy chưa đủ. Animation/facing weapon alignment/follow/input/device/FPS còn CODE/VERIFY sau lock. Không đổi geometry/scale/count để làm ảnh PASS.

## 3. Reference bindings

Baseline refs: approved Q7C crowd390/gray390 và source floor/atlas/frame theo V1/V2 manifests. V3 ImageGen supplied actual approved crowd image + V2worksheet/V1direction có nhãn đúng scope. [V3manifest](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3/manifest-v3.json), [gallery](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3/index.html). SourceA REJECTED; B CONCEPT/PROPOSED/local only, **không full TARGET**. Exact prompt/source/rights tại report; model/seed NOT_PROVIDED, không third-party art hoặc CC0/exclusivity claim.

Must match: C2 numeric projection/atlas/source roots/lanes, G2 mask/coords. Flexible: annotations và local stress illustration; không module art target. Must not infer: source bitmap đúng projection chỉ từ prompt/guide clipping, full G2 combat/LOS/cast/AI/aggro, motion/input/latency/FPS/device hoặc approval. Injected70px fan chỉ occlusion annotation, có thể vào solid, không attack hợp lệ. V3 không pixel-preserving HUD composite; baseline thật đặt cạnh reflow, không runtime A/B.

[V1card](DR-P1-CONCEPT-02_R1_HISTORY.md) và [V2card](DR-P1-CONCEPT-02_R2_HISTORY.md) giữ bytes/proofs. V2manifest.card lịch sử khớp rev2 snapshot, không rebind ngầm vào rev3.

## 4. Acceptance — kiểm chứng được

- [x] Repair local: artwork raster/guides/prompts/provenance có thật;8layout opaque/cut cùng root, actual alpha overlap và priority proof.
- [x]58exports/3,038actor roots+atlas rectangles kiểm đúng dữ liệu/scale; near-wall collider16 hợp lệ; wall roots đúng exposed south edges C00/C07;97protected V1/V2 proofs giữ nguyên.
- [ ] Full AC1/2: full wall-source registration FAIL (8.588worldpx shortfall); storyboard artwork continuity còn thiếu, không lấy58ảnh thay nội dung thiếu.
- [ ] Full AC3/4: crowd150/gray còn overlap/readability risk, full target NOT READY; actual input/motion/device sau lock chưa kiểm.

Evidence: [audit-v3](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v3/audit-v3.json), exports+PNG full canvas dimensions, gallery qualitative review. Local opaque wall che100%opaque Player pixels; cut priority0mismatch trong8layouts, không runtime fade/occlusion acceptance.

## 5. Approval gate

**NOT READY FOR FULL TARGET REVIEW**. Approved spec/target revision/scope/quote/date/source NONE cho ARPG camera. DR-CAMERA-T01 NONE,3targets NONE, P1 NOT_LOCKED. Không request user khóa hồ sơ biết thiếu. Next không direction/art/spec/visual/playtest approval. STOP trước production/implementation, không DDR/Bible update.

## 6. Implementation

Implementation commit/new runtime assets/runtime evidence: NONE. Changed: V3 docs/concept/static export tools/source evidence, ticket/card/plan/index/progress/handoff. V1/V2/C2/S1/G2/source/public/DDR/Bible/package-lock giữ nguyên bởi task. Build/typecheck/game tests NOT RUN vì design-only. Full-size canvas exports dùng Chrome file mode; headless viewport screenshot crop/minimum-window issue đã bỏ khỏi final PNG path, không suy device geometry từ browser window.

## 7. Review and handoff

Technical local raster/provenance PASS; full ticket PARTIAL. SourceA REJECTED; sourceB local study chưa user approval. Visual approval NONE, user playtest NOT CHECKED. CAM-ARPG-02 còn source registration/storyboard continuity/crowd hierarchy theo report. Chưa sibling/production/commit/push/Pages/shutdown.

NEXT ACTION: User gọi next lần sau → repair CONCEPT-02/CAM-ARPG-02 theo V3report: sửa source contour, hoàn thiện artwork-backed storyboard/crowd hierarchy cùng C2/G2; giữ local proof và V1/V2, chỉ request full target review khi đủ.
