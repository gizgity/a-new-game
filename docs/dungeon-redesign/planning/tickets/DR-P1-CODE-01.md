# DR-P1-CODE-01 — World definition deterministic và route validation

Parent milestone: DR-P1
Kind: CODE
Status: DONE
Revision: 7 · 2026-11-18
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CODE-01.md).
Lock: DR-P1 rev1, user “Duyệt khóa DR-P1 rev1” ngày 2026-11-17. [Ticket planning rev6](./DR-P1-CODE-01_R6_HISTORY.md).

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

- [x] AC1: Same identity có canonical digest bằng nhau trên rebuild/locale/device, renderer gọi không tiêu RNG.
- [x] AC2: Fixture route lengths/connectivity và cả hai budgets đúng; có feasibility placement45–70/D06 từ K-E, rounding/nhóm dư/retry trace đúng S1, dùng expected G2 C00route149.792156D và worked9case ledgers, không G1route193D/ledger đếm thay actualfit. Coverage release random đường và ba biến thể có spec/target/seed cases riêng, không claim từ một topology.
- [x] AC3: Bad identity/no path/no placement/zero elite/attempt exhaustion structured fail, không entry side effect.
- [x] AC4: Legacy default/runtime/profile untouched, no new dependencies/framework.

Verify plan: Typecheck/build + focused deterministic/invalid/budget tests, all transformed layouts và boundary depth profiles với K-E; không test fake duplicated algorithm.
Evidence cần có: Candidate code/spec hash + seed/input/output/digests/rejection table trong evidence/CODE-01.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Kết quả execution

Bộ sinh tại `src/game/dungeon/world.ts`, catalog `src/game/config/dungeonSlots.ts`, regression `tests/dungeon-world.test.mjs` chạy qua npm test. Chín ca khớp 8.714 member records và tám graph sau loại đối xứng. C00 sinh tự nhiên từ seed 808 và snapshot geometry rỗng. C01–08 chỉ inject roster tại stage sau roll. Chrome headless 390×844 vi/coarse và 1440×1000 en/fine cùng SHA-256 với Node. Đã kiểm lỗi identity/modifiers, route đứt, zero elite và đủ 16 lần retry khi clearance hỏng. 303/303 tests, typecheck và build PASS. Chưa kiểm combat hoặc thiết bị thật.

[Bằng chứng](../evidence/CODE-01/results.json). NEXT ACTION: DR-P1-CODE-02 — collision, navigation và LOS.
