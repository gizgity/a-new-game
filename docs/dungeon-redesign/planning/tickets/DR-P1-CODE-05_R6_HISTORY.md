# DR-P1-CODE-05 — Minimap view trong lane riêng

Parent milestone: DR-P1
Kind: CODE
Status: PLANNED
Revision: 6 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §8/9.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

## Intent và scope

Before: Chưa minimap UI hoặc các translation keys world.
Outcome: Minimap readonly khớp fog/state/position thật và target, đủ vi/en, không che world/input.
IN: Minimap view/approved original SVG glyph exports, readonly state binding và keys vi/en đúng scope.
OUT: World state mutation/radar/full map/autopath/new gameplay UI/refactor toàn i18n.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 locked; MINIMAP-T01 approved gồm SVG source/export/stroke/anchor contract; S1§10 W-I05/06 slot/keys/lifecycle P1 đã chốt trong CONCEPT-02/03.
Artifact/task dependencies: CODE-03/04, CONCEPT-03 APPROVED, lock P1+assignment; glyph production thuộc task này theo target, không cần bitmap ART ticket rỗng.
Input binding: src/ui/CombatHUD.ts pattern, src/i18n.ts actual dictionaries/t; HUD SVG source provenance manifest Q7B.
Output: DỰ KIẾN src/ui minimap view + public/assets/ui SVG nếu cần thật + src/i18n.ts keys, không filename giả đã tồn tại.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Render north-up fixed bounds topology qua explored mask, Player/gate states từ WorldSession, không tự fog clock.
2. Đặt đúng slot ngoài playRect, passive pointer behavior; aria/legend/label theo target vi/en.
3. Tái dùng/project-author SVG có provenance hoặc vẽ SVG source theo approved target; kiểm size/anchor/hash, không crop screenshot hoặc procedural art engine.
4. Subscribe/reset đúng node/reload/locale/resize; no memory leaks hoặc stale marker identity.
5. Empty/error state không lộ map seed/topology cho người chơi, shell retry text đi qua t(key).

Audit source thực tế: i18n.ts vi/en/t và style.css/CombatHUD thực; minimap module chưa tồn tại.
Data/state/input-output/lifecycle: Readonly WorldDefinition+WorldSession+slot→view; no input movement/save/clock/resource; keys từ S1§8.
Thông số: dẫn S1 §8/9; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

MINIMAP-T01 NONE; must match state shapes/unknown/privacy/slot scale; flexible SVG packing/DOM organisation. Full matrix/2locale/crowd/grayscale/4góc.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Unknown topology/undiscovered Boss không hiện, marker actual Player/gate không nhảy do fit vùng reveal.
- [ ] AC2: 320 và desktop đọc đường/player/gate, vi/en không clip, minimap không intercept aim/touch canvas.
- [ ] AC3: Refresh/reset/session/locale/resize không marker leak/duplicate listener; state readonly.
- [ ] AC4: SVG source+rights/hash đầy đủ, no external icon package/Bible changes.

Verify plan: Typecheck/build + focused view-state binding nếu cần, browser full matrix two locales/grayscale/corners.
Evidence cần có: Target/actual/baseline comparisons, rects/state metadata/code hashes tại evidence/CODE-05.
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
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-CODE-05, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
