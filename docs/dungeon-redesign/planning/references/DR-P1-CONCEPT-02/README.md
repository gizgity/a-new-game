# DR-P1-CONCEPT-02 — ARPG camera direction V1

Revision: **1 · 2026-11-16 · PROPOSED — DIRECTION STUDY ONLY**. Target `DR-CAMERA-T01`: **NONE**. Ticket **PARTIAL**, full camera package chưa đủ để xin duyệt/lock. [A-H2 card](../../../../combat-v2/tasks/DR-P1-CONCEPT-02.md).

User đang làm next đã đổi hướng đề xuất: “nếu t muốn làm thành game 2.5D thì chỉnh lại góc camera được k, như các game ARPG khác gốc god-view á”; sau câu hỏi chọn hướng, user trả lời **“Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu”**. Nguồn: hội thoại task hiện tại, 2026-11-16, không permalink. Đây là giao **đề xuất**, chưa chốt direction, visual target, engine, góc độ, scale hoặc implementation. Không ghi DDR/Bible từ lựa chọn này.

## Xem hình và phạm vi so sánh

- [Review trước/sau, sáu viewport và grayscale](review.html).
- [Portrait source V1](source/arpg-portrait-v1.png), [desktop source V1](source/arpg-desktop-v1.png).
- [Mockup390](mockups/M390-v1.png), [mockup1440](mockups/D1440-v1.png); [grayscale320](mockups/M320-gray-v1.png).
- [Baseline capture/rects](baseline/measurements.json), [contain/export metadata](composite-measurements.json), [pixel audit](pixel-audit.json), [manifest/hash/rights](manifest.json).

**Before:** runtime hiện tại HEAD `dc16744c959d41e146fb1c4b4d1306c8d002520f`, source production không đổi; local Vite/Chrome157, `?playtest=camera-concept`, memory-only profile của buildTrial, vào chơi bằng nút thật sau load. Sáu ảnh mới là screenshot renderer hiện hành; scenes không đồng bộ tick/crowd. Không là dungeon G2, natural run hoặc device measurements. Q7C accepted crowd390/1440 và same-scene grayscale390 được giữ làm reference hierarchy riêng trong manifest.

**After:** ImageGen mới với approved project refs thật; ghép vào đúng CSS canvas của before, giữ pixel ngoài canvas. Bản thăm dò thể hiện god-view nghiêng cố định, mặt bên/tóp tường, bóng tiếp đất, Player jade/ivory và Grunt rose. Tham chiếu thể loại ARPG, không dùng ảnh/assets bên thứ ba. Hình không chứng minh góc camera chính xác hay lựa chọn engine. “50–55°” chỉ là chỉ dẫn sáng tác trong prompt, **không là thông số camera đã đo/khóa**.

Ảnh generated có anatomy/scale/texture mới nên **không được kế thừa approval sprite Q7C**. Giữ identity làm reference; actor production vẫn nguyên. Nguy cơ cần sửa: nét generated mềm/mịn hơn atlas pixel accepted, thân và bóng có thể khác; nhân vật trong hình minh họa lớn hơn phép scale S1 cũ. Không chấm scale/pixel fidelity PASS để hợp thức hóa hình.

Generated scene là illustrative pocket, **không đúng coordinates/mask/crowd G2**, không là ENV-T01/module/gate design. Không cắt board thành production. Hai source là hai bố cục minh họa, không A/B cùng world/tick hoặc chứng minh widescreen thấy thêm đúng world units. UI legacy bên ngoài canvas chỉ là bối cảnh before, **không đề xuất giữ resource/attack legacy trong P1 fixture**.

## Baseline rect table — đã đo, chưa là lane P1 mới

Đơn vị CSSpx; safe-area emulation 0 ở cả sáu. 320 portrait được chọn720px cao; R12 chỉ pin width320, không coi720 là mọi điện thoại. DPR1 là điều kiện capture, không device coverage.

| ID · viewport | Input emulation | Canvas x,y,w,h | HUD / controls CSS variables | Source concept / display |
| --- | --- | --- | --- | --- |
| M320 · 320×720 | touch/coarse | 9,175,302,320 | 134 / 216 | portrait contain; có hai dải trống hai bên |
| M390 · 390×844 | touch/coarse | 9,175,372,444 | 134 / 216 | portrait contain, gần vừa rect |
| L844 · 844×390 | touch/coarse | 181,119,490,262 | 78 / 0, side lanes172/164 | desktop contain, dải trên/dưới |
| T768 · 768×1024 | touch/coarse | 9,175,750,624 | 134 / 216 | portrait contain; dải hai bên rộng, **chưa target fit** |
| D1440 · 1440×1000 | keyboard/mouse/fine | 33,197,1374,642 | 96 / 96 | desktop contain, gần vừa rect |
| D1920 · 1920×1080 | keyboard/mouse/fine | 33,197,1854,722 | 96 / 96 | desktop contain; dải hai bên, **chưa world span proof** |

