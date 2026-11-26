# DR-P2-CODE-03 — Đòn bầy và affix trong cùng batch K-A

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: `$dungeon-planning next`, ngày 2026-11-23.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, P0 §5–6, Plan P2, S2 Encounters/Slice, S3 Resolution và ticket CODE-03.

## 1. Thay đổi và phạm vi

Nối cue và deadline từ CODE-02 vào batch K-A với HP thật. Phân xử đầu vào Player, đòn bầy, tự hủy và kết quả liên hệ từ cùng tick. Entry P2, Boss, tiến độ, bình, draft, renderer và save có ticket riêng.

## 2. Thiết kế và tham chiếu

S2 Encounters rev3 §2–3, Slice rev3 §2.2, K-W rev2, K-A rev1 và R07/R09. Đối chiếu [E02/E05](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-01/README.md). Output chỉ gồm geometry và trạng thái kỹ thuật của cue. Touch và keyboard–mouse cùng dùng kết quả action theo tick.

## 3. Acceptance

- [x] Bốn role, sáu affix và hai passive đúng geometry, ngân sách, pha và modifier đã khóa.
- [x] Commit sau contact `<1` và trước contact `=1`, giữ nguồn/family, Volatile tự hủy có terminal riêng.
- [x] Dash và i-frame kiểm tại contact trước Ward. Tường thắng khi hòa, pause và zone giữ ranh giới K-A/K-W.
- [x] Trace runtime, focused tests, typecheck và build.

## 4. Approval

[DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json), “Duyệt khóa DR-P2 rev1”, ngày 2026-11-23. [Approval record](../../dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json). [CODE-02 DONE](../../dungeon-redesign/planning/tickets/DR-P2-CODE-02.md). Visual review thuộc CODE-08.

## 5. Implementation và bàn giao

`packCombat.ts` nối roster, AI, action clock và resolver. `damageResolver.ts` xử lý ranh giới commit, radius/quạt, lane và protection. `packAi.ts` cấp phòng thủ theo contact và trạng thái cue. Nhánh `codex/dungeon-skill-rework`, nền `dc16744`. Typecheck, build và 403 test PASS. [Báo cáo](../../dungeon-redesign/evidence/DR-P2-CODE-03/README.md) · [Trace theo tick](../../dungeon-redesign/evidence/DR-P2-CODE-03/trace.json).

Technical: PASS. Visual: N/A ở ticket logic. Browser/device playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-04.
