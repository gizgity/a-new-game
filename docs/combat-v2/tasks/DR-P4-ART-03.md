# DR-P4-ART-03 — Nguồn production Abyss Regent

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 · target DR-P4-REGENT-T01 rev3
Last updated: 2026-11-27
Related phase: DR-P4 · sau ART-02
Source request: `/dungeon-planning next`, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, ART_BIBLE, ticket [ART-03](../../dungeon-redesign/planning/tickets/DR-P4-ART-03.md), [K-B rev7 §2.3/§5](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md), [concept rev3](../../dungeon-redesign/planning/references/DR-P4-CONCEPT-03/rev3/README.md), skill game-art.

## 1. One change / Outcome
Before: bảy concept pose rev3 một hướng.
After: chín sheet ImageGen production + atlas 105 khung (idle/move/hit/death, Xuyên tuyến/Quạt/Hai ấn/Nện, transform), manifest cho CODE-05.
Scope IN: `docs/dungeon-redesign/art/DR-P4-ART-03/**`, `public/assets/dungeon/p4/regent-v1.{png,json}`. Scope OUT: timing, collider, damage, renderer, gameplay, actor khác.

## 2. Design choices
Baseline: Regent rev3 đã duyệt. Keep: identity/palette rev3, góc ¾. Supersedes: NONE. Unknown: scale trên renderer; pose pha 2 Xuyên tuyến/Quạt suy ra.

## 3. Reference bindings
Target: DR-P4-REGENT-T01 rev3 (“Duyệt rev3”, 2026-11-27). Must match: mũ trùm nhọn, mặt nạ ngà, mão đồng, giáp vai ba tầng, tabard son, giáo/chùy, năm mảnh void. Must not infer: timing, hitbox, damage. Rights: ImageGen theo điều khoản dịch vụ, input là tài sản dự án.

## 4. Acceptance
- [x] AC1 Bộ khung bốn hướng, pivot/neo, alpha sạch, hash.
- [~] AC2 Ghép trên capture 390 + xám; 320/844/1440, bốn góc, adds thuộc VERIFY-01.
- [x] AC3 Tái xuất bằng script; manifest/số đo cho CODE-05.
- [x] AC4 Không đổi gameplay/Bible/actor khác.

## 5. Approval gate
APPROVED FOR IMPLEMENTATION (lock rev1; “Duyệt khóa DR-P4 rev1” 2026-11-27). STOP nếu lệch identity rev3.

## 6. Implementation
Changed files: như Scope IN, ticket/PROGRESS/handoff. Commit: NONE. Build/typecheck/test: NOT CHECKED (chỉ asset). Runtime evidence: NONE. Hồ sơ: [README](../../dungeon-redesign/evidence/DR-P4-ART-03/README.md).

## 7. Review and handoff
Technical: PASS (nguồn). Visual review: AWAITING USER. User playtest: NOT APPLICABLE.
Final status: IMPLEMENTED-NEEDS-REVIEW
NEXT ACTION: bàn giao atlas cho CODE-05 khi được giao.
