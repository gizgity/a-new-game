# DR-P4-CODE-02 — Triển khai trận Sếu Khâm Liệm (Void Archer)

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 (K-B rev7)
Last updated: 2026-11-27
Related phase: DR-P4 · sau CODE-01; previous task: DR-P4-CODE-01
Source request: `/dungeon-planning next`, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, HANDOFF, ticket [CODE-02](../../dungeon-redesign/planning/tickets/DR-P4-CODE-02.md), [K-B rev7](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md) §2.1–2.5/§3/§4, [vector SPEC-04](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-04/README.md), source warden/wardenGeometry/damageResolver/packCombat/bossProfile.

## 1. One change / Outcome
Before: profile `archer` bị từ chối ở entry (chưa đăng ký).
After: `DungeonArcher` chạy qua admission/resolver thật với đinh, Sải mỏ, Quét cánh, Thu dây, hở chuông ×1,5, bước chéo và tiếp viện; snapshot `boss.archer` cho CODE-05.
Scope IN: `src/game/dungeon/{archer,archerGeometry,bossWaves,bossMarkers,bossProfile,damageResolver,packCombat,wardenGeometry}.ts`, `src/game/config/dungeonEncounters.ts`, tests, hồ sơ. Scope OUT: cue/VFX/UI, Binder/Regent, route K-X, balance ngoài K-B, Warden.

## 2. Design choices
Baseline: Warden P2 giữ nguyên; K-B §2.5 là luật. Proposed change: profile riêng + hook `defenseFor` có thông tin contact (time/echo/hop) để áp ×1,5 theo fraction. Supersedes: NONE. Unknown: tie wall/nail/Player với contact Player fractional (resolver chỉ có contact impact ở fraction 1).

## 3. Reference bindings
Không có visual. K-B rev7 §2.5, §3.3, §4.2; SPEC-04.

## 4. Acceptance
- [x] AC1 Admission thật: đinh/pulse cùng deadline, mắc đúng fraction, hở chuông ×1,5 chỉ hit gốc trong cửa, đinh tiêu, hồi 144.
- [x] AC2 Terminal dọn đinh/hở chuông/queue; mốc 75% enqueue một lần, cue chờ hết nhịp.
- [ ] AC3 Vector SPEC-04 đầy đủ (tie, hai lần trượt → dây, bước chéo, wave 75/50/25 theo thời gian, hit cùng tick) — logic có, test từng ca còn thiếu.
- [x] AC4 Typecheck/build, 446/446 test PASS; Warden không đổi.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (lock rev1). STOP if: Warden replay lệch.

## 6. Implementation
Prompt ID: `/dungeon-planning next`. Commit: NONE. Build/typecheck/test: PASS. Evidence: [README](../../dungeon-redesign/evidence/DR-P4-CODE-02/README.md).

## 7. Review and handoff
Technical: PASS (logic/admission, AC3 mở). Visual: N/A. Playtest: NOT CHECKED.
NEXT ACTION: CODE-03 (Seal Binder); bổ sung test vector SPEC-04 còn thiếu ở CODE-06/VERIFY-01.
