# ENV V1 — bản phác registration và contract sản xuất riêng

Revision1 · 2026-11-16 · **PROPOSED / PARTIAL — KHÔNG PHẢI EXPORT SHEET ĐÃ KHÓA**.
Owner CONCEPT-01. Camera [V7/C2/Addendum đã duyệt](../../DR-P1-CONCEPT-02/v7/APPROVAL_V7.json), ENV chưa approval; S1§9/generationrev1 giữ nguyên geometry. Inventory là illustration tham khảo kiểu dáng; chưa có ảnh registered đủ để xem bảng số dưới là target đã verify.

## 1. Đơn vị và cách đăng ký dự kiến

- D=32worldpx. Ground projection `(x,y)→(x,.75y)`, actors uniform billboard theo C2. Không scale ảnh actor để khớp board. Floor source ở **world-plane**, camera nén Y đúng một lần; artwork wall có cap/face được vẽ sẵn theo C2, render uniform z, không nén Y lần hai.
- Proposal pixelScale=2sourcepx/1worldpx cho kit; pad8worldpx mỗi phía, alpha thật ở wall/overlay. Floor field RGB, lớp overlay RGBA. Kích thước/pivot là đề xuất cần guide+ảnh thật để chốt; không đo board rồi gọi pixel-perfect.
- Với footprint polygon `P`, source wall bounds ở z=1 là `[minX−8,min(.75Y)−64−8,maxX+8,max(.75Y)+8]`; source size bằng2×span, pivot nguồn là `2×(−minX+8,−min(.75Y)+64+8)` so root tại `(0,0)`. Wall face64worldpx, thickness16groundpx cho cap12projectedpx: tổng south-wall76px, nằm trong camera stress envelope hiện đã kiểm. Không mặc định mọi corner/gate cùng hình chữ nhật đó.
- Ground modules dùng world-plane bounds +pad8, source size2×span, pivot2×offset root. Padding trong ảnh phải là alpha/bleed đúng loại, không trở thành walkable hoặc mở rộng collision. Color artwork không sinh mask.
- Mỗi orientation N/E/S/W cần illustration/guide được đối chiếu riêng. D4 geometry của generator không cho phép xoay PNG wall/cap một cách mù quáng; floor joints có thể theo ground transform nếu seam và projection giữ đúng. Không xoay humanoid hoặc thay lighting để hợp crop.

## 2. Inventory → footprint → source contract dự kiến

| Family | Footprint/anchor dự kiến | Source/occlusion/kiểm còn thiếu |
| --- | --- | --- |
| ENV-01 floor | Một field512×512worldpx, root tại góc trên trái; sampler concept dùng crop716²→512² trước C2projection | Production source riêng1024² RGB +edge bleed; phải kiểm seamless cả4seams. V1 chỉ thử vật liệu, không chứng nhận seamless |
| ENV-02 straight | Footprint256×16, root NW `(0,0)`; source544×184 với pad và face ở§1, pivot `(16,144)` | Cần exact guide/cap-face source cả4orientations; board ratio không là proof số64/12 |
| ENV-03 outer corner | L footprint trong128², các nhánh dày16; root NW, source288×352 theo công thức, pivot `(16,144)` | Cần guide từng orientation và join với straight không seam/overhang; không lấy crop board làm module |
| ENV-04 inner corner | Concave wall theo footprint solid của corner, bbox128²; root và source như§1 | Polygon phải chỉ rõ convex/concave sides theo mask ở mockup; chưa có source registered hoặc inside/outside sheet đủ |
| ENV-05 corridor join | Overlay trên giao hành lang width6D, bbox8D×8D, root junction center; không raised spine | Ground source544²RGBA theo bbox+pad; overlay clip vào walkable, phải cóT/L/+ hoặc actual G2joins có owner; không thêm đường/collider |
| ENV-06 pocket rim | Đoạn perimeter của pocket radius9D; root đầu segment, phải bám boundary conservative16pxcell hiện hành | Wall/rim source extent tính từ polygon và§1, không vẽ một circle trơn rồi gọi nó collider. Chưa có seam/turn/edge kit thật |
| ENV-07 entry sill | Ground bbox6D×2D, root tâm threshold, source416×160RGBA theo bbox+pad | Flat/open, không altar/reward. Cần đặt đúng entry G2 và mask overlay không tạo bậc giả |
| ENV-08 gate | Opening6D clear, piers16px ở **ngoài** hai đầu opening; total width224px; footprint slab thickness16, root tâm gate segment | Source480×184 dự kiến theo§1 với root `(0,0)` centered footprint, pivot `(240,144)`;4states×4orientations cần source/guide thật và mockup đúng gate G2. Board opening widths chưa registration-verified |
| ENV-09 Boss accent | Flat overlay trong room diameter22D, patch512² root tâm; không thay room/moves | Source1056²RGBA có pad; broad broken engraving, không threat circle/hazard. Cần full room composition và nối gate/entry; board không approve Boss identity |
| ENV-10 backdrop edge | Art chỉ ở solid/outside; source patch256²worldplane với root theo boundary, fade vào void | Source544², alpha/edge phải không gợi một exit đi được. Cần actual edge kit và4corners; black worksheet chưa là full ENV |

