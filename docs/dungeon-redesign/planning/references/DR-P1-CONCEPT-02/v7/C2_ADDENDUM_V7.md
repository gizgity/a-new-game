# C2 Addendum V7 — camera target và cue priority

Revision **1 · 2026-11-16 · PROPOSED / APPROVAL NONE**. Đọc cùng [C2rev1](../../../specs/DR-P1_CAMERA_PROPOSAL.md), [review packet](REVIEW.md) và [manifestV7](manifest-v7.json). **Supersedes NONE tới khi user duyệt.** Chỉ camera-design target, chưa P1 lock/production hoặc art direction/Bible/DDR update.

C2rev1§4/6 mô tả evidence và nhận định readiness ở giai đoạn V2. Các gap artwork/crowd nêu tại đó nay có artifact V7; readiness hiện hành đọc REVIEW.md/audit-v7.json. Giữ nguyên C2rev1 và hashes lịch sử, không sửa contract hoặc tự tạo approval để đổi nhãn readiness.

## Baseline → candidate → phạm vi nếu duyệt

| Baseline candidate | V7 candidate | Giữ nguyên / tác động |
| --- | --- | --- |
| V2/V3 legacy fans được vẽ dưới enemy bodies; Player vàlocal cue ưu tiên trước wall | Ground threat cues ở trên enemy bodies/environment, **dưới Player**; shape/dash/width/world coordinates giữ nguyên | Chỉ làm rõ painter order C2§3–4; không tạo threat/event mới, auto-target, LOS, damage, RNG hoặc timing. CODE-06/P2/P3/P6 đối chiếu actual state sau lock |
| V5/V6 chỉ load một context theo pose | Sáu illustration cố định ởcùng world anchors cho mọi pose C00 | Sửa cách làm design composite, không thêm module/generator hoặc thay G2. Actual ENV sản xuất ởCONCEPT-01/ART-01, không crop concept làm runtime |
| V4 whole-fragment fade18% mỗi khi chọn cut | Static study chỉ fade fragment che Player/cue; các mảng khác giữ opaque | Làm rõ near-wall cutaway observable trong C2§4.18% vàface64+cap12 là **envelope thí nghiệm camera**, không khóa kích thước wall kit hoặc state-machine/timing fade |

Nếu được user duyệt, C2rev1/V7 thay uniform projection/lane fallback S1§7/W-I05 **đúng phạm vi đã nêu ởC2§1**, cùng explicit cue painter order ở đây. Không sửa S1 hoặc consumers âm thầm ngay trong lượt concept; ghi approval/delta/affected contracts rồi cập nhật theo workflow. C2 q=.75/z/billboard/inverse/7Dguard/44px header/112px map slot giữ đúng rev1; không đổi geometry/roster/collider/range/cast behavior.

## Binding của CAMERA-T01 candidate V7

- Bắt buộc cho camera: C2projection/zoom/visible spans/lane rectangles/safe-area contract/Player billboard scale vàfoot registration; P0Player/cue không bịforeground che; giữ actor roots/counts vàminimap slot ngoài playRect. C2input/lifecycle/follow contract là design, chưa actual input/feel evidence.
- Artwork camera contexts: fixed source/anchor, consistent cap/face/projection vàquiet background ở đúng scale. Sáu mảng chỉ minh họa envelope/occlusion; chưa là ENV-T01, full biome/world illustration, gate artwork hoặc wall-module kit. CONCEPT-01 phải đưa dimensions/occlusion footprint/fade behavior cuối cùng và revalidate camera khi ra ngoài envelope. Không dùng thiếu ENV production làm gate vòng chặn camera concept.
- Threat priority: giữ đúng semantics prepare dashed/imminent solid/Player priority; không fake readiness/resource/threat state. V7 chỉ inject hai legacy fans vàlocal fan cho static stress; cần actual event/state sau lock. Không đổi query/AI/targeting để được cue đẹp hơn.
- Crowd150: không giảm count/dịch actors/scale-fit, không suppression hoặc thêm outline vàoaccepted atlas. Thứ tự body theo footY/ID như C2, Player sau cùng. P1 silhouettes vẫn dense, cần user đánh giá ởnative scale; không yêu cầu mọi body hiện đủ hoặc lấy pixel exposure làm ngưỡng nghiệm thu mới.
- Flexible sau đúng gates: module organization/caching/input bridge/occluder query implementation tối giản. **Không đề xuất GPU pixel-readback mỗi frame**; phép đo alpha ở đây chỉ design evidence. Mọi thay đổi observable so target phải có delta/impact đúng scope.

## Kiểm chứng và giới hạn

[AuditV7](audit-v7.json) có126 static canvas PNG/8 layouts,66matching V3 comparisons,6 fixed C00 layers vàcamera offsets±24 world px ởM390/D1440. Không source switching theo pose; đây là analytic registration continuity, **không traversal, motion smoothing hoặc fade animation proof**.

C07 /150 giữ146 full +4 partial portrait và138 full +12 partial landscape/fine nhưV2. Cue samples cũ giữ65.2–72.9%, proposal top giữ100% ở8 layouts; đo opaque raster samples **trước debug aim ring/labels/grayscale**, loạiPlayer/local fan overlap vàAA edges. Không phải contrast score, real combat hoặc full-device acceptance.

Body/body ownership alpha>128: không fully hidden actor trong playRect, min sample exposure≈52.3%; chỉ diagnostic, **không ngưỡng được duyệt hoặc bằng chứng mọi role readable**. Không tính wall/cue occlusion; enemy ở xa vẫn có thể bịwall che. Native-color/gray samples cho user review đúng risk mật độ. Camera occluder phải bảo vệ Player/instant cue, không tự bảo đảm mọi enemy luônvisible xuyênwall.

Approval sẽ chỉ là **DESIGN/VISUAL CAMERA SCOPE**; không production/integration, không khóa P1 hoặc user playtest acceptance. Runtime follow/input/motion/fade/actual threat/device/iOS/Safari/FPS thuộcCODE/VERIFY/P2–P6 đúng contract sau lock.
