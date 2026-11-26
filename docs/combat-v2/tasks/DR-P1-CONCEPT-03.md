# DR-P1-CONCEPT-03 — Minimap SVG/state target

Status: NEEDS_REVIEW
Kind: DESIGN
Revision: 1
Owner approval: NONE cho new minimap target; camera V7 slot đã approved.
Last updated: 2026-11-17
Related phase: DR-P1; batch DR-P1-VISUAL-PACK
Source request: user ngày16 giao kiểm/gen hết phần hình P1 trong một lượt và tắt máy sau hoàn tất; hội thoại không permalink. [Batch scope](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/SCOPE.md) override routine1action/next, không production/lock approval.
Docs read: CURRENT/WORKFLOW/SPEC_LOCK/PROGRESS, S1§8/10/C2approval, ticket03, Harness/DesignBible/ReferenceProtocol/A-H2, game-art/handoff/ArtBible/refindex; Q7Bfamily/Q7Cbaseline/G2data.

## 1. One change / Outcome

Before: chỉ slot camera, chưa minimap artwork/stateboard. After: SVG family/stateboard/nativeglyph/boundsstress/fullviewport vi-en đủ review. Scope IN minimap design/contract/static docs. OUT production/i18nsource/runtime/input/fogalgorithm/progression/lock/Bible/DDR/commit/push/deploy. Dependencies C2V7+SPEC03 đủ, không chờ code future.

## 2. Design choices

112²slot/content96² ngoài world, fixed bounds/north-up, known mask only, actual Player point, gate at doorway/discovery độc lập unlock.9injected states/glyphshape/contrast không chỉ màu. [MINIMAP contractrev1](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md) có keys/geometry/lifecycle owners. Supersedes NONE approved runtime/Bible/DDR; không radar/route/zoom/pan.

## 3. Reference bindings

Q7B obsidian frame family/Q7C baseline; [manifest](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/manifest.json) pin source/hashes. Candidate DR-MINIMAP-T01-PACK-V1, CONCEPT/approval NONE. SVG original authored, không third-party/screenshot crops/ImageGen fallback. Must match known mask/slot/labels/state semantics; flexible packing khi giữ appearance. Must not infer real LOS/reducer/input/device/FPS từ snapshots.

## 4. Acceptance

- [x] AC1:9states/vi-en/native shapes/gray, unknown và eligible-undiscovered không gate marker.
- [x] AC2:same topology/Player entry pose stateboard, actual root/full bounds trong context, không fit theo fog.
- [x] AC3:8layouts/2locales, label wrap/crowd/gray/4corners/slot no-overlap; native corridor C00≈3.22px/C07stress≈2.41px.
- [x] AC4:6SVG glyphs/viewBox/pivot/stroke/key table +contract/source/hash/rights đủ; approval chưa tự gán.

[State board](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/minimap/state-board-vi.png), [native glyph/bounds](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/minimap/glyphs-and-bounds.png), [review](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/REVIEW.md). Checkboxes chỉ artifact completion.

## 5. Gate

AWAITING USER DESIGN/VISUAL APPROVAL MINIMAP PACKV1/contractrev1. Camera approval không tự approve minimap, SVG/checks PASS không là approval. Chưa P1lock/production.

## 6. Verification

Static artifact PASS: slot/pose/bounds/glyph/locale legend/gate-leak checks. SVG passive là design; actual no-interception/cancel/phasehooks sau CODE/VERIFY. Known cells injected, không runtime fog/LOS/save. No src/public/runtime/build/typecheck/game tests/deploy. Device/iOS/Safari/FPS/playtest NOT CHECKED.

## 7. Handoff

Technical PASS_STATIC_VISUAL_PACKAGE; visual AWAITING USER; runtime playtest NOT CHECKED. Không còn missing-image gap, user readability judgment còn pending. NEXT ACTION: user review ENV +MINIMAP theo REVIEW.md; không mở CODE/lock hoặc tự accepted.
