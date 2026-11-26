# DR-P3-ART-03 — Nguồn chân dung, header và mặt ấn

**Technical PASS cho source/export** · DR-P3 lock rev1 · 2026-11-20. Gói này giao cho CODE-09. Đối chiếu trên ảnh ghép cùng tỷ lệ với HUD đã duyệt. Nghiệm thu HUD tích hợp và thiết bị thật còn chờ.

## Export cho CODE-09

| Role | File trong `assets/dungeon/p3/` | Kích thước và cách đặt | Byte |
| --- | --- | --- | ---: |
| Tranh đầu panel | [panel-header-v1.webp](../../../../public/assets/dungeon/p3/panel-header-v1.webp) | 1086 × 362, hình kín khung. `cover`, neo `center 44%`. Đặt lớp chuyển tối và chữ vi/en ở bên trái theo target. Vùng trái khoảng 46% dành cho chữ | 41.248 |
| Chân dung HP | [hp-portrait-v1.webp](../../../../public/assets/dungeon/p3/hp-portrait-v1.webp) | 80 × 100 alpha, hiển thị 40 × 50 CSS px. Neo giữa, viền trên thuộc CSS. Crop `[1450,62,480,600]` từ frame production và giữ biên trong suốt | 3.928 |
| Mặt ấn chung | [fractured-seal-v1.svg](../../../../public/assets/dungeon/p3/fractured-seal-v1.svg) | ViewBox 100 × 100, neo 50/50, biên trong suốt và đệm 1,5 đơn vị. Tâm tối cho glyph. Đã nhìn ở khoảng 32 CSS px trong offer, 44 px cho tiện ích và 46–64 px trong combat touch | 1.135 |

Ba export cộng **46.311 B**, gồm **5.063 B** cho mặt ấn và chân dung thường trực. Header là file riêng, có thể tải theo vòng đời panel. Chưa đo network, cold start hoặc số byte thực tế trên entry sau CODE-09. Màu role, vệt Auto, glyph, HP và CD được view đặt riêng. Dữ liệu kích thước, điểm neo và SHA-256 nằm trong [manifest](manifest-v1.json).

## Nguồn và đối chiếu

- Dùng **một lần ImageGen built-in** cho [frame production](../../art/DR-P3-ART-03/header-source-v1.png). Đã truyền tranh concept rev3 độc lập, source Player Q7C, ảnh target draft 320 và ảnh renderer crowd Q7C. Chân dung lấy từ cùng frame production. Mặt ấn dựng SVG riêng dựa trên hình tròn ngắt đoạn của Q7B và mặt ấn concept rev3. [Prompt chính xác](../../art/DR-P3-ART-03/header-prompt-v1.txt) · [Nguồn concept](../../planning/references/DR-P3-CONCEPT-03/rev3/art/PROMPTS.md).
- Không dùng pixel của ảnh ghép HUD/arena hoặc ảnh game tham khảo bên ngoài trong export. Source ImageGen dùng cho dự án theo điều khoản dịch vụ, model và seed chưa được cung cấp. SVG do repo author. [Hồ sơ Q7C và Q7B](../../../art-reference/README.md).
- Header giữ khối tối bên trái, thành đổ ở giữa và mặt nạ mint/ivory bên phải. Dòng chữ vi ở 320 và en ở ngang 844/desktop nằm trong header, không tràn. Chân dung giữ mặt nạ và tách khỏi số HP ở cả mẫu 18/100 và 41/100. Mặt ấn SVG giản lược nét khắc của bản raster ở vành, giữ khấc vỡ, tâm tối và cạnh đồng. Màu và grayscale vẫn phân biệt được glyph, số CD và vành state trong ảnh ghép.

| Tình huống | Ảnh ghép export trên capture renderer P1 rev2 seed 808 | Target đối chiếu |
| --- | --- | --- |
| 320 dọc | [HP thấp, crowd](M320-low-crowd.png) · [Draft vi](M320-draft-normal.png) | [Draft rev3](../../planning/references/DR-P3-CONCEPT-03/rev3/images/M320-draft-v3.png) |
| 390 dọc | [Combat crowd](M390-combat-crowd.png) · [Cùng cảnh grayscale](M390-combat-crowd-gray.png) · [Pause en](M390-pause-normal.png) | [HUD rev4](../../planning/references/DR-P3-CONCEPT-03/rev4/images/M390-combat-v4.png) |
| 844 ngang, inset 24/24/10 | [Combat crowd](L844safe-combat-crowd.png) · [Draft en](L844safe-draft-normal.png) | [HUD rev4](../../planning/references/DR-P3-CONCEPT-03/rev4/images/L844safe-combat-v4.png) · [Draft rev3](../../planning/references/DR-P3-CONCEPT-03/rev3/images/L844safe-draft-en-v3.png) |
| 1440 desktop | [HUD đóng](D1440-combat-normal.png) · [Build en](D1440-reject-normal.png) | [HUD đã duyệt](../../planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-hud-v3.png) · [Build đã duyệt](../../planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-reject-en-v3.png) |
| Bốn góc 390 | [NW](M390-combat-NW.png) · [NE](M390-combat-NE.png) · [SW](M390-combat-SW.png) · [SE](M390-combat-SE.png) | [Bộ góc lúc duyệt](../../planning/references/DR-P3-CONCEPT-03/rev3/images/corners-v3.png) |

**Ca SE cho CODE-09 H05.** Trên ảnh ghép 390, bounds Player giao vùng nút Bình ở SE. Ba góc còn lại nằm ngoài phần tử HUD được đo. Đây là vấn đề cần kiểm bằng camera và hitbox tích hợp, nằm ngoài hình học mặt ấn. File kiểm tiếp là [ticket CODE-09](../../planning/tickets/DR-P3-CODE-09.md). Điều kiện đạt là Player, threat và cue vẫn đọc được tại bốn góc, đồng thời giữ hitbox ≥44 CSS px theo delta. Prompt cho lượt CODE-09: “Kiểm H05 ở 390 dọc, tái hiện SE với Player cạnh nút Bình, ghi bounds thật và xử lý che khuất trong phạm vi layout đã duyệt.”

## Kiểm kỹ thuật

Chrome headless giải mã các export, xác nhận alpha bốn góc và tâm, kích thước header/chân dung, bounds chữ và ảnh, diện tích glyph nằm trong tâm ấn, số HP và ca góc. 13 ảnh dùng cùng CSS target theo viewport, trạng thái minh họa và capture P1. [Trace](browser-v1.json) · [Script xem lại](review-assets.mjs). `npm run build` đã chạy typecheck và đóng gói đúng byte ba export. Gameplay, input, glyph ART-02 gắn với state thật, thiết bị vật lý và hiệu năng tải sau tích hợp thuộc CODE-09/VERIFY-01.
