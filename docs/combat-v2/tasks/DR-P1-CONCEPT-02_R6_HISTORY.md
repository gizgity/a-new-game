# DR-P1-CONCEPT-02 — Camera ARPG: missing storyboard contexts

Status: PARTIAL
Kind: DESIGN
Revision: 6
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: user “next”,2026-11-16, tiếp $dungeon-planning next; một repair step CAM-ARPG-02. Steering ARPG là proposal, không spec/visual/engine approval. Hội thoại hiện tại, không permalink.
Docs read: CURRENT HANDOFF/WORKFLOW/SPEC_LOCK/selector; Harness/Design Bible/Reference Protocol/A-H2 vàgame-art/imagegen/handoff/Art Bible/DDR/ref index đã đọc trong hội thoại; C2/G2/ticket/V5report vàactual guide/Q7C/V5image refs.

## 1. One change / Outcome

Before: entry/NE có artwork ởV5, turn/gate/NW/SW/SE còn thiếu camera context. After: [V6report](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6/README.md) có bốn fixed illustrations cho năm pose,90full-size static composites/8layouts; SW/SE chung source/anchor. Why: hoàn thiện context ởcác still còn thiếu, không chỉ diagnostic floor/mask.

Scope IN: guides từ111G2exposed edges không đổi, ImageGen camera concept/prompt/provenance/plane overlays; full-size opaque/cut/gray; sửa NW/gate sources bị drift vàkiểm lại affected cases. Scope OUT: ENV kit, sibling CONCEPT-01/03, production/runtime/source/public/engine/save/balance/collider/RNG/input/full HUD/crowd redesign, approval/Bible/DDR/commit/push/Pages. PLAN-01 DONE; C2/G2 đủ design-only, không lock production.

## 2. Design choices — CHƯA tự khóa

Baseline S1rev4 vàQ7A/Q7C accepted giữ scope. C2rev1 PROPOSED/Supersedes NONE. Bốncontext anchors giữ theo registration: turn(1008,2000),NW(1136,384),gate(1120,4928),Boss-south(1072,5344); SW/SE dùng chung source/anchor. Chỉ fixed local illustrations, không wall kit hoặc whole-world renderer. Face64+cap12 stress choices cũ, không dimensions spec. Uniform cover-fit nguồn vào guide, không independent XY stretch hoặc đổi world/C2/actor để khớp ảnh.

Platform:8C2layouts, portrait/landscape/tablet/desktop/safe inset giả lập; gray M390/D1440. Unknown: south fragment V4 painted planes,150crowd/gray hierarchy, continuity giữa local contexts; actual motion/follow/input/device/FPS sau lock. Still contexts không chứng minh full illustrated world/traversal hoặc gateCLOSED crossing.

## 3. Reference bindings

Baseline runtime thật320/1440 +Q7C crowd/gray; V3before cùng pose M390/D1440; khác world/tick với renderer baseline, không runtime A/B. Concept refs DR-CAMERA-C-TURN/NORTHWEST/GATE/BOSS-SOUTH-V6 PROPOSED, [manifest](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6/manifest-v6.json). Target NONE. Turn/Boss-south chọnA; NW/gateA rejected cap drift, chọnB theo exact guide edit target +Q7C palette. Actual image inputs, exact prompts/source/hashes/rights giữ trong manifest; built-in ImageGen, model/seed NOT_PROVIDED, service terms, không third-party/CC0/exclusivity claim.

Must match: C2/G2/root/atlas/scale/lanes, shared SW/SE source/anchor, gaps không bridge. Flexible: vật liệu/annotation study. Must not infer: alpha PASS tự chứng nhận painted planes/full target/crowd hoặc gameplay/LOS/input/device/user approval. Cut18%+priority vàfan70px/arc1.7 injected chỉ static stress annotation, có thể vào solid. Không concept production crop. [Cardrev5](DR-P1-CONCEPT-02_R5_HISTORY.md), V1–V5 vàproofs giữ bytes.

## 4. Acceptance — kiểm chứng được

- [x] Cả5pose có fixed artwork context, SW/SE chung source/anchor;90worksheet+30V3comparisons0root-camera-rect-z-q-atlas-slot drift;111G2edges đúng mask.
- [x]90PNG đúngW/H/8layouts, Player box full;0holes/leak/alpha mismatch vàcut Player/cue0opaque-pixel priority mismatch;324protected files nguyên bytes.
- [x] Source/plane/native-scale inspection riêng: NW/gateA rejected, B bám guide; turn/Boss-southA local consistent qualitative; thin seam residuals không exact pixel/art approval. Đã xem320/390/844/1440 vàgray, scene0enemy.
- [ ] Full AC1–4: southV4planes/crowd150gray/continuity còn PARTIAL; full CAMERA-T01 chưa review-ready. Không dùng local PASS thay user approval/runtime evidence.

Evidence: [audit](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6/audit-v6.json), [gallery](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v6/index.html), report/overlays/source prompt set. PNG là static canvas, không browser/device viewport measurement hoặc runtime fade proof.

## 5. Approval gate

NOT READY FOR FULL TARGET REVIEW. Design/target/quote/date/source NONE; CAMERA-T01/3targets NONE, P1 NOT_LOCKED. Không xin review hồ sơ thiếu; STOP trước production/implementation/sibling. Không supersede S1/Bible/DDR từ concept.

## 6. Implementation

Runtime/production/commit/deploy NONE. Changed V6concept/static tools/evidence +card/ticket/progress/plan/index/handoff. Source/public/V2–V5/C2/S1/G2/Bible/DDR/GAME_BRIEF/package-lock giữ bytes. Không game build/typecheck/tests vì design-only; focused static export/plane/root/alpha/hash/link/status/diff checks. NW/gateB đổiảnh, chỉ36affected exports chạy lại;54khác giữ nguyên.

## 7. Review and handoff

Technical PASS_FIXED_STORYBOARD_CONTEXT_REGISTRATION; full ticket PARTIAL. Visual approval NONE; user playtest NOT CHECKED. Bước missing-context artwork hoàn tất. SouthV4planes/150crowd-gray/continuity còn repair; không tiếp tục ghi thiếu toàn bộ turn/gate/NW/SW/SE. Static cut không motion/fade/physics acceptance.

NEXT ACTION: User gọi $dungeon-planning next → repair CONCEPT-02/CAM-ARPG-02 theo V6report: sửa south painted planes V4 và crowd150/gray hierarchy đúng C2/G2, audit continuity còn lại; giữ V5entry/NE,V6turn/gate/NW/SW/SE cùngnumeric/local proofs. Chưa sibling/production; đủ semantic package mới request CAMERA-T01.
