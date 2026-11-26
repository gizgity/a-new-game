# DR-P1-CONCEPT-01 — ENV target package hoàn chỉnh để review

Status: NEEDS_REVIEW
Kind: DESIGN
Revision: 2
Owner approval: ENV V1 direction APPROVED FOR FURTHER GENERATION; new ENV target approval NONE.
Last updated: 2026-11-17
Related phase: DR-P1; previous task: DR-P1-CONCEPT-02
Source request: user ngày16 giao theo concept đã duyệt để gen hết phần hình P1 trong một lượt, rồi tắt máy; hội thoại hiện tại không permalink. [Batch scope/quotes](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/SCOPE.md).
Docs read: CURRENT/WORKFLOW/SPEC_LOCK/PROGRESS; Harness/MasterPlan/DesignBible/ReferenceProtocol/A-H2; game-art/imagegen/handoff/ArtBible/DDR/refindex; S1rev4/generationrev1/CAMERAapproval; actual refs/guides/native outputs.

## 1. One change / Outcome

Before: V1 inventory/material/floor-only mocks; ENV-REG-01/ENV-ARCH-01 mở. After: [package](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/README.md) đủ10families/gate4states×4orientations, registration/cut contract,3architecture/primaryseed bindings và actual-scale contexts.
Scope IN: design sources/guides/contracts/static PNG/provenance/checks/docs. OUT: src/public/runtime/save/gameplay/balance/engine/deps/Bible/DDR/lock/commit/push/main/deploy. CameraV7accepted +SPEC03DONE; chưa productionlock. Minimap có card03 riêng trong batch user giao.

## 2. Design choices

Theo ENV V1 direction user duyệt và camera q=.75/lanes/billboard/priority đã duyệt. Giữ G2geometry/roster/count/coords/atlas. [ENV contractrev1](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md) chốt đề xuất face64/thickness16/flat inlays/cut18%group liên quan và dimensions/metadata thay draft chưa duyệt. Supersedes NONE đối với approved runtime/Bible/DDR; packing/caching flexible sau gates, observable delta cần review.

## 3. Reference bindings

Baseline Q7A/Q7C và CAMERA-T01 V7; [manifest](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/manifest.json)/[direction record](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/DIRECTION_APPROVAL.json) pin actual inputs/prompts/hashes/rights. Candidate DR-ENV-T01-PACK-V1, CONCEPT, approval NONE. Primary V1=C01seed200branch; V2=C08seed904loop; V3=C00seed808loop. C01/C08 là worked synthetic fixtures, không natural-run acceptance.
Must match contract/C2/G2/P0/worldscale/state shapes. Must not infer runtime/performance/user acceptance; board isolations chỉ docs, không runtime production crops. [Cardrev1 history](DR-P1-CONCEPT-01_R1_HISTORY.md) nguyên bytes.

## 4. Acceptance / evidence

- [x] AC1:10families,16gate views,guide/registration/source/metadata và3architectures ngoài floor skins.
- [x] AC2:8layouts/entry/turn/Boss/4corners/foreground/crowd150+primary M01rosters/gray; actual-baseline wall overlays giữ floor/combat/HUD cũ.
- [x] AC3:source/rights/prompts/hash/bindings/labels rõ; C01FAILA regenB, không sửa spec để hợp output.
- [x] AC4:package đủ artifact mới NEEDS_REVIEW, chưa visual/runtime acceptance.

Checkboxes chỉ design artifact completion. [Audit](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/audit.json), [review](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/REVIEW.md).

## 5. Approval gate

AWAITING USER DESIGN/VISUAL APPROVAL ENV PACKV1/ENVcontractrev1. Direction approval không approve hình mới/P1lock/production; cameraV7 không hỏi duyệt lại. Không tự ký từ checks.

## 6. Implementation / verification

Runtime/production/commit/deploy NONE. PASS_STATIC_VISUAL_PACKAGE; source-body roots/camera comparisons/735protected files/hashes/links/diff kiểm thực tế. Painted planes/native color/gray inspected qualitative, user judgment còn pending. Không build/typecheck/game tests vì docs/design-only. Actual input/follow/motion/fade/device/FPS/iOS/Safari/playtest NOT CHECKED.

## 7. Handoff

ENV-REG-01/ENV-ARCH-01 resolved in proposed design; không còn missing-image gap. Technical PASS; new ENV visual AWAITING USER; runtime playtest NOT CHECKED. NEXT ACTION: user review ENV +MINIMAP theo REVIEW.md; không tự implement/lock. Shutdown sau lưu validation theo user riêng.
