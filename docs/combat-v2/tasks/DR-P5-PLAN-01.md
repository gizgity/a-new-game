# Task Card A-H2 — DR-P5-PLAN-01

- **Task ID:** `DR-P5-PLAN-01`
- **Parent milestone:** `DR-P5` (Tree, progression và save)
- **Revision:** 1 · 2026-11-28
- **Status:** DONE (planning-only)
- **Authorization:** User `/dungeon-planning next` (2026-11-28), theo thứ tự P0 đã duyệt (`P1 → P3 → P2 → P4 → P5 → P6`) sau khi DR-P4 đạt `ACCEPTED — USER PLAYTEST APPROVAL`.

## Scope / Anti-scope

- **IN:** đọc draft intent DR-P5, P0 §4–6, baseline R04/R05/R09/R10/R11/R12; audit source code thực tế (`progression.ts`, `roster.ts`, `skillStats.ts`, `rewards.ts`, `p2Run.ts`, `encounterProgress.ts`, `bossEntry.ts`, `dungeonResolution.ts`, `entry.ts`, `DungeonP3Panel.ts`, `i18n.ts`); soạn `DR-P5_PLAN.md`, bản nháp `specs/DR-P5_EXPEDITION.md` (K-X rev1), 9 task tickets (PLAN-01, SPEC-01..02, CONCEPT-01, CODE-01..04, VERIFY-01); đăng ký vào `PROGRESS.json` và kiểm chứng bằng `next.mjs status`.
- **OUT:** không thực hiện SPEC-01/SPEC-02/CONCEPT-01, không sinh ảnh, không sửa code/asset/test game, không tạo lock manifest, không sửa save production, không push/deploy.

## Evidence và kết quả

- Kế hoạch chi tiết: `docs/dungeon-redesign/planning/DR-P5_PLAN.md`
- Spec nháp K-X: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`
- 9 tickets đăng ký trong `docs/dungeon-redesign/planning/PROGRESS.json` (DAG không vòng, coverage đủ C06–C10, C16–C17, C19–C20, C22–C24, C29).
- **Technical (planning):** PASS (xác minh bằng `node docs/dungeon-redesign/planning/next.mjs status`).
- **Visual / User playtest:** N/A (planning-only).
