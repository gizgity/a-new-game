# DR-P1-CODE-06 — Render biome bằng artwork tĩnh đúng geometry

Parent milestone: DR-P1
Kind: CODE
Status: DONE
Revision: 7 · 2026-11-18
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CODE-06.md).
Lock: DR-P1 rev1, user “Duyệt khóa DR-P1 rev1” ngày 2026-11-17. [Ticket planning rev6](./DR-P1-CODE-06_R6_HISTORY.md).

## Intent và scope

Before: drawArena chỉ scale một floor1600×1000.
Outcome: World render module/gate layers bám collision/world bounds và hierarchy đúng ENV-T01.
IN: Preload/export metadata/render placements/static Image layers/culling/gate state swaps/cleanup.
OUT: Procedural floor Graphics/tile engine/shader, actor/Boss/VFX redesign, collision theo alpha.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 locked/ENV-T01 approved, ART-01 export metadata exact hashes.
Artifact/task dependencies: CODE-01/02/03/04 và ART-01 delivered; lock P1+assignment; gate event state từ CODE-04 là dependency thật.
Input binding: ArenaScene.drawArena/preload + ActorArt scale + source/runtime image manifests audit plan§2.
Output: Environment renderer module và scene preload hook đúng source scope, target-vs-actual registration evidence.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Load exported assets theo base URL hiện hành, metadata world footprint/pivot/orientation/state; fail rõ missing file/version, không fallback procedural art.
2. Place static layers theo readonly geometry/renderPlacements; corridors/inner/outer corners không false wall/path.
3. Bind gate state art to authoritative session; swaps đúng collider mask state, không fake open chỉ visual.
4. Cull offcamera artwork và release on node/shutdown; không cull threats/rules theo device hoặc tạo map-size texture khổng lồ.
5. Capture actual same scale/crowd/grayscale/4góc so baseline/target sau scene bridge; discrepancy quay gate, không sửa spec/Bible.

Audit source thực tế: ArenaScene.drawArena/preload/tint and actor rendering depth; assets production mới chưa có.
Data/state/input-output/lifecycle: Definition placements+export metadata+gate state+camera→readonly layers; no profile/RNG/AI; depth/order/cut18%/declared occlusion footprint theo ENVcontractrev1§4 +C2Addendum; numeric depth/caching tối giản có thể quyết khi giữ target. Không GPU pixel-readback mỗi frame.
Thông số: dẫn S1 §9; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

ENV-T01 approved exact required;10families/gate4states/pivot/alpha/seams theo target. No missing-asset generated placeholders.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

Biến thể release: nhận variant ID/mapping ba biến thể kiến trúc từ target ENV và definition đã khóa, kiểm đúng placements/source ở từng biến thể; render fixture DR-WORLD-808-G2 không thay coverage cả ba. Mapping chưa có thì dependency còn OPEN.

## Acceptance và evidence

- [x] AC1: Registration wall/gate/rim đúng collision và state, Player/cue không occluded ở4góc/gate.
- [x] AC2: Floor yên/hierarchy/crowd/grayscale bám approved target at actual scale.
- [x] AC3: Node/retry/resize/shutdown không texture/listener leak hoặc stale gate layer; object/resource counts ghi thật.
- [x] AC4: Gameplay definition/digest/RNG/production accepted assets unchanged by render.

Verify plan: Typecheck/build; renderer captures + source hash/geometry overlay/read-only state checks; FPS device thuộc P6.
Evidence cần có: Before/target/actual + overlay/export manifest/code hashes tại evidence/CODE-06.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Kết quả execution

World renderer dùng chunk Phaser Image 256 world px, floor/mask thật, regional art ở primary binding và kit chung ở ngoài, cửa 4 state lấy metadata parts. Tách layer body/occluder/cue/Player. 42 ảnh Phaser Canvas và trace culling/release, 0 child/texture chunk sau hủy. Camera/crowd fixtures dùng pose và subset đã ghi của reference, cue injected. C00/01/07/08 trùng toàn bộ walkable cells của worksheet. So artwork/scale primary, grayscale, foreground và góc với PACK V1. Agent review kỹ thuật; full shell, traversal và user playtest thuộc bước sau. Typecheck/build PASS.

[Bằng chứng](../evidence/CODE-06/frames.json). NEXT ACTION: DR-P1-CODE-07 — entry fixture memory-only và scene bridge.
