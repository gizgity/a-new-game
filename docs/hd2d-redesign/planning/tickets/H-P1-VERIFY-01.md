# H-P1-VERIFY-01 — Kiểm chứng kỹ thuật, Unit Tests Projection/Fallback & Bàn giao Playtest H-P1

Parent milestone: H-P1
Kind: VERIFY
Status: DONE
Revision: 1
Session assignment: H-P1 spec-implement (sau khi user duyệt khóa H-P1 rev1 ngày 2026-11-29)
Source: H01–H05 + H-P1_PLAN.md rev1
Lock binding: H-P1_LOCK/1
Execution card: NONE

## Intent và scope
IN: Viết focused unit tests cho `ThreeCameraRig` (`screenToWorld`/`worldToScreen` roundtrip) và renderer selection; chạy `npm run typecheck`, `npm test`, `npm run build`; chụp/kiểm chứng so sánh trực tiếp Phaser mặc định vs `?renderer=three`; chuẩn bị báo cáo bàn giao playtest `H-P1`.
OUT: Không tự cấp User Playtest Acceptance.

## Dependencies và thứ tự
Artifact/task dependencies: `H-P1-CODE-03`.

## Acceptance và evidence
- [ ] AC1: `npm run typecheck`, `npm test` (246+ tests + focused tests mới), `npm run build` đều PASS.
- [ ] AC2: Cung cấp hướng dẫn so sánh trực tiếp Phaser cũ vs `?renderer=three`, checklist kiểm 60 FPS / fallback WebGL2 / chuột-phím & mobile touch.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: NONE
Technical / visual / user playtest: NOT CHECKED
NEXT ACTION: Chờ hoàn tất `H-P1-CODE-03`.
