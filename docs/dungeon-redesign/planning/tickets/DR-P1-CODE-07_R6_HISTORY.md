# DR-P1-CODE-07 — Entry/session bridge cho một world playable

Parent milestone: DR-P1
Kind: CODE
Status: PLANNED
Revision: 6 · 2026-11-17 — chuẩn bị lockrev1: đồng bộ exact spec/target bindings, không execution.
Session assignment: C10-P1-FLOW chỉ migrate ticket ngày2026-11-16; execution child NONE. Lần user gọi next sau có thể giao một bước nếu selector/deps/gates đủ, không cần xin lại routine assignment.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §3/5–8/10.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. Ba targets đã user approved design/visual theo records trong lock candidate; milestone lock và runtime acceptance chưa có.
Lock binding: [DR-P1_LOCK rev1](../locks/DR-P1_LOCK.json) — DRAFT / AWAITING USER SPEC-LOCK APPROVAL; không production gate đã đạt.
Execution card: NONE — dùng [A-H2](../../../combat-v2/TASK_CARD_TEMPLATE.md) khi được giao execution; ticket không cấp APPROVED FOR IMPLEMENTATION.

## Binding hiện hành để review lock

[Lock reviewrev1](../locks/DR-P1_LOCK_REVIEW.md) định nghĩa precedence: S1rev4 +Atlasrev2 +placementrev2 +generationrev1; G2 thay đúng G1 generation/placement. Camera dùng C2rev1/Addendumrev1 theo APPROVAL_V7, ENV/MINIMAP dùng PACKV1 contractsrev1 theo APPROVAL_V1. Package/card pending labels là snapshot trước approval, không hỏi duyệt lại ba target. Những câu fallback S1 về camera/generation không thay active delta.
Chỉ khi user khóa đúng manifest và ticket được next giao mới tạo A-H2 execution card, re-audit source và thực hiện một child. Hiện Status PLANNED giữ nguyên; không runtime/production.

## Intent và scope

Before: Bootstrap chỉ accepted arena/run/progression, chưa dungeon world entry.
Outcome: Entry rework isolated có seed808, movement/world/camera/minimap/render thật và lifecycle sạch, không ảnh hưởng default production.
IN: Ghép các module P1 qua scene/session entry hữu hạn để review world R12; movement touch/WASD thật và injected gate scenarios có nhãn.
OUT: Combat legacy port/3skill/draft/AI/Boss/reward/progression giả, expedition save/main deploy/preview app mới.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1 locked; S1§10 W-I03/05/06 memory-only entry/error/isolation/shell/input flush được khóa P1.
Artifact/task dependencies: CODE-01…06 + approved3targets+ART kit; lock P1/session assignment. World movement không chờ P2 combat runtime; Dash thật chờ P3 action adapter và verify phải ghi NOT CHECKED nếu chưa có.
Input binding: ArenaScene lifecycle, TouchControls.sample/reset, main.ts memory fixture guard, progression current keys audit; branch default phải giữ baseline.
Output: Entry world memory-only theo approved routing (URL parameter cụ thể chốt tại execution card), map definition/session/camera/minimap/environment wired, no production save reads/writes.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Re-audit bootstrap/scene coupling; dùng scene bridge nhỏ, không clone entire ArenaScene/combat engine hoặc refactor main ngoài entry guard.
2. Validate identity/generate/annotate then enter; geometry-only fixture phải nhãn BUDGET_UNANNOTATED nếu chưa actual K-E, không claim complete combat map.
3. Di chuyển real dx/dy→collision/slide; disable/hide legacy attack resources trong world fixture, không giả cooldown/skills/Boss; P3/P6 sở hữu controls tương lai.
4. Route camera/render/fog/gate view từ authoritative session; injected progress/draft/engaged events chỉ scenario fixtures, actual consumer acceptance deferred.
5. Pause/blur/resize/locale/restart/exit cleanup, failure giữ trước entry retry same seed; guard không production profile keys/network/rewards.

Audit source thực tế: main.ts buildTrial/profile/bootstrap; ArenaScene.setPhase/start/resize/shutdown; TouchControls reset/sample; progression SAVE_KEY/PENDING_KEY.
Data/state/input-output/lifecycle: Memory identity/session lifetime; entry create once, retry deterministic, no entry snapshot/profile commit trong fixture. P5 adapter production future không thuộc P1.
Thông số: dẫn S1 §3/5–8/10; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

Approved ENV/CAMERA/MINIMAP targets bắt buộc, world fixture là renderer actual; screenshot không thay user playtest. UI chỉ affordances đã approved cho world scope/K-U.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref versions/approval: DR-ENV-T01 PACK-V1, DR-CAMERA-T01 V7, DR-MINIMAP-T01 PACK-V1 đã duyệt design/visual; exact bindings theo lockrev1. Runtime/production acceptance NONE.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Touch joystick/WASD vào map DR-WORLD-808-G2, đi main/optional/gate không xuyên wall; camera/minimap real state, no legacy attack/draft/deadline side effects.
- [ ] AC2: Pause→resume/blur/rotate/resize/exit/reentry fresh input/no accumulated time/no listener leaks.
- [ ] AC3: Invalid world giữ entry error t(key), retry same identity, default accepted arena/save bytes không đổi.
- [ ] AC4: No CODE before lock P1, no hidden prototype/art production hoặc handoff claim Boss/combat đã đạt.

Verify plan: Typecheck/build + focused entry isolation/lifecycle; browser touch390/keyboard1440 normalworld flow, no writes accepted keys; full camera matrix VERIFY-02.
Evidence cần có: Entry procedure/URL thực/code+spec hashes, storage spies/pre-post digests, screenshots/clip tại evidence/CODE-07.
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
NEXT ACTION: Chỉ khi user gọi next lần sau và selector chọn DR-P1-CODE-07, thực hiện đúng ticket/gates; lượt C10 không chạy child hoặc bước thứ hai.
