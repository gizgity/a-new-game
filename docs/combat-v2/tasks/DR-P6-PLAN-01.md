# Task Card A-H2 — DR-P6-PLAN-01

- **Task ID:** `DR-P6-PLAN-01`
- **Parent milestone:** `DR-P6` (Trải nghiệm full-run và nghiệm thu)
- **Revision:** 1 · 2026-11-28
- **Status:** DONE (planning-only)
- **Authorization:** User `/feature-planning next` (2026-11-28), theo thứ tự P0 đã duyệt (`P1 → P3 → P2 → P4 → P5 → P6`) sau khi DR-P5 đạt `ACCEPTED — USER PLAYTEST APPROVAL`.

## Scope / Anti-scope

- **IN:** đọc draft intent DR-P6, P0 §4–6, baseline R10–R12, kết quả `DR-P5-VERIFY-01`; đối chiếu kết quả audit source code thực tế (`src/entry.ts`, `src/main.ts`, `src/game/AdaptiveMusic.ts`, `public/assets/music/`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/ui/DungeonP3Panel.ts`, `src/game/Tutorial.ts`, `src/game/dungeon/camera.ts`, `src/i18n.ts`); soạn `DR-P6_PLAN.md`, bản nháp `specs/DR-P6_EXPERIENCE.md` (K-U rev1), và 8 task tickets (`PLAN-01`, `SPEC-01..02`, `CONCEPT-01`, `CODE-01..03`, `VERIFY-01`) với DAG không vòng và coverage đủ C02, C13, C21, C24 (settings), C25, C26, C29 (UI Settings/Tutorial/Pause), C30, C31, C32.
- **OUT:** không sửa `PROGRESS.json`, `HANDOFF.md`, `SPEC_LOCK.md`; không thực hiện `SPEC-01`/`SPEC-02`/`CONCEPT-01`; không sinh ảnh; không sửa code/asset/test game `src/`; không tạo lock manifest; không chạm save Arena production; không push/deploy.

## Evidence và kết quả

- Kế hoạch chi tiết: `docs/dungeon-redesign/planning/DR-P6_PLAN.md`
- Spec nháp K-U: `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`
- 8 task tickets: `docs/dungeon-redesign/planning/tickets/DR-P6-{PLAN-01,SPEC-01,SPEC-02,CONCEPT-01,CODE-01,CODE-02,CODE-03,VERIFY-01}.md` (DAG không vòng, coverage đủ các mục P0 thuộc DR-P6 + ghi nhận sửa badge `MỞ` 320px từ DR-P5-VERIFY-01).
- **Technical (planning):** PASS (đối chiếu cấu trúc và kiểm tra toàn bộ link nội bộ Markdown bằng script node).
- **Visual / User playtest:** N/A (planning-only).
