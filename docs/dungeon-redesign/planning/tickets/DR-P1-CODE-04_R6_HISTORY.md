# DR-P1-CODE-04 — Exploration và cửa Boss theo state world

Parent milestone: DR-P1
Kind: CODE
Status: PLANNED
Revision: 6 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §6/8.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

## Intent và scope

Before: Chưa discovery/fog hoặc explicit Boss gate state.
Outcome: Live session có fog/Boss-discovery và gate request/accept không mở cửa/refill sai.
IN: WorldSession state/reveal/entry event validation/reset, không save storage hoặc combat damage.
OUT: Boss spawn/AI/phases/rewards/bank, fake progression timer, UI renderer minimap.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1§6/8 locked; S1§10 W-I03/04/06 event/reset contracts được khóa trong P1; actual producers P2/P4/P5 về sau.
Artifact/task dependencies: CODE-01/02; lock P1+assignment. Consumer runtime chưa có chỉ dùng explicit injected fixture events để kiểm state, không claim combat integration.
Input binding: run.ts state transitions khác rework; ArenaScene.setPhase/blur flush pattern; current progression receipt không reuse.
Output: Session reducer/state integration hooks/reset theo entry identity + focused transition tests.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Reveal cells chỉ playing+cell/mask change/range/LOS; known history live giữ, restart clears; no renderer/hover progression.
2. Boss discovered tại doorway approach cell, marker flag độc lập gate kill threshold; unknown không leak full topology.
3. Gate locked/open/engaged/cleared state transitions sau consumer whole-batch event; pending draft blocks entry.
4. request/accept entry identity+alive+fresh approach one-shot; reject reason không refill/spawn/charge loss.
5. Engaged barrier versions cập nhật queries hai chiều; defeat/node exit reset; K-X owns persistence.

Audit source thực tế: ArenaScene.setPhase/resize/handleBlur và run.step/current result ordering audit; no current gate API.
Data/state/input-output/lifecycle: Identity scoped event/result/rejection state; no meta/HP mutation; command id/rearm không duplicate accepted entry.
Thông số: dẫn S1 §6/8; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Logic non-visual TARGET N/A; visual glyph/gate consumers CODE-05/06 phải target approved riêng.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Boss discovered-before-unlock và unlocked-before-discover cho flags đúng, unknown không marker leaked.
- [ ] AC2: Pending/dead/wrong identity/duplicate accept denied, state không jump/Player không teleport.
- [ ] AC3: Pause/transform không reveal, reload entry same map+fog reset theo K-X, không storage write trong reducer.
- [ ] AC4: Engaged mask blocks both directions, clear không tự reward hoặc reopen farm.

Verify plan: Typecheck/build + focused transition/invalidation tests; actual combat boundary sau P2/P4 separately.
Evidence cần có: Event traces pre/post/identity/reasons+injection labels tại evidence/CODE-04.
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
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-CODE-04, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
