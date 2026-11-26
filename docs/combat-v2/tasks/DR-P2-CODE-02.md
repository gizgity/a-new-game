# DR-P2-CODE-02 — Aggro, đường đi và lượt windup của bầy

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: “next”, ngày 2026-11-23, tiếp tục `$dungeon-planning next`.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, P0 §5–6, Plan P2, S2 và ticket CODE-02.

## 1. One change / Outcome

Nối roster sống từ CODE-01 vào AI 60 Hz. Bầy tỉnh theo LOS/hit, chia sẻ alert, truy đuổi theo mask K-W, vào hàng chờ windup và tự quay về spawn khi đủ leash. CODE-03 sở hữu hit/guard, phát đòn, điểm phân xử trong batch và kết liễu Volatile. Entry P2 và renderer có ticket riêng.

## 2. Design choices

Áp dụng S2 Encounters rev3 §2 và E01–E02, K-W rev2, K-A rev1 và chu kỳ role R07. Cùng đầu vào theo tick cho touch và keyboard–mouse. Đường đi dùng radius thật, lấy mẫu vị trí đầu tick và dùng mask của phiên.

## 3. Reference bindings

[Vector SPEC-01](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-01/README.md) và [K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json) là đối chiếu kỹ thuật. Target hình thuộc CODE-08.

## 4. Acceptance

- [x] Alert LOS/hit và relay một bước, cùng zone, ổn định theo pack/spawn ID.
- [x] Navigation, Archer, tách thân, đổi mask và leash không teleport, giữ HP và deadline.
- [x] Dùng chung 6/4/2 slot, giữ ưu tiên tick/spawn, khóa pose và trả slot đúng nhịp.
- [x] Trace E01–E02, tải ngoài camera, typecheck/build và focused tests.

## 5. Approval gate

[DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json). “Duyệt khóa DR-P2 rev1”, ngày 2026-11-23. [Approval record](../../dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json). Binding S2 Encounters rev3, K-W rev2, K-A rev1; dependency [CODE-01 DONE](../../dungeon-redesign/planning/tickets/DR-P2-CODE-01.md).

## 6. Implementation

`packAi.ts` điều phối trạng thái theo tick. `packNavigation.ts` tìm và cache đường, query cùng radius và tách thân. `packAttacks.ts` kiểm offer, chụp geometry và deadline. `dungeonEncounters.ts` giữ bảng AI và `dungeonResolution.ts`/`skillStats.ts` resolve D05. CODE-03 nhận cue/commit qua API tick và contact. Working tree `codex/dungeon-skill-rework`, nền `dc16744`. Typecheck/build/focused tests và scope audit PASS. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-02/README.md).

## 7. Review and handoff

Technical: PASS. Visual: N/A. User playtest milestone: VERIFY-01. Hostile contact và kiểm batch thuộc CODE-03.

NEXT ACTION: Thực hiện DR-P2-CODE-03 ở lượt `$dungeon-planning next` sau.
