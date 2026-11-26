# C2 — Camera ARPG và world lanes P1

Revision: **1 · 2026-11-16 · PROPOSED / APPROVAL NONE**. Owner: DR-P1-CONCEPT-02 repair; study revision2. [Task](../tickets/DR-P1-CONCEPT-02.md), [V2 report](../references/DR-P1-CONCEPT-02/v2/README.md).

Một outcome: camera proposal có phép chiếu/input/lane cụ thể để kiểm, thay cho việc coi ảnh ImageGen V1 là camera đúng geometry. **Không implementation, prototype playable, engine migration hoặc target approved.** Không đổi S1 hiện hành hoặc snapshot/proofs SPEC-03. Đây là delta candidate cần user review; chưa có milestone lock để đánh STALE.

## 1. Baseline → candidate → phạm vi supersede nếu duyệt

Nguồn: user giao “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu” trong hội thoại2026-11-16, rồi `next` giao một repair step. Không phải user chọn engine/góc độ hoặc duyệt ảnh. R01/R06/R11/R12 V1 và Q7A/Q7C accepted giữ scope cũ. Contract world **S1rev4 + placementrev2 + generationrev1**, generatorVersion2 giữ nguyên identity/mask/coords/roster/radius/kill/elite/route/budget.

| Baseline candidate S1§7/10 | C2 proposed delta | Tác động / owner |
| --- | --- | --- |
| Một zoom đồng nhất cho world plane và actor | Mặt đất nén Y với q=3/4; billboard actor vẫn scale đều z | CODE-03/06 sau lock; environment CONCEPT-01 phải vẽ theo projection, không đổi collider |
| zoom=min(W,H)/(16D) | z=min(W/(16D),H/(16Dq)); deprojected span mỗi trục≥16D | Không fit toàn map, không actor scale theo thiết bị ngoài camera zoom |
| Circle7D trên screen | World circle7D chiếu thành ellipse có bán trục7Dz và7Dzq | Không đổi target/cast range7D, LOS/physics vẫn world Euclidean |
| Pointer/camera inverse uniform | Inverse riêng Y chia q; touch drag/aim đổi sang world trước normalize | CODE-03/07; P3/P6 revalidate actual input, không thêm auto-assistance |
| W-I05 chưa lane cụ thể | Header44, HUD/map slot riêng, touch move/aim pads hoặc keyboard hint riêng | Chỉ fixture P1; không layout toàn combat3skills P6 hoặc giả resource |

Nếu user duyệt C2, scope supersede chỉ S1§7 uniform projection/zoom/transform và W-I05 lane tương ứng; generation§2/geometry/queries/gate/fog/world data/RNG không bị thay. Hiện **Supersedes NONE**; consumers không được chọn C2 như active contract từ metadata/proofs. Art Bible/DDR không sửa; direction chốt sau này theo invocation `$design-decision` trước cập nhật Bible, không cần DDR để soạn proposal này.

## 2. Projection, camera và visible domain

D=32 world px từ R01. World X phải/Y xuống giữ nguyên; không yaw/orbit, không perspective/horizon. Fixed oblique **orthographic giả lập**, không chọn backend 3D. q=0.75 là candidate rational thuận tiện kiểm toán. `asin(q)=48.5903778907°` chỉ equivalent của một mặt đất lý tưởng, **không góc được đo từ ảnh V1 hoặc camera runtime**. V1 prompt50–55° chỉ study lịch sử; không được dùng để claim cùng projection chính xác.

Với playRect CSS `(rx,ry,W,H)`, camera ground center C và world point P:

~~~text
z = min(W/(16*D), H/(16*D*q))
screenX = rx + W/2 + z * (P.x-C.x)
screenY = ry + H/2 + z*q * (P.y-C.y)
worldX  = C.x + (screenX-rx-W/2)/z
worldY  = C.y + (screenY-ry-H/2)/(z*q)
visibleGround = [Cx-W/(2z), Cx+W/(2z)] × [Cy-H/(2zq), Cy+H/(2zq)]
~~~

