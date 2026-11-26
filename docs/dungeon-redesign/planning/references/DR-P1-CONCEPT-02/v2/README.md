# Camera ARPG V2 — projection/lane repair

Revision: **2 · 2026-11-16 · PARTIAL — PROPOSED / APPROVAL NONE**. [C2 proposal rev1](../../../specs/DR-P1_CAMERA_PROPOSAL.md). Target `DR-CAMERA-T01` vẫn **NONE**; chưa full visual review-ready. [Card](../../../../../combat-v2/tasks/DR-P1-CONCEPT-02.md).

Lượt `next` này làm **một bước repair CAM-ARPG-01: numeric projection + lanes + static scale/geometry evidence**. [V1 direction study](../README.md) giữ nguyên bytes và approval NONE; không dùng ảnh đẹp V1 làm proof camera. Không chạy CONCEPT-01/03 hoặc code/asset production.

## Xem evidence

- [Gallery V2: baseline cạnh worksheet, matrix/crowd/storyboard](index.html).
- [390/C00/60](mockups/id-M390_case-C00_pose-center_count-60.png), [1440/C00/60](mockups/id-D1440_case-C00_pose-center_count-60.png).
- [320/C07/150 grayscale](mockups/id-M320_case-C07_pose-center_count-150_gray-true.png), [landscape safe/C07/150 grayscale](mockups/id-L844-safe_case-C07_pose-center_count-150_gray-true.png).
- [Worksheet static](worksheet-v2.json), [export/actor bounding boxes](exports-v2.json), [numeric audit](audit-v2.json), [manifest/provenance](manifest-v2.json).

**Nhãn đúng loại:** V1 ImageGen = direction illustration; V2 = **technical reflow/scale worksheet với raster approved**, không screenshot dungeon đã chạy, không ENV-T01. Baseline screenshot thật hiện trong gallery để đối chiếu version/viewport. V2 dựng lại layout từ measurements nên **không bảo toàn pixels HUD ngoài canvas như V1**, không được tái dùng pixel-audit V1 để claim layout V2 PASS. Local browser chỉ xuất stills, không test camera/game runtime.

## Phần đã sửa

- q=0.75 trên **ground plane**, billboard giữ uniform scale z và atlas source/trim metadata, Player40worldpx. z và inverse/7D ellipse/0.25D margin/follow/clamp được định nghĩa tại C2§2–3; không đổi world coords/collider/RNG/range.
- Numeric delta S1§7/W-I05 có phạm vi rõ, C2 chỉ **candidate**, không supersede S1/Bible/DDR bằng việc tạo file. P3/P6 nhận các revalidation input/animation cần thật; artifact không tự đổi API runtime.
- 8rects:6R12viewports + portrait/landscape safe-area fixtures. Header actions44×44, pads≥44, map slot112×112 ngoài world, locale vi/en trong C2; không fake HP/resource/timer/attack UI trong fixture P1.
- Static whole-cell mask đúng construction G2 C00/t1 và C07/t3; member coordinates dùng CSV thật. C00 entry/center/turn/wall/gate và4nearest-valid-corner poses, không dùng G1 hoặc Player trong solid. Gate-before pose cách32px trước gate; Boss-room south corners là injected pose với gate OPEN, không traversal proof.
- 50exports: matrix/default/safe,6+2max-crowd gray, mobile+desktop storyboard/30–150subsets, standing4facings và EN+aim-offset cases. Atlas gốc giữ identity và pixel clusters; không generate/crop nguồn sprite mới. Floor accepted chỉ mood/material lặp dưới mask, **ornament không là collider/module mới**.

## Kiểm và giới hạn

