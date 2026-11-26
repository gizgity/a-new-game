# ENV-T01 candidate — contract hình P1

Revision1 · 2026-11-17 · **PROPOSED / AWAITING USER VISUAL REVIEW**. Concept direction V1 được user duyệt để gen tiếp ngày16; hình mới ở đây chưa user approved. Camera V7/C2rev1/Addendumrev1 giữ approval. Không P1 lock/production/integration hoặc user playtest acceptance.

## 1. Binding và phạm vi thay thế

Target candidate `DR-ENV-T01-PACK-V1`:10families, gate4states×4orientations,3architecture variants, source/guide/registration và static contexts. [registration.json](registration.json), [registered metadata](registered/metadata.json), [variant bindings](variant-bindings.json), [sources/manifest](manifest.json). Chỉ sau user duyệt mới thành TARGET; hiện Supersedes NONE đối với approved runtime/Bible/DDR. Hồ sơ này thay bản phác chưa duyệt ENV V1 **về đề xuất dimensions/registration**, không sửa bytes bản cũ.

Giữ G2 cell16worldpx, D32, collision/query/roster/RNG/weights/count/coords, room22D/corridor6D, Player/roles Q7C và camera q=.75/uniformbillboard/lanes. Art không sinh walkable mask hoặc collider. Source/project rights theo manifest, model/seed ImageGen NOT_PROVIDED. Không dùng asset bên thứ ba.

## 2. Đơn vị/source/pivot

Sheet guide1280² chia16cells320². Mỗi concept fragment có sourceSize320², sourceRoot `(160,190)`, sampleScale1px/worldpx; contour/footprint/orientation có trong registration. Original generated sheets1254² được **uniform fit** vào guide; ghi scale/offset thật, không stretch riêng X/Y. FragmentRGBA chỉ là doc concept isolation; **không crop board thành runtime assets**. Sau approval+lock, ART tạo source riêng, có thể tăng sampling/trim/pack khi giữ world size/root/planes và approved appearance. Không gọi concept crops là production source.

Floor original1254², world-plane field512², image root NW. Khi compose fit uniform512² rồi áp q=.75 một lần. Floor không bake cap/face; illustration wall/ground-overlay đã chiếu q trong guide, render uniformz, không nén Y lần hai. Regional sources được normalize guide1152×1248, sampleScale1.5, imageRoot `(576,672)`; worldRoot của từng case có trong variant-bindings. Không xoay/mirror bitmap wall để giả orientation.

Wall extrusion64worldpx, normal ground thickness16. N/S straight có cap12projectedpx và total76; E/W dài theoY có projected ground span192 +face64, không dùng76 làm AABB mọi hướng. Các face/top polygons được guide khai báo rõ. No added pillars/overhang/collider. Padding/sampling là kỹ thuật, không thay geometry hoặc actor scale.

## 3. Coverage inventory

| Family | Source/illustrations | Binding |
| --- | --- | --- |
| ENV-01 floor |3standalone floor-N.png | V1straight bands, V2broken arcs, V3offset diagonals; quiet P3. Borders là material bleed, không runes/raised ledges. Seam sampling/production texture fidelity kiểm lại sau lock, không claim exact seamless pixels từ ImageGen |
| ENV-02 straight |4N/E/S/W ×256×16footprint | sourceRoot/64face theo guide; dùng authored views, không rotate wallPNG |
| ENV-03 outer corner |4orientations, L footprint trong128² | top/face/recess theo guide, không thêm walkable/round-off mask |
| ENV-04 inner corner |4orientations, concave/reversed return trong128² | khác corner exposure/negative space, bám mask; no fake doorway |
| ENV-05 corridor join |T/L/X/I flat plates | Shallow ornament trên floor hiện có, không lấy alpha plate làm corridor mask. Có thể inverse q→rotate ground→project q cho4orientations; không xoay một projected wallbitmap |
| ENV-06 pocket rim |4stepped local fragments | Rim theo16px conservative boundary. Local128²fragments/straight pieces là cùng family, không đổi pocket9D thành một circle trơn để hợp art |
| ENV-07 entry sill |4authored orientations |192×64ground band, split diamond flush; entry→M01 direction chọn đúng view, no shrine/reward/obstacle |
| ENV-08 gate |4states×4orientations | Opening192worldpx, piers ở±104, thickness16; gate root tại segment thật, no warp opening để vừa ảnh |
| ENV-09 Boss accent |V1/V2/V3 +shared sample | Flat engraved lines trong256²patch, center Boss room. Alpha lấy **ink guide** thay cảfloor plate để không có mảng vuông giả platform. Không đoán Boss identity/hazard/moves. Draft512²cũ chỉ là proposal, patch256²mới giảm ornament footprint, không đổi room/collider |
| ENV-10 backdrop |4edge orientations | Deep void/quiet termination; black ngoài mask không là exit. Guide/source có edge plane rõ; không bright border gợi đường đi mới |

