# DR-P4-ART-02 — Sprite Seal Binder vẽ bằng code

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 · target DR-P4-BINDER-T01 rev2 · DD-0004
Last updated: 2026-11-27
Related phase: DR-P4 · sau ART-01
Source request: `/dungeon-planning next`, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, ART_BIBLE, DD-0004, ticket [ART-02](../../dungeon-redesign/planning/tickets/DR-P4-ART-02.md), [K-B rev7 §2.6](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md), [concept rev2](../../dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/README.md), skill game-art.

## 1. One change / Outcome
Before: chỉ có concept rev2 (năm pose, ảnh tĩnh).
After: atlas 11 khung + manifest/neo cho CODE-05, tái xuất bằng script.
Scope IN: `docs/dungeon-redesign/art/DR-P4-ART-02/**`, `public/assets/dungeon/p4/binder-v1.{png,json}`, evidence. Scope OUT: timing, collider, damage, renderer, gameplay, actor khác.

## 2. Design choices
Baseline: Binder rev2 đã duyệt. Proposed change: nguồn bằng code (DD-0004, chỉ Binder). Keep: palette ngà/obsidian/son, góc ¾, scale concept. Supersedes: NONE. Unknown: scale/tỉ lệ trên renderer.

## 3. Reference bindings
Target: DR-P4-BINDER-T01 rev2 (“ok, concept đã duyệt”, 2026-11-26). Must match: ba phiến ngà, bevel obsidian, lõi kim cương son, mũi ngà, ấn tích khung vuông. Must not infer: timing, hitbox, damage. Rights: tự vẽ cho dự án.

## 4. Acceptance
- [x] AC1 Đủ pose/pivot/neo, alpha sạch, hash.
- [~] AC2 Ghép trên capture 390 + xám; 320/844/1440 và đông adds thuộc VERIFY-01.
- [x] AC3 Tái xuất bằng script; manifest cho CODE-05.
- [x] AC4 Không đổi gameplay/Bible/actor khác.

## 5. Approval gate
APPROVED FOR IMPLEMENTATION (lock rev1, DD-0004). Quote: “Duyệt khóa DR-P4 rev1” 2026-11-27; “Vẽ bằng code” + `/design-decision` 2026-11-27. STOP nếu lệch identity concept.

## 6. Implementation
Changed files: như Scope IN, ticket/PROGRESS/handoff. Commit: NONE. Build/typecheck/test: NOT CHECKED (chỉ thêm asset). Runtime evidence: NONE. Hồ sơ: [README](../../dungeon-redesign/evidence/DR-P4-ART-02/README.md).

## 7. Review and handoff
Technical: PASS (nguồn). Visual review: AWAITING USER. User playtest: NOT APPLICABLE.
Final status: IMPLEMENTED-NEEDS-REVIEW
NEXT ACTION: bàn giao atlas cho CODE-05 khi được giao.
