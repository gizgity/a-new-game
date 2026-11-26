# Camera ARPG V4 — sửa local alpha registration

Revision: **4 · 2026-11-16 · PROPOSED / PARTIAL / APPROVAL NONE**. User `$dungeon-planning next` giao một repair step CONCEPT-02/CAM-ARPG-02. Lượt này chỉ sửa **coverage/contour của một wall fragment cục bộ**; không ENV kit, full storyboard, crowd redesign hoặc runtime. [C2rev1](../../../specs/DR-P1_CAMERA_PROPOSAL.md), G2 và V1–V3 giữ nguyên. **DR-CAMERA-T01 vẫn NONE, full target chưa review-ready.**

- [Gallery before/V3/V4 và18full-size static canvas PNG](index.html).
- [Source mới](source/wall-material-v4.png), [exact ImageGen prompt](source/PROMPT_V4.txt), [audit](audit-v4.json), [exports](exports-v4.json), [manifest](manifest-v4.json).
- [Technical guide cũ](../v3/source/registration-guide.png), [registration/ground roots cũ](../v3/registration-v3.json), [V3report/storyboard/crowd](../v3/README.md).

## Thay đổi và điều kiện đạt của bước này

V3 sourceB fit theo alpha bbox có shortfall8.588worldpx và vùng bên trong guide bị hở. **Không sửa lại sourceB hoặc xóa FAIL lịch sử.** V4 sinh một **opaque material plate** bằng ImageGen built-in: actual guide, sourceB chỉ làm material inspiration và approved Q7C crowd/arena làm image inputs. Có bleed vật liệu đầy frame để một clip có sẵn quyết định contour; không đòi ImageGen sinh alpha đúng từng pixel.

Điều kiện local: mask/C2/world/actor không đổi; PNG đủW/H; vùng bên trong mask không hở, bên ngoài không leak, alpha contour không lệch; Player/cue giữ priority sau cutaway. Không lấy các kiểm này làm chứng nhận geometry của những bevel được vẽ bên trong ảnh.

**Delta phương pháp, không gameplay/spec delta:** từ sourceB có transparent silhouette tự quyết vùng phủ sang raster vật liệu opaque + **chính polygon clip đã có ở V3**. Chỉ một illustration cục bộ, đặt một lần ở anchor cũ. Không loop dựng tường/floor hoặc procedural art engine. Không SVG/Graphics thay artwork. C2/world/mask/roster/actor nguồn không đổi; không sửa Bible/DDR hoặc approval. Chưa source/module/target production.

Source1160×1355 cover-fit **uniform** vào guide768×896 bằng scale0.6620689655, crop Y±0.551724guidepx; X/Y cùng scale. Root guide(32,864) vẫn world(1504,896), south exposed edges x1504…1680/y720…896; face64+bevel12 vẫn stress choice của V3, chưa wall spec. Ảnh sinh chỉ cấp vật liệu; geometry lấy từ G2 clip, không suy geometry/angle từ generated pixels. Bleed ngoài mask không render thành floor mới.

## Evidence và giới hạn

18exports:8layouts×opaque/cut +M390/D1440cut grayscale. Static canvas PNG đúng kích thước fixture; không native-device/browser-viewport measurements. Full renderer baseline thật M320/D1440 đặt cạnh reflow trong gallery, khác scene/tick, không runtime A/B/pixel-preserving HUD. Grayscale từ cùng raster composition, không ImageGen grayscale.

| Kiểm | Kết quả | Evidence / giới hạn |
| --- | --- | --- |
| Contour/alpha local | PASS composition |8layouts: trước255…3912pixels alpha<128 trong interior mask, V4=0; leak0; exact alpha mismatch0. Ngưỡng<128 không tính alpha254 là lỗ |
| C2/Player root/rect/z/atlas/slot | PASS unchanged |18comparisons khớp V3; không dịch/fit actor/world hoặc đổi q |
| Opaque wall/cut Player vàcue | PASS local experiment |100%opaque Player pixels bị che ởopaque; cut ưu tiên0pixel mismatch Player/cue. Fan70px/arc1.7 injected chỉ occlusion annotation, có thể vào solid; không combat/LOS/cast |
| Palette/material/P0 local | PARTIAL qualitative | dark obsidian broad facets, không halo; Player/cue tìm lại được sau cut ở320 vàdesktop/gray. Không exact HEX hoặc user approval |
| Painted bevel/plane matching | **PARTIAL** | vài cap/seam bên trong raster chưa khớp hoàn toàn contour ngoài ởopaque desktop; clip đúng alpha không tự sửa material planes hoặc chứng minh camera angle |
| Storyboard entry/turn/gate/4corners | **NOT REPAIRED ở bước này** | source chỉ M01 fragment, V3 geometry/storyboard/artwork gaps giữ nguyên |
| Crowd30–150/gray | **V3 PARTIAL giữ nguyên** | không chạy lại vì không sửa crowd;150overlap/hierarchy còn phải giải quyết, không giảm roster/đổi scale để giấu |
| Runtime/input/motion/device/iOS/Safari/FPS | NOT CHECKED | không source/public/production implementation; không user playtest/visual acceptance |

V1/V2/V3 và cardrev3 giữ hashes/proofs; [card snapshot](../../../../../combat-v2/tasks/DR-P1-CONCEPT-02_R3_HISTORY.md). Source ImageGen theo service terms, không third-party art hoặc khẳng định CC0/độc quyền; model/seed không được cung cấp. Source/guide/concept không crop thành runtime assets.

## CAM-ARPG-02 còn mở

**Vấn đề → file:** CONCEPT-02; alpha coverage local đã có V4proof, nhưng painted bevel alignment còn PARTIAL và chưa có artwork-backed continuity ở entry/turn/gate/4corners;150crowd/gray hierarchy chưa PASS. Không tiếp tục gọi coverage8.588worldpx của sourceB là lỗi chưa sửa của V4composition, cũng không xóa nó khỏi lịch sử.

**Việc sửa:** tiếp tục cùng CONCEPT-02, hoàn thiện artwork camera context/planes/occlusion ở các pose còn thiếu bằng actual refs và G2/C2 đúng scale. Dùng local V4contour/priority proof làm ranh giới kỹ thuật; không dùng nó thay semantic art review. Kiểm crowd/readability native scale vàgray, giữ coords/count/scale; nếu thực sự cần đổi camera/registration/lanes/geometry thì soạn delta/impact đúng scope, không tự đổi để hợp ảnh. Chưa mở ENV module kit hoặc sibling.

**Điều kiện đạt:** full camera artwork/storyboard đồng nhất angle/scale/planes, đủ priority/crowd evidence theo AC1–4 và không core FAIL/MISSING trước request visual approval; runtime/input/device vẫn CODE/VERIFY sau lock.

**suggestedPrompt:** `$dungeon-planning next` — repair CONCEPT-02/CAM-ARPG-02 theo V4report: hoàn thiện artwork-backed camera storyboard/painted planes vàcrowd hierarchy cùng C2/G2; giữ V4local alpha/priority proof và V1–V3, chưa sibling/production. Đủ semantic package mới request CAMERA-T01 review.

Không game build/typecheck/tests vì design-only; focused static export/hash/geometry/alpha/link checks riêng. Không commit/push/main/Pages/shutdown, approval/lock hoặc production. Một bước local coverage repair hoàn tất; full ticket vẫn PARTIAL.