| Hạng mục | Kết quả | Evidence / không suy thêm |
| --- | --- | --- |
| Projection inverse / spans / projected7.25D guard | PASS analytic |400camera cases,32,400point roundtrips; max residual<1.47e−12CSSpx. Không actual pointer/Phaser roundtrip |
| Layout/numeric safe-area/44px/slot | PASS trong8fixtures | worksheet; không device notch/hand reach/latency/precision/vi-en accessibility runtime |
| Player standing sprite không HUD/viewport crop | PASS bounding-box trong50exports | fullPlayer true từ actual atlas trim metadata; không chứng minh mọi animation/hit/VFX hoặc tường che khuất |
| Geometry source / coordinates / no roster reroll | PASS provenance | G2ledger/CSV hashes, C00/C07 mapping; worksheet không runtime MapDefinition/generator/replay hash |
| Exact world scale standing | PASS phép đặt sprite | player height40z; new CSS height23.75…84.5833 theo camera, không claim tương đương scale screen của baseline |
| Static crowd case150 | **OBSERVED RISK** | portrait146full+4partial; landscape/fine138full+12partial; source150 vẫn giữ, không fit/giảm quái để che crop. Dày/chồng sprite nhiều; individual roles/cue readability chưa PASS |
|30/60/80/120 visual subsets | PARTIAL | coordinates thật nhưng activation **injected**, không natural aggro/AI/time/FPS. Không P2/P6 acceptance |
| Occlusion/ARPG wall side faces | **MISSING artwork-backed proof** | current AABB only diagnostic; no wall/gate asset new, no procedural replacement. V1 art chưa match numeric G2/projection/scale |
| Ground cue projection | PARTIAL | hai injected legacyfan range70/arc1.7; actors idle, không simulation windup/priority/timing/cast proof |
| Input/motion/devices/FPS | NOT CHECKED | still worksheet không real input/smoothing feel hoặc performance |

Các frame entry/turn/gate/4góc hiện xác nhận **tọa độ, projection và camera bounds**, chưa thể thay artwork-backed occlusion storyboard. Grayscale dùng cùng worksheet pixels, không ImageGen grayscale. Native cardinal atlas vẫn hướng chuẩn; compatibility của billboard/south view với direction ARPG V1 cần review, không tự approve reuse.

## CAM-ARPG-02 — việc còn lại trước full target review

**Vấn đề / file:** [CONCEPT-02](../../../tickets/DR-P1-CONCEPT-02.md); C2§4 và V2stills chưa là target visual hoàn chỉnh. Direction V1 và numeric V2 chưa cùng camera/scale/geometry; wall AABB không proof che khuất thật, crowd cần hierarchy/priority check. Numeric portion CAM-ARPG-01 đã có evidence; không tiếp tục lặp phép tính đó như blocker cũ.

**Việc sửa:** trong **cùng CONCEPT-02**, dùng approved image refs + worksheet đúng scale làm input cho artwork-backed camera mockup; ràng buộc rõ phần illustration và phần geometry bắt buộc. Đối chiếu source art/angle/billboard scale cùng G2 entry/turn/wall/gate/4góc, near-wall cutaway với actor/cue, crowd30–60/80–120 vàstatic150/grayscale/8layouts. Không mở ENV module/gate10families ở task này; scene minh họa camera không được trở thành ENV asset/target. Không dùng ảnh generated làm geometry proof; đối chiếu overlay landmarks/coords thật, regenerate sai artwork thay vì đổi C2/world để khớp. Nếu cần điều chỉnh q/lanes/anchors thì delta/revision/impact và re-run affected worksheet, không tự ghi approval.

**Điều kiện đạt:** một bộ camera target thống nhất spec/projection/scale/layout và ảnh thật có provenance, đủ camera ticket AC; material/occlusion/crowd có PASS/FAIL cụ thể ở tình huống cần review, không thiếu core trước request approval. Unknown runtime/input/device motion giữ đúng owner sau lock, không giả PASS hoặc yêu cầu user playtest game chưa có.

**suggestedPrompt:** `$dungeon-planning next` — repair DR-P1-CONCEPT-02/CAM-ARPG-02: nối artwork-backed ARPG camera mockup với C2rev1/G2worksheetV2, kiểm near-wall occlusion/crowd/gray/matrix cùng scale và source refs; giữ numeric/proofs V2, chưa sibling/production. Chỉ request visual review sau semantic audit đủ full package.

User chưa duyệt direction/art/spec/lock. No build/typecheck/game tests vì chỉ docs/static worksheet; có focused arithmetic/export/hash/link/diff verification riêng. No commit/push/main/Pages/shutdown. Bước repair này kết thúc ở numeric/scale evidence và gap visual đã cụ thể, không bắt user review target thiếu.
