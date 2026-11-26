# DR-P1-SPEC-03 — Thiết kế route generator và worked feasibility P1

Parent milestone: DR-P1
Kind: SPEC
Status: DONE
Revision: 3 · 2026-11-16
Session assignment: user `$dungeon-planning next`,2026-11-16; selector SPEC-03/execute_task. Chỉ một design step.
Source: R06/R11/R12 V1/C09; [S1 rev4](../specs/DR-P1_WORLD.md) và generationrev1 delta; source rev3 giữ snapshot. PROPOSED; không approval mới.
Lock binding: DR-P1 NOT_LOCKED; design-only trước lock, không prototype runtime.
Execution card: [DR-P1-SPEC-03 rev1](../../../combat-v2/tasks/DR-P1-SPEC-03.md), DESIGN ONLY; contract mới approval NONE.

## Intent và scope

Before: Một template×8đối xứng và route193/204D chỉ kiểm route length; release random đường/placement/fit chưa được thiết kế hoặc chứng minh.
Outcome: Spec generation/feasibility đủ để CODE-01 implement đúng thiết kế sau lock, không thiết kế tiếp trong code hoặc chờ planning P2.
IN: Graph/tuyến/nhánh-loop transforms/seed selection/variant selector interface, placement order/retry, worked coordinates/envelopes/routes/budgets/clearance và conflict analysis.
OUT: Implement generator/simulation/runtime, ImageGen/art direction/variant visual (CONCEPT-01), đổi baseline density/pocket/spacing/budgets, mở P2–P6.
Giữ nguyên: R06 world liền mạch/camera/counts/density, S1 identity/streams/snapshots; delta tới S1 phải explicit PROPOSED, không âm thầm sửa approved rev2 hoặc baseline.

## Dependencies và thứ tự

Spec dependencies: R06 geometry/count/route/main budget; S1§3/4/5/10; output Atlas và placement input đúng revision.
Artifact/task dependencies: DR-P1-SPEC-01 và DR-P1-SPEC-02. Không CONCEPT/ART/CODE hoặc future milestone; thuật toán dùng variant IDs làm interface, CONCEPT-01 thiết kế visual sau khi geometry này đủ.
Inputs: [Atlas rev2 DONE provisional theo user](../specs/DR-P1_ATLAS_REFERENCE.md), [placement input rev1 snapshot](../specs/DR-P1_PLACEMENT_INPUT_R1_HISTORY.md) và [S1 rev3 snapshot](../specs/DR-P1_WORLD_R3_HISTORY.md), hashes thật trong output§1. PL-FIT-01 G1 circle-envelope failure được giữ lịch sử; execution SPEC-03 thiết kế và kiểm G2, dependency reconcile lên placementrev2/S1rev4, không đổi baseline để PASS.
Output: [generation/feasibility rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md), delta có precedence ở§2; S1rev4/placementrev2 và dependency ticket bindings được reconcile, chưa execution sibling. Slot catalog/ledger/8,714member coordinate records/audit thật tại evidence/; sources cũ có snapshots nguyên bytes.
Downstream: CONCEPT-01/03 target bounds/geometry, CODE-01 generator và VERIFY-01 actual cases.

## Việc cần làm cụ thể

1. Thiết kế hữu hạn random đường/nhánh-loop thật, selection theo seed/streams/order và canonicalization loại rotation/mirror; định failure/version/retry invariants, không chốt chỉ xoay/lật là release diversity.
2. Pin graph/bounds/main/optional/masks/anchors và giải thích mỗi candidate giữ R06; tách variant ID selection khỏi visual design, không tự chọn thêm biome/art style.
3. Với annotated roster SPEC-02, tính home allocation/relocation trước placement, cluster/member coordinates+envelopes; worked boundary45–70 cùng các chặng/rarity/role/D06 cap, rõ seed/revisions/transform.
4. Đối chiếu whole-cell walkable/actor clearance/no overlap/entry6D/shortest path gap giữa biên cluster3–6D/route140–220D/corridor4–8D/pocket14–22D/room22D, hai route budgets và no mandatory optional. Báo margin tối thiểu và từng failure, không chỉ total area hoặc pack centers.
5. Nếu không thể fit, giữ gap OPEN và trình conflict + delta/impact cụ thể cho user; không nới pocket/giảm N/không dời thiết kế sang CODE. Chỉ SPEC_READY khi đủ dữ liệu/cases/refs để review, không bịa placement, hash hoặc benchmark.

