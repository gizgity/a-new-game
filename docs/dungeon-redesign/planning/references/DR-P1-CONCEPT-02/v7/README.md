# Camera V7 — review package

Revision **7 · 2026-11-16 · PROPOSED / NEEDS USER VISUAL REVIEW / APPROVAL NONE**. Một repair step CONCEPT-02/CAM-ARPG-02. Hồ sơ camera design đã đủ để review; chưa approve CAMERA-T01/C2, lock P1, production hoặc runtime.

- [Scope và checklist review](REVIEW.md), [gallery native và full matrix](index.html), [C2 addendum rev1](C2_ADDENDUM_V7.md).
- [Audit](audit-v7.json), [exports](exports-v7.json), [fixed registration](registration-v7.json), [manifest và provenance](manifest-v7.json).
- Source mới qua **ImageGen built-in**: [south V7](source/south-wall-v7.png), [exact prompt](source/PROMPT_V7.txt), [plane overlay](planes-south-v7.png). Actual inputs: [exact guide](../v3/source/registration-guide.png) và [Q7C approved crowd/arena](../../../../../q7c/runtime/after-crowd-390.png). Model/seed NOT_PROVIDED; quyền theo service terms, không third-party/CC0/exclusivity claim.

## CAM-ARPG-02 — evidence mới

| Gap cũ | V7 đã xử lý |
| --- | --- |
| South V4 painted planes PARTIAL | Source mới dùng exact guide làm edit target và Q7C palette. Cap/face local consistent qua overlay, không taller columns hoặc ledge mới. Uniform cover-fit, không đổi mask/q/root; thin seam residuals không phải exact pixel equality hoặc approval. V4 giữ nguyên lịch sử |
| Pose-dependent contexts và continuity | C00 luôn compose cùng 6 illustration cố định: north V5, 4 contexts V6, south V7. Có 9 poses × 8 layouts và camera offsets ±24 world px tại M390/D1440; imageRects dịch đúng −Δcamera×z, không switch source/anchor theo pose. Không actual follow/fade/traversal proof |
| Crowd150/gray chưa có đủ evidence | Giữ 150 coordinates/atlas/scale, so sánh cue dưới/trên body ở màu và gray trên 8 layouts. Cue samples giữ 65.2–72.9% ở cách cũ và 100% ở proposal top. Có body ownership diagnostic và native inspection; user vẫn phải chốt readability, không dùng số này thay visual approval |

Các gap về artifact thiết kế đã có candidate cụ thể; chuyển NEEDS_REVIEW, chưa ACCEPTED. Mật độ và grayscale là phần cần user đánh giá bằng ảnh. Không tự hạ acceptance bằng một ngưỡng pixel mới. ENV production và runtime follow có owner ở bước sau, không làm prerequisite vòng cho camera concept.

## Scope

Một outcome: camera proposal có painted planes theo guide, context cố định và crowd priority evidence ở đúng scale. Sáu layer là illustration camera đã có; không procedural environment, module kit, generator hoặc prototype playable. C07 chỉ dùng south fragment với offset đã có từ V3; không copy các context C00 khác vào C07.

C2/G2/atlas/collider/member coordinates và các source V5/V6 giữ nguyên. Delta mới nằm ở source south và explicit painter order trong Addendum. Thứ tự body/Player không đổi. Các context chưa illustrated mọi biên ở giữa chúng, không giả full ENV target. CONCEPT-01 sở hữu artwork cuối, dimensions/fade contract và camera revalidation nếu vượt envelope.

## Evidence và giới hạn

126 PNG đúng W/H fixture: 16 foreground opaque/cut, 32 C07 crowd under/top color/gray, 72 storyboard (9 poses × 8 layouts), 4 extra camera offsets và 2 foreground gray. Đây là STATIC CANVAS COMPOSITE, không browser/device viewport measurements hoặc dungeon runtime screenshot. Gallery đặt baseline renderer thật 320/1440 cạnh candidate; khác world/tick, không runtime A/B đồng bộ hoặc HUD pixel-preserving.

- PASS static: 126 exports/8 layouts; 66 matching V3 comparisons không đổi root/camera/rect/slot/q/z/player/body frame. Cả 6 C00 layers giữ source và world anchor ở mọi pose. 460 protected files nguyên bytes, gồm source/public/V2–V6/C2/S1/G2/Bible/DDR/GAME_BRIEF/package-lock. Cardrev6 snapshot riêng.
- PASS local alpha/priority: 0 holes/leak/alpha contour mismatch từng layer; cut Player/local cue có 0 opaque-pixel mismatch. Static cut chỉ fade layer che Player/cue, không fade toàn world. Đo trước debug ring/labels/gray, không proof mọi pixel final frame.
- Crowd giữ 146 full +4 partial ở portrait và 138 full +12 partial ở landscape/fine như V2. Body/body exposure nhỏ nhất khoảng 52.3%; không actor nào bị body khác che hoàn toàn trong playRect. Đây là diagnostic, không ngưỡng approved hoặc readability score; không tính wall/cue/motion. Wall vẫn có thể che enemy ở xa.
- Đã xem native 320/390 portrait, 844 landscape, 1440 desktop và gray: Player/cue tìm lại được sau cut; top bảo toàn dashed/solid shape tốt hơn under. Role shapes shield/hood/core/hooks vẫn atlas gốc. Không claim mọi role trong 150 actor đều dễ đọc hoặc motion đã đạt.
- ImageGen source/prompt/rights tách khỏi static exports/annotations; không crop concept thành production. V1–V6 và approvals cũ giữ nguyên.

Actual input/hold-release/cancel/fresh-press, follow feel, fade transitions, animation registration, actual telegraph/damage/LOS, natural run và device/iOS/Safari/latency/FPS/thermal: **NOT CHECKED**. Fan70px/arc1.7 là injected stress annotation, có thể vào solid, không valid G2 cast. SW/SE là static gateOPEN, không proof đi qua gateCLOSED. Không game build/typecheck/tests vì design-only.

CAMERA-T01/3 targets vẫn NONE; C2rev1/Addendumrev1 PROPOSED, S1/G2 chưa bị supersede. Approval camera không tự approve ENV/MINIMAP, P1 lock, Bible/DDR, production/integration hoặc playtest. Không commit/push/main/Pages/shutdown.

**ONE NEXT ACTION:** User review [CAMERA-T01 candidate V7 cùng C2rev1/Addendumrev1](REVIEW.md), chọn duyệt/sửa/từ chối đúng scope. Không tự chạy sibling hoặc production từ next.