W/H là **sau** lanes/safe-area; phải dương, không fallback zoom khác nếu layout lỗi. DPR chỉ framebuffer, không thêm vào z. World span `(W/z,H/(zq))`, chia D được bảng§5. Trục ngắn theo **world sau inverse**, không lấy chiều ellipse bằng CSS rồi gọi nó16D. Body/collider center query dùng cùng visibleGround không shake; draw sprites có thể spill/crop ở mép viewport nhưng không mở rộng target range. Không dùng billboard AABB làm collision/cast range.

Desired center = Player + unit world aim × tối đa0.75D; không aim thì offset0, không pan tới target xa/chưa khám phá. Follow giữ `a=1-exp(-min(dt,0.1)/0.08)` presentation time; pause/transform freeze; resume bỏ hidden dt; entry/teleport snap, không pan xuyên map. Sau smooth, clamp **camera quanh Player** từng trục:

~~~text
abs(Cx-Player.x) <= W/(2z)   - 7.25D
abs(Cy-Player.y) <= H/(2zq) - 7.25D
~~~

Aim desired giới hạn vector length0.75D; lag-clamp trên là guard riêng, không tăng aim-offset cap. Vòng7D luôn có ít nhất0.25D world margin mỗi phía; khi guard7.25D vừa chạm rectangle, **aim7D vẫn còn margin**, không nói aim ring chạm mép. `z` mới giữ16D nên budget trên trục hạn chế vẫn0.75D. Không clamp C vào world bounds; backdrop đen ngoài walkable/bounds không là exit đi được. Shake chỉ render, inverse/query luôn unshaken, restore trước đọc pointer.

## 3. Input/lifecycle và sprite registration

- Desktop: client→trừ canvasRect CSS→logical CSS viewport (không DPR)→inverse ở§2. Aim direction từ inverse point−Player, world angle=`atan2(dy,dx)`; range/LOS/7D shared. Pointer ngoài canvas không được cast xuyên HUD; giữ semantics hold/release/cancel/fresh press. Không suy latency/p95 từ roundtrip toán.
- Touch aim drag vector CSS `(dx,dy)` đổi `v=(dx,dy/q)` rồi normalize/atan2 trong world. Ground point preview là Player+unit world×range, sau đó project lại. Không giữ angleCSS như angleWorld khi q≠1.
- Touch movement dùng cùng inverse-vector rồi normalize **một lần** trước speed world260px/s baseline; không nhân speed bù camera hoặc theo thiết bị. Keyboard WASD giữ world axes; joystick cho screen-directed movement nên cần device feel review P1/P3/P6. Không auto-aim/new assistance.
- Actor facing4directions giữ `artDirection(worldAngle)` baseline ở lượt proposal này; không thêm facings/rotate whole humanoid. Projected weapon alignment lúc aim diagonal cần P3 animation/VFX revalidation; worksheet chỉ idle cardinal, không claim motion alignment PASS.
- Resize/orientation/blur/pause/node-exit: hủy held/armed/captures/preview trước tick sau; resize tính rect/z mới, snap camera an toàn, cần fresh press. Resume giữ live fog/session nhưng không giữ thao tác đang giữ; error/retry/reset không click-through. Target fixture không tự triển khai lifecycle này.

Billboard sprite scale `(z,z)` giữ body40/36/38/36/50worldpx Player/Grunt/Archer/Volatile/Bulwark. **Không scale Y sprite bằng q**, không đổi atlas/animation/handedness/collider. Actor root world/collider không dời; source frame dùng trim metadata/sourceSize gốc, không đo lại từ ảnh generated.

Proposed standing anchor: local foot offsets từ idle south frame metadata so với image-center: Player12, Grunt18, Archer19, Volatile18, Bulwark25worldpx. Sprite translation CSS thêm `(0,−(1−q)*footOffset*z)` ngoài projected root; foot pixel registration nằm tại project(root+(0,footOffset)), body height vẫn40z. Giữ root simulation nguyên. Đây là **proposal registration cho standing study**, không chứng minh mọi animation frame cùng foot/height; CODE/VERIFY cần đối chiếu frame registration gốc và motion trước integration. Death/airborne/Boss không được áp bảng idle này một cách mù quáng.