Sizes trên mô tả source **dự kiến sau approval+lock**, không yêu cầu ART dùng lại concept crops hoặc cho rằng exports đã tồn tại. Runtime culling/caching không đổi bounds/hitbox hoặc locale/device gameplay.

## 3. Gate states — semantics bắt buộc giữ

| State | Hình candidate trong inventory | Collision/intent cần đối chiếu |
| --- | --- | --- |
| locked |3plate hình thoi khóa vào nhau giữa hai piers | Gate đóng; không khe nhìn như lối đi được; tiến trình thực từ reducer K-W, không timer giả |
| open | Plates rút hoàn toàn; opening trống | Gate mở, piers ngoài6Dclear; không lintel/bar chắn sprite hoặc làm hẹp corridor |
| engaged | Shutter với seam răng cưa/double clamp khác locked | Gate đóng trong combat; khác silhouette khi grayscale, không chỉ recolor; không tự chỉnh Boss state |
| cleared | Opening trống, clasp gãy chìm thành flat inlay | Passable và khác open; không debris collider/loot/reward mới |

Đây chỉ là mapping art→state S1, không tự unlock/trigger Boss; width/footprint/roots thực còn phải revalidate theo gate C00 `(1408,4896)` và biến đổi release. V1 chưa có game-state hoặc collision overlay cho cả4states.

## 4. Ba biến thể trong cùng biome — chưa full architecture closure

| Variant ID từ layout draw5 G2 | Đề xuất cách tổ chức | Đã có / còn thiếu |
| --- | --- | --- |
|1 | Các mảng dài, hai dải seam thẳng cách xa; border theo nhịp dài | Material triptych panel1 và static floor matrix. Rim/wall/joins/threshold articulation vẫn chưa có bộ riêng hoặc proof tổ chức chung đủ rõ |
|2 | Broken concentric arcs và khe radial chìm, khoảng trống rộng | Panel2, cùng matrix/coords. Chưa full architecture/pocket rim assembly |
|3 | Trapezoid so le, cặp diagonal seam lệch, junction bất đối xứng | Panel3 khác hẳn1/2 bằng joint organization, không recolor. Chưa đủ wall/joins/gate context riêng |

ENV-02/03/04/07/08/10 có thể dùng chung source family trong cả3variants nếu vẫn đủ khác biệt architecture được user duyệt. ENV-01/05/06/09 cần mapping joint/rim arrangement và actual scenes trước lock; **không lấy ba floor crops làm proof ba biến thể kiến trúc hoàn chỉnh**. Static inject variant trên cùng seed chỉ so art, không rewrite layout.variant=3 của C00 hoặc giả seed đã sinh variant1/2.

## 5. Cutaway proposal — giữ camera target, cần ENV revalidation

Candidate kế thừa chỉ fade illustration/occluder đang che Player hoặc instant cue về18%; cue nằm trên enemy/environment, Player cuối như C2/Addendum. Đề xuất dùng declared occlusion polygon của mỗi module, không GPU alpha-readback mỗi frame. Điều kiện che dựa screen overlap; trước render frame cần bảo toàn Player/cue. Timing/transition cụ thể chưa khóa trong ENV V1; vẫn là issue cần closure bằng contract/lifecycle và storyboard, không suy motion từ static cut.

Các83floor mockups vẫn dùng sáu illustration V7 và cut rule camera gốc, **không verify module/fade contract mới**. Chưa triển khai hoặc approve renderer; asset production/integration chỉ sau ENV target+P1 lock đúng scope.
