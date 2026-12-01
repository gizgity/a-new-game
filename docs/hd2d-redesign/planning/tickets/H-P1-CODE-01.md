# H-P1-CODE-01 — Tách Render Adapter, PhaserDungeonAdapter & Wiring `?renderer=three`

Parent milestone: H-P1
Kind: CODE
Status: DONE
Revision: 1
Session assignment: H-P1 spec-implement (sau khi user duyệt khóa H-P1 rev1 ngày 2026-11-29)
Source: H01, H02, H04 + H-P1_RENDER_ADAPTER.md rev1
Lock binding: H-P1_LOCK/1
Execution card: NONE

## Intent và scope
IN: Tạo `src/render/types.ts`, `src/render/phaser/PhaserDungeonAdapter.ts`; nối `DungeonRendererAdapter` + `CameraProjection` + query param `?renderer=three` vào `expeditionApp.ts` và `camera.ts`.
OUT: Không sửa logic mô phỏng `WorldSession`/`DungeonP2Run`, không đổi hành vi mặc định khi không có `?renderer=three`.

## Dependencies và thứ tự
Spec dependencies: `H-P1-SPEC-01` (LOCKED).
Task bị ảnh hưởng phía sau: `H-P1-CODE-02`.

## Acceptance và evidence
- [ ] AC1: `npm run typecheck`, `npm test` (246/246), `npm run build` PASS.
- [ ] AC2: Chạy không có query param giữ nguyên 100% Phaser cũ; `?renderer=three` gọi dynamic import tới `ThreeDungeonAdapter`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: NONE
Technical / visual / user playtest: NOT CHECKED
NEXT ACTION: Chờ khóa H-P1_LOCK.
