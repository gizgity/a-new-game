# DR-P3-ART-03 — Nguồn ảnh runtime cho HUD và panel

Parent milestone: DR-P3
Kind: ART
Status: ACCEPTED
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [binding hình thức và nguồn](../../../combat-v2/tasks/DR-P3-CONCEPT-04.md#nguồn-bàn-giao-cho-code-09).
Lock binding: [DR-P3 rev1](../locks/DR-P3_LOCK.json) · [DR-P3-BUILD-T01 rev4](../references/DR-P3-CONCEPT-03/rev4/manifest-v4.json) · [DR-P3-DESKTOP-PANEL-T01 rev1](../references/DR-P3-CONCEPT-04/manifest-v1.json).
Execution card: [DR-P3-ART-03](../../../combat-v2/tasks/DR-P3-ART-03.md).

## Phạm vi và đầu vào

Đầu ra là nguồn riêng và runtime exports cho chân dung HP, header minh họa của panel và mặt ấn HUD dựa trên binding đã duyệt. Đọc nguyên target [CONCEPT-03](DR-P3-CONCEPT-03.md) cho HUD touch và [CONCEPT-04](DR-P3-CONCEPT-04.md) cho desktop/panel. Cần cả hai cùng lock P3. Glyph thuộc ART-02, bố cục và tích hợp thuộc CODE-09.

## Việc làm và nghiệm thu

- Dùng game-art và card A-H2 cho bản production. Dùng ảnh target và reference đã duyệt làm ImageGen input. Tạo nguồn production riêng cho tranh/header, chân dung đúng identity Player và mặt ấn. Giữ nguyên nguồn concept trong hồ sơ và loại trừ ảnh ghép màn hình khỏi runtime asset.
- Giao ảnh alpha khi cần, crop dựa trên frame production, padding/điểm neo, kích thước dự kiến, role và provenance. Header chừa vùng chữ, mặt ấn dùng chung dưới glyph, không bake vi/en, màu vai trò, viền Auto, HP hoặc số CD vào ảnh. Ghi đường dẫn, prompt và SHA-256 trong manifest.
- Ghép export thử với HUD closed/open trên nền P1 đúng scale đại diện 320/390, 844 có inset và 1440. So với target, giữ chữ/header đọc được trong vùng nhỏ, mặt ấn không triệt tiêu glyph hoặc cue, chân dung không tranh ưu tiên với số HP. Cảnh 4 góc/crowd kiểm lại cùng tích hợp CODE-09.

Lưu bằng chứng ở `docs/dungeon-redesign/evidence/DR-P3-ART-03/`. Kết quả production, đánh giá visual và tình trạng tích hợp ghi riêng. Dừng trước production nếu thiếu lock hoặc visual approval đúng revision.

## Trạng thái bàn giao

Người dùng xác nhận **“duyệt”** ngày 2026-11-20 trong hội thoại hiện tại, sau khi xem bàn giao rev1. Phạm vi nghiệm thu visual gồm ba export production cho tranh đầu panel, chân dung HP và mặt ấn trong manifest bên dưới.

Technical PASS cho hai WebP từ một frame production và một SVG tĩnh, tổng 46.311 B. Header dành vùng chữ bên trái, chân dung có alpha và tâm mặt ấn đủ tối cho glyph. Chrome kiểm 13 ảnh ghép P1 seed 808, bao gồm 320/390 dọc, 844 có inset, 1440, HP thấp, crowd/grayscale và bốn góc. Typecheck/build PASS, ba export khớp byte trong dist.

[Cách dùng, ảnh đối chiếu và ca góc SE](../../evidence/DR-P3-ART-03/README.md) · [Manifest bàn giao](../../evidence/DR-P3-ART-03/manifest-v1.json). Ca SE tại 390 có bounds Player giao nút Bình trong ảnh ghép. CODE-09 H05 kiểm lại khả năng đọc Player và cue với bounds thật. Tích hợp, dữ liệu state và playtest thiết bị còn chờ.
