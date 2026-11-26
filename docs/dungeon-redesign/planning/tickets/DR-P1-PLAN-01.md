# DR-P1-PLAN-01 — Hồ sơ world/camera đủ để review

Parent milestone: DR-P1
Kind: PLAN
Status: DONE — DOCS MIGRATION C10; approval rev2 giữ lịch sử riêng
Revision: 3 · 2026-11-16 — C10 process/dependency migration; approval rev2 giữ snapshot, không approval revision này.
Session assignment: user “$dungeon-planning next”,2026-11-16, chỉ repair_planning C10-P1-FLOW; planning rev2 assignment giữ tại snapshot.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev3](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §1–11; plan §1–9.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — **NOT_LOCKED**, chưa manifest; không global gate.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Intent và scope

Before: P1 chỉ có intent draft, chưa source audit/spec/ticket chi tiết.
Outcome: Plan + S1 candidate + coverage/deps/missing +17tickets có thật, user có bộ tài liệu cụ thể để review.
IN: Audit read-only, Markdown P1 và progress ledger JSON/handoff.
OUT: Thực hiện child tickets, code/artwork/build/tests game/DDR/Bible/commit/push/deploy.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: R06/R11/R12 V1/C09; P0 rev1 approved planning; workflow rev2/C10; Harness/A-H2/A3 đã duyệt.
Artifact/task dependencies: Nguồn repo hiện tại và baseline image index; không cần runtime dungeon để planning.
Input binding: Review V1 tại cc6f54c (baseline hash trong inventory lịch sử P0); P0 rev1 approval “y” 2026-11-15; source HEAD0ee02af, audited hashes plan§2.
Output: DR-P1_PLAN.md + specs/DR-P1_WORLD.md rev3 + các tickets liệt kê plan§5; status index/SPEC_LOCK/RESUME/HANDOFF.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Đọc đúng CURRENT/baseline/Harness, xác định AC và giữ scope planning.
2. Đọc source thật và mở4ảnh baseline; phân biệt geometry/logic hiện có với subsystem chưa có.
3. Viết candidate K-W có identity/RNG/generation/query/gate/camera/fog/art contracts; chỉ dẫn R06 cho balance, không copy số khác.
4. Tạo actual child ticket IDs/coverage/evidence/deps; nêu Atlas/target/consumer gaps và điều kiện đóng.
5. Audit tài liệu/hash/link/scope, cập nhật handoff đúng một next action review rồi dừng.

Audit source thực tế: Các paths/call sites và hashes đã audit tại plan§2; không source path giả.
Data/state/input-output/lifecycle: Một nguồn S1 cho chi tiết mới; baseline R01–R12 lấy Review V1. Chỉ status P1/index thay, P0 approved plan giữ nguyên.
Thông số: dẫn S1 §1–11; plan §1–9; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Audit rev2 đã mở DR-BL-ENV/M390/D1440/G390 (history); lượt C10 không mở/review/tạo artwork. Target NONE; concept/production về sau theo game-art.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref version mới/target approval: **NONE** hiện tại.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [x] AC1: Mỗi requirement P1 có spec section/ticket/evidence/owner gap, không requirement mồ côi.
- [x] AC2: Điểm source/API thật hoặc dự kiến được phân biệt; chưa có target không ghi APPROVED.
- [x] AC3: Hai DAG không vòng, lock P1 vẫn NOT_LOCKED; P2–P6 không tự mở.
- [x] AC4: Diff của lượt này chỉ docs/ledger JSON; production/runtime/assets/package-lock và approval lịch sử giữ nguyên (existing package-lock diff không đổi).

Verify plan: Diff/local links/consistency/schema/deps walkthrough; không build/typecheck/game tests.
Evidence cần có: Plan§2/4/6–9, ticket này và CURRENT; không renderer/visual/playtest evidence mới.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Readiness và approval

Blocking TBD / closure: Atlas/SPEC-02 placement/SPEC-03 route-feasibility/3targets/lock P1 còn thiếu; không chặn decomposition C10, chặn production. Consumer đầy đủ ở mốc sau, không global gate.
Spec ready audit: **NOT SPEC_READY**; readiness decomposition C10 PASS tại DR-P1_READINESS_C10.md, không bằng design/lock readiness.
Approved spec/ref revisions: R01–R12/C09 baseline, P0 plan rev1 và P1 plan/S1 rev2 approved planning qua “y”,2026-11-15. Snapshot/binding rev2 tại plan history và readiness C10; S1 rev3/interface mới approval NONE;3targets NONE. Migration không tự duyệt spec/target/lock.
Milestone lock: DR-P1 NOT_LOCKED; chưa tạo manifest.
Execution authorized: YES cho đúng repair_planning C10-P1-FLOW qua user “$dungeon-planning next”,2026-11-16; không child execution.
STOP nếu: thiếu quyền/task/dependency/target revision, ref không mở được, lock STALE/NOT_LOCKED khi CODE/ART, hoặc phải thay scope để PASS. Vẫn có thể bàn giao planning độc lập đã được giao.

## Kết quả hiện tại

Changed files/evidence: migration plan/S1/tickets/ledger/docs status và [readiness C10](../DR-P1_READINESS_C10.md); card [C10-P1-FLOW](../../../combat-v2/tasks/C10-P1-FLOW.md). Snapshot rev2 còn nguyên bytes; không đổi approval lịch sử. Technical docs result ở readiness, không game build/test/deploy.
Technical runtime / visual / user playtest: **NOT CHECKED / NONE / NONE**.
Rev2 approval user “y”,2026-11-15 chỉ áp [PLAN-01 rev2](DR-P1-PLAN-01_R2_HISTORY.md), không revision3.
NEXT ACTION: Lần user gọi next sau thực hiện SPEC-01 nếu selector hợp lệ; dừng lượt repair này.
