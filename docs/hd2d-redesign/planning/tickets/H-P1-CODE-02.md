# H-P1-CODE-02 — Cài Three.js & Triển khai ThreeDungeonAdapter, CameraRig, Lighting/Post và 3D Obsidian Environment

Parent milestone: H-P1
Kind: CODE
Status: DONE
Revision: 1
Session assignment: H-P1 spec-implement (sau khi user duyệt khóa H-P1 rev1 ngày 2026-11-29)
Source: H03, H04, H05 + H-P1_THREE_PIPELINE.md rev1
Lock binding: H-P1_LOCK/1
Execution card: NONE

## Intent và scope
IN: Cài `three` + `@types/three`; triển khai `ThreeDungeonAdapter.ts`, `ThreeCameraRig.ts`, `ThreeLightingAndPost.ts`, `ThreeDungeonEnvironment.ts` theo đúng spec đã khóa.
OUT: Actor billboards & combat overlay (làm ở `H-P1-CODE-03`).

## Dependencies và thứ tự
Spec dependencies: `H-P1-SPEC-01`, `H-P1-SPEC-02` (LOCKED).
Artifact/task dependencies: `H-P1-CODE-01`.
Task bị ảnh hưởng phía sau: `H-P1-CODE-03`.

## Acceptance và evidence
- [ ] AC1: Khởi tạo `WebGPURenderer` và fallback an toàn sang `WebGL2` khi thiếu/lỗi WebGPU; ghi nhận `backendLabel` vào `__DR_P6_DEBUG__`.
- [ ] AC2: Phòng dungeon 3D obsidian PBR, tường/trụ vát, cổng 4 trạng thái và vòng tròn nghi lễ emissive render đúng từ `WorldDefinition` với ánh sáng động, bóng đổ mềm, depth fog và HDR Bloom.
- [ ] AC3: `npm run typecheck`, `npm test`, `npm run build` PASS.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: NONE
Technical / visual / user playtest: NOT CHECKED
NEXT ACTION: Chờ khóa H-P1_LOCK và hoàn tất `H-P1-CODE-01`.
