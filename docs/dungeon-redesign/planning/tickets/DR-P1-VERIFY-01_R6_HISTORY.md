# DR-P1-VERIFY-01 — Báo cáo seed/route/query/session theo K-W

Parent milestone: DR-P1
Kind: VERIFY
Status: PLANNED
Revision: 7 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §11 W01–06/08.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
G2 crowd case: C07 pocket tối đa150members tĩnh; concept/world evidence cần phân biệt static placement với actual active/visible30–60/stress80–120 R06. P2/P6 mới đo aggro/activation/feel/FPS, không tự cap/xóa quái hoặc suy PASS từ geometry.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

## Intent và scope

Before: Chưa runtime dungeon; existing tests/routes chỉ build routes.
Outcome: Technical report exact version cho world invariants, integration cases thiếu được ghi riêng thay vì giả PASS.
IN: Focused logic/runtime validation geometry/determinism/budget/gate/isolation, báo actual failure/coverage.
OUT: Comprehensive QA/replay framework, tune numbers/implementation ngoài ticket, tự acceptance.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 locked exact version; K-A/K-E/K-B/K-X contracts mapped; AC S1 W01–06/08.
Artifact/task dependencies: CODE-07 và all P1 implementations; SPEC-02/03 actual annotation cho budget, P3 core adapter cho Dash/ground-cast/wall hits, P2/P4 actual gate encounter cho isolation. Áp dụng bảng S1§11: annotated K-E input/feasibility và mọi tiêu chí world P1 là bắt buộc; P2/P3/P4 combat/P5 full-save runtime là kiểm tích hợp chuyển owner, không prerequisite nghiệm thu world. PARTIAL chỉ mô tả tích hợp còn thiếu, không miễn hoặc ACCEPT core P1 còn thiếu.
Input binding: Build/source/target/spec identities + seed808 và transformed seeds/depth/Asc/mod edge fixtures; fixture injected metadata không thay actual integration.
Output: DỰ KIẾN docs/dungeon-redesign/evidence/DR-P1-VERIFY-01/REPORT.md + minimal raw seed/case tables/traces.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Pin code/spec/target/export hashes, entry steps và real-vs-injected distinction; không chạy suite không liên quan.
2. Kiểm same identity rebuild/cross device input/locale parity, connectivity và hai main budgets actual member totals; validate invalid seeds/zero elite/no space/retry error.
3. P1 bắt buộc kiểm movement/sweep/path/wall query ở góc/door và các clearance radius từ K-E; actual Dash/knockback/projectile/ground-cast qua adapter P3 là kiểm tích hợp chuyển P3, chưa có ghi NOT CHECKED riêng.
4. P1 bắt buộc kiểm Boss-discovery/gate/pending/engaged/restart state và zone query với commands injected có nhãn; damage/projectile actual encounter/isolation chuyển P2/P4 với combat traces khi consumer có.
5. P1 bắt buộc kiểm pause/error/session rebuild same seed/definition/annotated initial packs, fog reset và no writes production keys/no bank-refill giả; reload persisted entry/pending/terminal và storage integrity chuyển P5 với profile traces theo K-X.

Audit source thực tế: Existing tests routes/combat/run/autoaim và package compile list audit plan§2; không coi tests lịch sử là coverage dungeon.
Data/state/input-output/lifecycle: Expected S1 từng case, actual digest/state/events/version; failure không nới baseline hoặc xóa optional để PASS.
Thông số: dẫn S1 §11 W01–06/08; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Visual review N/A cho báo cáo logic; gate/source drawings chỉ evidence context, không TARGET hoặc user approval.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Mọi outcome P1 trong W01–06/08/S1§11 có PASS/FAIL và raw evidence seed/version, rounding/retry/fixed snapshots, annotated budgets+feasibility; core NOT CHECKED/BUDGET_UNANNOTATED không đủ nghiệm thu P1.
- [ ] AC2: Bảng chuyển tích hợp ghi owner P2/P3/P4/P5 và evidence actual cần có cho action wall-hit/Boss combat/full-save; chưa adapter ghi NOT CHECKED riêng phần đó, vẫn kiểm đầy đủ query/gate injected state/session rebuild/no production writes của P1.
- [ ] AC3: Technical tests/typecheck/build thích hợp PASS trước handoff, fail có owner/blocker, không tự sửa ngoài scope.
- [ ] AC4: Không gán user acceptance hoặc mở P2/P3/milestone tiếp từ report.

Verify plan: Dùng existing focused Node tests + browser cases cần thiết; không framework/CI mới; build/test sau changes trước verify không lặp vô lý nếu exact hash đã có PASS.
Evidence cần có: Case matrix seeds/versions/input/expected/actual/digests + traces; device emulation labels, no naturalrun/FPS claims.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Atlas estimate — cập nhật khi nghiệm thu đúng scope

User2026-11-16 “cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”: [memo Atlas rev2](../specs/DR-P1_ATLAS_REFERENCE.md) kết luận tạm cho planning. Khi VERIFY được giao, dùng actual annotated placements/pack-cluster counts/gap/budgets và camera/readability của P1 để cập nhật memo; không đổi approximate video observations thành exact facts. Combat cadence/active-visible/clear feel còn cần P2 runtime và nghiệm thu hai nền tảng. Giữ feasibility trước lock, không dùng waiver reference để miễn geometry/route/world AC hoặc tự tune R06. Lượt này chỉ thêm note, chưa execution VERIFY.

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
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-VERIFY-01, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
