# C10-P1-FLOW — Reconcile planning P1 theo lock từng milestone

Status: DONE — DOCS ONLY
Kind: DESIGN
Revision: 1
Owner approval: NONE cho design mới; C10 process và next assignment đã có.
Last updated: 2026-11-16
Related phase: Dungeon DR-P1; previous task: DUNGEON-PLAN-FLOW-02
Source request: user “$dungeon-planning next”,2026-11-16; selector repair_planning/C10-P1-FLOW; hội thoại hiện tại không permalink.
Docs read: AGENTS, CURRENT HANDOFF, WORKFLOW rev2/SPEC_LOCK/PROGRESS_FORMAT, MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2, R06/R07/R09/R11/R12 và C10, P1/S1/15tickets cũ, P0 order/contracts và DDR policy.

## 1. One change / Outcome

Before: P1/S1/tickets giữ global lock/future planning closure; route/feasibility thiếu ticket thiết kế trước code.
After: Planning P1 nhất quán lock riêng,17tickets có dependencies/output/coverage và minimal interface candidate hữu hạn; selector có thể chọn design-only tiếp theo.
Scope IN: P1 plan/S1/tickets/ledger/readiness/status docs/handoff, snapshots approval rev2 nguyên bytes.
Scope OUT: Execution child ticket, gameplay/artwork/production/prototype/Bible/DDR/Harness/baseline số/main/Pages/commit/push; không P2–P6 planning.
Dependency: baseline R01–R12/C09, C10 flow, plan/S1 rev2 approval planning; không cần runtime/art targets để sửa planning.

## 2. Design choices — chưa tự khóa

Baseline: approved rev2 snapshots tại [report](../../dungeon-redesign/planning/DR-P1_READINESS_C10.md).
Proposed: S1 rev3 W-I01–06 minimum world contracts; SPEC-02/03 sẽ giải member/collider/envelope/route/fit; concept owners chốt lanes world P1.
Supersedes: chỉ process/dependency global-lock/future-milestone prerequisites của P1 rev2/child rev3 theo C10; approval/baseline/gameplay giữ nguyên. Rev3 interface mới chưa approved.
Unknown/TBD: Atlas, placement/generation specs,3targets và lock P1 chưa có; owners/outputs/điều kiện đạt trong report§4.
Platform/context: docs-only; mobile/desktop/R12 giữ acceptance riêng trong tickets, runtime NOT CHECKED.

## 3. Reference bindings

Baseline refs: snapshot plan/S1/PLAN-01 rev2 và audit assets rev2, không mở/review ảnh mới.
Concept/target refs: NONE; task non-visual nên không cần visual target mới.
Must match: R01–R12/C09/C10, source approval history, core P1 AC/coverage, một next một bước.
Flexible: ticket decomposition/schema proposal wording.
Must not infer: production authorization/spec lock/visual approval/user acceptance từ next, metadata hoặc hashes.
Source/rights: tài liệu project; không lấy artwork bên thứ ba.

## 4. Acceptance

- [x] AC1: Plan/S1/tickets/index thống nhất lock P1; không đòi full P2–P6 planning/code.
- [x] AC2: Gap Atlas/placement/release-route/feasibility/targets có ticket/output/AC/deps và prompt sửa, không dời vào CODE.
- [x] AC3: Approval rev2 nguyên bytes; rev3 proposal/NOT SPEC_READY/NOT_LOCKED và runtime NOT CHECKED riêng.
- [x] AC4: Status selector consistency, links/DAG/scope kiểm và handoff một next action; không action thứ hai.
Evidence: [readiness C10 rev1](../../dungeon-redesign/planning/DR-P1_READINESS_C10.md) và PROGRESS.json outputs proofs.

## 5. Approval gate

Approval status: NOT APPLICABLE cho docs migration theo user next; S1 rev3 design/targets cần approval khi lock/visual đúng scope.
Approved refs: NONE mới; rev2 lịch sử không approve rev3.
STOP: sau repair một bước; không chạy SPEC-01 hoặc khóa spec tự động.

## 6. Implementation / verification

Runtime implementation: NONE. Changed docs: plan/S1/17tickets/status/ledger/readiness/snapshots/handoff.
Build/typecheck/game tests: NOT RUN — docs/ledger-only.
Scope/links/metadata/DAG/snapshot proofs/status: kết quả cụ thể trong report§5.
External concurrent selector changes: giữ nguyên, không thuộc thay đổi task này.
Runtime evidence / preview app: NONE.

## 7. Review and handoff

Technical: DOCS PASS theo readiness report; runtime NOT CHECKED.
Visual review: NOT APPLICABLE task này; dungeon targets NONE.
User playtest: NONE; milestone DR-P1 chưa accepted.
Final status: DONE — repair planning C10, không hoàn tất milestone.
NEXT ACTION: user gọi $dungeon-planning next lần sau để thực hiện SPEC-01 nếu selector vẫn hợp lệ.
