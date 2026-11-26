# DR-P1-CONCEPT-02 — Camera ARPG: shared entry–NE artwork storyboard

Status: PARTIAL
Kind: DESIGN
Revision: 5
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: user $dungeon-planning next,2026-11-16; một repair step CAM-ARPG-02. Steering ARPG là proposal, không spec/visual/engine approval. Nguồn hội thoại hiện tại, không permalink.
Docs read: CURRENT HANDOFF/WORKFLOW/SPEC_LOCK/selector; MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2; game-art/imagegen/handoff, ART_BIBLE/DDR/ref index; C2/G2/ticket/V3/V4report và actual Q7C crowd/gray/baseline images.

## 1. One change / Outcome

Before: V3 entry/NE có coordinates nhưng south fragment nằm ngoài camera. After: [V5report](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5/README.md) có một north-boundary raster mới dùng chung source/world anchor cho entry→NE,36full-size static composites/8layouts. Why: kiểm artwork continuity giữa hai camera thay vì chỉ có floor/mask diagnostic.

Scope IN: guide từ biên G2 không đổi; ImageGen concept/prompt/provenance; entry/NE opaque/cut/gray và focused source/plane/root checks. Scope OUT: production/runtime/source/public/engine/save/balance/collider/RNG/input/full HUD/ENV kit, sibling CONCEPT-01/03, crowd redesign hoặc turn/gate/các góc còn lại closure, approval/Bible/DDR/commit/push/Pages. PLAN-01 DONE; C2/G2 là proposal đủ design-only, không lock production.

## 2. Design choices — CHƯA tự khóa

Baseline S1rev4 và Q7A/Q7C accepted giữ scope. C2rev1 PROPOSED, Supersedes NONE. North edges C00x1312…1504/y48…128; one world anchor(1312,48), guide origin(32,336). Face64+cap12 giữ stress choices, không wall/module height specs. Uniform cover-fit1467×1072→832×608, cùng scale hai trục; không thay q/world/actor/registration để khớp ảnh.

Platform:8C2layouts gồm320/390portrait,844landscape,tablet/desktop vàsafe insets giả lập; gray ởM390/D1440. Unknown: V4south painted planes, turn/gate/NW/SW/SE artwork,150crowd/gray hierarchy; actual motion/follow/input/device/FPS sau lock. Hai still không chứng minh traversal/motion.

## 3. Reference bindings

Baseline refs: actual320/1440 trong gallery và approved Q7C crowd/gray; khác scene/tick, không A/B đồng bộ. Concept DR-CAMERA-C-NORTH-V5/PROPOSED, [manifest](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5/manifest-v5.json). Target NONE. Actual ImageGen inputs: north guide, approved Q7C crowd/arena, V4material inspiration. Exact prompt/source/hash/rights trong manifest; model/seed NOT_PROVIDED, output service terms, không third-party/CC0/exclusive claim.

Must match: C2/G2/root/atlas/scale/lanes và một anchor/source cho cả hai pose. Flexible: material/annotations study. Must not infer: alpha PASS tự chứng nhận painted planes, complete storyboard/crowd/physics/LOS/input hoặc user approval. Cut18%+priority re-composite và injected fan70px là static annotation, có thể vào solid. Không production crop. [Cardrev4](DR-P1-CONCEPT-02_R4_HISTORY.md) cùng V1–V4 giữ proof/bytes.

## 4. Acceptance — kiểm chứng được

- [x] Entry/NE có chung artwork/world anchor ở8layouts;36worksheet/12V3comparisons giữ roots/camera/rect/z/q/slot/player atlas rect.
- [x]36PNG đúngW/H;0holes/leak/alpha contour mismatch; NEopaque che14…215Player pixels, cut8layouts giữ0Player/cue priority mismatch.267protected files nguyên bytes.
- [x] Inspect native320/390/844/1440 vàgray: north cap/face local consistent với guide, thin seam residuals còn trong overlay; không exact pixel/art approval claim hoặc sửa V4south plane.
- [ ] Full AC1–4: turn/gate/NW/SW/SE artwork và150crowd/gray hierarchy còn thiếu; full CAMERA-T01 chưa review-ready.

Evidence: [audit](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5/audit-v5.json), [gallery](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5/index.html), [plane overlay](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v5/planes-overlay-v5.png). Static canvas PNG không browser/device viewport measurements hoặc runtime fade proof.

## 5. Approval gate

NOT READY FOR FULL TARGET REVIEW. Design/target/quote/date/source NONE; CAMERA-T01/3targets NONE, P1 NOT_LOCKED. Không xin review package còn core gaps. STOP trước production/implementation, chưa sibling. Direction proposal không supersede S1/Bible/DDR.

## 6. Implementation

Runtime/production/commit/deploy NONE. Changed V5concept/static tools/evidence + card/ticket/progress/plan/index/handoff. V1–V4/C2/S1/G2/source/public/Bible/DDR/GAME_BRIEF/package-lock giữ bytes. Không game build/typecheck/tests vì design-only; focused static export/plane/root/alpha/hash/link/status/diff checks.

## 7. Review and handoff

Technical PASS_SHARED_ENTRY_NE_STATIC_REGISTRATION; full ticket PARTIAL. Visual approval NONE; user playtest NOT CHECKED. Bước shared north-boundary storyboard hoàn tất, không tự nghiệm thu full target. V4south planes/storyboard còn lại/crowd150 vẫn cần repair.

NEXT ACTION: User gọi $dungeon-planning next → repair CONCEPT-02/CAM-ARPG-02 theo V5report: bổ sung artwork-backed turn/gate context đúng G2, tiếp tục planes/corners/crowd hierarchy còn thiếu; giữ entry/NE V5 và V4local/numeric proofs. Chưa sibling/production; đủ full package mới request CAMERA-T01.
