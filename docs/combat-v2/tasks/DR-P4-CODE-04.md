# DR-P4-CODE-04 — Triển khai trận Abyss Regent

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 (K-B rev7)
Last updated: 2026-11-27
Related phase: DR-P4 · sau CODE-03; previous task: DR-P4-CODE-03
Source request: `/dungeon-planning next` → DR-P4-CODE-04, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, HANDOFF, ticket [CODE-04](../../dungeon-redesign/planning/tickets/DR-P4-CODE-04.md), [K-B rev7](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md) §2.3/§3/§4, [vector SPEC-02](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-02.md), source binder/bossWaves/bossProfile/packCombat/encounterProgress/p2Run.

## 1. One change / Outcome
Before: profile `regent` bị từ chối ở entry.
After: `DungeonRegent` chạy qua admission/resolver thật với Xuyên tuyến, Quạt, Hai ấn, Nện, combo pha 2, chuyển pha một lần với clock freeze 1.400 ms presentation, tiếp viện qua hàng đợi chung và kind `final-clear`/`normal-clear`/`defeat`; snapshot `boss.regent` cho CODE-05.
Scope IN: `src/game/dungeon/{regent,regentGeometry,bossProfile,packCombat,encounterProgress,p2Run}.ts`, `src/game/config/dungeonEncounters.ts`, tests, hồ sơ. Scope OUT: cue/VFX/UI/input flush host, sprite (ART-03), route K-X, settlement/bank (CODE-06/P5), balance ngoài K-B, Warden/Archer/Binder.

## 2. Design choices
Baseline: K-B rev7 §2.3/§3 là luật. Proposed change: freeze là trạng thái encounter (`frozen`/`advanceFreeze`), host chỉ đọc. Supersedes: NONE. Unknown: Hai ấn yêu cầu tâm thứ hai nằm trên sàn và LOS từ Boss (theo §2.2), thiếu thì WAIT; nhịp kết thúc Quạt = batch mà viên cuối kết thúc.

## 3. Reference bindings
Không có visual. K-B rev7 §2.3/§3.1–3.4/§4; SPEC-02 KC01–KC05, KC08, KC12; Regent rev3 concept-only (ART-03).

## 4. Acceptance
- [x] AC1 Trace >50→≤50 và burst qua ba mốc, một freeze, không lặp; pause/blur không tính vào clock; đòn đang dở giữ deadline.
- [x] AC2 Combo gap 36 sau recovery rồi cue Quạt đủ 48 tick. Không thêm invulnerability.
- [~] AC3 Hai phía chết cùng batch ở final → defeat: logic theo thứ tự `finish` (Player chết trước), chưa có test riêng (KC09 → CODE-06/VERIFY-01).
- [x] AC4 Typecheck/build, 462/462 test PASS; Warden/Archer/Binder không đổi.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (lock rev1). STOP if: Warden/Archer/Binder replay lệch.

## 6. Implementation
Prompt ID: `/dungeon-planning next`. Commit: NONE. Build/typecheck/test: PASS. Evidence: [README](../../dungeon-redesign/evidence/DR-P4-CODE-04/README.md).

## 7. Review and handoff
Technical: PASS (logic/admission/clock, AC3 mở). Visual: N/A. Playtest: NOT CHECKED.
NEXT ACTION: `/dungeon-planning next` → CODE-06 (entry chơi bốn profile); input flush của host và test KC03/KC04/KC08/KC09 chuyển CODE-06/VERIFY-01.
