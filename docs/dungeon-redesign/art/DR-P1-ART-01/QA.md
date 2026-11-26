# DR-P1-ART-01 — Kết quả source/export

Revision 1 · 2026-11-17 · **TECHNICAL ASSET QA PASS**, chưa runtime/milestone acceptance.

## Kết quả và bindings

9 source production mới qua built-in ImageGen: wall/gate/ground sheets, 3 floor fields và 3 regional architectures. 11 calls; 2 bản architecture sai canvas đã loại, giữ file/prompt/reason. Không stretch hoặc đổi spec để hợp ảnh. [Inputs/prompts](generation-inputs.json), [hashes/quyền](manifest.json), [57 exports](exports/metadata.json), [gallery](index.html).

Lock P1 rev1 LOCKED, 24 artifact hashes đúng trước generation/export; user “Duyệt khóa DR-P1 rev1”, 2026-11-17. ENV PACK-V1/contract rev1 design/visual approved qua “oki duyệt”, cùng ngày, theo approval record đã khóa. Camera V7/C2/Addendum giữ nguyên. Không xin lại target approval hoặc suy production/playtest acceptance từ QA.

## Inventory và contract renderer

| Family | Export và giới hạn |
| --- | --- |
| ENV-01 | 3 floor 512², sampleScale 1, world 512², root NW. World-plane; apply q=.75 đúng một lần |
| ENV-02/03/04/06 | 16 authored N/E/S/W views: straight/outer/inner/stepped rim. Root (160,190) trên 320², sampleScale 1; preprojected, render uniform z. Face 64/thickness 16 theo contract |
| ENV-05 | T/L/X/I ground joins. Ground có thể inverse-q → world rotate → project-q; không rotate projected wall bitmap. Art không định nghĩa corridor/mask |
| ENV-07 | 4 authored entry sills, flush split diamond; không reward/obstacle |
| ENV-08 | 16 views: 4 states × N/E/S/W. Opening 192 world px, piers ngoài gap; root không đổi giữa states. Engaged dùng serrated double clamp; cleared có clasp chìm, không debris collider |
| ENV-09 | Straight/broken arcs/diagonal/shared; ink-only alpha theo guide, không plate vuông giả platform |
| ENV-10 | 4 termination edges; void ngoài mask do background renderer, không exit giả |
| Regional | 6 floor/wall layers. V1 C01/seed200/branch/t3, V2 C08/seed904/loop/t5, V3 C00/seed808/loop/t1. SampleScale 1.5, root (576,672), world roots theo variant-bindings. Common kit dùng chung; regional organization khác cả wall joints/rim/joins/thresholds, không chỉ floor skins |

Mỗi export có version/source hash/pixel size/root/anchor/world rectangle/orientation/state/rights/declared occlusion binding. Source rectangle là conservative art extent, không collider. Regional layers chỉ phủ exact primary region; ngoài region dùng common kit, không giả một ảnh phủ mọi RNG region. Không flip/rotate assembly hoặc nén Y lần hai.

Occluder geometry lấy approved registration/G2 boundary; static groups 256 world px hoặc regional pieces ≤256 source px. Overlap Player/instant cue → group liên quan 18%, clear → 1 ở frame đầu; order background/floor/flat → bodies footY/ID → relevant walls → instant cues → Player. Không texture-alpha physics hoặc per-frame GPU readback. Đây là renderer contract, chưa runtime implementation.

## Kiểm đã thực hiện

- [Export audit](evidence/export-audit.json): 57 PNG không rỗng; partial alpha 0; RGB dư dưới alpha 0 bằng 0. Metadata/hash đủ. Guide chỉ đăng ký geometry, không thay artwork bằng procedural drawing.
- Đã xem raw, 6 guide overlays, exported wall và 3 comparison boards tại scale 390: [V1](evidence/comparison-v1.png), [V2](evidence/comparison-v2.png), [V3](evidence/comparison-v3.png). Gray-blue obsidian, broad facets, cap/face/ground planes và identity giữ target; không thấy design delta đáng kể cần gate mới. Đánh giá fidelity của agent không phải user approval mới hoặc claim painted planes pixel-perfect. Alpha clipping không chứng minh raw plane fidelity.
- Floor seam trước xử lý max channel delta 3/4/5 trên 255. Standard periodic export average opposing samples, smooth collar 16/512 px, center 480² giữ nguyên pixels. Sau export opposing edges delta 0 cả 3; đã xem V2 lát 2×2, không seam sáng/raised border. Không tổng hợp ornament/geometry mới.
- [40 G2/C2 composites](evidence/scenes.json): 3 primary variants ở 320/390/844/1440, M01 static roster 54/150/98; gray 390/1440; C07 stress 150; 4 corners 390/1440; gate 4 states và foreground cut/uncut. Dùng approved worksheet/atlas/geometry. Label CONCEPT kế thừa chỉ ảnh ghép tĩnh; assets bên trong là source production mới. C01/C08 là synthetic worked fixtures; C00 geometry isolation, không active combat counts.
- Đã xem primary 390 cạnh target, mobile 320 crowd, desktop 1440 gray và foreground cut/uncut. Giữ q/z/root/scale worksheet; 40 scene có Player/cue priority mismatch 0. Foreground cut có 4 groups liên quan ở 18% cả 390/1440; uncut có 0 group faded. Analytic ring/fan không phải G2 cast/LOS hoặc tuning.
- [16 actual Q7C screenshot-wall composites](evidence/runtime-composites.json): 3 variants ×390/1440, crowd/gray/4 corners. HUD/combat foreground protected mismatch 0; pixels ngoài playRect mismatch 0. Giữ floor cũ, conservative guard; không simulation alpha, synchronized A/B hoặc full G2 runtime. Baseline Q7C theo provenance index, không crop thành asset.
- [Final audit](evidence/final-audit.json): 735 protected existing files giữ hash; 24 locked artifacts, source/input/prompt proofs, 57 public copies + metadata và 30 local Markdown links đúng; failures[]. Diff check PASS. Src/public baseline, approved refs/locked design, Game Brief/Bible/DDR/package-lock giữ nguyên. Public kit chưa được loader sử dụng.

## Ranh giới và bàn giao

Không game build/typecheck/tests vì asset-only/offline processing, đúng ticket. Integration sau phải kiểm phù hợp. Chưa new world renderer/follow/input/hold-release/cancel/fresh-press/fog/LOS/AI/action/combat/save/device/iOS/Safari/FPS/thermal/human feel. Concern đủ chỗ né tại pocket 18D/corridor 6D/Boss 22D giữ nguyên, không đóng bằng ảnh static crowd hoặc technical PASS.

ART-01 DONE kỹ thuật source/export, không ACCEPTED. Kit tại `public/assets/dungeon/`, chưa integrate; không dùng metadata thay G2 mask. CODE/VERIFY chỉ khi next giao đúng ticket/deps/lock/A-H2. P1 và rework tổng thể chưa hoàn thành.
