# DR-P1-CODE-07 — Entry/session bridge cho một world playable

Parent milestone: DR-P1
Kind: CODE
Status: DONE
Revision: 7 · 2026-11-19
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CODE-07.md).
Lock: DR-P1 rev1, user “Duyệt khóa DR-P1 rev1” ngày 2026-11-17. [Ticket planning rev6](./DR-P1-CODE-07_R6_HISTORY.md).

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

- [x] AC1: Touch joystick/WASD vào map DR-WORLD-808-G2, đi main/optional/gate không xuyên wall; camera/minimap real state, no legacy attack/draft/deadline side effects.
- [x] AC2: Pause→resume/blur/rotate/resize/exit/reentry fresh input/no accumulated time/no listener leaks.
- [x] AC3: Invalid world giữ entry error t(key), retry same identity, default accepted arena/save bytes không đổi.
- [x] AC4: No CODE before lock P1, no hidden prototype/art production hoặc handoff claim Boss/combat đã đạt.

Verify plan: Typecheck/build + focused entry isolation/lifecycle; browser touch390/keyboard1440 normalworld flow, no writes accepted keys; full camera matrix VERIFY-02.
Evidence cần có: Entry procedure/URL thực/code+spec hashes, storage spies/pre-post digests, screenshots/clip tại evidence/CODE-07.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Kết quả

Đường vào `?playtest=dungeon-p1` nối Phaser, camera, input, fog và cửa Boss. Chrome headless có trace di chuyển và pause/resume/blur/resize/reset ở 390×844 touch và 1440×1000 keyboard, cùng ba ca cửa dùng progress injected đã ghi nhãn. Seed lỗi và retry giữ nguyên lỗi, không có session active. Không có lệnh đọc/ghi hai khóa save trong fixture. Hỗ trợ SHA-256 khi môi trường HTTP LAN thiếu SubtleCrypto với cùng digest canonical. 311/311 tests, typecheck và build PASS.

[Bằng chứng](../evidence/CODE-07/flows.json). NEXT ACTION: DR-P1-VERIFY-01 — đối chiếu world/queries/lifecycle S1.
