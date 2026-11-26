# Camera ARPG V3 — artwork-backed occlusion study

Revision: **3 · 2026-11-16 · PARTIAL / PROPOSED / APPROVAL NONE**. Một repair step của DR-P1-CONCEPT-02/CAM-ARPG-02, không sibling ENV/MINIMAP, production hoặc runtime. [C2rev1](../../../specs/DR-P1_CAMERA_PROPOSAL.md) và [V2 numeric evidence](../v2/README.md) giữ nguyên. **DR-CAMERA-T01 vẫn NONE; chưa đủ full target review.**

- [Gallery: before, V2, V3, cutaway, matrix, crowd và storyboard](index.html).
- [320 opaque](mockups/id-M320_case-C00_pose-foreground_count-0_wall-uncut.png) / [320 cutaway](mockups/id-M320_case-C00_pose-foreground_count-0_wall-cut.png).
- [1440 cutaway](mockups/id-D1440_case-C00_pose-foreground_count-0_wall-cut.png) / [150 crowd grayscale](mockups/id-D1440_case-C07_pose-center_count-150_wall-cut_gray-true.png).
- [Source B](source/wall-study-v3b.png), [prompt B](source/PROMPT_V3B.txt), [technical guide](source/registration-guide.png), [registration](registration-v3.json), [audit](audit-v3.json), [exports](exports-v3.json), [manifest/rights](manifest-v3.json).

## Một thay đổi và nguồn

Before V2 có mask/AABB, chưa có wall raster. After V3 dùng **một illustration wall fragment** sinh riêng bằng ImageGen built-in, actual approved Q7C crowd/arena làm image input, V2 worksheet và V1 direction có nhãn khác nhau. Không dùng ảnh bên thứ ba. Source A [rejected](source/wall-study-v3a-rejected.png) vì chiều cao/contour tăng sai và halo; prompt A giữ nguyên. B có material/vertical faces tốt hơn nhưng **chưa đúng toàn contour**, không user approved. Model/seed không được cung cấp. Generated output theo service terms; không khẳng định CC0/độc quyền. Không crop board thành production.

Guide là annotation kỹ thuật được trích **exposed south edges của C00 G2 mask**, x=1504…1680, y=720…896. Face64worldpx + bevel12 là **stress choice cục bộ**, không spec chiều cao tường/module/gate được khóa. C07 dùng cùng hình học pocket9D, dịch đúng chênh center sang (640,7008), không dời actor/roster. Một raster được đặt một lần ở world anchor và clip theo polygon guide; không tạo procedural environment, wall kit hoặc renderer game. Floor/atlas/UI frame accepted tái sử dụng như V2. Source/public không đổi.

Source B có kích thước1161×1355, alpha>128 bounds(43,41)…(1117,1258). Scale **đều**704/1075 cho cả hai trục, gắn lower-left vào guide; không stretch hoặc thay q/C2/world cho khớp ảnh. Height sau scale797.648px so guide832px, thiếu34.352guidepx = **8.588worldpx**. Có clipping silhouette; guide không chứng minh các bevel painted đúng projection. Vì vậy **registration FULL TARGET FAIL**, không dùng generated pixels làm geometry proof. Source B chỉ dùng thí nghiệm occlusion có nêu giới hạn.

## Mockup và boundary

58stills full viewport: 8layouts×opaque/cutaway near-wall; 8layouts×C07/150 color+gray; M390/D1440×30/60/80/120; 8storyboard poses×2platform;2near-wall gray. C2 q=.75, z/lanes/standing atlas scale/anchor, toàn member coords và root cũ giữ nguyên. Baseline runtime thật6viewport đặt cạnh V3 trong gallery; V3 là **COMPOSITE CONCEPT**, reflow dựa measurements V1/V2, không screenshot dungeon, không pixel-preserving HUD hoặc runtime A/B.

Pose V2 `wall` ở cạnh đông không đủ tạo vertical foreground occlusion. V3 thêm `foreground`=(1560,816), cách center(152,176), collider16 kiểm hợp lệ trên mask; không thay pose cũ. Opaque raster che toàn bộ opaque Player pixels ở8layouts. `cut` là **proposal toàn fragment fade18% + re-composite Player/cue ưu tiên**, chưa state machine fade/motion. Kiểm actual atlas alpha và cue raster, không dùng AABB làm kết luận pixel. Chỉ Player/cue được bảo vệ; không coi mọi enemy được bảo vệ trước tường. Ground fan range70/arc1.7 thêm tại pose là **injected occlusion annotation**, có thể đi vào solid, không attack hợp lệ/LOS/cast/playable G2. Hai legacy outlines V2 vẫn là fixture injected. Không thay combat hay quyết định cast range7D.

