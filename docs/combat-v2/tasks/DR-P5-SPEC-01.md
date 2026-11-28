# Task Card A-H2 — DR-P5-SPEC-01

- **Task ID:** `DR-P5-SPEC-01`
- **Parent milestone:** `DR-P5` (Tree, progression và save)
- **Revision:** 1 · 2026-11-28
- **Status:** DONE (design-only)
- **Authorization:** User `/dungeon-planning next` (2026-11-28).

## Scope / Anti-scope

- **IN:** chốt thiết kế kỹ thuật cho K-X §2–3 (DAG 9 nấc phẳng, RNG streams, gán Boss 3 màu không lặp cạnh kề, roll/phân số/lọc 22 modifier, preview delta `+0`, mở rộng hợp đồng `checkBossEntry` cho multi-seed K-W v3 + resolved modifiers) và chạy probe tĩnh 1.000 seed (Ascension 0–4).
- **OUT:** chưa sửa code production (`src/`), chưa thực hiện `SPEC-02` (profile/persistence/meta), chưa thực hiện `CONCEPT-01` (mockup UI), chưa khóa lock DR-P5.

## Evidence và kết quả

- Spec cập nhật: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md` (rev2, §2–3)
- Báo cáo probe tĩnh 1.000 seed: `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-01/README.md` (0 dead-end, 0 orphan, 0 crossing, `maxInDegNormal = 2`, 0 lặp Boss kề, 0 mod invalid, 0 forbidden triple, 109 lần lọc `+0`, 31 lần chặn triple, 27 ca preview `+0`).
- **Technical (design probe):** PASS.
- **Visual / User playtest:** N/A (design-only).
