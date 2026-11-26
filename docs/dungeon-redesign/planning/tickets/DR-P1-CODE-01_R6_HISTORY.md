# DR-P1-CODE-01 — World definition deterministic và route validation

Parent milestone: DR-P1
Kind: CODE
Status: PLANNED
Revision: 6 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §2–4/6.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

## Intent và scope

Before: Chỉ ARENA constant, RunDirector edge spawns; chưa map definition.
Outcome: Pure generator tạo world/masks/anchors ổn định và từ chối map không đạt route/budgets.
IN: World data/config/generator/RNG streams/identity validation và budgets annotation interface.
OUT: Enemy composition/AI/damage/tree rolls/persistence/render/art, auto-fix bằng giảm density/đổi threshold.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 approved/locked; SPEC-01 comparison resolved; SPEC-02 placement input và SPEC-03 generation/feasibility finalized trước lock P1.
Artifact/task dependencies: SPEC-03 (đã nhận SPEC-01/02), lock P1 + next/scope assignment; không cần ART-01 hoặc P2 implementation để unit-check topology, annotated map dùng output SPEC-02/03, không chờ P2.
Input binding: movement.ts, run.ts, DraftRandom audit plan§2; S1 schema proposed, không API đang có.
Output: DỰ KIẾN world/config modules theo trách nhiệm thực trong src/game + focused tests phù hợp; canonical seed/definition evidence.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Tạo data contract readonly/ID/version/error, tách renderer RNG và existing legacy draft RNG.
2. Implement G2 theo S1 rev4 + placement rev2 + generation rev1 sau lock; C00 seed808/generatorVersion2 dùng layout transform1 theo draw6, không force G1 transform2. Giữ exact encounters RNG,82slot catalog/budget DP/variant IDs; C01–08 synthetic extrema chỉ fixture có nhãn, không override production RNG. Graph khác sau D4 và3architecture targets cần coverage đúng scope.
3. Nhận K-E member/collider/offset/envelope/D06 rounding/placement order và worked placement theo S1§4; kiểm density/cluster gap giữa biên/clearance/budgets. Implement rounding85% bảo toàn N/nhóm dư theo S1 và budgetDP/slot82/per-region draws/retry freeze theo generationrev1§2–5 (không G1 relocation/circular-sampling); log layout/count/roster/budget hashes giữ cố định, không reroll rarity hoặc mutate pack sau entry.
4. Failure trả reason/identity/stage cho entry owner, không seed khác/refill/profile write.
5. Bổ sung test script compile module mới thực dùng khi cần, không refactor package/deps unrelated.

Audit source thực tế: movement.ts ARENA/movePlayer, DraftRandom.next, run.start/spawn paths; target runtime modules chưa tạo.
Data/state/input-output/lifecycle: Pure identity→definition/result, stage BUDGET_UNANNOTATED không giả full map valid; constraints/seed/rounding/retry từ S1, gameplay weights từ R06.
Thông số: dẫn S1 §2–4/6; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Non-visual logic; TARGET N/A, không vẽ floor/placeholder để pass. Geometry test data khác production image.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Same identity có canonical digest bằng nhau trên rebuild/locale/device, renderer gọi không tiêu RNG.
- [ ] AC2: Fixture route lengths/connectivity và cả hai budgets đúng; có feasibility placement45–70/D06 từ K-E, rounding/nhóm dư/retry trace đúng S1, dùng expected G2 C00route149.792156D và worked9case ledgers, không G1route193D/ledger đếm thay actualfit. Coverage release random đường và ba biến thể có spec/target/seed cases riêng, không claim từ một topology.
- [ ] AC3: Bad identity/no path/no placement/zero elite/attempt exhaustion structured fail, không entry side effect.
- [ ] AC4: Legacy default/runtime/profile untouched, no new dependencies/framework.

Verify plan: Typecheck/build + focused deterministic/invalid/budget tests, all transformed layouts và boundary depth profiles với K-E; không test fake duplicated algorithm.
Evidence cần có: Candidate code/spec hash + seed/input/output/digests/rejection table trong evidence/CODE-01.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Readiness và approval

Blocking gate hiện hành: lock P1rev1 đang DRAFT, user approval NONE; chưa execution assignment cho child. SPEC-01/02/03 design artifacts đủ và ba targets approved design/visual theo lock review. Runtime/feel/devices chưa kiểm, giữ đúng scope VERIFY và consumer P2–P6.
Spec ready audit: READY FOR SPEC-LOCK REVIEW; semantic closure/proofs/coverage theo lock reviewrev1. Chưa LOCKED; không dùng design readiness thay runtime acceptance.
Approved spec/ref revisions: R01–R12/C09 baseline, P0 plan rev1 và P1 plan/S1 rev2 approved planning qua “y”,2026-11-15. Snapshot/binding rev2 tại plan history và readiness C10; S1rev4/placementrev2/generationrev1 chờ user khóa P1; ba target đã duyệt đúng records, không suy spec lock hoặc runtime acceptance từ visual.
Milestone lock: DR-P1rev1 DRAFT; manifest đã đủ review, approval null tới khi user xác nhận đúng scope.
Execution authorized: NO cho child trong lượt migration. Lần next sau được giao một ticket đủ deps; ART/CODE/VERIFY runtime vẫn cần lock P1 valid+exact approved spec/target+deps+card A-H2.
STOP nếu: thiếu quyền/task/dependency/target revision, ref không mở được, lock STALE/NOT_LOCKED khi CODE/ART, hoặc phải thay scope để PASS. Vẫn có thể bàn giao planning độc lập đã được giao.

## Kết quả hiện tại

Changed files / commit / evidence execution: NONE — file này chỉ planning.
Technical runtime / visual / user playtest: **NOT CHECKED / NONE / NONE**.
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-CODE-01, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
