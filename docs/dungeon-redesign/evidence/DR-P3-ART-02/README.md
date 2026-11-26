# DR-P3-ART-02 — Bàn giao glyph production

Revision 1 · 2026-11-20 · Technical PASS trong phạm vi source và export. Người dùng đã duyệt hình và nghĩa của [DR-P3-GLYPH-T01 rev1](../../planning/references/DR-P3-CONCEPT-02/manifest-v1.json) với “Duyệt visual DR-P3-GLYPH-T01 rev1” ngày 2026-11-19. Phạm vi sản xuất dùng [DR-P3 spec lock rev1](../../planning/locks/DR-P3_LOCK.json), được duyệt ngày 2026-11-20.

## Nguồn và cách tích hợp

- [Mapping 20 ID và đối chiếu từng glyph](bindings-v1.json) gồm 8 active, 9 support và Dash/Flask/Auto. A1, A2 và Dash dẫn thẳng tới `melee`, `shoot` và `dash` của [SVG HUD Q7B](../../../../public/assets/ui/hud-icons.svg). Mười bảy glyph mới được vẽ riêng bằng đường SVG theo hình đã duyệt. SVG là nguồn có thể chỉnh sửa và cũng là [export đưa vào build](../../../../public/assets/dungeon/p3/glyphs-v1.svg). Lượt này dùng 0 ImageGen. Pixel từ ảnh concept chỉ xuất hiện trong bằng chứng đối chiếu.
- CODE-09 dùng cùng mẫu `<svg><use href="…#symbol"></use></svg>` với HUD Q7B. Đặt `viewBox="0 0 24 24"` và kích thước 24 CSS px ở control hoặc 18 CSS px ở socket. Đặt `fill: none`, `stroke: currentColor`, `stroke-width: 1.6`, `stroke-linecap: square`, `stroke-linejoin: miter` trên SVG bọc ngoài. Chrome cần các thuộc tính này trên phần tử dùng symbol ngoài file. Màu lấy từ ngữ cảnh UI. Mapping ghi màu dùng khi đối chiếu target.
- Gắn ready/CD, không tương thích và số bản trùng ở view dựa trên state thật. Dùng cùng glyph cho A5 sẵn sàng/hồi chiêu và cho P1 trong túi/socket. Giữ dấu cấm ngoài silhouette P2 trong ca A7. Vị trí Auto và viền nút Chính theo target HUD mobile rev4. Bố cục desktop và panel theo target riêng.
- SVG mới 3.352 B, khoảng 1.074 B khi gzip bằng Node. Vite sao chép nguyên bytes sang `dist`. Chưa đo cold start và chưa có truy vấn asset từ entry P3.

## Kiểm tra

| Kiểm tra | Kết quả |
| --- | --- |
| Hình, nghĩa, nét và khoảng rỗng | Xem cả 20 mẫu cạnh target, ở kích thước 24 px màu và 18 px grayscale. Hai nét A4, tâm rỗng A5, khiên A7, ba nhánh P1, vòng mũi tên P8 và mắt Auto phân biệt được. SVG bỏ lớp mờ ở cạnh từ bản nghiên cứu. [DPR 1](glyphs.png) · [DPR 2](glyphs-dpr2.png). |
| ViewBox và alpha | Chrome tải hai bộ symbol qua `<use>` từ bản build, xác nhận đủ 80 trường hợp ID × cỡ × DPR. 17 glyph mới có mép alpha trong. A2 giữ nét trục chạm pixel biên ở một số cỡ như trong symbol Q7B. [Trace](browser-v1.json). |
| Crowd và cảnh báo | So glyph nhóm control trên capture P1 rev2 seed 808 có quần thể thử và quạt báo đòn. Vị trí nút minh họa lấy từ target glyph và nằm ngoài playRect. [320 dọc](M320.png) · [390 dọc](M390.png) · [844 ngang](L844.png) · [1440 desktop](D1440.png) · [Gray 390](M390-grayscale.png) · [Gray 1440](D1440-grayscale.png). |
| Bốn góc và socket | Player và quái đọc được ở bốn góc capture. P1 trong ô đang gắn và trong túi dùng chung source. Nhãn `×2` và dấu cấm P2 có vùng riêng. [Bốn góc](corners.png) · [Socket 18 px](sockets.png). |
| Typecheck và build | `npm run build` PASS, gồm typecheck. Vite báo cảnh báo kích thước chunk i18n. `node docs/dungeon-redesign/evidence/DR-P3-ART-02/review-glyphs.mjs` PASS. [Script chạy lại](review-glyphs.mjs). |

Ảnh dùng glyph từ bản build ghép lên capture của renderer P1. Trạng thái `2.4 s`, `×2` và Auto là dữ liệu mẫu. CODE-09 kiểm trạng thái cập nhật, vị trí HUD thật và routing input. VERIFY-01 kiểm thiết bị và nghiệm thu P3 riêng. [Manifest SHA-256](manifest-v1.json).
