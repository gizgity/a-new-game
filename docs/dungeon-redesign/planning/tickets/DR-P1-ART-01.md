# DR-P1-ART-01 — Source production riêng cho biome dungeon

Parent milestone: DR-P1
Kind: ART
Status: DONE
Revision: 7 · 2026-11-17 — hoàn tất source/export và technical asset QA trong một lượt next.
Session assignment: user `$dungeon-planning next`, selector execute_task/DR-P1-ART-01, reasons[]. Không mở sibling.
Execution card: [A-H2 DR-P1-ART-01 rev1](../../../combat-v2/tasks/DR-P1-ART-01.md).
History: [planning rev6](DR-P1-ART-01_R6_HISTORY.md) giữ snapshot trước lock/execution; pending labels lịch sử không phải gate hiện hành.

## Intent, scope và nguồn đã khóa

Before: source/crops concept cho dungeon, chưa production kit.
Outcome:9source production mới,57PNG exports/metadata cho10families, gate4states×4orientations và mapping3architectures đúng ENV PACK-V1.
IN: ImageGen source riêng, registration/export, hash/provenance/rights và asset QA/mockups; exports mới tại public/assets/dungeon.
OUT: concept crops làm runtime, minimap SVG, runtime integration, đổi topology/camera/collider/input/balance/Bible/DDR, sibling/commit/push/deploy.

Dependencies đã kiểm: CONCEPT-01 APPROVED; [lock P1rev1](../locks/DR-P1_LOCK.json) LOCKED, user “Duyệt khóa DR-P1 rev1”,2026-11-17, [record](../locks/DR-P1_LOCK_APPROVAL_R1.json).24locked artifact hashes đúng trước generation/export. [ENV PACK-V1](../references/DR-P1-VISUAL-PACK/v1/APPROVAL_V1.json) user “oki duyệt”,2026-11-17; không hỏi lại target approval.

Approved binding: S1rev4/Atlasrev2/placementrev2/G2rev1/C2rev1/Addendumrev1/ENVcontractrev1 theo [precedence](../locks/DR-P1_LOCK_REVIEW.md). G2 supersede đúng G1/template808t2; cameraV7 supersede đúng uniform fallback cũ. [ENV contract](../references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md) và registration giữ world/root/planes; không đổi design để khớp ảnh.

Source re-audit: đã mở actual approved sources/guides cho wall/gate/ground/floor/architecture, Q7A floor và Q7C actual arena/HUD/crowd; truyền actual image paths vào built-in ImageGen. Provenance Bible/index giữ nguyên. Model/seed NOT_PROVIDED; generated theo service terms, không third-party/CC0/độc quyền claim.

## Kết quả và contracts

[Gallery](../../art/DR-P1-ART-01/index.html), [QA/bindings/limits](../../art/DR-P1-ART-01/QA.md), [manifest](../../art/DR-P1-ART-01/manifest.json), [prompts/inputs](../../art/DR-P1-ART-01/generation-inputs.json), [metadata](../../art/DR-P1-ART-01/exports/metadata.json).

11calls:9selected,2rejected architecture sai canvas đã regen đúng aspect; không nonuniform stretch hoặc crop concept boards.48common modules/views +6regional floor/wall layers +3floor fields. V1C01seed200/branch/t3, V2C08seed904/loop/t5, V3C00seed808/loop/t1 theo approved bindings. Regional organization khác cả wall/rim/join/threshold, không chỉ floor recolor hoặc xoay/lật.

Metadata có version/sourcehash/pixels/root/anchor/worldrectangle/orientation/state/rights/declared occlusion. Floor world512² ápq một lần; overlay/wall preprojected chỉ uniformz; face64/thickness16/opening192 giữ nguyên. Artwork không sinh collision/walkable mask hoặc platform giả. PNG alpha sạch; periodic floor export chỉ average opposing samples trong quiet collar16px, center480² giữ pixels; seam delta0 cả3. Occlusion/order theo ENV/C2, chưa renderer implementation.

Public kit mới `public/assets/dungeon/`; default loader/src/accepted asset bytes giữ nguyên. Downstream chỉ consumer đúng contract và assignment next; không tự kích hoạt.

## Acceptance và evidence

- [x] AC1: đủ10families/states/orientations/3architectures, shared/regional mapping và hash/root/alpha/footprint metadata.
- [x] AC2: source riêng, exact input/prompt/rights/provenance và2rejection records; không concept crops/external pixels.
- [x] AC3: native guide/source inspection,3comparison boards cạnh target390, scale/crowd/grayscale/corners/G2C2 và actual Q7C screenshot-wall composites. Không thấy design delta đáng kể; agent fidelity check, không user approval mới.
- [x] AC4: không runtime integration hoặc thay accepted baseline assets/metadata.

Validation:57nonempty exports,partialalpha0,transparentRGB0;40G2C2composites ở320/390/844/1440 có prioritymismatch0;16actualQ7Cwallcomposites protected/HUDmismatch0;735existing protectedfiles giữ bytes. Raw/evidence/limitations tại QA/manifest. Alpha clipping không tự chứng minh raw painted planes; đã so actual với target ở scale thực.

Không gamebuild/typecheck/tests vì asset-only/offline processing theo verify plan. Runtime dungeon/follow/fade/input/fog/LOS/AI/actions/combat/save/real-device/iOS/Safari/FPS/thermal/user feel NOT CHECKED. Concern đủ chỗ né18D/6D/22D giữ nguyên, không đóng bằng static150.

## Trạng thái và bàn giao

Technical: **PASS — source/export task DONE**, không ACCEPTED.
Visual target: **APPROVED PACK-V1**; production fidelity agent-check MATCH, không user acceptance mới.
User playtest/milestone acceptance: **NONE**; P1 chưa hoàn thành.
Blocking issues: NONE cho source/export. Integration/device/combat coverage thuộc CODE/VERIFY và consumers sau.
Implementation commit: NONE, local/uncommitted; không commit/push/main/Pages từ next.
NEXT ACTION: dừng; khi user gọi next, selector chọn một ticket đủ deps/lock/A-H2.