Data/lifecycle: Pure identity/immutable roster→definition design; layout/count/roster/budget snapshots frozen trước attempt; lỗi stage/reason/attempt explicit, không clock/device/build input hoặc reroll roster. Tính toán docs có thể dùng scratch arithmetic kiểm lại, không tạo runtime prototype hoặc generator implementation trước lock.
Audit source: source generation mới chưa có; audit RNG/current movement/query paths từ plan§2 khi cần; tính feasibility từ geometry/data đã pin, không giả renderer evidence.
Implementation choices: có thể tổ chức bảng tính toán ngắn; core geometry/algorithm choices phải spec trước lock; không framework/CI/dependency mới.

## Visual/audio/UI bindings

N/A cho artwork — geometry diagrams là annotation PROPOSED; visual ba biến thể do CONCEPT-01, camera/minimap targets riêng. Không lấy schematic làm TARGET/production/source PoE, không Bible/DDR.

## Acceptance và evidence

- [x] AC1: Spec§3–4 pin6layout draws/count/graph/variant/D4/DP/slot subseeds/retry;8canonical graphs khác trong9cases, không đếm D4/variant art thành đường khác.
- [x] AC2:9worked cases/8,714member coordinates/181gap bounds/whole-cell wall clearance/budgets PASS; mainroute149…209.792D, pocket18D không nới;4,926,311member-pair checks. G1 failures giữ, PL-FIT-01 resolved chỉ candidate G2.
- [x] AC3: Source S1rev3/placementrev1 immutable snapshots, Atlasrev2 provisional giữ nguyên; S1rev4/placementrev2/generationrev1 precedence/delta/impact rõ. Targets/lock vẫn thiếu, không tự SPEC_READY toàn milestone.
- [x] AC4: Chỉ docs/static coordinate worksheet; không generator runtime/prototype/art/Bible/DDR/baseline change hoặc approval mới.
Verify plan: Docs arithmetic/geometry/seed walkthrough/cross-check input versions/links/scope; không build/typecheck/game tests, không runtime benchmark.
Evidence cần có: Spec+worked ledgers/geometry diagrams+source provenance, input/output hashes khi có, explicit coverage/failures.

## Readiness và approval

Blocking TBD trong contract G2: NONE cho design output; actual implementation/visual/feel chưa kiểm. P1 vẫn NOT_SPEC_READY vì3targets thiếu, G2 candidate cần user review/lock trước code. Không claim exhaust mọi mod history/budgetDP từ9cases; reject path đã pin.
Spec ready audit: DESIGN COMPLETE — PROPOSED; milestone NOT_SPEC_READY/NOT_LOCKED, không P2 prerequisite.
Execution authorized: chỉ design-only khi next chọn và deps đủ; không production/code.
STOP nếu: input thiếu/sai revision, geometry-density conflict cần user decision; ghi file/ticket/fix/doneWhen/suggestedPrompt, không chế số để hết blocker.

## Kết quả khi execution thực sự diễn ra

Changed files/evidence: spec+4static data artifacts, S1/placement delta bindings và snapshots, dependency revisions/progress/index/handoff. Worksheet không là runtime evidence.
Technical / visual / user playtest: PASS design/docs arithmetic / N/A / NONE mới. Build/typecheck/game tests NOT CHECKED (docs-only).
NEXT ACTION: User gọi `$dungeon-planning next` lần sau, selector chọn một bước, dự kiến CONCEPT-02; chưa execution concept hoặc sibling.
