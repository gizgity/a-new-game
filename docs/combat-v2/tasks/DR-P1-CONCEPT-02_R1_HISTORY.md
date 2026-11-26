# DR-P1-CONCEPT-02 — Đề xuất camera ARPG có chiều sâu

Status: PARTIAL
Kind: DESIGN
Revision: 1
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: `$dungeon-planning next`; user steering “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu”, 2026-11-16, hội thoại hiện tại không permalink. Chỉ proposal, chưa direction/target/implementation approval.
Docs read: AGENTS, CURRENT HANDOFF, WORKFLOW/SPEC_LOCK, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, R01/R06/R11/R12 trong REVIEW_V1, Art Bible/reference index, DDR rules, S1rev4+generationrev1/ledger+placementrev2 binding trong ticket; game-art và imagegen.

## 1. One change / Outcome

Before: camera arena phẳng hơn với actor top-down¾ accepted; P1 chưa camera target. After: direction study god-view nghiêng ARPG, thấy mặt bên tường/feet shadow và Player trên mobile/desktop. Why: kiểm cảm giác chiều sâu trước khi chốt camera dungeon.

IN: baseline capture/rect thật sáu viewport, hai ảnh mới ImageGen với refs thật, composite/gray, phân tích delta/gaps. OUT: production/runtime/engine migration, collider/input/AI/combat/route/budgets, full HUD/biome/module/gate design, DDR/Bible/approval, sibling CONCEPT-01/03, build/deploy/push. Dependency: PLAN-01 DONE; S1/G2 chỉ candidate, không cần lock để làm design.

## 2. Design choices — CHƯA tự khóa

Baseline fallback: Q7A floor/Q7C actor/crowd accepted và runtime HEADdc16744. Proposed: god-view nghiêng cố định, thể hiện chiều sâu bằng mặt trên/bên và bóng tiếp đất. Engine/projection/angle/actor scale chưa chọn. Giữ identity jade/ivory Player và rose Grunt làm reference; mechanics/world G2 giữ scope cũ. Supersedes: **NONE**, chưa thay S1§7/Bible. Nếu hướng được chốt cần explicit projection/lane delta và regression.

Unknown: exact scale/style generated khác atlas; mapping projection/7D/inverse input/follow/occlusion, lane/minimap/44px và full storyboard G2 chưa có. Platform: 320×720,390×844,844×390,768×1024touch;1440×1000,1920×1080fine. Browser emulation, không real devices.

## 3. Reference bindings

[Manifest refs/hash/rights](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/manifest.json), [review/report](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/README.md), [gallery](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/review.html).

Baseline refs: DR-BL-M390/D1440/G390; current captures BL-M320/M390/L844/T768/D1440/D1920. Concept refs `DR-CAMERA-C-PORTRAIT-V1`/`DR-CAMERA-C-DESKTOP-V1`, PROPOSED. Target **NONE**. Must match trong proposal: original identity/palette/hierarchy là reference được giữ; góc nghiêng có side faces và full silhouettes; before/after tách nhãn. Flexible: staging minh họa, chưa là gameplay layout. Must not infer: geometry G2, counts/colliders/timing, exact angle/scale, 4facings/motion/FPS/latency, target approval hoặc engine choice. Source ImageGen output terms dịch vụ, không CC0/exclusive; model/seed không cung cấp. Không ảnh bên thứ ba.

## 4. Acceptance — kiểm chứng được

- [x] AC0 scope-adjusted direction step: trước/sau mobile+desktop, baseline6rects, source/prompt/hash và limitations có thật.
- [ ] AC1 full ticket: candidate P1 safe-area/lanes/slot/44px + projection/zoom/world span/7D margin/scale đủ số; mới có baseline đo thật.
- [ ] AC2 G2 entry/turn/wall/gate/4góc và occlusion/storyboard đúng geometry. Bounds corners solid, cần dùng valid Player poses gần bốn phía, không đặt Player trong solid.
- [ ] AC3 actual proposed-scale crowd/telegraph/150-static, grayscale/matrix có proof; source minh họa ít Grunt không thay stress/crowd.
- [ ] AC4 CAMERA-T01 package đầy đủ, user duyệt đúng revision; hiện **NONE**.

Evidence: source2, baseline6, mockups6+gray6, measured JSON, checklist/delta. Non-goals: stills không kiểm smoothing feel hoặc gameplay/device performance.

## 5. Approval gate

Approval status: **NOT READY FOR FULL TARGET REVIEW**. Direction images PROPOSED, có thể nhận feedback thăm dò; không request user approve target thiếu.
Approved scope/spec/refs: **NONE cho camera ARPG**. Quote/date/source: câu user ở header chỉ giao proposal. STOP trước production/implementation khi chưa target/spec/lock phù hợp; không tự update Bible/DDR.

## 6. Implementation

Prompt ID: source/PROMPT_V1.txt và PROMPT_DESKTOP_V1.txt trong manifest. Changed files: docs/artifacts/progress/handoff; src/public/package-lock không đổi bởi task. Implementation commit: NONE. Build/typecheck/game tests: NOT RUN — không implementation. Scope audit: PASS docs/design-only. Preview app A/B: NONE; native local baseline + static composite, không dungeon renderer. Runtime evidence: chỉ baseline hiện tại, không new-camera evidence. Compliance: AC0 achieved; AC1–4 PARTIAL/MISSING theo report.

## 7. Review and handoff

Technical: **PARTIAL** cho full ticket; capture/composite/hash audit PASS riêng. Visual review: **NONE**, hướng chưa user chốt; full target chưa review-ready. User playtest: **NOT CHECKED**. Known gap CAM-ARPG-01, detail/fix/doneWhen/suggestedPrompt trong report+progress. Final status **PARTIAL**.

NEXT ACTION: Lần user gọi next, repair đúng CONCEPT-02: hoàn thiện proposal projection/7D/occlusion/world-lane và G2 mockups/storyboard đúng scale/matrix trước xin duyệt CAMERA-T01; chưa sibling/production.
