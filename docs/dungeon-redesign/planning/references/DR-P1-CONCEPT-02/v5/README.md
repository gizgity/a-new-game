# Camera ARPG V5 — artwork dùng chung cho entry và NE

Revision **5 · 2026-11-16 · CONCEPT / PROPOSED / full ticket PARTIAL / approval NONE**. Một repair step của CONCEPT-02/CAM-ARPG-02: bổ sung **một north-boundary camera context fragment**, cùng source/anchor cho hai pose entry→NE. Không module kit, sibling, production hoặc runtime. [C2rev1](../../../specs/DR-P1_CAMERA_PROPOSAL.md), G2 và V1–V4 giữ nguyên. CAMERA-T01 vẫn NONE; chưa trình full target review.

- [Gallery before/after +36 PNG đầy kích thước](index.html), [audit](audit-v5.json), [exports](exports-v5.json), [manifest/rights](manifest-v5.json).
- [Source ImageGen mới](source/entry-wall-v5.png), [exact prompt](source/PROMPT_V5.txt), [guide kỹ thuật](source/entry-guide.png), [plane overlay](planes-overlay-v5.png), [registration](registration-v5.json).
- [V4 local alpha/priority proof](../v4/README.md) và [V3 crowd/storyboard](../v3/README.md) là evidence lịch sử riêng, không bị thay bằng V5.

## Một thay đổi / boundary

Trước: V3 có static coordinates ở entry/NE nhưng fragment phía đông-nam M01 nằm ngoài hai cảnh, nên không chứng minh continuity artwork tại đó. Sau: một illustration mới theo **north exposed edges thật** của C00, x1312…1504/y48…128, được đặt một lần ở cùng world anchor(1312,48). Hai camera/player roots cũ: entry(1408,128), NE(1480,152). Không translate wall theo Player, không sinh một ảnh riêng cho mỗi pose hoặc dời actor để tạo continuity giả.

Guide là annotation, không artwork: lấy đúng cell có north neighbor solid trong vùng y<160 của worksheet G2. Face64+cap12 giữ stress choices cũ; **không chốt chiều cao wall kit, gate hoặc collider**. Source mới là raster opaque ImageGen built-in; actual image inputs gồm guide, Q7C approved crowd/arena và V4 chỉ tham khảo vật liệu. Prompt cấm copy painted drift của V4. Broad obsidian facets, không ledge/door/gate thêm. Quyền theo service terms, model/seed NOT_PROVIDED; không third-party, CC0 hoặc độc quyền claim.

Uniform cover-fit source1467×1072 vào guide832×608: scale0.5671641791044776 cả hai trục, cropX±0.0149253731guidepx. Guide origin(32,336)→world(1312,48). G2/C2 q.75/z/lane/atlas/foot/root giữ nguyên. Một raster và một outline clip cho fragment mới; **không loop dựng wall/floor artwork hoặc procedural environment engine**. Runtime floor/atlas/frame accepted được tái sử dụng như V2. Illustration có thể che ground/actor theo stress height; không dùng artwork sửa walkable/physics.

## Evidence / actual so với candidate

36static canvas PNG: 8layouts×2poses×opaque/cut +M390/D1440×2poses grayscale opaque. PNG đúng W/H fixture; không native browser/device viewport measurements. Mỗi cảnh cùng một source/world anchor. Gallery có baseline renderer thật320/1440 và V3 trước ở hai pose tương ứng; baseline khác scene/tick. V5 là **COMPOSITE CONCEPT với shell reflow**, không screenshot dungeon, HUD pixel-preserving hoặc runtime A/B.

| Kiểm | Kết quả và giới hạn |
| --- | --- |
| Shared source/ground anchor | PASS static: entry và NE cùng raster/world anchor;36worksheet comparisons không đổi root/camera/rect/slot/q/z,12comparisons có đúng V3 pose/atlas/player rect |
| Full-size/matrix | PASS static:8layouts,36PNG; Player box full. Không suy motion/follow/input/device |
| North fragment coverage | PASS composition:0low-alpha interior holes,0leak,0alpha contour mismatch; không thay V4 proof hoặc đồng nghĩa painted planes chính xác pixel |
| Painted cap/face | Local qualitative consistent: overlay cho thấy một cap strip và face liên tục theo north guide, không taller columns/ledge mới. Có sai biệt đường seam mảnh giữa painted pixels và guide; không exact pixel equality hoặc approved tolerance. Không chứng nhận V4 south fragment đã sửa |
| Occlusion riêng entry/NE | Entry0opaque Player pixels bị che. NE14…215Player pixels/22…77cue pixels bị opaque fragment che tùy layout; tất cả8layout cut giữ0opaque-pixel priority mismatch cho Player/cue |
| Native-scale hierarchy | Player mint/ivory/cue nhận ra trên320portrait/844landscape/1440desktop và gray đã xem. Chỉ scene0enemy, không crowd150 PASS; phần cut làm wall rất tối, chưa có motion/fade acceptance |
| V1–V4/C2/G2/runtime bảo toàn |267protected files nguyên bytes; gồm source/public, V2–V4, C2/S1/generation/Bible/DDR/GAME_BRIEF/package-lock. Cardrev4 snapshot giữ proof riêng |
| Runtime/input/device/FPS/playtest | NOT CHECKED; không implementation, user approval hoặc lock |

Plane overlay là **annotation trên source**, không artwork mới: mint=ground root, rose=face64/cap boundary, gold=upper edge76. Nó tách semantic planes khỏi alpha check. Không tự đánh PASS full target từ vài seam khớp. Static `cut` vẫn proposal fade toàn fragment18% + re-composite Player/cue; không state machine/LOS/cast. Fan70px/arc1.7 injected chỉ stress annotation, có thể vào solid, không combat hợp lệ. Không crop source/guide/board thành production assets.

## CAM-ARPG-02 còn mở

**Vấn đề → file:** CONCEPT-02; entry/NE đã có cùng artwork context, nhưng chưa wall context tại turn/gate/NW/SW/SE; V4 south painted planes vẫn PARTIAL;150crowd/gray overlap/hierarchy còn V3PARTIAL. Hai still không chứng minh toàn đường đi liên tục hoặc interpolation khi camera follow.

**Việc sửa:** bổ sung context artwork theo đúng biên G2 còn thiếu trong cùng camera ticket, ưu tiên turn/gate; giữ north entry/NE và south local proofs. Đối chiếu crowd150 native-scale/gray, giữ source coords/count/q/actor scale. Nếu giải pháp cần đổi C2/geometry/registration thì soạn delta/impact và approval đúng scope trước, không tự đổi số để làm ảnh đẹp. Chưa ENV kit, CONCEPT-01/03 hoặc production.

**Điều kiện đạt:** đủ camera storyboard/artwork/planes vàcrowd hierarchy theo AC1–4, không core FAIL/MISSING; lúc đó mới trình CAMERA-T01. Runtime/device/input kiểm sau lock, không tạo gate vòng trước concept.

**suggestedPrompt:** `$dungeon-planning next` — repair CONCEPT-02/CAM-ARPG-02 theo V5report: bổ sung artwork-backed turn/gate context đúng G2, tiếp tục planes/corners/crowd hierarchy còn thiếu; bảo toàn entry/NE V5, V4local alpha/priority và numeric C2. Chưa sibling/production; chỉ request full CAMERA-T01 khi package đủ.

Một bước shared entry–NE storyboard hoàn tất; full ticket PARTIAL, visual/lock/playtest approval NONE. Không build/typecheck/game tests vì design-only; chỉ static export/root/alpha/protected/hash/link/status/diff checks. Không commit/push/main/Pages/shutdown.
