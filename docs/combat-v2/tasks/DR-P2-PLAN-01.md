# DR-P2-PLAN-01 — Mở planning DR-P2

Status: DONE · PLANNING ONLY
Kind: DESIGN
Revision: 1
Owner approval: Giao mở một bước planning qua selector; chưa duyệt thiết kế chi tiết.
Last updated: 2026-11-22
Related phase: Dungeon Rework P2; previous milestone DR-P3 đã nghiệm thu.
Source request: “$dungeon-planning nexr”, 2026-11-22, hội thoại hiện tại, hiểu là next.
Docs read: AGENTS, HANDOFF CURRENT, WORKFLOW, SPEC_LOCK, P0 §5–6, Design Harness/HARNESS, MASTER_PLAN, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, R01/R06–R12 và source liên quan.

## 1. Outcome và boundaries

Trước lượt này DR-P2 có draft intent và chưa có detailed plan. Sau lượt này có [plan rev1](../../dungeon-redesign/planning/DR-P2_PLAN.md) gồm scope, audit source, DAG, ma trận kiểm và hai bản nháp S2. K-W rev2 và K-A rev1 là input đã duyệt. Lượt này chỉ làm tài liệu và ledger; code, arts, tuning, deployment, các milestone sau và user approval thuộc bước khác.

## 2. Baseline, đề xuất và references

Kế thừa [K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json) và [K-A rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json). [S2 Encounters](../../dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) đề xuất cách đóng K-E; [S2 Slice](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md) đề xuất Chain Warden và bộ ca A1+A5/A2+A7. Chưa có target P2. Baseline visual dùng Q7C và P1/P3 đã duyệt trong ticket concept; không suy timing/damage từ pose. Platform: portrait/landscape touch và desktop với ma trận R12. Supersedes: NONE.

## 3. Approval và kiểm

- [x] Ghi owner/spec/evidence cho core packs, flask, progress/gate, Boss/adds và safe reward, theo đúng thứ tự P0 đã duyệt.
- [x] Đối chiếu APIs hiện có, chỉ rõ gameplay nào là fixture và gap nào cần spec.
- [x] Kiểm file/DAG và selector vào SPEC-01 trước các bước lock.

Approval status: Giao task planning theo next. Spec/target revisions và approval P2: NONE. Dừng nếu đi tới production mà thiếu lock hoặc exact approved target. Technical PASS cho hồ sơ; build/typecheck/playtest/visual NOT CHECKED vì lượt docs. Không commit/deploy. [Ticket và kết quả](../../dungeon-redesign/planning/tickets/DR-P2-PLAN-01.md).

NEXT ACTION: Hoàn thiện DR-P2-SPEC-01 khi được giao lượt next sau.
