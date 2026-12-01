# H-P1-SPEC-01 — Đặc tả Render Adapter, Coordinate Mapping & Camera Projection (`K-R1`, `K-R2`)

Parent milestone: H-P1
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: H-P1 spec-plan (sau khi user duyệt P0 ngày 2026-11-29)
Source: H01, H02, H04 + P0_PLAN.md rev1
Lock binding: NOT_LOCKED
Execution card: NONE

## Intent và scope
Vấn đề / before: `expeditionApp.ts` khởi tạo trực tiếp `Phaser.Game`, `DungeonView`, `DungeonEnvironment`, `DungeonSkillView`, `DungeonP2View`; `WorldCamera` và `DungeonActionControls` giả định phép chiếu orthographic `q = 0.75`.
Outcome / after: Đặc tả đầy đủ interface `DungeonRendererAdapter`, `DungeonRenderFrame`, `CameraProjection`, cách wiring `?renderer=three` (dynamic import), bọc `PhaserDungeonAdapter` và phép chiếu Perspective raycast `Y=0` không phá vỡ 246 unit tests.
IN: `src/render/types.ts`, `src/render/phaser/PhaserDungeonAdapter.ts`, điểm nối tại `expeditionApp.ts`, `camera.ts`, `DungeonActionControls.ts`.
OUT: Chi tiết shader/Three.js scene graph (nằm ở `H-P1-SPEC-02`), thay artwork, thay gameplay.

## Dependencies và thứ tự
Spec dependencies: `BASELINE.md` (APPROVED), `P0_PLAN.md` rev1 (APPROVED).
Artifact/task dependencies: NONE.
Output artifacts: `docs/hd2d-redesign/planning/specs/H-P1_RENDER_ADAPTER.md`.
Task bị ảnh hưởng phía sau: `H-P1-SPEC-02`, `H-P1-CODE-01`.

## Acceptance và evidence
- [ ] AC1: Định nghĩa đầy đủ TypeScript contracts cho `DungeonRendererAdapter`, `DungeonRenderFrame`, `CameraProjection` khớp 100% chữ ký thực tế của `expeditionApp.ts`, `WorldSession`, `DungeonP2Run`, `DungeonSkillFrame`.
- [ ] AC2: Nêu rõ cơ chế chọn `?renderer=three` với dynamic import để bundle mặc định giữ nguyên hành vi Phaser.
- [ ] AC3: Quy định rõ phép đổi tọa độ `2D sim -> 3D world` (`SCALE = 1 / CELL`) và công thức `screenToWorld` (raycast `Y=0`) / `worldToScreen` tương thích `DungeonActionControls` và `DungeonP3Hud`.
- [ ] AC4: Không có Blocking TBD; đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: NONE
Technical / visual / user playtest: NOT CHECKED
NEXT ACTION: Giao Coder subagent soạn `docs/hd2d-redesign/planning/specs/H-P1_RENDER_ADAPTER.md` và Reviewer/QA duyệt.
