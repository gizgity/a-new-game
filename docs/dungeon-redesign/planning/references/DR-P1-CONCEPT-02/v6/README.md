# Camera ARPG V6 — turn/gate và các góc còn thiếu

Revision **6 · 2026-11-16 · CONCEPT / PROPOSED / full ticket PARTIAL / approval NONE**. Một repair step CONCEPT-02/CAM-ARPG-02: bổ sung artwork camera context cho **turn, gate, NW, SW, SE**, giữ C2/G2. Không ENV kit, sibling, production hoặc runtime. CAMERA-T01 vẫn NONE.

- [Gallery before/after và90PNG](index.html), [audit](audit-v6.json), [exports](exports-v6.json), [manifest/rights/prompt bindings](manifest-v6.json), [registration](registration-v6.json).
- Sources chọn: [turn A](source/turn-wall-v6.png), [NW B](source/northwest-wall-v6b.png), [gate B](source/gate-wall-v6b.png), [Boss-south A dùng chung SW/SE](source/boss-south-wall-v6.png).
- Exact prompts chọn: [turn](source/PROMPT_turn.txt), [NW B](source/PROMPT_northwest_B.txt), [gate B](source/PROMPT_gate_B.txt), [Boss-south](source/PROMPT_boss-south.txt).
- Plane overlays: [turn](planes-turn.png), [NW](planes-northwest.png), [gate](planes-gate.png), [Boss-south](planes-boss-south.png). Mint=ground root, rose=face64/cap boundary, gold=upper edge76; đây là annotation, không artwork mới.

## Một thay đổi / scope

Trước V5 có entry/NE nhưng các pose còn lại chỉ có G2 floor/mask; local south fragment V4 ngoài nhiều cảnh. Sau V6 có bốn **illustration camera context cố định** gắn đúng exposed cell edges C00; không lặp/ghép module để tạo world, không source/public/runtime. Mỗi cảnh đặt một raster theo registration; SW/SE dùng **cùng source và world anchor**, không dời wall theo Player. Không tạo gate door/beam mới: central gap giữa hai shoulders vẫn trống; amber gate line cũ chỉ annotation.

| Context / poses | G2 edges / source guide | Anchor world / image | Chọn |
| --- | --- | --- | --- |
| turn |23south edges,2fragments;1152×504 |(1008,2000)/(32,184) | A |
| NW |22north edges,2fragments;1152×480 |(1136,384)/(32,184) | B |
| gate |24north edges,2fragments;1216×408 |(1120,4928)/(32,184) | B |
| Boss-south / SW,SE |42south edges,1continuous strip;1408×576 |(1072,5344)/(32,184) | A |

Guide chỉ là technical annotation từ worksheet G2: horizontal root edge kiểm cell walkable/neighbor solid; gaps được tách polygon, không nối ngang lối đi.111edges đúng mask. Face64+cap12 giữ stress choices cũ, **không wall/collider/module/gate dimension spec**. q=.75 vàpixelScale2 cho guide; source cover-fit uniform cả hai trục. Actual source sizes/scale/crop trong audit; không stretch hoặc đổi geometry/actor/lanes để khớp ảnh.

## Source, revision và consistency

ImageGen **built-in**: bốn source A dùng actual guide/Q7C accepted crowd-arena/V5 material inspiration; V5 chỉ proposal, không approval mới. NW/gate A có painted cap/contour drift rõ qua overlay, **REJECTED cho current context**, vẫn giữ [NW A](source/northwest-wall-v6.png)/[gate A](source/gate-wall-v6.png) và exact prompts. Không dùng alpha PASS hợp thức hóa chúng.

Sửa NW/gate B bằng exact guide làm edit target +Q7C runtime làm palette input, bỏ geometry inspiration từ V5. B giữ các bậc/cap/face sát guide hơn, không sửa mask hoặc affine-warp source để khớp. Selected overlays cho thấy cap/face local consistent qualitative với cùng page-vertical extrusion, không taller columns/ledge/bridge mới; có thin seam/antialias residuals, **không exact pixel equality, approved tolerance hoặc full target approval**. Không chứng nhận south fragment V4 đã sửa.

Large quiet obsidian facets, dim gray-blue, Player/cue nổi hơn environment trong những cảnh0enemy đã xem; B thiên mảng lớn hơn A, vẫn proposal. Source opaque có dark bleed ngoài contour; exact G2 clip chỉ quyết alpha, không định nghĩa lại painted planes. Output theo service terms, model/seed NOT_PROVIDED; actual inputs/prompt/hash/source/rejected attempts trong manifest. Không third-party/CC0/exclusivity claim hoặc crop concept thành production.

