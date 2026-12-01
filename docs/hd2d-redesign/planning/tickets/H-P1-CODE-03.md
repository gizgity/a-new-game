# H-P1-CODE-03 — Triển khai ThreeAtlasLoader, ThreeActorLayer (3D Billboards + Shadows) & ThreeCombatOverlay

Parent milestone: H-P1
Kind: CODE
Status: DONE
Revision: 1
Session assignment: H-P1 spec-implement (sau khi user duyệt khóa H-P1 rev1 ngày 2026-11-29)
Source: H03, H05 + H-P1_THREE_PIPELINE.md rev1
Lock binding: H-P1_LOCK/1
Execution card: NONE

## Intent và scope
IN: Triển khai `ThreeAtlasLoader.ts`, `ThreeActorLayer.ts` (Player, Pack, 4 Boss từ atlas sẵn có, `NearestFilter`, `alphaTest`, cast shadow silhouette, fade vật cản) và `ThreeCombatOverlay.ts` (aim cue, telegraphs prepare/imminent/active, skill cues cơ bản, dynamic point lights theo đòn đánh).
OUT: Art pixel mới (`H-P2`), GPU particle shaders nâng cao (`H-P3`).

## Dependencies và thứ tự
Spec dependencies: `H-P1-SPEC-02` (LOCKED).
Artifact/task dependencies: `H-P1-CODE-02`.
Task bị ảnh hưởng phía sau: `H-P1-VERIFY-01`.

## Acceptance và evidence
- [ ] AC1: Player, quái thường và Boss hiển thị đúng hướng/pose theo `WorldSession`/`DungeonP2Run`, đổ bóng thật và nhận ánh sáng động.
- [ ] AC2: Telegraph và skill cues cơ bản đọc rõ trên sàn 3D; giữ nguyên HUD `DungeonExpeditionUi` và input chuột/phím/touch.
- [ ] AC3: `npm run typecheck`, `npm test`, `npm run build` PASS.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: NONE
Technical / visual / user playtest: NOT CHECKED
NEXT ACTION: Chờ khóa H-P1_LOCK và hoàn tất `H-P1-CODE-02`.
