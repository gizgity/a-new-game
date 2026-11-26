# DR-P3-CODE-02 — Resolver dùng chung cho dungeon

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 spec lock rev1
Last updated: 2026-11-20
Source request: “$dungeon-planning next”, ngày 2026-11-20. Selector chọn DR-P3-CODE-02.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, R01–R05/R07–R10, K-W rev2, Actions rev1, Resolution rev1, ticket SPEC-02 và CODE-02.

## 1. One change / Outcome

Trước bước này, clock P3 xuất intent theo tick. Bước này xây dựng resolver K-A để các consumer dùng chung stat/support, thứ tự hit và kill có owner theo một damage batch. CODE-03/04 sở hữu việc nối cast thật và vòng đời field/trụ với clock. CODE-05 sở hữu giao dịch build. AI, reward/refill, HUD và arena mặc định nằm ngoài ticket.

## 2. Design choices

Áp đúng Resolution rev1, dùng base timing từ CODE-01 và world queries K-W. Batch dùng clock 60 Hz và session token chung cho chuột và touch. Consumer cấp hình, target/profile và snapshot cần cho lần phát.

## 3. Reference bindings

Oracle là [Resolution rev1](../../dungeon-redesign/planning/specs/DR-P3_RESOLUTION.md) §1–5 và [Actions rev1](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md). Dùng collider, gate và LOS K-W rev2. Ticket hành vi sử dụng trace số làm evidence.

## 4. Acceptance

- [x] Đủ 72 cặp active/support và ca S01–S07, W01–W05.
- [x] Tường thắng khi hòa, xuyên trước chain, một hit/target/family và echo đúng một lần.
- [x] Batch cùng tick phân xử theo khóa đã duyệt. Hit/kill lặp và cleanup không phát thêm damage/kill, cả hai phía có thể chết trong cùng batch.
- [x] Focused tests, typecheck, build và trace thực.

## 5. Approval gate

Approved for implementation từ [lock DR-P3 rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [approval record](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json), “Duyệt khóa DR-P3 rev1”, ngày 2026-11-20. Dừng nếu phải đổi trị số, thứ tự phân xử hoặc scope đã khóa.

## 6. Implementation

Các file mới gồm `src/game/config/dungeonResolution.ts`, `src/game/dungeon/skillStats.ts`, `hitGeometry.ts`, `damageResolver.ts` và `tests/dungeon-resolver.test.mjs`. Test script biên dịch thêm resolver. Timing giữ cùng kiểu với clock CODE-01. Resolver quản lý Ward theo session. AoE A1/A3 dùng radius đã resolve cho geometry và tầm auto, beam giữ length và phụ giữ tầm đặt gốc.

Implementation commit: local worktree trên `dc16744`, chưa commit. Build/typecheck/focused tests: PASS. Scope audit: PASS. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P3-CODE-02/README.md).

## 7. Review and handoff

Technical: PASS. Visual review: NOT APPLICABLE cho resolver. Hit/effect tích hợp ở CODE-03/04 và user playtest trong VERIFY-01.

NEXT ACTION: Thực hiện DR-P3-CODE-03 ở lượt `$dungeon-planning next` sau.