Painter order proposed: environment dưới body/cue; role sprites theo world ground-footY rồi ID; Player ưu tiên như depth baseline. Không dịch actors để tránh overlap trong ảnh. Ground cue dùng cùng plane projection, preparation/imminent shape/style từ baseline; worksheet inject hai legacy fans range70/arc1.7 có nhãn, **không G2 combat/threat state hoặc tuning mới**. Actual actions/moves/VFX thuộc P2/P3/P4.

## 4. Occlusion và ranh giới camera–environment

Rule proposed cho CONCEPT-01/ART-01/CODE-06: wall root/footprint gắn đúng solid mask, không tự thay walkable; side/top faces có declared screen occlusion footprint. Tránh tall foreground walls; near-wall cutaway bắt buộc khi footprint che Player hoặc instant cue. Body và priority cues phải được render ở trên occluder hoặc cutaway phần che; không đổi zoom/actor/pack vị trí để lách. Bảo toàn hướng vật liệu/role baseline cho tới artwork được duyệt riêng.

Study V2 chỉ có floor approved lặp lại/clip theo mask và atlas approved, **không có wall/gate art mới**, không dựng environment bằng procedural Graphics. Black solid/backdrop và diagnostic AABB là **annotation kỹ thuật**, không wall production hoặc ENV-T01. AABB occluder đánh dấu phần nguy cơ trên billboard không chứng minh cutaway với wall alpha thật. Kích thước/độ cao/fade/silhouette cuối của wall phải có artwork-backed study trước full camera target; không chốt một wall kit từ phép tính này. Đây là gap còn lại CAM-ARPG-02, không gán PASS.

## 5. P1 lanes và safe-area — candidate số cụ thể

Insets `[top,right,bottom,left]` lấy CSS env runtime khi implement; fixture số dưới là giả lập để kiểm phép tính, không đo notch thiết bị thật. Usable rect: margin ngang8touch/24fine, top/bottom8 cộng insets. Header44px, mỗi action44×44, gap4. Ba actions reset/locale/pause; không giảm hit target để nhét chữ. Touch header fit320 có label reset ngắn và accessible name đầy đủ; không dùng header40 cũ.

Portrait/tablet/fine: sau header gap8, HUD128 có slot map112×112 với8px padding phải; gap8 rồi world; dưới world gap8 là touch pads144px hoặc keyboard hint lane56px. HUD text không lấn slot. Landscape touch: dưới header gap8; world ở giữa hai side lanes128px, mỗi bên gap8; HUD info80px trên left, move pad phần left còn lại sau gap8; map112px trên right, aim pad phần right còn lại sau gap8. Minimap chỉ **slot**, không contents/glyph/fog design của CONCEPT-03.

| Viewport / input / insets | playRect x,y,w,h CSSpx | z | world span X,Y (D) | Player idle height CSSpx | map slot x,y,w,h |
| --- | --- | --- | --- | --- | --- |
|320×720 touch /0,0,0,0 |8,196,304,364 |0.59375 |16,25.543860 |23.75 |192,68,112,112 |
|390×844 touch /0,0,0,0 |8,196,374,488 |0.73046875 |16,27.836007 |29.21875 |262,68,112,112 |
|844×390 touch /0,0,0,0 |144,60,556,322 |0.838541667 |20.720497,16 |33.541667 |716,60,112,112 |
|768×1024 touch /0,0,0,0 |8,196,752,668 |1.46875 |16,18.950355 |58.75 |640,68,112,112 |
|1440×1000 fine /0,0,0,0 |24,196,1392,732 |1.90625 |22.819672,16 |76.25 |1296,68,112,112 |
|1920×1080 fine /0,0,0,0 |24,196,1872,812 |2.114583333 |27.665025,16 |84.583333 |1776,68,112,112 |
|390×844 touch /24,0,16,0 |8,220,374,448 |0.73046875 |16,25.554367 |29.21875 |262,92,112,112 |
|844×390 touch /0,44,21,44 |188,60,468,301 |0.783854167 |18.657807,16 |31.354167 |672,60,112,112 |

