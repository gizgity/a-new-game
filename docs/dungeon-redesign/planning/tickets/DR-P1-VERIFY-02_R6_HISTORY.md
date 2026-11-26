# DR-P1-VERIFY-02 — Bàn giao actual-vs-target camera/minimap/biome

Parent milestone: DR-P1
Kind: VERIFY
Status: PLANNED
Revision: 7 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §11 W07–09; R12.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
G2 crowd case: C07 pocket tối đa150members tĩnh; concept/world evidence cần phân biệt static placement với actual active/visible30–60/stress80–120 R06. P2/P6 mới đo aggro/activation/feel/FPS, không tự cap/xóa quái hoặc suy PASS từ geometry.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

## Intent và scope

Before: Chỉ baseline screenshots và candidate specs, chưa target/actual dungeon.
Outcome: Review package đúng viewport/scale/input, checklist playtest world ngắn, technical/visual/user results riêng.
IN: Actual renderer comparisons/input-world precision/lifecycle/readability, user review/playtest handoff P1.
OUT: Tự approve visual/playtest, full expedition/balance/Safari coverage giả, performance suite mới.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 locked, ENV/CAMERA/MINIMAP approved exact targets, S1§10 W-I05/06 + CONCEPT-02/03 rectangles, R12.
Artifact/task dependencies: CODE-07/all P1 art+code + VERIFY-01 relevant results; crowd threats thật từ P2/P3/P4, device IDs/method combat P6 là deferred, không chặn verify world P1. Theo S1§11, targets/actual camera-minimap-renderer/fixture crowd/input world và user world playtest là bắt buộc của P1. Actual combat/stress/device measurements chuyển owner P2/P3/P4/P6 với evidence yêu cầu; PARTIAL chỉ áp phần tích hợp, không dùng để ACCEPT core P1 chưa đạt.
Input binding: Same scenario code/spec/target/export hashes; baseline plan§2, geometry DR-WORLD-808-G2 and transform variants, viewport+safe-area+playRect/DPR/device identities.
Output: DỰ KIẾN evidence/DR-P1-VERIFY-02/REPORT.md + before/target/actual shots/short clips/rect+transform data + user checklist.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Capture sixviewport R12 center/wall/gate/4góc và vi/en, crop vùng chuẩn cùng target, record playRect/zoom/world span.
2. So renderer thật module/gate states/occlusion/minimap fog/discovery/marker+legend, crowd/grayscale cùng scene; synthetic crowd chỉ label fixture, chưa combat feel.
3. Touch giữ joystick/manual aim và keyboard WASD+mouse; ring/range/world-pointer roundtrip/shake/resize/blur/pause/fresh-press, action input thật chờ K-A.
4. Đo camera follow motion/entry snap/7D visibility với clip, không khẳng định lagfeel từ stills; P6 owner responsiveness/FPS real-device protocol.
5. Bàn giao link/version/cách vào world/main+optional+gate/thao tác/kết quả mong đợi và hướng feedback; dừng chờ user visual/playtest đúng scope.

Audit source thực tế: Camera/input source+old baselines đã audit; new renderer không có nên chưa actual-vs-target.
Data/state/input-output/lifecycle: No game state/RNG mutation từ render/capture; before/target/actual đúng role/revision, baseline1440×900 không gọi là target1440×1000.
Thông số: dẫn S1 §11 W07–09; R12; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Must match 3approved targets/S1; all gate/fog states/crowd/grayscale/4góc. Counts fixture không FPS benchmark; iOS/Safari/device/human feel chỉ khi kiểm thật.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Phần P1 W07–09/S1§11 có before/approved target/actual at play scale và đủ matrix R12;320px đọc rõ minimap ngoài playRect, no HUD cover/corner/input failure. Core mismatch/NOT CHECKED chặn nghiệm thu P1; no concept-as-runtime.
- [ ] AC2: Touch và desktop có input/precision/lifecycle evidence riêng, no HUD/minimap overlay gameplay.
- [ ] AC3: User checklist world scope ngắn có cách vào/các bước/main-vs-optional/gate expected, code version/play link thật khi có.
- [ ] AC4: Technical/visual approval/user world playtest fields riêng, thiếu user quote không ACCEPTED P1; bảng chuyển P2–P6 ghi owner/evidence actual còn thiếu (combat/full-save/full-run/device), không bắt P1 hoàn tất các phần đó hoặc dùng PARTIAL bỏ qua core; no next milestone auto-open.

Verify plan: Browser/capture/input focused; device60s avg/p95 theo P6 khi assigned/artifacts đủ, không đòi measurements trước code.
Evidence cần có: Reports/images/clips/rect data/device metadata + approval quote/date/version khi user phản hồi.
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
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-VERIFY-02, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
