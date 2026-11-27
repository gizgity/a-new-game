# DR-P4-CODE-01 — Mở admission profile Boss, giữ Warden tương đương

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 (K-B rev7)
Last updated: 2026-11-27
Related phase: DR-P4 · sau ART-03; previous task: DR-P4-ART-03
Source request: `/dungeon-planning next`, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, HANDOFF, ticket [CODE-01](../../dungeon-redesign/planning/tickets/DR-P4-CODE-01.md), [K-B rev7](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md) §1, §2.4–2.6, §3.3, §4.3, source warden/packCombat/encounterProgress.

## 1. One change / Outcome
Before: `DungeonPackCombat.prepareBoss` gắn cứng `DungeonWarden`.
After: chọn profile đã xác thực qua registry + preflight chung; Warden là mặc định, tương đương cũ; profile chưa đăng ký bị từ chối trước khi cửa đổi; có `BossMarkers` token-owned cho CODE-02/03.
Scope IN: `src/game/dungeon/{bossProfile,packCombat,encounterProgress}.ts`, `tests/dungeon-boss-profile.test.mjs`, hồ sơ. Scope OUT: hành vi đòn Archer/Binder/Regent, UI, balance, artwork, Warden.

## 2. Design choices
Baseline: Warden P2 giữ nguyên. Proposed change: seam nhỏ, không framework. Supersedes: NONE. Unknown: admission riêng từng profile → CODE-02–04.

## 3. Reference bindings
Không có visual. K-B rev7 §1/§2.4/§4.3.

## 4. Acceptance
- [x] AC1 Warden mặc định, replay 808/42 và focused tests PASS (441/441).
- [x] AC2 Reject token/mask/spawn/identity/profile lỗi trước đổi trạng thái.
- [ ] AC3 Admission riêng Archer/Binder: chuyển CODE-02/03 (seam + `BossMarkers` đã sẵn).
- [x] AC4 Không đổi UI/balance/Warden. Typecheck/build PASS.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (lock rev1, “Duyệt khóa DR-P4 rev1”, 2026-11-27). STOP if: Warden replay lệch.

## 6. Implementation
Prompt ID: `/dungeon-planning next`. Commit: NONE. Build/typecheck/test: PASS. Evidence: [README](../../dungeon-redesign/evidence/DR-P4-CODE-01/README.md).

## 7. Review and handoff
Technical: PASS (seam). Visual: N/A. Playtest: NOT CHECKED.
NEXT ACTION: CODE-02 (Archer) và CODE-03 (Binder) đăng ký factory + admission riêng.
