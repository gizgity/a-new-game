# DR-P4-CODE-05 — Hiển thị roster mới từ snapshot combat

Status: DONE (phần còn lại → VERIFY-01)
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 (K-B rev7); target Archer rev2, Binder rev2 (DD-0004), Regent rev3
Last updated: 2026-11-27
Source request: `/dungeon-planning next` → DR-P4-CODE-05, hội thoại hiện tại.

## 1. One change / Outcome
Before: renderer chỉ đọc snapshot Warden; snapshot Archer/Binder/Regent không có pose, cue, ấn/đinh, clip chuyển pha.
After: pose, cue, prop sàn, clip transform đọc từ snapshot live (`archer`/`binder`/`regent`). Scope IN: p2View, p2ThreatView, threatPaint/p4Cues/p4BossArt, fixture queue art, test, hồ sơ. Scope OUT: gameplay/timing/damage, HUD, atlas, save/tree.

## 2. Reference bindings
Atlas `public/assets/dungeon/p4/*-v1`, manifest ART-01/02/03, K-B rev7 §2.5/§2.6/§3.2.

## 3. Acceptance
- [x] AC1 Pose/cue/prop/clip từ snapshot; typecheck, build, 476 test PASS.
- [~] AC2 Actual 320/390/844/1440, bốn góc, thang xám, năm adds: chưa chụp ([hồ sơ](../../dungeon-redesign/evidence/DR-P4-CODE-05/README.md)).
- [~] AC3 Đối chiếu target/actual: chưa.

## 4. Approval gate
Approved for implementation (lock rev1). Visual approval và playtest: NOT CHECKED. STOP if: cần đổi timing/shape.
