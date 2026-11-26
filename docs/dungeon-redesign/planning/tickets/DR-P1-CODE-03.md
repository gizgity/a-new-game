# DR-P1-CODE-03 — Camera world và bridge tọa độ input

Parent milestone: DR-P1
Kind: CODE
Status: DONE
Revision: 7 · 2026-11-18
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CODE-03.md).
Lock: DR-P1 rev1, user “Duyệt khóa DR-P1 rev1” ngày 2026-11-17. [Ticket planning rev6](./DR-P1-CODE-03_R6_HISTORY.md).

## Intent và scope

Before: Camera minimum fit toàn ARENA, follow0.12/frame; resize không world-specific.
Outcome: World camera theo playRect/aim/follow đúng target và pointer-world không lệch bởi shake/resize.
IN: Camera follow/zoom/bounds/backdrop viewport và coordinate bridge, input invalidation camera events.
OUT: Selector auto/sticky/action mapping, full HUD CSS redesign, enemy AI/art/collision.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1§7 locked; CAMERA-T01 approved; S1§10 W-I01/05/06 và CONCEPT-02 playRect/safe-area P1 đã chốt.
Artifact/task dependencies: CODE-01, CONCEPT-02 approved, lock P1+assignment; environment source không cần để math tests, actual compare chờ CODE-06/07.
Input binding: ArenaScene.resize/getWorldPoint/preRender/restoreMatrix; TouchControls.reset; style.css measured lanes.
Output: Camera adapter thực theo source organisation, worldToScreen/screenToWorld và readable visibleRect contract.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Nhận actual playRect từ shell, projection q=.75/z/lanes/inverse vector và uniform billboard theo C2rev1/Addendumrev1 đã duyệt, không S1uniform fallback/fit toàn dungeon/DPR gameplay scaling.
2. Implement exponential follow/aim guard/snap entry/no-bounds-clamp backdrop theo approved spec; phase freeze không replay hidden delta.
3. Dùng transform không shake chung cho pointer/visibleRect, reticle draw matrix tách render như baseline principle.
4. Resize/orientation/blur/phase/node reset captures/held/preview qua owner hooks, fresh press; không đổi spell target quyết định.
5. Expose query cho K-A và minimap, không tự chọn enemy ngoài7D/camera.

Audit source thực tế: ArenaScene lines camera172/resize265/updateDesktopAim375 và shake restore; CSS/TouchControls audit plan§2.
Data/state/input-output/lifecycle: playRect CSS+player+aim+phase→camera/visibleRect; inverse matrix roundtrip S1, renderer shake không input offset.
Thông số: dẫn S1 §7; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

DR-CAMERA-T01 NONE hiện tại; must match approved formula/scale/lanes/4góc, flexible adapter internals; no latency/FPS claim từ screenshots.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [x] AC1: Six viewport matrix có world spans/ring+margin trong playRect, backdrop có thể lộ ngoài bounds nhưng collision không đổi.
- [x] AC2: Roundtrip≤0.5CSSpx at DPR/resize/camera follow, shake on/off mouse ground point không lệch.
- [x] AC3: Pause/blur/resize/rotate/resume không stale aim/action; desktop mouse và touch angle có riêng evidence.
- [x] AC4: Legacy default camera/input accepted không đổi ngoài entry rework.

Verify plan: Typecheck/build, focused math/invalidation khi meaningful + browser/input captures 2platform; scene actual sau CODE-07.
Evidence cần có: Rect/zoom/matrix JSON và captures version/viewport/phase tại evidence/CODE-03.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Kết quả execution

Camera C2 và DOM input adapter chạy qua focused test tám layout, inverse/guard/freeze, Chrome headless 390×844 với touch/DPR2 và 1440×1000 keyboard–mouse. Hai ảnh bên cạnh browser.json là adapter riêng. Full-scene actual do CODE-07/VERIFY-02 cung cấp. 308/308 tests, typecheck và build PASS.

[Bằng chứng](../evidence/CODE-03/browser.json). NEXT ACTION: DR-P1-CODE-04 — fog và gate session.
