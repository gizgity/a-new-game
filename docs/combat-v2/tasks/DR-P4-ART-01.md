# DR-P4-ART-01 — Nguồn production Void Archer (Sếu Khâm Liệm)

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P4 lock rev1 · target DR-P4-ARCHER-T01 rev2
Last updated: 2026-11-27
Related phase: DR-P4 · sau CONCEPT-01; previous task: DR-P4-SPEC-05
Source request: `/dungeon-planning next`, hội thoại hiện tại (2026-11-27).
Docs read: AGENTS, ART_BIBLE, ticket [ART-01](../../dungeon-redesign/planning/tickets/DR-P4-ART-01.md), [K-B rev7 §2.5](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md), [Archer rev2 README](../../dungeon-redesign/planning/references/DR-P4-CONCEPT-01/rev2/README.md), skill game-art.

## 1. One change / Outcome
Before: chỉ có concept Archer rev2 (ba pose, một hướng) và capture ghép; chưa có nguồn production hay atlas.
After: nguồn ImageGen production riêng, atlas/metadata bốn hướng cho idle, move, hit, death và các pha đòn Đóng đinh, Sải mỏ, Quét cánh, Thu dây, gục lộ chuông, cùng đinh; bàn giao CODE-05.
Scope IN: `docs/dungeon-redesign/art/DR-P4-ART-01/**`, `public/assets/dungeon/p4/archer-v1.{png,json}`.
Scope OUT: timing, collider, damage, renderer, HUD, VFX động, gameplay (K-B/CODE-05), artwork Binder/Regent/Warden.
Dependency: CONCEPT-01 (đã ACCEPTED).

## 2. Design choices
Baseline fallback: Archer Q7C thường. Proposed change: sprite boss sếu-nỏ theo target rev2. Keep: góc top-down ¾, palette tím amethyst/đồng. Supersedes: NONE. Unknown: nguồn bốn hướng thật chưa có (target chỉ một hướng nghiêng) → sinh mới, so lại với target.
Platform: 320/390 dọc, 844 ngang, 1440 desktop; crowd/grayscale/bốn góc kiểm ở VERIFY-01.

## 3. Reference bindings
Target ref: DR-P4-ARCHER-T01 rev2 (APPROVED “duyệt concept”, 2026-11-25), [heron.png](../../dungeon-redesign/planning/references/DR-P4-CONCEPT-01/rev2/heron.png), [manifest](../../dungeon-redesign/planning/references/DR-P4-CONCEPT-01/rev2/manifest.json).
Must match: mỏ ngà ngạnh, cánh tấm amethyst, dây cung đồng nối hai đầu cánh, lồng ngực hở có chuông amber, hai chân cao gập ngược. Dáng sập + hai nét rung là tín hiệu chuông lộ.
Flexible: bố cục sheet, crop, pivot. Must not infer: timing, hitbox, damage.
Source/rights: Codex CLI ImageGen (gpt-6-luna); input là ảnh dự án. Model/seed: không được cung cấp.

## 4. Acceptance
- [ ] AC1 Đủ bộ khung bốn hướng, pivot chân/đầu mỏ/chuông/cánh/đầu dây, alpha sạch, hash.
- [ ] AC2 Đối chiếu target ở tỷ lệ chơi 320/390/844/1440, thang xám.
- [ ] AC3 Tái xuất được từ source bằng script; manifest và số đo cho CODE-05.
- [ ] AC4 Không đổi gameplay/Bible/artwork ngoài scope.
Evidence plan: `docs/dungeon-redesign/evidence/DR-P4-ART-01/`.
Non-goals: visual trong game, playtest.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (production sau lock; visual sau tích hợp thuộc VERIFY-01).
Approved scope: nguồn production theo target rev2. Approved spec revision: K-B rev7 (lock rev1).
Approval quote/date/source: “Duyệt khóa DR-P4 rev1” 2026-11-27; “duyệt concept” 2026-11-25.
STOP if: source lệch đáng kể so với target.

## 6. Implementation
Prompt ID: `/dungeon-planning next`. Changed files: `docs/dungeon-redesign/art/DR-P4-ART-01/**`, `public/assets/dungeon/p4/archer-v1.{png,json}`, ticket/PROGRESS/handoff. Commit: NONE. Build/typecheck/test: NOT CHECKED (chỉ thêm asset, chưa tích hợp code). Scope audit: PASS. Runtime evidence: NONE. AC1 PASS (74 khung, hash, pivot). AC2 PARTIAL (contact board; ảnh ghép tỷ lệ chơi thuộc VERIFY-01). AC3 PASS (export_archer.py). AC4 PASS.

## 7. Review and handoff
Technical: PASS (phạm vi nguồn). Known gaps: xem [hồ sơ](../../dungeon-redesign/evidence/DR-P4-ART-01/README.md). Visual review: AWAITING USER. User playtest: NOT APPLICABLE.
Final status: IMPLEMENTED-NEEDS-REVIEW
NEXT ACTION: bàn giao atlas cho CODE-05 khi được giao.
