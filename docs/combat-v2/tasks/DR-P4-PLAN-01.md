# DR-P4-PLAN-01 — Mở planning roster Boss và trận cuối

Status: DONE · planning  
Kind: DESIGN  
Revision: 1  
Last updated: 2026-11-25  
Source request: người dùng gọi `$dungeon-planning next`, selector chọn `plan_milestone` cho DR-P4.  
Docs read: CURRENT của HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, workflow C10, spec lock index và nguồn P0 §5–6.

## 1. Phạm vi và outcome

Before: DR-P2 rev4 đã được người dùng nghiệm thu. Warden có entry live và đã khóa target riêng. DR-P4 có draft intent cho bốn Boss nhưng thiếu detailed plan.

After: Có [plan và coverage](../../dungeon-redesign/planning/DR-P4_PLAN.md), [K-B rev1 nháp](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md) và DAG có một owner cho từng outcome, đủ để chọn bước design đầu tiên. Lượt này chỉ mở planning, giữ giới hạn R08–R12 và điều khoản đã khóa của P1/P3/P2.

## 2. Binding và approval

Baseline: R01–R12 V1 được duyệt tại [C09](../../dungeon-redesign/DESIGN_CHECKLIST.md), [K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json), [K-A rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json), [K-E rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) và [acceptance P2 rev4](../../dungeon-redesign/evidence/DR-P2-MILESTONE-REVIEW/ACCEPTANCE.json). P2 Warden T01 được dẫn làm baseline đúng phạm vi cũ. Target mới: NONE. Lock P4: NOT LOCKED.

## 3. Evidence và bàn giao

- [x] Audit call site K-W/K-A/K-E và phân ranh K-X/K-U tại plan.
- [x] Spec ghi các điểm còn mở, điều kiện đóng và owner. Tickets có dependency, đầu ra và tiêu chí kiểm.
- [x] Ledger và selector `status` chọn đúng SPEC-01 theo thứ tự P0.
- Technical: PASS cho hồ sơ planning. Runtime, visual và user playtest: NOT CHECKED.

**Bước tiếp theo:** Khi có lượt `next` mới, thực hiện [DR-P4-SPEC-01](../../dungeon-redesign/planning/tickets/DR-P4-SPEC-01.md).
