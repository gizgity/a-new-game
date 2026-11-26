# DR-P3-CONCEPT-03 — Panel thưởng, build và vùng thao tác

Status: ACCEPTED · VISUAL DESIGN
Kind: DESIGN
Revision: 1
Owner approval: “duyệt” · 2026-11-19 · hội thoại hiện tại, trả lời bộ ảnh DR-P3-BUILD-T01 rev1.
Last updated: 2026-11-19
Related phase: DR-P3 · sau SPEC-01/SPEC-03 và CONCEPT-02
Source request: `$dungeon-planning next` · 2026-11-19 · hội thoại hiện tại
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, Art Bible, DDR, R10–12, S3 Actions/Resolution/Rewards và index HUD Q7B.

## 1. Thay đổi và phạm vi

P1 rev2 có fixture lane, minimap và chỗ hiển thị pending. Glyph P3 rev1 đã duyệt hình và nghĩa. Rev1 đề xuất một bố cục cho nút mở thưởng, panel thưởng/build và sáu control P3 trên touch lẫn desktop. Kết quả cần xem ở đúng scale là cả ba offer, túi, 3/2/2 socket, nút nâng/phân giải, ca thiếu mảnh/từ chối và vùng hủy ngắm. Phạm vi là ảnh ghép và envelope cho CODE-09/P6. Simulation, production, input runtime, art mới và spec lock thuộc các bước riêng.

## 2. Binding

- **Baseline:** Q7B đã nghiệm thu về khung/glyph, P1 rev2 seed 808 về playRect, minimap và lane. [HUD](../../art-reference/README.md#ui) · [P1 rev2](../../dungeon-redesign/evidence/DR-P1-REV2-REVIEW/REPORT.md).
- **Approved input:** DR-P3-GLYPH-T01 rev1, 24 CSS px ở control và 18 CSS px ở socket. [Manifest glyph](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json).
- **Approved target:** DR-P3-BUILD-T01 rev1. Panel đóng giữ playRect. Panel mở có lớp pause, thao tác độc lập, tiêu đề/tab ổn định khi cuộn, lý do từ chối cạnh thao tác. Nút mẫu tối thiểu 44 CSS px. [Ảnh, nguồn và manifest](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/README.md).
- **Binding visual:** thứ tự điều khiển, vị trí pending, hàng hủy, cuộn dọc và vị trí xác nhận phân giải. Ngưỡng, cooldown, chi phí, tính tương thích và vòng đời trạng thái đọc từ spec. Supersedes: NONE.

## 3. Kiểm và duyệt

- [x] Có ảnh đối chiếu panel đóng và ảnh panel mở ở 320/390 portrait, 844 landscape và 1440 desktop, hai locale và một ca safe area ngang.
- [x] Có ảnh đủ offer, slot/socket/túi, nâng thiếu mảnh, phân giải và bị từ chối. Control có trạng thái rỗng/CD, Auto, bình và hủy ngắm.
- [x] Đã đo mỗi nút tối thiểu 44 CSS px, vùng cuộn hẹp và 17 phép so pixel playRect khi đóng, gồm 12 pose ở góc. Có ảnh crowd và grayscale. [Trace](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/capture-v1.json).
- [x] Người dùng duyệt visual đúng DR-P3-BUILD-T01 rev1. Phạm vi duyệt là bố cục, thứ tự đọc và vùng thao tác trong ảnh.

Technical PASS cho ảnh ghép và hình học trong Chrome headless DPR 1. Tương tác simulation P3, thiết bị thật, Safari/iOS và hiệu năng còn chờ kiểm. CODE-09 cần spec lock DR-P3 và approved target đúng revision.

**NEXT ACTION:** Lượt `$dungeon-planning next` audit readiness DR-P3 trước khi chuẩn bị spec lock.
