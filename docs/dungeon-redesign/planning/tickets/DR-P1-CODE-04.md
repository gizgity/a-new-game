# DR-P1-CODE-04 — Exploration và cửa Boss theo state world

Parent milestone: DR-P1
Kind: CODE
Status: DONE
Revision: 7 · 2026-11-18
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CODE-04.md).
Lock: DR-P1 rev1, user “Duyệt khóa DR-P1 rev1” ngày 2026-11-17. [Ticket planning rev6](./DR-P1-CODE-04_R6_HISTORY.md).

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

- [x] AC1: Boss discovered-before-unlock và unlocked-before-discover cho flags đúng, unknown không marker leaked.
- [x] AC2: Pending/dead/wrong identity/duplicate accept denied, state không jump/Player không teleport.
- [x] AC3: Pause/transform không reveal, reload entry same map+fog reset theo K-X, không storage write trong reducer.
- [x] AC4: Engaged mask blocks both directions, clear không tự reward hoặc reopen farm.

Verify plan: Typecheck/build + focused transition/invalidation tests; actual combat boundary sau P2/P4 separately.
Evidence cần có: Event traces pre/post/identity/reasons+injection labels tại evidence/CODE-04.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Kết quả execution

WorldSession quản lý fog, discovery, sequence/token, progress sau batch, một request khi qua cửa và kiểm lại state lúc accept. Tests và trace dùng commands injected. 310/310 tests, typecheck và build PASS. Combat/save thuộc consumer.

[Bằng chứng](../evidence/CODE-04/session.json). NEXT ACTION: DR-P1-CODE-05 — minimap thụ động.
