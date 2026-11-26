# DR-P1-CONCEPT-01 — Target biome dungeon và module/gate registration

Parent milestone: DR-P1
Kind: CONCEPT
Status: ACCEPTED
Revision: 8 · 2026-11-17 — ACCEPTED — USER DESIGN/VISUAL APPROVAL ONLY.
Session assignment: user duyệt ENV V1 concept direction để gen tiếp, giao hết phần hình P1 trong một lượt và shutdown sau hoàn tất. Batch scope supersede routine1step/next đúng lượt này; không lock/production approval.
Source: R06/R11/R12 V1/C09; S1rev4+placementrev2+generationrev1 G2. Camera V7/C2rev1/Addendumrev1 user approved design/visual2026-11-16.
Execution card: [A-H2 rev2](../../../combat-v2/tasks/DR-P1-CONCEPT-01.md); [rev6 ticket history](DR-P1-CONCEPT-01_R6_HISTORY.md) giữ nguyên.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — NOT_LOCKED, chưa manifest.

## Approval hiện hành — chỉ design/visual

User ngày2026-11-17 **“oki duyệt”** sau review gallery và giải thích không gian né. [Approval recordrev1](../references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json) bind exact PACKV1/ENVcontractrev1/MINIMAPcontractrev1/manifest và scope. DR-ENV-T01 version PACK-V1 đã user duyệt design/visual. Không phải P1lock/production/integration hoặc runtime/playtest acceptance.

Giữ lưu ý kiểm đủ khoảng trống né bằng combat thật; ảnh dùng geometry candidate G2, không hứa thay diện tích/hình dạng tùy ý trong runtime. Nếu sửa thiết kế cần delta/impact/approval và revalidation; không tự tăng phòng/giảm quái.

Ticketrev7 giữ nguyên trong [history](DR-P1-CONCEPT-01_R7_HISTORY.md); package/cards giữ snapshot trước approval. Các nhãn pending/NONE/NEEDS_REVIEW và NEXT ACTION review phía dưới là **lịch sử trước approval**, record này thay chỉ về trạng thái target. **NEXT ACTION hiện hành:** khi user giao `$dungeon-planning next`, chuẩn bị hồ sơ lock riêng P1 theo selector; chưa tự khóa hoặc mở production.

## Intent / scope / dependencies

Outcome giữ nguyên: DR-ENV-T01 có10families, gate4states, ba biến thể kiến trúc cùng biome, geometry/registration/export contract và mockup đủ trước lock. Không giảm goal thành floor skins.
IN: design sources/guide/registration/contracts/static-context/provenance/verification. OUT: src/public/production/gameplay/AI/balance/collision/save/engine/newbiome/Bible/DDR/lock/main/deploy.
Dependencies SPEC-03 DONE +CONCEPT-02 ACCEPTED design/visual; source floor Q7A và actors/HUD Q7C accepted. Code/ART/VERIFY runtime vẫn cần milestone lock, không đợi renderer để tạo concept.

## Output và bindings

[Visual package V1](../references/DR-P1-VISUAL-PACK/v1/README.md), [gallery](../references/DR-P1-VISUAL-PACK/v1/index.html), [ENVcontractrev1](../references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md), [registration](../references/DR-P1-VISUAL-PACK/v1/registration.json), [primaryseed bindings](../references/DR-P1-VISUAL-PACK/v1/variant-bindings.json), [manifest](../references/DR-P1-VISUAL-PACK/v1/manifest.json)/[audit](../references/DR-P1-VISUAL-PACK/v1/audit.json).
Candidate DR-ENV-T01-PACK-V1, CONCEPT, approval NONE. V1inventory/triptych được user duyệt làm hướng generation theo [record](../references/DR-P1-VISUAL-PACK/v1/DIRECTION_APPROVAL.json), không approval hình mới/fullENV.
Must match camera q=.75/billboard/lanes/7D/P0cue priority, exactG2mask/collider/roster/membercoords/counts, original atlas. Flexible assetpacking/source sampling/caching khi giữ world appearance/root; observable delta cần review. Không derive collider/LOS từ pixels.
Primary V1C01seed200branch/t3, V2C08seed904loop/t5, V3C00seed808loop/t1; workedfixtures synthetic/geometry-isolation có nhãn, không naturalrun/RNGacceptance. Không chỉ một fixture đổi floor để giả ba kiến trúc.
Sources qua ImageGen actual refs, exact prompts/model-seedNOT_PROVIDED/rights/hash riêng; source production sau đúng gate, không crop concept board thành runtime assets.

## Acceptance / evidence

- [x] AC1:10families +16gateviews, orientations/root/footprint/pixel metadata và3architecture mapping có ảnh thật.
- [x] AC2:8layouts/entry/turn/gate/Boss/4corners/opaque-cut/crowd150+actualprimaryM01rosters/gray; Player/cue, no canvas/HUD overlap theo C2.
- [x] AC3:before thực/after concept/scale/prompt/inputs/rights rõ; actualbaseline walloverlays giữ floor/combat/HUD, fullnewG2composite tách nhãn.
- [x] AC4:dừng NEEDS_REVIEW/AWAITING USER DESIGN-VISUAL APPROVAL, không tự accepted/lock/runtime.

Checkboxes là completeness artifacts; user visual judgment chưa có. Full-package [review scope](../references/DR-P1-VISUAL-PACK/v1/REVIEW.md) cho user xem sau khi bật máy.

## Closure / validation / gates

ENV-REG-01/ENV-ARCH-01 resolved **in proposed design**: đủsource/guide/planeoverlays/contracts/primarygeometry/context. Không còn missing-image gap. C01attemptA sai geometry đã loại, regenB đúngguide; Bossaccent sửa ink-only/no fake platform; landscapelegend/gateline cũ đã sửa. Không sửa Bible/spec để hợp failedoutput.
PASS_STATIC_VISUAL_PACKAGE; exact checks ở audit/source manifest,735protected files giữ bytes. Allstatic root/camera/atlas/count/slot comparisons và priority/locale/gate-leak checks; not device/physics/runtime acceptance.
P1 vẫn PLANNING/chưa SPEC_READY/LOCKED/accepted. ENV/MINIMAP newtargets NONE; camera approval giữ nguyên. Không build/typecheck/game tests vì chỉdocs/static art; actual input/follow/motion/fade/combat/device/iOS/Safari/FPS/playtest NOT CHECKED.
No src/public/gameplay/save/dependency/Bible/DDR/commit/push/main/Pages. Shutdown là yêu cầu riêng của user sau khi lưu artifacts/handoff.

NEXT ACTION: user review ENV +MINIMAP PACKV1 theo REVIEW.md; chỉ design/visual. Không tự mở implementation/lock hoặc thêm generation ngoài feedback.
