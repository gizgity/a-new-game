# DR-P4-CODE-06 — Nối roster vào entry chơi DR-P4

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 (K-B rev7)
Last updated: 2026-11-27
Related phase: DR-P4 · sau CODE-04; previous task: DR-P4-CODE-04
Source request: `/dungeon-planning next` → DR-P4-CODE-06, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, HANDOFF, ticket [CODE-06](../../dungeon-redesign/planning/tickets/DR-P4-CODE-06.md), [K-B rev7](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md) §4.3, source p2Run/encounterProgress/packCombat/bossProfile, fixture host.

## 1. One change / Outcome
Before: `playtest=dungeon-p2` chỉ chơi Warden; không có payload K-X, Final depth lỗi `invalid-boss-reward`.
After: `playtest=dungeon-p4` chọn profile theo ca chẩn đoán, kiểm payload K-X v1 trước khi nhận cảnh, chạy input/cast/damage/terminal thật; normal reward một lần, final terminal không draft, defeat không reward.
Scope IN: `bossEntry.ts`, `p2Run.ts`, `encounterProgress.ts`, `entry.ts`, fixture host, i18n, test, hồ sơ. Scope OUT: save/tree/bank/điểm meta (K-X/P5), cue/VFX/sprite (CODE-05/ART), balance, arena/`dungeon-p2` mặc định.

## 2. Design choices
Baseline: K-B rev7 §4.3. Proposed change: ca nhảy depth/previous/progress là chẩn đoán, luôn hiện nhãn `injected`. Supersedes: NONE. Unknown: modifier đã resolve chưa có witness → `UNVERIFIED`, không đoán PASS.

## 3. Reference bindings
Không có visual. K-B rev7 §4.3; vector SPEC-03.

## 4. Acceptance
- [~] AC1 Archer/Binder vào nhịp đầu; ca dụ đinh/lao trượt/Giáng ấn và reset khi còn đinh: chưa có trace riêng (→ VERIFY-01).
- [~] AC2 Bốn profile qua gate + batch thật (test); pause/reset/touch/keyboard-mouse chưa kiểm riêng; không ghi profile.
- [x] AC3 Normal reward claim một lần, final terminal, defeat, stale retry, chạy bằng test; không đổi code path `dungeon-p2` (profile mặc định `warden`).
- [x] AC4 Typecheck/build, 466/466 test PASS; đường chạy + nhãn injected ghi ở [README](../../dungeon-redesign/evidence/DR-P4-CODE-06/README.md).

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (lock rev1). STOP if: replay Warden/Archer/Binder/Regent lệch.

## 6. Implementation
Prompt ID: `/dungeon-planning next`. Commit: NONE. Build/typecheck/test: PASS. Evidence: [README](../../dungeon-redesign/evidence/DR-P4-CODE-06/README.md).

## 7. Review and handoff
Technical: PASS (logic/lifecycle/admission; hai [~]). Visual: N/A. Playtest: NOT CHECKED.
NEXT ACTION: `/dungeon-planning next` → bước hợp lệ kế (CODE-05 chờ ART-01/02/03).