Storyboards entry/turn/east-wall/gate/NW/NE/SW/SE giữ tọa độ V2; gate-before cách32px, SW/SE Boss room injected gateOPEN, không traversal proof. Fragment chỉ thuộc M01 south-east boundary, nhiều storyboard khác **không có wall art tại vị trí Player**. Việc xuất58ảnh không đóng continuity/occlusion tất cả nơi đó. Không giả full ENV artwork target từ một fragment.

## Consistency — technical khác approval

| Hạng mục | Kết quả | Evidence / giới hạn |
| --- | --- | --- |
| C2/G2 roots, source mask, atlas scale, 8layouts/full viewport | PASS static audit | audit-v3, exports; không actual input/follow/animation |
| Foreground Player collider hợp lệ / wall roots gắn exposed edges | PASS geometry | registration + whole-cell clearance; không dùng ảnh generated để nhận walkable |
| Opaque wall che Player thật; cut Player opaque pixels/cue giữ priority | PASS local raster experiment | overlap counts và0priority mismatch ở8layouts; không runtime occlusion state/fade behavior |
| Exact wall contour/height/projection toàn source | **FAIL** | source B thiếu8.588worldpx theo uniform registration; clipped illustration không full camera art target |
| Material/palette/P0 local | PARTIAL qualitative | obsidian dim, Player mint/ivory atlas gốc và gold cue tìm lại được sau cut; không HEX equality từng pixel hoặc direction approval |
| Crowd30/60/80/120 | PARTIAL | cùng coords/scale, Player/cue local thấy được; không natural activation/AI hoặc animation/readability acceptance |
| Crowd150/grayscale | **OBSERVED RISK / chưa PASS hierarchy toàn crowd** | nhiều silhouette chồng nhau; common roles khó tách trong gray. Portrait146full+4partial, landscape/fine138full+12partial giữ như V2. Không giảm count/đổi scale/relocate để giấu |
| Entry/turn/gate/4corners có geometry story | PASS coordinates / **PARTIAL artwork** | fragment cục bộ không chứng minh wall continuity/occlusion quanh mọi pose |
| Pixel HUD ngoài canvas giống baseline | NOT APPLICABLE V3 | reflow worksheet, không tái dùng V1 pixel audit |
| Runtime/device/iOS/Safari/latency/FPS/input/feel/playtest | NOT CHECKED | static file exports; không implementation/deploy/user acceptance |

Grayscale là cùng raster scene dùng saturation composition, không ảnh ImageGen grayscale. Đánh giá qualitative từ PNG native scale, gallery có tùy chọn1:1; không suy desktop từ portrait. Numeric V2 được giữ, không lặp game tests/build vì không thay implementation.

## CAM-ARPG-02 — còn thiếu, không request approval bản thiếu

**Vấn đề → file:** ticket CONCEPT-02, source B/registration và gallery V3: local artwork occlusion đã có, nhưng contour chưa đúng guide; chưa nối artwork liên tục cho entry/turn/gate/4corners; crowd150/gray chưa đủ hierarchy để chấm full target PASS.

**Việc sửa:** tiếp tục cùng CONCEPT-02, sửa/regenerate artwork theo exact guide/constant height/projection, kiểm alpha registration không nới C2/world; bổ sung camera-only context/cutaway ở các pose còn thiếu bằng actual refs, không mở ENV module kit. Kiểm crowd và cue ở native scale; nếu cần đổi q/lanes/scale/registration hoặc đụng pack geometry thì soạn delta/impact đúng scope trước, không tự tune hoặc cập nhật Bible/DDR. Không dùng approval cũ để duyệt source mới.

**Điều kiện đạt:** source/scene/spec thống nhất angle/scale/geometry, artwork storyboard đủ và crowd hierarchy có bằng chứng đủ AC1–4; không còn core FAIL/MISSING trước request full CAMERA-T01 review. Runtime input/motion/device vẫn thuộc CODE/VERIFY sau lock.

**suggestedPrompt:** `$dungeon-planning next` — repair DR-P1-CONCEPT-02/CAM-ARPG-02 theo V3report: sửa source contour lệch8.588worldpx, hoàn thiện artwork-backed storyboard/crowd hierarchy cùng C2/G2; giữ local cutaway proof và V1/V2, chưa sibling/production. Đủ semantic package mới request visual approval.

No approval/spec lock/production/integration/commit/push/main/Pages/shutdown. Bước này hoàn tất ở **local artwork-backed occlusion experiment + evidence**, full ticket vẫn PARTIAL; không thay goal/approval lịch sử.