Body **world height không đổi** nhưng CSS size desktop lớn hơn S1 uniform projection vì trục hạn chế là H/(16Dq). Đây là tác động cần visual review, không gọi scale parity PASS từ cùng40worldpx. Slot/pads/header không overlap playRect trong worksheet; mọi touch target≥44 ở fixture này, không claim mọi viewport/OS/input precision đã kiểm.

P1 control scope chỉ movement/aim/pause/retry/reset; không vẽ HP/charges/timers/attack resources giả từ legacy HUD. Playing không có overlay che world. Paused/error có thể hiển thị dialog vì simulation/input đã freeze; resume/retry cần fresh press, error không spawn/commit entry. K-U/P6 shell cuối phải giữ geometry hoặc trình delta/revalidation; lane này không tự approve UX combat3skill.

### Labels và i18n contract (docs only)

| Key | vi | en | Binding |
| --- | --- | --- | --- |
| move / aim / pause / resume / language | Di chuyển / Ngắm / Tạm dừng / Tiếp tục / Ngôn ngữ | Move / Aim / Pause / Resume / Language | Reuse API t(key) và cả dictionaries hiện có |
| worldFixtureTitle | Hầm Ấn Vỡ | Fractured Seal Dungeon | New proposed key, không hardcode runtime |
| worldFixtureMode | Fixture P1 · không combat | P1 fixture · no combat | Chỉ entry thử world |
| worldReset | Đặt lại | Reset | Accessible label đầy đủ cho44px header button |
| worldAim | Vùng ngắm thủ công | Manual aim area | Touch pad aria label; move pad dùng touchMove hiện có |
| worldKeys | WASD di chuyển · Chuột ngắm · Esc tạm dừng | WASD move · Mouse aim · Esc pause | Keyboard hint lane |
| dungeonMap / mapUnexplored / worldLoadFailed / worldRetry | Bản đồ / Chưa khám phá / Không tải được dungeon / Thử lại | Map / Unexplored / Dungeon could not load / Retry | S1 proposed keys, CONCEPT-03 chốt nội dung map/legend |

No dictionary source changes. “COMPOSITE KỸ THUẬT”, case IDs/counts/q/slot waiting labels trên worksheet là review annotations, **không player-facing UI copy**. Scene.html dictionary riêng chỉ cho artifact tĩnh, không API replacement hoặc module game.

## 6. Evidence và điều kiện review

[Worksheet JSON](../references/DR-P1-CONCEPT-02/v2/worksheet-v2.json): C00 seed808/t1,644actual members; C07 syntheticcap/t3,1750members, M01=150. Geometry static theo generationrev1, không generator implementation/MapDefinition runtime hash. Pose root16px kiểm trên whole-cell mask; gate-before ở(1408,4864), cách gate32px; SW/SE Boss-room poses là **static placement với gate OPEN**, không chứng minh đường đi qua gate CLOSED. Literal bounds corners là solid, không đặt Player vào đó.

400camera cases ×81roundtrips =32,400 phép tính; max roundtrip residual1.47e−12CSSpx, guard7.25D không vượt rect. Đây là analytic worksheet, không actual input event roundtrip hoặc follow feel. 50static browser exports có Player billboard fully inside; subset30/60/80/120 lấy coordinates nguồn, không natural aggro/activation, không giảm roster production. Count150 có crop tự nhiên do camera: portrait146full/4partial, landscape/fine138full/12partial. Không di chuyển/fit lại để giấu clipping. Body overlap/readability còn cần artwork-backed study, không coi mọi member đều phải hiện đủ trong cùng viewport.

**Full CAMERA-T01 chưa review-ready:** numeric/layout repair có evidence; wall-aware occlusion/storyboard còn diagnostic, không artwork-backed target; crowd/priority cue overlap, actual scale/foot motion và camera angle consistency chưa visual-verified. Technical numeric PASS khác full visual acceptance. Next repair CAM-ARPG-02 trong CONCEPT-02; chưa ENV/MINIMAP sibling hoặc production.
