# H-P2-ART-01 — Sản xuất Production PBR Texture Kit cho Environment HD-2D

Parent milestone: H-P2
Kind: ART
Status: DONE
Revision: 1
Session assignment: H-P2 spec-implement (2026-11-30)
Source: H05 + H-P2_ENV_PBR_SPEC.md + H-P2-CONCEPT-01 (APPROVED)
Lock binding: H-P2_LOCK.json rev1 (LOCKED)
Execution card: NONE

## Intent và scope
Vấn đề / before: Chưa có bộ PBR texture pixel-art production trong `public/assets/hd2d/env/`.
Outcome / after: Sản xuất đầy đủ bộ PBR textures (sàn obsidian, tường, trụ, cổng, vòng nghi lễ, đài lửa: `diffuse`/`normal`/`roughness`/`emissive`) khớp 100% concept đã được User Visual Approval và spec `K-A1`, kèm source & provenance tại `docs/hd2d-redesign/art/H-P2-ART-01/`.
IN: `public/assets/hd2d/env/*`, `docs/hd2d-redesign/art/H-P2-ART-01/*`, script build asset nếu cần tại `tools/`.
OUT: Không sửa `public/assets/dungeon/` của Phaser mặc định.

## Dependencies và thứ tự
Spec dependencies: `H-P2_LOCK.json` (`LOCKED`), `H-P2-CONCEPT-01` (`ACCEPTED` bởi user).
Artifact/task dependencies: `H-P2-CONCEPT-01`.
Output artifacts: `public/assets/hd2d/env/*`, `docs/hd2d-redesign/art/H-P2-ART-01/README.md`.
Task bị ảnh hưởng phía sau: `H-P2-CODE-01`.

## Acceptance và evidence
- [x] AC1: Toàn bộ texture đúng kích thước, seamless tiling, `diffuse`/`normal`/`roughness`/`emissive` khớp `H-P2_ENV_PBR_SPEC.md`.
- [x] AC2: Lưu source tách biệt runtime assets, có provenance/hash và đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: Đã sinh đủ 15 runtime PBR PNG tại `public/assets/hd2d/env/` (`2.95 MB < 8 MB`), 3 heightmap sources tại `docs/hd2d-redesign/art/H-P2-ART-01/sources/`, `palette-k-a1.gpl`, `scripts/build-env-pbr.mjs`, `MANIFEST.md` và `README.md`.
Technical / visual / user playtest: Technical Reviewer/QA độc lập **`PASS`** (vòng 1).
NEXT ACTION: Tiến hành `H-P2-CODE-01`.
