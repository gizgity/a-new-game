# DR-P1-SPEC-01 — Đối chiếu Atlas và đóng reference mật độ

Parent milestone: DR-P1
Kind: SPEC
Status: DONE — PROVISIONAL PLANNING CONCLUSION
Revision: 6 · 2026-11-16 — user cho số tương đối, cập nhật khi nghiệm thu; không đổi baseline R06.
Session assignment: user “cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”,2026-11-16; hoàn tất kết luận Atlas tạm và ghi revalidation, không thực hiện sibling.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev3](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; Plan §4; S1 §1/3/4/10.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — **NOT_LOCKED**, chưa manifest; không global gate.
Execution card: [DR-P1-SPEC-01 rev2](../../../combat-v2/tasks/DR-P1-SPEC-01.md) — DESIGN/DONE provisional, không quyền production.

## Intent và scope

Before: R06 có candidate density đã duyệt nhưng chưa footage đếm được.
Outcome: Một memo quan sát có timestamp/limitations và bảng đối chiếu R06 dùng được cho density P2.
IN: Research/view/đếm sample, reference memo và delta candidate nếu cần.
OUT: Tạo art/copy PoE assets, tune balance/runtime, đổi R06 không approval.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: R06 V1, S1 world geometry candidate, P0 G01.
Artifact/task dependencies: Footage continuous PoE1 phù hợp protocol plan§4; không cần code P1/P2.
Input binding: Primary GGG Atlas page và embed đã audit plan§4; embed fetch Cache miss, chưa viewed; phải tìm footage đủ điều kiện thay vì giả dùng trailer.
Output: [DR-P1_ATLAS_REFERENCE.md rev2](../specs/DR-P1_ATLAS_REFERENCE.md) có quan sát/comparison/khoảng ước lượng, scope amendment và acceptance follow-up; DONE cho planning, không lock/production approval.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Tìm clip công khai đủ điều kiện mapping liên tục theo plan§4, ghi provenance/context/version/build/mods UNKNOWN khi không biết.
2. Xem đúng sample; đánh dấu cut/occlusion/traverse/combat, đếm cluster/pack/rarity với lower bounds khi cần, không đếm lại một bầy qua frame.
3. Đối chiếu route/pocket/spacing/rarity/clear cadence R06 bằng observed→candidate→limitation, không đổi video pixels sang D khi thiếu calibration.
4. Nêu proposal delta/impact nếu reference không hỗ trợ candidate; SPEC-02/03 nhận memo cho placement/feasibility P1, P2 nhận lại cho combat feel, user review phần thay đổi.

Audit source thực tế: S1/plan§2 world source đã audit, không runtime source cần sửa.
Data/state/input-output/lifecycle: Output là reference observation, không gameplay asset hoặc chứng minh full map density; không dùng timer/camera PoE làm luật game.
Thông số: dẫn Plan §4; S1 §1/3/4/10; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

External footage chỉ reference mechanics/composition; không production rights. Memo pin URL/title/uploader/access/time ranges; screenshots chỉ khi quyền phù hợp, có nhãn external.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref version mới/target approval: **NONE** hiện tại.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [x] AC1 amended: có nguồn/context/checkpoints và kết luận tương đối gắn evidence/độ chắc chắn, baseline thử và việc cập nhật lúc nghiệm thu; user “cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”,2026-11-16. Không cần6unique transitions exact trước đóng planning. AC1 cũ và kết quả PARTIAL giữ tại [ticket rev5](DR-P1-SPEC-01_R5_HISTORY.md).
- [x] AC2: Mọi số đo truy lại time range được, observed/inferred/UNKNOWN rõ; không extrapolate total map từ viewport.
- [x] AC3: R06 không bị âm thầm thay; SPEC-02/03 và P2 nhận conclusions/delta/limits rõ, không hứa đạt feel/FPS.
- [x] AC4: Không art/runtime/save/legacy baseline changes.

Verify plan: Read/view sample và audit arithmetic/table nguồn; docs-only không game build/test.
Evidence cần có: Memo/time ledger + comparison; runtime feel deferred VERIFY-02/P2/P6.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Readiness và approval

Blocking TBD / closure: NONE cho SPEC-01 sau amendment; ATLAS-SAMPLE-01 deferred-to-acceptance, không giả six-transition audit đã đạt. Feasibility SPEC-02/03/targets/lock P1 còn riêng, không được miễn.
Spec ready audit: Memo đủ cho planning theo amendment user; **milestone P1 NOT_SPEC_READY/NOT_LOCKED** vì placement/generation/targets chưa đủ. Không coi DONE SPEC-01 là lock.
Approved spec/ref revisions: R01–R12/C09 baseline, P0 plan rev1 và P1 plan/S1 rev2 approved planning qua “y”,2026-11-15. Snapshot/binding rev2 tại plan history và readiness C10; S1 rev3/interface mới approval NONE;3targets NONE. Migration không tự duyệt spec/target/lock.
Milestone lock: DR-P1 NOT_LOCKED; chưa tạo manifest.
Execution authorized: YES cho kết luận tương đối/revalidation docs của SPEC-01 theo user; không sibling/production.
STOP nếu: thiếu quyền/task/dependency/target revision, ref không mở được, lock STALE/NOT_LOCKED khi CODE/ART, hoặc phải thay scope để PASS. Vẫn có thể bàn giao planning độc lập đã được giao.

## Kết quả hiện tại

Changed files / evidence execution: [memo rev2](../specs/DR-P1_ATLAS_REFERENCE.md), card rev2, ticket rev6 và progress/handoff. Snapshot memo rev1/ticket rev5 giữ kết quả PARTIAL và approval history đúng scope.
Technical docs: PASS; research DONE — provisional conclusion theo amendment user. Source observations giữ nguyên, chỉ inference/ranges ghi nhãn và baseline thử R06 để nghiệm thu cập nhật. Không visual/lock/playtest/milestone acceptance mới. Không game build/typecheck/tests/commit/push/deploy.
NEXT ACTION: user gọi $dungeon-planning next để làm một design task được selector chọn; không làm sibling ở lượt này.
