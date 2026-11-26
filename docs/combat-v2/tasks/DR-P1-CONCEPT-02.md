# DR-P1-CONCEPT-02 — Camera ARPG: V7 review package

Status: NEEDS_REVIEW
Kind: DESIGN
Revision: 7
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: user “next”,2026-11-16, tiếp $dungeon-planning next; một repair step CAM-ARPG-02. Steering ARPG là proposal, không approval. Nguồn hội thoại hiện tại, không permalink.
Docs read: CURRENT HANDOFF/WORKFLOW/SPEC_LOCK/selector; Harness/Design Bible/Reference Protocol/A-H2, game-art/imagegen/handoff/Art Bible/DDR/ref index đã đọc trong hội thoại; C2/G2/ticket/V6report và actual guide/Q7C/V3–V6 images.

## 1. One change / Outcome

Before: south V4 planes, pose-dependent contexts và crowd150 hierarchy còn thiếu evidence. After: [V7 report](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/README.md) có source south mới, 6 illustrations ở fixed world anchors và crowd under/top cùng coordinates; [review packet](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/REVIEW.md) đủ để user chốt camera design. Why: không suy camera readiness từ alpha hoặc các still tách rời.

Scope IN: exact-guide material edit, fixed illustration composition, full9pose×8layout matrix, foreground/crowd color/gray/offset diagnostics và explicit cue painter-order proposal. Scope OUT: ENV kit, sibling CONCEPT-01/03, runtime/source/public/engine/save/balance/collider/RNG/input/full HUD, crowd count/scale/coords tune, approval/Bible/DDR/commit/push/Pages. PLAN-01 DONE; design-only, không lock production.

## 2. Design choices — CHƯA tự khóa

S1rev4 và Q7A/Q7C accepted giữ scope. C2rev1 + [V7 addendum rev1](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/C2_ADDENDUM_V7.md) PROPOSED, Supersedes NONE tới khi user duyệt. q=.75/z/inverse/billboard/lanes/roots giữ C2rev1. New candidate: ground threat cues trên body/environment, dưới Player; không thay cue shape/width/coordinates hoặc body painter order.

Sáu C00 illustrations luôn có cùng anchors ở mọi pose; C07 chỉ south fragment theo offset V3 cũ. Face64+cap12/fade18% là camera test envelope, không wall-kit spec hoặc fade state machine. CONCEPT-01 owns final ENV dimensions/fade contract và camera revalidation trước P1 lock. Không lấy thiếu full ENV production làm dependency vòng.

Platform/context:8layouts portrait/landscape/tablet/desktop/safe insets giả lập; C07/150 color/gray và C00foreground/9storyboard poses. Actual follow/input/motion/device/FPS sau lock, không suy từ static files.

## 3. Reference bindings

Baseline renderer thật320/1440 và Q7C crowd/gray; V3 comparisons cùng pose/frame. Candidate DR-CAMERA-T01-V7, **type CONCEPT/PROPOSED**, target approved NONE; [manifest](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/manifest-v7.json) bind C2rev1/Addendumrev1/source/image hashes và review packet. Actual ImageGen inputs: exact south guide + approved Q7C crowd/arena. Source mới local consistent qualitative qua plane overlay; model/seed NOT_PROVIDED, service terms, không third-party/CC0/exclusivity claim.

Must match nếu được duyệt: C2 projection/scale/lanes/roots và P0 occlusion/cue priority theo Addendum. Flexible: cách tổ chức/caching/occluder query đơn giản sau gates; không đề xuất per-frame pixel-readback. Must not infer: static fans là valid G2 cast/LOS/AI/threat state, actual motion/fade/input/device hoặc acceptance. Không crop concept thành production. [Cardrev6](DR-P1-CONCEPT-02_R6_HISTORY.md), V1–V6 và proofs giữ nguyên.

## 4. Acceptance — evidence đủ cho review

- [x] South painted planes có source/guide overlay cụ thể, local consistent; không còn lấy V4 drift làm current artifact hoặc lấy alpha PASS thay planes.
- [x] Fixed 6 C00 anchors, 9poses×8layouts và offsets±24worldpx không source switching/anchor jump; không actual follow/fade/traversal claim.
- [x]126full-size static PNG/8layouts;66matching V3 comparisons0root/camera/rect/slot/q/z/body drift;0alpha/local priority mismatch;460protected files nguyên bytes.
- [x] Crowd150 giữ coords/atlas/scale; under cue retention65.2–72.9%→top100% local opaque samples. Có color/gray/native inspection và body/body diagnostic; không lấy min exposure52.3% làm ngưỡng approved hoặc claim mọi role readable.
- [ ] User design/visual approval CAMERA-T01 V7/C2/Addendum: NONE. Không đánh ACCEPTED từ technical PASS.

Evidence: report/gallery/audit/manifest/review packet. Pixel diagnostics trước debug ring/labels/gray, không final-frame contrast score. Distant enemies có thể bị wall che; P1 density/gray là phần user phải đánh giá. Static camera envelope không full ENV target.

## 5. Approval gate

**AWAITING USER DESIGN/VISUAL APPROVAL** đúng [REVIEW scope](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/REVIEW.md). Approved scope/spec/ref/quote/date/source NONE; CAMERA-T01/3targets NONE, P1 NOT_LOCKED. Packet ready không là approval. STOP trước production/integration, không tự mở sibling hoặc cập nhật Bible/DDR.

## 6. Implementation

Runtime/production/commit/deploy NONE. Changed V7concept/evidence/static tools + card/ticket/progress/plan/index/handoff. Source/public/V2–V6/C2/S1/G2/Bible/DDR/GAME_BRIEF/package-lock giữ bytes. Không game build/typecheck/tests vì design-only; static export/root/alpha/protected/hash/link/status/diff checks.

## 7. Review and handoff

Technical PASS_STATIC_CAMERA_REVIEW_PACKAGE; status NEEDS_REVIEW, không DONE/ACCEPTED. Visual approval AWAITING USER; playtest NOT CHECKED. CAM-ARPG-02 artifact gaps resolved in proposed design; density/gray và cue order được trình bằng concrete candidate, không che rủi ro bằng count/scale hoặc ngưỡng mới. Runtime/input/motion/device/actual threats còn CODE/VERIFY đúng scope sau lock.

NEXT ACTION: User review CAMERA-T01 candidate V7 cùng C2rev1/Addendumrev1 theo REVIEW.md: duyệt/sửa/từ chối camera/layout/occlusion và cue priority trên enemy bodies, dưới Player. Chỉ design/visual; chưa P1 lock, sibling, production hoặc playtest acceptance.
