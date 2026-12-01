# H-P2-CODE-02 — Tích hợp Core Actors HD-2D Atlas, Silhouette Depth Shadow & Smooth Fade

Parent milestone: H-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: H-P2 spec-implement (2026-11-30)
Source: H06 + H-P2_ACTORS_ATLAS_SPEC.md + H-P2-ART-02
Lock binding: H-P2_LOCK.json rev1 (LOCKED)
Execution card: NONE

## Intent và scope
Vấn đề / before: `ThreeAtlasLoader.ts` & `ThreeActorLayer.ts` đang dùng atlas cũ, bóng đổ silhouette chỉ bật trên WebGL2, và occlusion fade nhảy cứng 2 mức.
Outcome / after: Nạp và render atlas HD-2D mới cho Player (cùng turret) và 4 Pack roles (17 biến thể), hỗ trợ bóng đổ silhouette chuẩn trên cả `WebGPU` và `WebGL2`, và nội suy alpha fade mượt khi vật cản/quái che Player mà không cấp phát object trong hot path.
IN: `src/render/three/ThreeAtlasLoader.ts`, `src/render/three/ThreeActorLayer.ts`, focused tests trong `tests/`.
OUT: Không sửa logic simulation, không đổi 4 Boss (`H-P4`), không sửa Phaser mặc định.

## Dependencies và thứ tự
Spec dependencies: `H-P2_LOCK.json` (`LOCKED`), `H-P2_ACTORS_ATLAS_SPEC.md`.
Artifact/task dependencies: `H-P2-ART-02`, `H-P2-CODE-01`.
Output artifacts: Code integration + unit tests.
Task bị ảnh hưởng phía sau: `H-P2-VERIFY-01`.

## Acceptance và evidence
- [x] AC1: Player và toàn bộ 17 biến thể Pack render đúng hướng/pose/pivot từ atlas HD-2D mới; giữ nguyên 4 Boss chạy bình thường.
- [x] AC2: Silhouette shadow hoạt động chuẩn trên cả `WebGPU` và `WebGL2`; smooth occlusion fade mượt không giật và zero-allocation trên hot path.
- [x] AC3: `npm run typecheck`, `npm test`, `npm run build` PASS; đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: `src/render/three/ThreeAtlasLoader.ts`, `src/render/three/ThreeActorLayer.ts`, `src/render/three/ThreeDungeonAdapter.ts`, `package.json`, `tests/hd2d-actors-atlas.test.mjs`.
Technical / visual / user playtest: `typecheck` PASS, `npm test` (`261/261`) PASS, `npm run build` PASS, Reviewer/QA độc lập **`PASS`** (vòng 1).
NEXT ACTION: Tiến hành `H-P2-VERIFY-01`.