Không crop actor để lấp viewport; không stretch độc lập X/Y. Letterboxing là **giới hạn direction study**, không đề xuất letterbox production. Baseline40px header action touch không đạt target44 R12; lane/header/minimap/safe-area P1 mới phải được đặc tả lại, không sửa CSS production để chụp after.

## Consistency check — không phải user visual approval

| Mục | Kết quả | Evidence / giới hạn |
| --- | --- | --- |
| Baseline sáu viewport / rect thật / overlay đã đóng | PASS kỹ thuật | baseline PNG + measurements, source hashes manifest; coarse/fine kiểm riêng |
| Source artwork/approval/provenance có thể truy lại | PASS | Q7A/Q7C refs và hash trong manifest; output mới vẫn PROPOSED |
| Full viewport composite / giữ pixel HUD ngoài canvas / không crop | PASS kỹ thuật export | scene.html chỉ compositing; contain bounds/scale ở composite-measurements; pixel audit12ảnh/4,219,736outside pixels/0mismatch |
| Palette/material/Player P0 so baseline | PARTIAL, quan sát định tính | M390/D1440 và320gray: mint Player tìm được giữa rose Grunts; floor gray-blue tối, side planes rõ. HEX/pixel-perfect/style consistency không được chứng minh từ prompt |
| Góc nghiêng/chiều sâu thăm dò | PROPOSED | hai source; thấy mặt bên tường và feet shadow, chưa projection metric/animation/four-facing đồng bộ |
| Exact actor world scale / silhouette / handedness mọi hướng | NOT VERIFIED | generated actor không atlas runtime; chỉ south/three-quarter illustration, scale drift phải xử lý trước target |
| Grayscale cùng scene / small phone / desktop | PARTIAL | 6 gray exports có thật, saturation canvas từ cùng ảnh; chưa crowd/telegraph stress hoặc cảm nhận người dùng |
| G2 mask/clearance/7D+margin / camera inverse/offset/follow | NOT CHECKED | illustrative image không làm proof; G2 static worksheet cũ giữ hiệu lực đúng scope geometry-only |
| Entry/turn/wall/gate/4góc, occlusion, safe-area, slot minimap/44px | MISSING cho hướng mới | thuộc closure CAM-ARPG-01; không dùng before hoặc ảnh standalone thay storyboard |
| Crowd30–60/80/120 và static150 / threats/VFX | NOT CHECKED | source chỉ vài Grunt minh họa, không C07/C00 roster; số lượng ảnh không evidence density |
| Runtime/real-device/iOS/Safari/latency/FPS/human feel | NOT CHECKED | chỉ capture baseline và export static, không implementation/playtest mới |

## Delta và bước sửa cụ thể

**CAM-ARPG-01 / ticket CONCEPT-02 / S1§7/10 + downstream CONCEPT-01/03:** camera target mới chưa có projection contract. Công việc tiếp: đề xuất rõ world→screen và inverse/input; circle world7D thành projected ellipse khi cần; zoom/span/guard/aim offset/follow; sprite foot anchor và depth/near-wall cutaway để không che actor/cue; safe-area/header44px/minimap slot và P1 labels vi/en. Dùng G2 C00 transform1 đúng bounds/poses, giữ R01 ranges/collider/RNG và R06 route/packs/budgets; ảnh direction không đổi geometry. Nếu cần sửa S1 phải trình delta/impact/revision riêng trong chính closure camera, không silently supersede. Sau đó làm full R12 matrix và storyboard entry/turn/wall/gate/4góc ở actual proposed scale, crowd/gray, audit lại readiness.

**Điều kiện đạt:** candidate projection/lane có số và phép tính kiểm được; ảnh dựa đúng G2, actor/cue không bị che, uniform display scale/handedness/style được đối chiếu baseline; các thiếu hụt trên đóng hoặc có boundary thực sự không thuộc task. Khi đó mới trình đúng revision CAMERA-T01. Nếu user chốt đổi direction, ghi Approved direction qua invocation `$design-decision` có evidence **trước khi cập nhật Art Bible**; không cần thay Bible để được soạn proposal này. Direction approval không approve từng asset hoặc lock P1.

**suggestedPrompt:** `$dungeon-planning next` — tiếp tục repair **DR-P1-CONCEPT-02**: hoàn thiện proposal projection/7D/occlusion và world-lane P1 cho hướng ARPG tại hồ sơ này, explicit delta so S1rev4; dựng mockup/storyboard G2 đúng scale/matrix rồi audit đủ package trước xin visual approval. Chưa production/runtime, chưa sibling.

Không request approval toàn target thiếu. Có thể phản hồi hình direction V1 để sửa hướng, nhưng không gán câu chọn đề xuất thành approval. One step lần này kết thúc ở thăm dò hướng và baseline audit; ticket chưa DONE, milestone chưa SPEC_READY/LOCKED/accepted. Không build/test game vì không đổi implementation; không commit/push/Pages.
