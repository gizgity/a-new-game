# H-P2-ART-02 — Sản xuất Production HD-2D Sprite Atlases (Player + 4 Pack Roles)

Parent milestone: H-P2
Kind: ART
Status: DONE
Revision: 1
Session assignment: H-P2 spec-implement (2026-11-30)
Source: H06 + H-P2_ACTORS_ATLAS_SPEC.md + H-P2-CONCEPT-02 (APPROVED)
Lock binding: H-P2_LOCK.json rev1 (LOCKED)
Execution card: NONE

## Intent và scope
Vấn đề / before: `ThreeActorLayer.ts` đang dùng atlas Phaser cũ (`occult-actors`, `pack-actors-v1`).
Outcome / after: Sản xuất đầy đủ sprite atlas HD-2D đồng style (`~48–64px`, `NearestFilter`, 4 hướng, đầy đủ pose + 17 biến thể Pack + turret) tại `public/assets/hd2d/actors/` kèm `bindings-v1.json` và source/provenance tại `docs/hd2d-redesign/art/H-P2-ART-02/`.
IN: `public/assets/hd2d/actors/player-hd2d.{png,json}`, `public/assets/hd2d/actors/pack-actors-hd2d.{png,json}`, `docs/hd2d-redesign/art/H-P2-ART-02/*`.
OUT: Không sửa `public/assets/actors/occult-actors.*` hoặc `public/assets/dungeon/p2/pack-actors-v1.*` của Phaser mặc định; chưa làm 4 Boss (`H-P4`).

## Dependencies và thứ tự
Spec dependencies: `H-P2_LOCK.json` (`LOCKED`), `H-P2-CONCEPT-02` (`ACCEPTED` bởi user).
Artifact/task dependencies: `H-P2-CONCEPT-02`.
Output artifacts: `public/assets/hd2d/actors/player-hd2d.png`, `public/assets/hd2d/actors/player-hd2d.json`, `public/assets/hd2d/actors/pack-actors-hd2d.png`, `public/assets/hd2d/actors/pack-actors-hd2d.json`, `docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json`.
Task bị ảnh hưởng phía sau: `H-P2-CODE-02`.

## Acceptance và evidence
- [x] AC1: Đầy đủ frame names khớp 100% `H-P2_ACTORS_ATLAS_SPEC.md`, alpha sạch không viền rác, không bake shadow/VFX, đúng pivot.
- [x] AC2: Lưu source tách biệt runtime assets, có provenance/hash và đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: Đã đóng gói `public/assets/hd2d/actors/player-hd2d.{png,json}` (`768×480`, 92 frames, `1.41 MB`) & `pack-actors-hd2d.{png,json}` (`2048×1344`, 500 frames, `10.50 MB`, tổng `11.91 MB < 12 MB`, `0` pixel bán trong suốt), kèm `docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json`, `MANIFEST.md`, `sources/preview-sheet.png` và `scripts/build-actors-hd2d.mjs`.
Technical / visual / user playtest: Technical Reviewer/QA độc lập **`PASS`** (vòng 1).
NEXT ACTION: Tiến hành `H-P2-CODE-02` sau khi `H-P2-CODE-01` đạt QA `PASS`.
