# DR-P1-CONCEPT-02 — Camera ARPG: local contour coverage repair

Status: PARTIAL
Kind: DESIGN
Revision: 4
Owner approval: NONE
Last updated: 2026-11-16
Related phase: DR-P1; previous task: DR-P1-SPEC-03
Source request: user $dungeon-planning next,2026-11-16; một repair step CAM-ARPG-02. Steering “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu” là proposal, không approval. Nguồn hội thoại task hiện tại, không permalink.
Docs read: CURRENT HANDOFF/WORKFLOW/SPEC_LOCK/selector; Harness/Design Bible/Reference Protocol/A-H2 và game-art/imagegen/handoff đã đọc trong session; C2/G2/ticket/V3report/source guide và approved Q7C image refs.

## 1. One change / Outcome

Before: V3 sourceB có alpha contour/coverage drift. After: [V4report](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4/README.md) dùng source material plate mới qua ImageGen + đúng single G2 clip cũ;18static PNG cho local alpha registration, opaque/cut/gray. Why: không để generated alpha định nghĩa geometry/world.

IN: một opaque material plate/prompt, uniform registration cùng guide cũ,18local exports/8layouts, focused before/after alpha+geometry/provenance audit. OUT: production/runtime/source/public/engine/save/balance/collider/RNG/input/HUD toàn game, ENV kit, sibling CONCEPT-01/03, full storyboard/crowd redesign, DDR/Bible/approval/commit/push/Pages. PLAN-01 DONE; C2/G2/V2/V3 đủ design-only, không lock production.

## 2. Design choices — CHƯA tự khóa

Baseline S1rev4 và approved Q7A/Q7C giữ scope; C2rev1 vẫn PROPOSED, Supersedes NONE. Giữ q=.75/z/lanes/source atlas/Player/world roots/mask/roster/registration guide. SourceB không sửa, FAIL8.588worldpx giữ lịch sử. Delta phương pháp local illustration: transparent source silhouette → opaque ImageGen material plate + chính polygon clip V3. Uniform cover-fit cả hai trục, không stretch hoặc sửa world/camera để khớp ảnh. Một raster đặt một lần, không procedural environment hoặc wall kit.

Foreground C00(1560,816), face64+bevel12 và cut18%+priority Player/cue vẫn stress choices cũ; chưa runtime behavior hoặc wall-kit specs. Unknown: painted bevel/plane bên trong raster còn PARTIAL, artwork continuity và150crowd/gray hierarchy chưa đủ. Input/motion/follow/device/FPS còn CODE/VERIFY sau lock.

## 3. Reference bindings

[V4manifest](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4/manifest-v4.json) ghi actual guideV3/sourceB/Q7C crowd inputs, exact prompt/source/hash/rights. V4 CONCEPT/PROPOSED, target NONE. Baseline runtime thật320/1440 cạnh reflow; không runtime A/B/pixel-preserving HUD. ImageGen service terms, model/seed NOT_PROVIDED, không third-party/CC0/exclusivity claim. Không crop concept thành production asset.

Must match: C2 numeric/layout/scale/G2 clip/source actor roots. Flexible: vật liệu/annotation study. Must not infer: clip alpha đúng chứng minh painted cap/plane đúng camera; gameplay/LOS/cast/AI/natural activation hoặc input/device/FPS/approval. Injected70px fan chỉ occlusion annotation, có thể vào solid. [Cardrev3](DR-P1-CONCEPT-02_R3_HISTORY.md), V1/V2/V3/proofs giữ bytes, không rebind lịch sử vào currentcard.

## 4. Acceptance — kiểm chứng được

- [x] Local alpha coverage: trước255…3912interior pixels alpha<128, V4=0 trong8layouts; leak0/alpha contour mismatch0. Không tính alpha254 là lỗ.
- [x]18root/camera/rect/z/atlas/slot comparisons khớp V3; Player opaque stress100%covered; cut Player/cue0priority mismatch; PNG đủ kích thước,187historical proof checks PASS.
- [ ] Full AC1/2: painted bevel alignment vàartwork storyboard entry/turn/gate/4corners còn PARTIAL; không gọi alpha PASS là full art target.
- [ ] Full AC3/4: crowd150/gray hierarchy giữ V3PARTIAL; actual input/motion/device/full review-ready chưa có.

Evidence: [audit-v4](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4/audit-v4.json), [gallery](../../dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v4/index.html), full-size canvas PNG, qualitative native-scale inspection. Static experiment không runtime fade/occlusion acceptance.

## 5. Approval gate

NOT READY FOR FULL TARGET REVIEW. Approved ARPG spec/target/scope/quote/date/source NONE; DR-CAMERA-T01 NONE,3targets NONE, P1 NOT_LOCKED. Không request approval hồ sơ còn core gaps, không tự direction/art/spec/lock/playtest approval. STOP trước production/implementation; không DDR/Bible update.

## 6. Implementation

Implementation/runtime/production assets/commit/deploy NONE. Changed V4concept/static evidence + card/ticket/progress/plan/index/handoff. V1–V3/C2/S1/G2/source/public/Bible/DDR/package-lock giữ nguyên bởi task. Build/typecheck/game tests NOT RUN vì design-only; focused static export/alpha/root/hash/link/status/diff checks. PNG là canvas đúng fixture W/H, không browser/device viewport measurement.

## 7. Review and handoff

Technical PASS_LOCAL_ALPHA_REGISTRATION; full ticket PARTIAL. Visual approval NONE, user playtest NOT CHECKED. Local alpha/coverage gap repaired bằng phương pháp composition mới, không sửa sourceB hoặc chứng nhận painted geometry. CAM-ARPG-02 còn painted planes/artwork-backed storyboard/crowd hierarchy. Chưa sibling/production/push/Pages/shutdown.

NEXT ACTION: User gọi next lần sau → repair CONCEPT-02/CAM-ARPG-02 theo V4report: hoàn thiện artwork-backed camera storyboard/painted planes vàcrowd hierarchy cùng C2/G2; giữ local alpha/priority proof và V1–V3. Đủ semantic package mới request CAMERA-T01 review.