## Evidence / giới hạn

90static canvas PNG =8layouts×5poses×opaque/cut +M390/D1440×5poses cut grayscale. Sửa hai source B chỉ xuất lại36cảnh bị ảnh hưởng;54cảnh khác giữ nguyên. PNG đúng W/H fixture, **không browser/device viewport measurement**. Gallery có baseline renderer thật320/1440 và V3 before cùng pose M390/D1440. Baseline khác world/tick; V6 là COMPOSITE CONCEPT/shell reflow, không screenshot dungeon, HUD pixel-preserving hoặc runtime A/B.

| Kiểm | Kết quả / giới hạn |
| --- | --- |
| C2/G2/atlas/lane | PASS static:90worksheet+30V3comparisons0root/camera/rect/slot/q/z/player-atlas drift;111exposed G2edges hợp lệ |
| Full-size/Player crop | PASS static:90PNG/8layouts, Player box full; không actor scaling/count/position tune |
| Alpha coverage | PASS composition:0low-alpha interior holes,0leak,0alpha contour mismatch; không tự là painted-plane proof |
| Shared SW/SE context | PASS static: source/anchor giống nhau giữa hai pose vàmọi layout; không full illustrated world hoặc continuous follow/traversal proof |
| Player/cue occlusion | Opaque: turn/gate0Player overlap; NW0…4, SW227…2872, SE234…2971Player pixels tùy layout. Cut8layouts×5poses giữ0Player/cue opaque-pixel priority mismatch |
| Native scale / gray | Đã xem320/390portrait,844landscape,1440desktop vàgray SW/SE: Player/cue tìm lại được sau cut. Chỉ0enemy, không crowd150 PASS; foreground cut18% làm wall rất tối, chưa motion/fade approval |
| Bảo toàn |324protected files nguyên bytes: source/public/V2–V5/C2/S1/G2/Bible/DDR/GAME_BRIEF/package-lock. Cardrev5 snapshot giữ proof riêng |
| Runtime/input/device/iOS/Safari/FPS/playtest | NOT CHECKED; static study không thay CODE/VERIFY/user acceptance |

Cut vẫn proposal toàn fragment fade18%+re-composite Player/cue, không state machine/follow behavior hoặc threat system. Injected fan70px/arc1.7 chỉ stress annotation, có thể vào solid, không valid G2 cast/LOS. SW/SE là static placements Boss-room gateOPEN như V2, không traversal qua gateCLOSED. Context ở từng still không chứng minh các biên world được illustrated liên tục khi chạy giữa chúng; không giả thành full ENV target.

## CAM-ARPG-02 còn mở

**Vấn đề → file:** CONCEPT-02. Năm pose thiếu trước đây nay có artwork context vàlocal registration/priority proof; **không tiếp tục ghi thiếu toàn bộ turn/gate/NW/SW/SE**. Full target vẫn PARTIAL vì south fragment V4 painted planes chưa nhất quán toàn contour,150crowd/gray overlap/hierarchy còn V3PARTIAL, continuity giữa các context chưa được chứng minh. V4alpha vàV5entry/NE proof giữ nguyên.

**Việc sửa:** trong cùng camera ticket, sửa south fragment painted planes theo exact guide và đối chiếu crowd150 native scale/gray với source coords/count/q/actor scale nguyên trạng. Audit continuity giữa context ở phạm vi camera target thật; không lấy thiếu full ENV production làm gate vòng. Nếu cần đổi C2/geometry/registration/crowd visibility policy, soạn delta/impact proposal đúng scope trước approval; không tự giảm count/fit/dời actors hoặc đổi Bible/DDR. Chưa sibling/production.

**Điều kiện đạt:** camera storyboard/planes/crowd hierarchy đủ AC1–4 vàkhông core FAIL/MISSING; mới request CAMERA-T01. Runtime/input/device sau lock; static technical PASS không visual/playtest approval.

**suggestedPrompt:** `$dungeon-planning next` — repair CONCEPT-02/CAM-ARPG-02 theo V6report: sửa south painted planes V4 và crowd150/gray hierarchy đúng C2/G2, audit continuity còn lại; giữ V5entry/NE,V6turn/gate/NW/SW/SE cùngnumeric/local proofs. Chưa sibling/production; đủ semantic package mới request CAMERA-T01.

Một bước bổ sung missing storyboard contexts hoàn tất; full ticket PARTIAL,3targets/lock/visual/playtest approval NONE. Không game build/typecheck/tests vì design-only; focused static export/plane/root/alpha/protected/hash/link/status/diff checks. Không commit/push/main/Pages/shutdown.
