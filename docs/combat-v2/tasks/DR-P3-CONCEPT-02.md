# DR-P3-CONCEPT-02 — Glyph kỹ năng và điều khiển

Status: ACCEPTED · VISUAL DESIGN
Kind: DESIGN
Revision: 1
Owner approval: “Duyệt visual DR-P3-GLYPH-T01 rev1” · 2026-11-19 · hội thoại hiện tại
Last updated: 2026-11-19
Related phase: DR-P3 · sau SPEC-01/SPEC-03
Source request: User “xong r next luôn”, ngày 2026-11-19, hội thoại hiện tại.
Docs read: AGENTS, HANDOFF, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, Art Bible, DDR, R11, S3 Actions/Resolution/Rewards và index HUD Q7B.

## 1. Kết quả và phạm vi

Q7B có glyph blade, họ súng và Dash làm baseline. DR-P3-GLYPH-T01 rev1 thêm mẫu giới thiệu sáu active, chín support, bình và Auto. Phạm vi là hình và nghĩa glyph, hiển thị trạng thái mẫu ở control/socket và đối chiếu thị giác. Layout tương tác, gameplay, hit area production, input và integration nằm ngoài ticket.

## 2. Binding đã duyệt

Dùng thiết kế gãy cạnh Q7B, 24 CSS px control và 18 CSS px socket. A1/A2/Dash dùng symbol gốc. Phạm vi duyệt gồm silhouette từng glyph, mapping, cue ready/CD/incompatible và số bản trùng. Có thể tinh chỉnh stroke và padding khi export riêng cho hai cỡ. Actions/Resolution/Rewards xác định trạng thái và dữ liệu. Supersedes: NONE.

Baseline Q7B 5ee970e và dungeon P1 rev2. Approved target DR-P3-GLYPH-T01 rev1. [Ảnh, manifest và vùng thử](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/README.md) · [Baseline Q7B](../../art-reference/README.md#ui).

## 3. Kết quả kiểm

- [x] Có 20 glyph với ID, nghĩa, kích thước và nguồn, gồm ba reuse và 17 mới.
- [x] Có cặp baseline/concept ở 320/390 dọc, 844 ngang, 1440 desktop và grayscale cùng frame. Ảnh góc phòng 390 xác nhận nút thử ngoài playRect.
- [x] Có ready/CD trên control và incompatible/hai bản cùng loại ở socket 18 px trên ảnh pending. Trace đối chiếu pixel playRect và bounds nút mẫu.
- [x] Có nguồn ImageGen, prompt, version và SHA-256. Bằng chứng cho phép xem trước ở kích thước mục tiêu.

## 4. Gate và bàn giao

Technical PASS cho ảnh ghép và phép kiểm vị trí. Visual rev1 đã được người dùng duyệt. Runtime P3, build và playtest chưa kiểm. Vị trí đặt glyph để thử chỉ mang tính minh họa. CONCEPT-03 sở hữu layout. ART-02 cần spec lock P3.

**NEXT ACTION:** Lượt next tiếp tục với DR-P3-CONCEPT-03.
