# DR-P3-CONCEPT-03 — Bố cục HUD trong màn và panel thưởng/build

Status: AWAITING USER VISUAL APPROVAL
Kind: DESIGN
Revision: 2
Owner approval: Chưa có cho rev2.
Last updated: 2026-11-19
Related phase: DR-P3 · sau SPEC-01/SPEC-03 và CONCEPT-02
Source request: “chưa đạt, tham khảo các game tương tự để có layout hợp lý” và “k chỉ cụm phím điều khiển, cả layout về tất cả phím bấm và section về thông tin màn chơi, nhân vật đều chưa đạt” · 2026-11-19 · hội thoại hiện tại.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, Art Bible, DDR, R10–12, S3 Actions/Resolution/Rewards và index HUD Q7B.

## 1. Thay đổi và phạm vi

Rev1 dùng bố cục fixture P1 với nút chiến đấu đồng cấp và ít thông tin màn/nhân vật. Rev2 làm lại HUD đang chơi cùng panel liên quan, gồm mọi nút, minimap, nhóm HP, tiến độ/cửa/thưởng, joystick và cụm combat. Bố cục tách Chính/Lướt khỏi hai ô phụ/Bình, đưa Auto/Tạm dừng lên trên, thay nhóm công cụ fixture bằng thông tin người chơi. Kết quả là bản ghép trên P1 rev2 và hướng dẫn ghép state cho CODE-09/P6. Simulation, input runtime, spec lock và artwork mới thuộc các bước riêng.

## 2. Binding

- **Baseline:** Q7B đã nghiệm thu về khung/glyph, P1 rev2 seed 808 về playRect, minimap và lane. [HUD](../../art-reference/README.md#ui) · [P1 rev2](../../dungeon-redesign/evidence/DR-P1-REV2-REVIEW/REPORT.md).
- **Approved input:** DR-P3-GLYPH-T01 rev1, 24 CSS px ở control và 18 CSS px ở socket. [Manifest glyph](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json).
- **Nghiên cứu:** đối chiếu ảnh giao chiến của Hades iOS, Diablo Immortal và Archero. Dùng cách nhóm thông tin, thứ bậc control và cách giữ vùng thấy địch ở dọc. [Ảnh nguồn và phân tích](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev2/README.md#đối-chiếu-game-tương-tự).
- **Candidate:** DR-P3-BUILD-T01 rev2. Panel đóng giữ playRect. Modal mở có trạng thái pause, cụm điều khiển và các nút nằm sau lớp modal. Text và dữ liệu mô phỏng theo Actions/Resolution/Rewards, R06–07 và state P1/P2/P5 theo đúng ownership. [Bộ ảnh rev2](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev2/README.md).
- **Thay thế:** layout/thứ tự đọc/vùng thao tác DR-P3-BUILD-T01 rev1. Khoá P3 chưa tạo. CODE-09 và bàn giao P6 chờ rev2 duyệt. [Approval lịch sử rev1](DR-P3-CONCEPT-03_R1_HISTORY.md).

## 3. Kiểm và duyệt

- [x] Có ảnh HUD ở 320/390 portrait, 844 landscape và 1440 desktop, hai locale và một ca safe area ngang. Thông tin màn, HP, minimap và toàn bộ nút có vị trí kiểm được.
- [x] Có ảnh khi chưa/sẵn sàng nhận thưởng, cửa khóa/mở, Auto bật/tắt, rỗng/CD, bình, hủy ngắm, pause/ngôn ngữ và panel reward/build với ca cuộn và lỗi.
- [x] Đã đo mỗi nút tối thiểu 44 CSS px, vùng cuộn hẹp và 17 phép so pixel playRect khi đóng, gồm 12 pose ở góc. Có ảnh crowd và grayscale. [Trace](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev2/capture-v2.json).
- [ ] Người dùng duyệt visual đúng DR-P3-BUILD-T01 rev2.

Technical PASS cho ảnh ghép và hình học trong Chrome headless DPR 1. Thao tác, tầm với khi cầm thiết bị thật, Safari/iOS và hiệu năng còn chờ kiểm. CODE-09 cần visual rev2 và spec lock DR-P3.

**NEXT ACTION:** Người dùng xem và duyệt visual DR-P3-BUILD-T01 rev2 hoặc nêu vùng cần chỉnh.
