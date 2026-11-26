# DR-P1-CODE-06 — Render biome bằng artwork tĩnh đúng geometry

Parent milestone: DR-P1
Kind: CODE
Status: PLANNED
Revision: 6 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §9.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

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

- [ ] AC1: Registration wall/gate/rim đúng collision và state, Player/cue không occluded ở4góc/gate.
- [ ] AC2: Floor yên/hierarchy/crowd/grayscale bám approved target at actual scale.
- [ ] AC3: Node/retry/resize/shutdown không texture/listener leak hoặc stale gate layer; object/resource counts ghi thật.
- [ ] AC4: Gameplay definition/digest/RNG/production accepted assets unchanged by render.

Verify plan: Typecheck/build; renderer captures + source hash/geometry overlay/read-only state checks; FPS device thuộc P6.
Evidence cần có: Before/target/actual + overlay/export manifest/code hashes tại evidence/CODE-06.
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
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-CODE-06, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
