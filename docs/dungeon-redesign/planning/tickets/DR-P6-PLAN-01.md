# DR-P6-PLAN-01 — Mở planning Trải nghiệm full-run và nghiệm thu

Parent milestone: DR-P6
Kind: PLAN
Status: DONE
Revision: 1
dependsOn: NONE
Session assignment: `/feature-planning next` · 2026-11-28
Source: [DR-P6 plan](../DR-P6_PLAN.md) · [K-U rev1 nháp](../specs/DR-P6_EXPERIENCE.md) · [R10/R11/R12](../../REVIEW_V1.md#r10) / [C09](../../DESIGN_CHECKLIST.md#c09--duyệt12mục-và-bổ-sung-planningspec-lock-2026-11-14).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P6-PLAN-01.md)

## Phạm vi và kết quả

Một bước `plan_milestone` lập hồ sơ planning cho milestone cuối cùng **DR-P6 — Trải nghiệm full-run và nghiệm thu** sau khi DR-P5 đã nghiệm thu (`ACCEPTED`). Đọc P0 §4–6, draft intent DR-P6, baseline R10–R12, kết quả [DR-P5-VERIFY-01](../../evidence/DR-P5-VERIFY-01/README.md) và audit trực tiếp các call site runtime (`entry.ts`, `AdaptiveMusic.ts`, `p2Audio.ts`, `expeditionProfile.ts`, `DungeonExpeditionUi.ts`, `dungeonExpeditionFixture.ts`, `DungeonP3Panel.ts`, `Tutorial.ts`, `camera.ts`, `i18n.ts`). Bàn giao plan chi tiết, K-U nháp rev1, 8 task tickets với DAG không vòng và coverage matrix đầy đủ cho **C02, C13, C21, C24 (settings), C25, C26, C29 (UI Settings/Tutorial/Pause), C30, C31, C32**.

## Dependencies và thứ tự

- **dependsOn:** `NONE`
- **Task bị ảnh hưởng phía sau:** `DR-P6-SPEC-01`, `DR-P6-SPEC-02`

## Acceptance và bằng chứng

- [x] [DR-P6_PLAN.md](../DR-P6_PLAN.md) nối đủ C02, C13, C21, C24 (settings), C25, C26, C29 (UI Settings/Tutorial/Pause), C30, C31, C32 cùng ghi nhận sửa badge `MỞ` 320px từ DR-P5-VERIFY-01, với owner, bằng chứng cần có và gap chặn lock.
- [x] [K-U nháp rev1](../specs/DR-P6_EXPERIENCE.md) chỉ rõ ranh giới sở hữu với K-W/K-A/K-E/K-B/K-X, khoảng trống Audio/Tutorial/Settings/Lifecycle/Crowd-Perf/6-Viewport và 5 gap `G-P6-01..05`.
- [x] Đủ 8 task tickets (`PLAN-01`, `SPEC-01..02`, `CONCEPT-01`, `CODE-01..03`, `VERIFY-01`) với DAG không vòng, không tự đổi `PROGRESS.json` / `HANDOFF.md` / `SPEC_LOCK.md` hay `src/`.
- Technical: PASS ở mức planning. Runtime / visual / user playtest: NOT CHECKED.

**NEXT ACTION:** Cập nhật ledger `PROGRESS.json` và chuyển sang `DR-P6-SPEC-01` / `DR-P6-SPEC-02` khi Orchestrator điều phối lượt tiếp theo.