## 4. Gate states và occlusion

- `locked`: shutter3rhomboid plates, collider gate đóng; `open`: plates rút, chỉ piers ngoài6Dclear; `engaged`: double clamp/serrated interlock khác locked, đóng; `cleared`: mở và clasp gãy chìm phẳng. Không dùng recolor làm khác biệt duy nhất. [sheet](source/gate-sheet.png)/[guide](guides/gate-guide.png) đủ16views, full G2context có4states cảhai hướng gate của primary fixtures.
- Direction gate lấy normal `Boss−gate`; N/S bắc–nam opening theoX, E/W opening theoY. Source/cell root cố định, không đổi physics/gate unlock. Labels là injected states để review, không reducer/AI/combat đang chạy.
- Order bắt buộc: background/floor/flat art → bodies footY/ID → relevant wall occluders → instant cues → Player. Không sinh cue/resource/threat mới. Các fans70px/arc1.7 và7Dellipse là inherited injected stress/analytic annotations, không valid G2 cast/LOS hoặc skill tuning.
- Proposed cut: occluder group/declared footprint che Player hoặc instant cue thì opacity18% ngay trước render frame; chỉ group liên quan đổi, clear overlap thì trở về1 ở frame đầu rõ. Không timer/resource mới hoặc tween kéo dài vulnerability. Pause/transform giữ presentation state; resize/entry/restart rebuild declared footprint trước frame sau theo lifecycle C2, không reset simulation.
- Static implementation chia grid artwork thành nhóm256worldpx và regional wall thành≤256sourcepx pieces; không fade toàn world. Pixel alpha checks chỉ để đo concept. Runtime sau lock dùng declared geometry/footprints tối giản, **không per-frame GPU pixel-readback**. Caching/group organization flexible khi giữ P0, boundary/opacity/order và approved target; observable delta phải trình lại.

## 5. Ba kiến trúc và worked fixture bindings

| Variant | Architectural organization | Primary geometry/source |
| --- | --- | --- |
|1 | Long slabs/paired straight bands, long wall-joint runs, split-diamond thresholds | C01 seed200, branch, t3; [source riêng](source/architecture-1-c01.png) theo exact C01 guide. Entry phía nam, onward pocket phía bắc; không flip nguồn C00 để giả |
|2 | Broken concentric/radial seams, short radial wall segments, split-arc collars | C08 seed904, loop, t5; source architecture-2 translated rigid vào M01 root(640,640). First region/entry/connector congruent với source guide; không rotate/mirror art hoặc đổi topology |
|3 | Offset trapezoids/diagonal bands, stepped asymmetric segmentation và chevrons | C00 seed808, loop, t1; source architecture-3, root(1408,640) |

C01/C08 là worked synthetic fixtures đã có trong SPEC03, không natural production RNG/run acceptance; C00 exact encounters vẫn geometry isolation. Tọa độ members đọc CSV thật, không đổi roster để đẹp. G2 graph/mask/draw5variantID giữ nguyên. Ba nguồn kiến trúc khác cả wall/rim/joins/thresholds, không chỉ floor skins; frame primary dùng **đúng variantID từ fixture**. C00 inject1/2 cũ chỉ supplementary controlled comparison, không primary release evidence.

Có entry/main/turn/gate/Boss-room/4corners, original atlas, crowd150 color/gray và actual M01rosters trên primary seeds. [Gallery](index.html) ghi rõ mỗi case/count/variant/context. Artwork quanh những phần ngoài regional source dùng common registered kit trên exactmask, không fake full-world illustration từ một ảnh regional.

## 6. Cách so và giới hạn

Full G2/C2 mockups là offline static bitmap composites, shell reflow đúng camera lanes, không Phaser/world runtime. Có thêm wall overlays trên screenshot Q7C thật: **giữ floor cũ**, protected combat/HUD pixels, đặt new wall đúng baselinezoom; conservative foreground guard không là simulation per-sprite alpha. Full newfloor/newcamera geometry phải xem bộ G2/C2 riêng; không gọi hai loại này synchronized A/B.

Guide overlays/native inspection kiểm qualitative plane consistency; exact clipped alpha không tự chứng minh raw painted planes là pixel-perfect. Tách technical artifact PASS, user visual approval NONE và runtime/playtest NOT CHECKED. Frame grouping/culling/input/follow/fade motion/performance/device/iOS/Safari là CODE/VERIFY sau lock, không đóng bằng static export. Không đổi Bible/DDR/S1/G2 hoặc gameplay để hợp output.
