# DR-P5-PLAN-01 — Mở planning Tree, progression và save

Parent milestone: DR-P5
Kind: PLAN
Status: DONE
Revision: 1
Session assignment: `/dungeon-planning next` · 2026-11-28
Source: [DR-P5 plan](../DR-P5_PLAN.md) · [K-X rev1 nháp](../specs/DR-P5_EXPEDITION.md) · [R04/R05/R09/R10/R11](../../REVIEW_V1.md#r04) / [C09](../../DESIGN_CHECKLIST.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P5-PLAN-01.md)

## Phạm vi và kết quả

Một bước `plan_milestone` do selector giao sau khi DR-P4 đã nghiệm thu. Đọc P0 §4–6, draft intent DR-P5, baseline R04/R05/R09–R12 và audit trực tiếp các call site runtime (`progression.ts`, `roster.ts`, `skillStats.ts`, `rewards.ts`, `p2Run.ts`, `encounterProgress.ts`, `bossEntry.ts`, `dungeonResolution.ts`, `entry.ts`, `DungeonP3Panel.ts`, `i18n.ts`). Bàn giao plan chi tiết, K-X nháp rev1, 9 task tickets với DAG không vòng và coverage matrix đầy đủ.

## Acceptance và bằng chứng

- [x] [DR-P5_PLAN.md](../DR-P5_PLAN.md) nối đủ C06–C10, C16–C17, C19–C20, C22–C24, C29 với owner, bằng chứng cần có và gap chặn lock.
- [x] [K-X nháp rev1](../specs/DR-P5_EXPEDITION.md) chỉ rõ ranh giới sở hữu, khoảng trống `bossEntry.ts` (`MODS_UNPROVEN` / `seed 808`), cách ly save legacy và 4 gap `G-P5-01..04`.
- [x] [PROGRESS.json](../PROGRESS.json) đăng ký `requiredSpecs`, `requiredTargets`, 9 ticket và dependencies; selector `next.mjs status` chọn `DR-P5-SPEC-01` là bước kế tiếp.
- Technical: PASS ở mức planning. Runtime / visual / user playtest: NOT CHECKED.

**NEXT ACTION:** `DR-P5-SPEC-01` khi người dùng gọi `/dungeon-planning next`.
