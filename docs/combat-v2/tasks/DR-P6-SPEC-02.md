# Task Card A-H2 — DR-P6-SPEC-02

- **Task ID:** `DR-P6-SPEC-02`
- **Parent milestone:** `DR-P6` (Trải nghiệm full-run và nghiệm thu)
- **Revision:** 1 · 2026-11-28
- **Status:** DONE (design-only)
- **Authorization:** `/feature-planning next` (2026-11-28).

## Scope / Anti-scope

- **IN:** hoàn thiện K-U rev3 §5–6 (đóng `G-P6-04` và `G-P6-05`): ma trận 6 viewport (`320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000`, `1920×1080`) + 4 góc + resize + `44×44 CSS px` + safe area + camera `≥ 16D`; protocol đo input (`≤ 2` tick / `33,3 ms` và `p95 ≤ 80 ms` qua `performance.now()`) + parity touch/desktop; protocol benchmark `60 s` cho crowd `30–60 / 80 / 120` quái (`avg ≥ 55 FPS`, `p95 ≤ 25 ms`) + thang xám + audit hot path & quy chuẩn bit-identical cho `CODE-03`; phân tách 2 tầng thiết bị đại diện & ranh giới `NOT CHECKED`; ma trận full-run 9 node (`FR-01..FR-09`); 3 kịch bản quan sát C21 power feel (`C21-A/B/C`); chiến lược định tuyến `?playtest=dungeon-p6` bảo vệ `src/main.ts` và save Arena (`cursebreak.save.v1`/`pending.v2`); tách biệt 3 lớp nghiệm thu C32; hồ sơ `V-01..V-12`.
- **OUT:** chưa sửa code runtime (`src/`), chưa thiết kế mockup UI (`DR-P6-CONCEPT-01`), chưa chạy đo live Chrome/headless (`DR-P6-VERIFY-01`), chưa đổi balance R01–R09 hay entry mặc định `src/main.ts`, chưa khóa lock `DR-P6`.

## Evidence và kết quả

- Spec cập nhật: [K-U rev3 §5–6](../../dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md)
- Ticket nguồn: [DR-P6-SPEC-02 Ticket](../../dungeon-redesign/planning/tickets/DR-P6-SPEC-02.md)
- Hồ sơ audit & 12 kịch bản kiểm chứng: [DR-P6-SPEC-02 Evidence](../../dungeon-redesign/planning/evidence/DR-P6-SPEC-02/README.md) (`V-01..V-12`).
- **Technical (design spec):** PASS.
- **Visual / User playtest:** N/A (design-only; mockup thuộc `DR-P6-CONCEPT-01`, đo đạc thực tế và bàn giao playtest thuộc `DR-P6-VERIFY-01`).
