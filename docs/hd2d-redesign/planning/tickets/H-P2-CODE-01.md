# H-P2-CODE-01 — Tích hợp Environment PBR Kit & Đài lửa vào ThreeDungeonEnvironment

Parent milestone: H-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: H-P2 spec-implement (2026-11-30)
Source: H05 + H-P2_ENV_PBR_SPEC.md + H-P2-ART-01
Lock binding: H-P2_LOCK.json rev1 (LOCKED)
Execution card: NONE

## Intent và scope
Vấn đề / before: `ThreeDungeonEnvironment.ts` đang sinh texture obsidian procedural Voronoi 256px và vòng nghi lễ bằng canvas.
Outcome / after: Nạp bất đồng bộ bộ PBR textures HD-2D (`diffuse`/`normal`/`roughness`/`emissive`) từ `public/assets/hd2d/env/` vào sàn/tường/trụ/cổng/vòng nghi lễ, thêm prop đài lửa 3D tại các `RoomLightAnchor`, giữ fallback procedural an toàn khi load lỗi, dọn sạch VRAM khi `dispose()`.
IN: `src/render/three/ThreeDungeonEnvironment.ts`, `src/render/three/ThreeDungeonAdapter.ts`, helper loader mới nếu cần trong `src/render/three/`.
OUT: Không sửa logic simulation `src/game/dungeon/`, không sửa Phaser adapter/views.

## Dependencies và thứ tự
Spec dependencies: `H-P2_LOCK.json` (`LOCKED`), `H-P2_ENV_PBR_SPEC.md`.
Artifact/task dependencies: `H-P2-ART-01`.
Output artifacts: Code integration + unit tests.
Task bị ảnh hưởng phía sau: `H-P2-CODE-02`, `H-P2-VERIFY-01`.

## Acceptance và evidence
- [x] AC1: Nạp đầy đủ PBR maps (`SRGBColorSpace` cho diffuse/emissive, `NoColorSpace` cho normal/roughness), giữ nguyên tường Nam cutaway và 4 trạng thái cổng.
- [x] AC2: Fallback an toàn khi abort/lỗi mạng; `dispose()` giải phóng 100% texture/material/geometry.
- [x] AC3: `npm run typecheck`, `npm test`, `npm run build` PASS; đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: `src/render/three/ThreeEnvironmentAssets.ts`, `src/render/three/ThreeDungeonEnvironment.ts`, `src/render/three/ThreeDungeonAdapter.ts`, `package.json`, `tests/hd2d-env-pbr.test.mjs`.
Technical / visual / user playtest: `typecheck` PASS, `npm test` (`254/254`) PASS, `npm run build` PASS, Reviewer/QA độc lập **`PASS`** (vòng 1).
NEXT ACTION: Tiến hành `H-P2-CODE-02`.
