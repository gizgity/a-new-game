# CAMERA-T01 candidate V7 — user review

Revision **1 · 2026-11-16 · READY FOR DESIGN/VISUAL REVIEW / APPROVAL NONE**. Task DR-P1-CONCEPT-02/cardrev7/ticketrev12. Đọc [C2rev1](../../../specs/DR-P1_CAMERA_PROPOSAL.md), [Addendumrev1](C2_ADDENDUM_V7.md) và [manifest V7](manifest-v7.json). Đây là proposal, chưa TARGET approved.

## Quyết định cần chốt

Review camera/layout C2 và candidate V7: q=.75 ground/uniform billboard, world lanes/scale, fixed artwork registration/occlusion và **cue priority trên enemy bodies/environment, dưới Player**. Giữ simulation, atlas, coordinates và counts. Wall76worldpx/fade18% là envelope kiểm P0 trong camera study; dimensions/fade contract cuối do CONCEPT-01 trình riêng và revalidate trước P1 lock.

Nếu đồng ý, ghi nhận **DESIGN/VISUAL APPROVAL CAMERA-T01 V7 +C2rev1/Addendumrev1**. Không production/integration hoặc P1 lock. Không approve ENV/MINIMAP/whole-world artwork, Bible/DDR, gameplay/balance, actual input/device/FPS hoặc playtest. Nếu cần sửa, chỉ rõ pose/layout và điểm cần đổi.

## Cách xem ngắn

Mở [gallery V7](index.html), bật **PNG1:1**, click ảnh để xem native. Đây là static composite concept, không link chơi.

1. **320/390 portrait và 1440 desktop — foreground opaque→cut:** Player mint/ivory và fan phải đọc lại được khi sát tường; HUD/map slot không che canvas. Xem [source/guide overlay](planes-south-v7.png) nếu cần đối chiếu cap/face.
2. **Crowd150 color+gray — under→top:** cùng quái/vị trí/scale. Proposal top cần làm dashed/solid cue rõ hơn và giữ Player nổi. Xem role shapes shield/hood/core/hooks; phản hồi nếu gray quá dày hoặc cue trên body gây ồn. Pixel100% không tự chứng minh đẹp/readable.
3. **Entry/turn/gate/NW/NE/SW/SE và camera offset strip:** artwork giữ world anchors, không switch theo pose; Player/lanes/slot giữ đúng biên. Strip chỉ là analytic positions, không follow/fade animation hoặc traversal.

Đã kiểm kỹ thuật: 126 PNG/8 layouts, 66 V3 frame/root comparisons, 0 alpha/local priority mismatch, 6 fixed C00 anchors; cue under65.2–72.9%→top100% local opaque samples; 460 protected files. [Audit](audit-v7.json) và [report/giới hạn](README.md). Actual runtime/device/input/motion/playtest chưa kiểm; review này chỉ thiết kế hình/camera.

## Readiness audit

| Gap | Disposition trước review |
| --- | --- |
| South V4 planes | Source V7/overlay local consistent qualitative; V4 history giữ nguyên |
| Context/continuity | V5/V6/V7 compose đồng thời ở 6 anchors; 9 poses ×8 layouts và offsets tĩnh. Không giả full ENV/motion |
| Crowdgray/P0 cue occlusion | Có under/top cùng coordinates, color/gray 8 layouts, explicit priority delta, native inspection và alpha diagnostic. Mật độ/P1 risk để user chốt, không giấu bằng count/scale hoặc ngưỡng mới |
| Runtime/input/ENV production | Defer đúng owner CODE/VERIFY/CONCEPT-01; không gate vòng trước concept |

Artifact cần để review camera candidate đã đủ. Visual judgment/approval vẫn NONE; technical PASS không là user acceptance.

Theo [dungeon-planning skill](../../../../../../.agents/skills/dungeon-planning/SKILL.md): **“Next không tự duyệt spec/visual/playtest.”** Vì vậy next dừng ở hồ sơ này để user chốt, không tự nâng TARGET/lock.

**Suggested reply:** “Duyệt CAMERA-T01 V7 cùng C2rev1/Addendumrev1 — chỉ design/visual.” Hoặc “Sửa V7: [pose/layout] — [điều muốn đổi]”. Đây là mẫu phản hồi, không approval thật.
