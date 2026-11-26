# DR-P1-CONCEPT-03 — Target minimap fog và marker cửa Boss

Parent milestone: DR-P1
Kind: CONCEPT
Status: PLANNED
Revision: 5 · 2026-11-16 — C10 process/dependency migration; approval rev2 giữ snapshot, không approval revision này.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §8/9.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. 3targets/lock/acceptance vẫn NONE.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — **NOT_LOCKED**, chưa manifest; không global gate.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Intent và scope

Before: Không minimap hoặc fog trong runtime hiện tại.
Outcome: MINIMAP-T01 có vị trí lane/legend/state rõ từ unknown tới Boss discovered/cleared, không tiết lộ nhánh.
IN: Minimap UI concept/state matrix/vi-en/glyph bindings; production source contract cho SVG tái dùng hoặc mới.
OUT: Full-screen map/pan/zoom/radar/autopath, icon mods hoặc UI khác, production source/code.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1§8 states/geometry/lifecycle; camera§7; lane P1 từ CONCEPT-02/03; P6 revalidation sau.
Artifact/task dependencies: CONCEPT-02 slot candidate và SPEC-03 bounds/routes; baseline HUD SVG/provenance/screenshots; không cần CODE-04 hoặc renderer dungeon.
Input binding: Plan§2 refs và Q7B SVG manifests; game-art/A3 metadata; minimap target chưa tồn tại.
Output: DỰ KIẾN references/DR-P1-CONCEPT-03/: full viewport mocks/state board/icon sheet size+anchor/source plan/manifest; DR-MINIMAP-T01 sau approval.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Dựng state board unknown/partially known/discovered+locked/open/engaged/cleared/reload; north-up fixed bounds và gate marker tại doorway.
2. Đặt trong slot ngoài playRect, chứng minh320 lẫn desktop đọc được đường/player/gate; vi/en legend no clipped text.
3. Chỉ dùng project SVG có provenance hoặc đề xuất glyph mới theo family; chốt stroke/viewBox/pixel size/padding/state mapping cho CODE-05, không crop HUD screenshot.
4. Ghép baseline thật, label CONCEPT; kiểm crowd/grayscale/4góc/no pointer interception, đối chiếu K-U rồi trình visual approval.

Audit source thực tế: Không minimap source; src/ui/CombatHUD.ts và i18n.ts/API t hiện có, style lanes audit plan§2.
Data/state/input-output/lifecycle: Must match reveal/unknown/Boss-discovery độc lập unlock, player actual location; flexible frame ornament/SVG packing; must not infer full tree layout/loot/Boss moves hoặc runtime fog từ board.
Thông số: dẫn S1 §8/9; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

DR-MINIMAP-T01 NONE; state/control legend qua vi/en S1§8; minimap thụ động, retry fresh-press thuộc shell, không thêm combat buttons.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref version mới/target approval: **NONE** hiện tại.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: State icon phân biệt bằng shape/contrast cả grayscale, unknown không leak topology/marker.
- [ ] AC2: Cùng một topology/player pose trên all states/mocks, không thay geometry cho vừa slot.
- [ ] AC3: Full viewport320/390/844/tablet/desktop hai locale không che canvas và đọc được với bounds S1.
- [ ] AC4: Export/glyph binding và approval revision đủ để CODE-05 không tự chọn UI.

Verify plan: Mockup/rights/label/localization/slot checks; không game build/test.
Evidence cần có: State board/full viewport+legend+glyph contract+same-scene grayscale/baseline/manifest.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Readiness và approval

Blocking TBD / closure: Slot/target/glyph metadata NONE, chưa execution; CONCEPT-02/03 chốt world lane P1 trước lock.
Spec ready audit: **NOT SPEC_READY**; xem plan§7 và SPEC_LOCK, chỉ trình lock P1 sau design closure đủ, không chờ P2–P6 planning.
Approved spec/ref revisions: R01–R12/C09 baseline, P0 plan rev1 và P1 plan/S1 rev2 approved planning qua “y”,2026-11-15. Snapshot/binding rev2 tại plan history và readiness C10; S1 rev4/placement rev2/generation rev1 candidate mới approval NONE;3targets NONE. Migration không tự duyệt spec/target/lock.
Milestone lock: DR-P1 NOT_LOCKED; chưa tạo manifest.
Execution authorized: NO cho child trong lượt migration. Lần next sau được giao một ticket đủ deps; SPEC/CONCEPT design-only được trước lock; artwork theo game-art, approval riêng.
STOP nếu: thiếu quyền/task/dependency/target revision, ref không mở được, lock STALE/NOT_LOCKED khi CODE/ART, hoặc phải thay scope để PASS. Vẫn có thể bàn giao planning độc lập đã được giao.

## Kết quả hiện tại

Changed files / commit / evidence execution: NONE — file này chỉ planning.
Technical runtime / visual / user playtest: **NOT CHECKED / NONE / NONE**.
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-CONCEPT-03, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
