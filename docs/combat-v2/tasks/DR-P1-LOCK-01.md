# DR-P1-LOCK-01 — Hồ sơ khóa riêng world/camera/minimap P1

Status: ACCEPTED
Kind: REVIEW
Revision: 2
Owner approval: USER SPEC-LOCK APPROVAL DR-P1rev1 — “Duyệt khóa DR-P1 rev1”,2026-11-17.
Last updated: 2026-11-17
Related phase: DR-P1; previous task: DR-P1-CONCEPT-01/03
Source request: user `$dungeon-planning next`,2026-11-17, hội thoại hiện tại không permalink. Selector trả `prepare_lock`, không giao implementation.
Docs read: CURRENT/WORKFLOW/SPEC_LOCK/PROGRESS, MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2, S1/G2/placement/Atlas/C2/Addendum, ENV/MINIMAP contracts/approval records và tickets P1.

## Approval hiện hành

User **“Duyệt khóa DR-P1 rev1”**2026-11-17 theo [recordrev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK_APPROVAL_R1.json). Manifestrev1 LOCKED,24artifacts giữ nguyên exact hashes. [Draftreview snapshot](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R1_DRAFT.json) và [cardrev1](DR-P1-LOCK-01_R1_HISTORY.md) giữbytes; các nhãn pending/DRAFT phía dưới là lịch sử prepare_lock.
Technical PASS; user SPEC-LOCK APPROVED; runtime/playtest NOT CHECKED. Không execute child/commit/deploy/shutdown trong lượt approval. NEXT ACTION hiện hành: khi user gọi `$dungeon-planning next`, selector giao đúng một ticket đủ dependency theo lock đã duyệt.

## 1. One change / Outcome

Before: design outputs và visual approvals có thật, chưa có hồ sơ lock P1.
After: [lock DRAFT rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json) pin exact specs, targets, nguồn số, evidence, tickets và scope; [review](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md) giải thích precedence/coverage/limits để user quyết định.
Scope IN: semantic audit và đóng gói lock; đồng bộ bindings/readiness trong tickets/plan/index/progress/handoff.
Scope OUT: thay specs/ảnh/approval cũ, thêm gameplay hoặc tune, ART/CODE/VERIFY runtime, commit/push/main/deploy/shutdown.
Dependencies: PLAN/SPEC tasks DONE, ba CONCEPT ACCEPTED design/visual, P0 order và proofs hợp lệ. Không đòi planning P2–P6.

## 2. Design choices

Không thêm lựa chọn thiết kế. Packet phân định G2 thay G1, C2/Addendum thay camera fallback S1, ENV/MINIMAP contracts bổ sung artwork/slot/state. Spec values mới vẫn chờ user khóa P1.
Giữ concern đủ không gian tránh né: geometry-fit khác combat-feel; không tự tăng phòng/giảm quái hoặc hứa runtime slider.
Unknown/TBD: không còn blocker thiết kế core P1 được biết; runtime correctness/playtest chưa thực hiện theo đúng thứ tự workflow.

## 3. Reference bindings

DR-ENV-T01 PACK-V1 +DR-MINIMAP-T01 PACK-V1: [approvalrev1](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json), quote “oki duyệt”,2026-11-17.
DR-CAMERA-T01 V7/C2rev1/Addendumrev1: [approvalV7](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7/APPROVAL_V7.json),2026-11-16.
Must match: exact bound artifacts và phạm vi mỗi approval. Flexible: tổ chức module/caching/packing tối giản trong contract, không thêm dependency vô cớ.
Must not infer: ảnh là runtime, 150quái là active cap, P1 lock đã duyệt, gameplay kích thước/mật độ đã nghiệm thu, permission production/merge/deploy.
Source/rights: giữ manifest/provenance của từng target, không tạo/copy artwork mới.

## 4. Acceptance

- [x] AC1: đủ8requiredSpecs/3approvedTargets, revisions/hashes và approval source thật; DRAFT/approval null.
- [x] AC2: precedence rõ, core P1 coverage/10implementation tickets và deferred consumer checks có owner; không vòng design→runtime.
- [x] AC3: recursive proofs/local links/DAG/selector và diff kiểm; không game build/tests cho docs-only.
- [x] AC4: không sửa specs/ảnh/runtime/Bible/DDR hoặc suy approval mới; một next action là user quyết định lockrev1.

## 5. Approval gate

AWAITING USER SPEC-LOCK APPROVAL — DR-P1 rev1. Approved visual refs không thay milestone-lock approval.
STOP trước production khi lock chưa LOCKED/user approval chưa có hoặc hash/scope sai. Lượt này không tự mở child task sau đóng gói.

## 6. Implementation / verification

Implementation commit/deploy/runtime evidence: NONE. Chỉ tài liệu/metadata.
Technical: PASS hồ sơ theo [review](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md); runtime build/typecheck/tests/device/input/physics/playtest NOT CHECKED.
Giữ existing dirty worktree; không stage/reset file ngoài scope.

## 7. Review and handoff

Visual targets: USER APPROVED đúng scope. Milestone spec lock: AWAITING USER. User world playtest: NOT CHECKED.
NEXT ACTION: user review và duyệt/sửa/từ chối DR-P1_LOCK rev1; chưa ART/CODE/VERIFY hoặc milestone khác.
