# DR-P4-CODE-03 — Triển khai trận Seal Binder (Ấn Truy)

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 (K-B rev7)
Last updated: 2026-11-27
Related phase: DR-P4 · sau CODE-02; previous task: DR-P4-CODE-02
Source request: `/dungeon-planning next` → "Làm CODE-03", hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, HANDOFF, ticket [CODE-03](../../dungeon-redesign/planning/tickets/DR-P4-CODE-03.md), [K-B rev7](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md) §2.3/§2.6/§3/§4, [vector SPEC-05](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-05/README.md), source archer/bossWaves/hitGeometry/damageResolver/bossProfile.

## 1. One change / Outcome
Before: profile `binder` bị từ chối ở entry.
After: `DungeonBinder` chạy qua admission/resolver thật với Ấn truy, Vành kép, Thập tự ấn, Giáng ấn, Kích ấn, ấn tích token-owned, kẹt ×1,5, hai pha và tiếp viện; snapshot `boss.binder` cho CODE-05.
Scope IN: `src/game/dungeon/{binder,binderGeometry,hitGeometry,damageResolver,bossProfile}.ts`, `src/game/config/dungeonEncounters.ts`, tests, hồ sơ. Scope OUT: cue/VFX/UI, sprite (ART-02), Regent, route K-X, balance ngoài K-B, Warden/Archer.

## 2. Design choices
Baseline: K-B rev7 §2.6 là luật. Proposed change: thêm shape `ring`/`cross` cho resolver (một group, một contact). Supersedes: NONE. Unknown: recovery sau kẹt (chọn 120 + gap 24 theo B-05), Giáng ấn "trượt" (tạo ấn tích mỗi khi không kẹt).

## 3. Reference bindings
Không có visual. K-B rev7 §2.6, §3.3, §4.2; SPEC-05; DD-0004 (sprite vẽ bằng code, ngoài ticket).

## 4. Acceptance
- [x] AC1 Admission thật: Ấn truy qua tick thật, Giáng ấn kẹt ×1,5 đúng cửa, Kích ấn, pha 2 ghép cặp, terminal dọn token.
- [x] AC2 Shape annulus (hai biên) và cross (giao điểm một contact, clip tường từng cánh).
- [ ] AC3 Đủ vector B-01–B-17 từng ca — còn B-03/04/06–11/17 chưa có test riêng.
- [x] AC4 Typecheck/build, 454/454 test PASS; Warden/Archer không đổi.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (lock rev1). STOP if: Warden/Archer replay lệch.

## 6. Implementation
Prompt ID: `/dungeon-planning next`. Commit: NONE. Build/typecheck/test: PASS. Evidence: [README](../../dungeon-redesign/evidence/DR-P4-CODE-03/README.md).

## 7. Review and handoff
Technical: PASS (logic/admission, AC3 mở). Visual: N/A. Playtest: NOT CHECKED.
NEXT ACTION: CODE-04 (Regent) theo `/dungeon-planning next`; bổ sung test vector còn thiếu ở CODE-06/VERIFY-01.
