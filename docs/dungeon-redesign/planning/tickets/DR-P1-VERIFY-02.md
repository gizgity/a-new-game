# DR-P1-VERIFY-02 — Bàn giao actual-vs-target camera/minimap/biome

Parent milestone: DR-P1
Kind: VERIFY
Status: DONE
Revision: 7 · 2026-11-19
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-VERIFY-02.md).
Lock: DR-P1 rev1, user “Duyệt khóa DR-P1 rev1” ngày 2026-11-17. [Ticket planning rev6](./DR-P1-VERIFY-02_R6_HISTORY.md).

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

- [x] AC1: Phần P1 W07–09/S1§11 có before/approved target/actual at play scale và đủ matrix R12;320px đọc rõ minimap ngoài playRect, no HUD cover/corner/input failure. Core mismatch/NOT CHECKED chặn nghiệm thu P1; no concept-as-runtime.
- [x] AC2: Touch và desktop có input/precision/lifecycle evidence riêng, no HUD/minimap overlay gameplay.
- [x] AC3: User checklist world scope ngắn có cách vào/các bước/main-vs-optional/gate expected, code version/play link thật khi có.
- [x] AC4: Technical/visual approval/user world playtest fields riêng, thiếu user quote không ACCEPTED P1; bảng chuyển P2–P6 ghi owner/evidence actual còn thiếu (combat/full-save/full-run/device), không bắt P1 hoàn tất các phần đó hoặc dùng PARTIAL bỏ qua core; no next milestone auto-open.

Verify plan: Browser/capture/input focused; device60s avg/p95 theo P6 khi assigned/artifacts đủ, không đòi measurements trước code.
Evidence cần có: Reports/images/clips/rect data/device metadata + approval quote/date/version khi user phản hồi.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Atlas estimate — cập nhật khi nghiệm thu đúng scope

User2026-11-16 “cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”: [memo Atlas rev2](../specs/DR-P1_ATLAS_REFERENCE.md) kết luận tạm cho planning. Khi VERIFY được giao, dùng actual annotated placements/pack-cluster counts/gap/budgets và camera/readability của P1 để cập nhật memo; không đổi approximate video observations thành exact facts. Combat cadence/active-visible/clear feel còn cần P2 runtime và nghiệm thu hai nền tảng. Giữ feasibility trước lock, không dùng waiver reference để miễn geometry/route/world AC hoặc tự tune R06. Lượt này chỉ thêm note, chưa execution VERIFY.

## Kết quả

W07/W09 đạt kỹ thuật trong Chrome mô phỏng. Sáu viewport và hai ca safe area. 56 ảnh cùng pose/scale, tám ảnh UI entry, clip đi qua cửa, 42 ảnh ENV ở CODE-06 và chín ca smoke bản build. Đã đối chiếu Q7C, target và actual. User runtime visual/playtest đang chờ.

[Bằng chứng](../../evidence/DR-P1-VERIFY-02/REPORT.md). NEXT ACTION: Chuẩn bị đề nghị nghiệm thu P1 với PLAYTEST.md.
