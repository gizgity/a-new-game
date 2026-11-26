# DR-P1-CONCEPT-01 — ENV concept V1

Revision1 · 2026-11-16 · **PARTIAL / ENV APPROVAL NONE / NOT READY FOR USER VISUAL APPROVAL**.

Một bước execution design-only từ `$dungeon-planning next`. Goal ticket giữ nguyên: target10families/gate4states/3architecture variants với registration và mockups đủ. V1 tạo artwork inventory và làm rõ ba vật liệu; chưa đạt toàn ticket hoặc milestone. Không production/integration, runtime code/assets, Bible/DDR hoặc camera redesign.

- [Gallery](index.html): inventory, material triptych, baseline renderer thật cạnh static candidate, main/crowd/gray/foreground/4corners.
- [Registration draft](REGISTRATION_DRAFT.md): world/pixel/anchor/orientation/footprint/fade proposal, gate semantics và mapping variants với gaps rõ.
- [Manifest/provenance](manifest.json), [audit](audit.json), [export data](exports.json), [A-H2 card](../../../../../combat-v2/tasks/DR-P1-CONCEPT-01.md).
- Sources riêng: [inventory](source/inventory-v1.png), [triptych](source/variant-materials-v1.png), [prompt inventory](source/PROMPT_INVENTORY_V1.txt), [prompt variants](source/PROMPT_VARIANTS_V1.txt).

## Có gì thật trong V1

ImageGen built-in dùng **ảnh input thực** floor Q7A accepted, crowd390 Q7C accepted và camera V7 đã user duyệt; lần2 có thêm inventory V1 là supporting candidate, không tự coi nó approved. Model/seed NOT_PROVIDED; source theo service terms/project provenance, không third-party/CC0/exclusivity claim. Generated originals được copy vào repo; không chỉ trỏ vào CODEX_HOME.

Inventory có10families, gate locked/open/engaged/cleared khác shape/negative space. Ba mini-samples đầu còn lặp cung tròn nên **không dùng chúng làm target architecture**. Triptych riêng làm rõ long parallel seams / broken arcs / offset diagonals, cùng palette obsidian. Board source/crop rectangles chỉ để đọc concept trong docs, không runtime crops hoặc final export metadata.

83PNG full-size ở8layouts:18clear-floor,18crowd150color,9crowdgray,24corners,12foregroundcut/uncut và2safe-inset cases. C2projection/lanes/slot/Player billboard và G2actor coords/counts giữ nguyên; source floor sample716² được fit uniform vào512²worldplane, sau đó camera q=.75 áp một lần. Tiling ở world origin cố định, không di chuyển texture theo camera/pose.

**Phạm vi thật của mockups:** chỉ đổi floor material trong offline static camera worksheet. Wall art/6anchors/cut là illustration V7 kế thừa, chưa ENV kit; backdrop đen vẫn worksheet. C00 seed808 G2 thực có variant3; inject panels1/2 để so vật liệu trên cùng geometry, không sửa RNG/digest hoặc gọi chúng là các map release thật. C07 synthetic150 giữ actual member positions static, không actual active density/combat.

Gallery đặt screenshot baseline runtime thật kế bên candidate. Candidate reflow lại shell theo camera target, **không phải** pixel-preserving screenshot edit hoặc dungeon renderer/live A/B. Gaps về mockup trên runtime thật/module assembly ghi bên dưới; không gọi floor-only matrix là full ENV acceptance.

## Kiểm consistency

| Hạng mục | Kết quả V1 / giới hạn |
| --- | --- |
| P3palette/material | PASS qualitative cho inventory/triptych: gray-blue obsidian, broad facets, không threat-colored glow. HEX là semantic anchors, không mọi pixel phải trùng |
| Identity Player/4roles, camera/scale/roots | PASS static: dùng accepted atlas nguyên bytes, C2billboard/q/lane; audit đối chiếu V7. Không sửa actor source/facing/handedness |
| Player/cue vs floor | PASS qualitative ở samples320/390/844/1440color-gray vàcut; local alpha diagnostics không thay visual judgment. Full module occlusion vẫn UNKNOWN |
| Main/crowd/corners | Có static floor context matrix. Không full-world environment/architecture/motion hoặc actual playthrough |
|10families/gate4states | PASS về inventory hiện diện; PARTIAL về registered geometry/orientations/gate states trên actual G2; pixel sizes trong draft chưa art-verified |
|3architecture variants | PARTIAL: floor joint organizations khác nhau; thiếu wall/rim/join/entry/Boss assemblies đủ ba biến thể |
| Source/rights/labels | Có exact prompts/actual refs/versions/hashes; concept khác runtime; không crop thành production |
| Runtime/input/device/FPS | NOT CHECKED; không build/typecheck/game tests vì không implementation |

## Gaps cần sửa trước khi trình user duyệt

| Issue / file | Việc sửa | Điều kiện đạt |
| --- | --- | --- |
| ENV-REG-01 · inventory/REGISTRATION_DRAFT | Tạo exact guide/illustrations registered cho10families/required orientations; gate4states trên cùng opening/footprint G2; chốt dimensions/anchor/occlusion/fade contract bằng ảnh, không chỉ bảng số | Source+guide/overlay và export sheet thống nhất; opaque/cut gate/edge/corner/crowd ở camera scale, không che Player/cue; không dùng board crop làm production |
| ENV-ARCH-01 · triptych/matrix | Hoàn thiện architecture mapping/assembly cho cả3variants: wall/rim/join/entry/Boss contexts, cùng biome/G2rules; bổ sung mockup ghép artwork lên baseline runtime thật bên cạnh candidate world theo game-art | Không chỉ ba floor skins hoặc rotate/recolor; cùng actor/threat scale, phone/desktop/gray/4corners; chỉ xin review sau cả package đủ |

Không xin user duyệt bản biết còn thiếu. suggestedPrompt cho bước sửa kế: **`$dungeon-planning next` — sửa ENV-REG-01 trong DR-P1-CONCEPT-01: dùng ImageGen/actual refs và guide registered, hoàn thiện module/gate contract cùng occlusion evidence, giữ CAMERA-T01 V7/G2; cập nhật progress/issues rồi dừng.** ENV-ARCH-01 giữ owner và không tự coi đã đóng khi chỉ source mới sinh thành công.

**ONE NEXT ACTION:** lần next sau thực hiện một repair step CONCEPT-01, ưu tiên ENV-REG-01; chưa CONCEPT-03, lock P1, production hoặc user acceptance.
