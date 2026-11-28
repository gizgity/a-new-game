# Task Card A-H2 — DR-P5-SPEC-02

- **Task ID:** `DR-P5-SPEC-02`
- **Parent milestone:** `DR-P5` (Tree, progression và save)
- **Revision:** 1 · 2026-11-28
- **Status:** DONE (design-only)
- **Authorization:** User `/dungeon-planning next` (2026-11-28).

## Scope / Anti-scope

- **IN:** chốt thiết kế K-X rev3 §4–5 (9 unlock / 365 điểm, bảng điểm A0–A4 số nguyên chính xác `108/128/144/161/175`, điều kiện mở Ascension 0–4, schema `DungeonProfileV1`, namespace tách biệt save production, state machine 12 trạng thái + ma trận Reload, atomic single-key write, storage-fail retry, corrupt backup & reset UX, settings defaults R10) và bộ 15 vector kiểm chứng `X-01..X-15`.
- **OUT:** chưa sửa code production (`src/`), chưa thiết kế mockup UI (`CONCEPT-01`), chưa khóa lock DR-P5.

## Evidence và kết quả

- Spec cập nhật: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md` (rev3, §4–5)
- Bộ vector tĩnh & xác minh toán học R04: `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-02/README.md` (`X-01..X-15`, bảng điểm A0–A4 khớp 100%).
- **Technical (design spec):** PASS.
- **Visual / User playtest:** N/A (design-only).
