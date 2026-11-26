# DR-P1-CONCEPT-03 — Target minimap fog và marker cửa Boss

Parent milestone: DR-P1
Kind: CONCEPT
Status: ACCEPTED
Revision: 7 · 2026-11-17 — ACCEPTED — USER DESIGN/VISUAL APPROVAL ONLY.
Session assignment: user batch giao hết phần hình P1 trong cùng lượt, gồm MINIMAP; không production hoặc milestone-lock approval.
Source: R06/R11/R12 V1/C09; S1rev4§8/10 +generationrev1 G2; CAMERA-T01 V7/C2rev1/Addendumrev1 đã user duyệt design/visual.
Execution card: [A-H2 rev1](../../../combat-v2/tasks/DR-P1-CONCEPT-03.md); [ticketrev5 history](DR-P1-CONCEPT-03_R5_HISTORY.md) giữ bytes.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — NOT_LOCKED.

## Approval hiện hành — chỉ design/visual

User ngày2026-11-17 **“oki duyệt”** sau review gallery và giải thích không gian né. [Approval recordrev1](../references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json) bind exact PACKV1/ENVcontractrev1/MINIMAPcontractrev1/manifest và scope. DR-MINIMAP-T01 version PACK-V1 đã user duyệt design/visual. Không phải P1lock/production/integration hoặc runtime/playtest acceptance.

Giữ lưu ý kiểm đủ khoảng trống né bằng combat thật; ảnh dùng geometry candidate G2, không hứa thay diện tích/hình dạng tùy ý trong runtime. Nếu sửa thiết kế cần delta/impact/approval và revalidation; không tự tăng phòng/giảm quái.

Ticketrev6 giữ nguyên trong [history](DR-P1-CONCEPT-03_R6_HISTORY.md); package/cards giữ snapshot trước approval. Các nhãn pending/NONE/NEEDS_REVIEW và NEXT ACTION review phía dưới là **lịch sử trước approval**, record này thay chỉ về trạng thái target. **NEXT ACTION hiện hành:** khi user giao `$dungeon-planning next`, chuẩn bị hồ sơ lock riêng P1 theo selector; chưa tự khóa hoặc mở production.

## Intent / scope / dependencies

Outcome giữ nguyên: DR-MINIMAP-T01 có lane/legend/state rõ unknown→Boss discovery→locked/open/engaged/cleared/reload, không tiết lộ nhánh. IN minimap SVG/state/vi-en/glyph/contract/static-mocks. OUT production/code/fullscreenmap/radar/pan/zoom/autopath/UI khác/Bible/DDR.
Dependencies CONCEPT-02 accepted slot +SPEC-03 bounds/routes +Q7B/Q7C baseline; không cần CODE04 hoặc fullruntime. Camera slot giữ112² ngoài playRect.

## Output / design bindings

[Package/gallery](../references/DR-P1-VISUAL-PACK/v1/index.html), [MINIMAPcontractrev1](../references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md), [stateboard vi](../references/DR-P1-VISUAL-PACK/v1/minimap/state-board-vi.png)/[en](../references/DR-P1-VISUAL-PACK/v1/minimap/state-board-en.png), [glyphs/nativebounds](../references/DR-P1-VISUAL-PACK/v1/minimap/glyphs-and-bounds.png), [manifest](../references/DR-P1-VISUAL-PACK/v1/manifest.json)/[audit](../references/DR-P1-VISUAL-PACK/v1/audit.json).
Candidate DR-MINIMAP-T01-PACK-V1 CONCEPT, approval NONE.18stateSVG(9states×2locales),6originalglyphSVG, fixedbounds/north-up/content96², actualPlayerpoint/aim/doorwaymarker, unknown no topology/marker. Eligible-undiscovered không hiện gate; no radar/navigation.
Same topology/Playerentrypose trong stateboard; fullcontext actualfixture roots. C00corridor≈3.22CSSpx, C07N70stress≈2.41px, native/enlarged samples tách rõ. SVGviewBox16/pivot8/stroke/inkpadding theo contract.
Nguồn SVG original project/Q7B bevel family, không third-party/screenshot crop/ImageGen substitute. Mọi player label trong concept qua t(key)vi/en; runtime sau lock dùng APIi18n thật, không sửa src trong task này.
Known masks là injected snapshots, không claim đã chạy fog7D/LOS/gatereducer/storage. Pause/reload stateconcept khác runtime acceptance.

## Acceptance / evidence

- [x] AC1:shape/contrast phân state cảgray; unknown/eligible no gateleak.
- [x] AC2:cùng topology/root trên stateboard; fullcontext đúng geometry/Playerpoint, không fit theo known area.
- [x] AC3:8layouts/2locales/crowd/gray/4corners, labels wrap no canvas/pad overlap; native112² readable samples để user chốt.
- [x] AC4:source/export/glyph/state/key contract đầy đủ đểCODE05 không tự chọn UI; new target approval chưa có.

Checkboxes chỉ design artifacts complete. [Review scope/checklist](../references/DR-P1-VISUAL-PACK/v1/REVIEW.md); không biến visual review thành device playtest.

## Readiness / gates / verification

NEEDS_REVIEW / AWAITING USER DESIGN-VISUAL APPROVAL; không còn missing-image gap. Technical PASS_STATIC_VISUAL_PACKAGE, uservisual NONE, runtimeplaytest NOT CHECKED.
SVGpassive/no-interaction là design; actual pointer interception/touch/keyboard/cancel/fresh-press/phasehook/inputprecision thuộc CODE/VERIFY sau lock. Chưa runtime fog/LOS/device/iOS/Safari/FPS/save/fullcombat evidence.
Không src/public/gameplay/save/dependency/Bible/DDR/build/typecheck/game tests/commit/push/main/Pages. P1 chưa SPEC_READY/LOCKED/accepted. Cameraapproval không tự approve minimap; generation/checks không tự là user acceptance.

NEXT ACTION: user review ENV +MINIMAP PACKV1 theo REVIEW.md; không tự mở CODE/lock hoặc thêm generation ngoài feedback.
