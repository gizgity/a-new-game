# DR-P2-CONCEPT-03 — Chốt cách HUD báo bình và tiến độ thật

Parent milestone: DR-P2
Kind: CONCEPT
Status: ACCEPTED
Revision: 2
Session assignment: dungeon-planning next · 2026-11-22
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §3–4, K-A HUD input delta và P3 GLYPH-T01.
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P2-CONCEPT-03.md)

## Intent và scope

Hiện trạng: HUD P3 đã có bố cục/nút/glyph. Lượng charge, reuse/HoT và trạng thái cửa từ combat thật chưa được duyệt hình.
Outcome: DR-P2-FLASK-T01 cho đọc được cap, sẵn sàng, thiếu charge, dùng lại, đang hồi và draft/cửa mà không che trận.
IN: Chốt cách HUD báo bình và tiến độ thật. Rev2 bổ sung mặt đá xám toàn mặt cho nút combat chưa dùng được và độ tương phản với nút sẵn sàng.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-SPEC-02](DR-P2-SPEC-02.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Dùng game-art và bộ ảnh P3 rev4/desktop thật. Đối chiếu 3 game có HUD hồi phục/mốc ăn khớp nền tảng, ghi ảnh/mốc/giới hạn. Ghép trạng thái của bình lên đúng bố cục touch/desktop, kèm hai tiến độ và panel liên quan. Chốt cách thể hiện không chỉ dựa màu, viability của chuỗi F/touch, không thêm đồng hồ ảo hoặc đổi hit area ngoài scope.
Output dự kiến: Manifest/ảnh/metadata tại planning/references/DR-P2-CONCEPT-03 và user visual approval trước CODE-09.

## Visual, UI và môi trường

Giữ control cluster/HP/panel P3. Tương tác và số hiển thị phải đọc state authoritative.

## Acceptance và evidence

- [x] Có 320/390 dọc, 844 ngang có inset, 1440 desktop, đủ bốn góc, crowd/grayscale, vi/en. Ô bình giữ hitbox ≥44 CSS px nếu touch, không chồng Chính/Phụ/Dash/map. Snapshot từng trạng thái phải đọc được.
- [x] Ghi seed, revision, input và kết quả vào output dự kiến; đối chiếu phạm vi theo Plan §4. Kiểm nguồn, overlay, scale và manifest trước khi xin duyệt visual.

## Readiness và bàn giao

Design-only. Mở khi selector chọn ticket và dependencies đạt. Approval đúng scope mới ghi vào progress.
[Hồ sơ FLASK-T01 rev2](../references/DR-P2-CONCEPT-03/rev2/README.md). User yêu cầu thay dấu gạch trên bình bằng mặt đá xám. Đã so cả cụm năm nút và giữ dữ liệu hồi/charge. Đã đo nút bình 46 × 46 CSS px và kiểm vị trí chữ/số so với cụm nút. Ảnh ép camera cho thấy có chồng Player và HUD ở góc trên. Kiểm opacity và thao tác thật tại CODE-09/VERIFY-01.

Technical / visual / user playtest: CONCEPT CHECKED / USER VISUAL APPROVED / NOT CHECKED
User xác nhận “ok duyệt” ngày 2026-11-23 cho hai trạng thái mặt nút của FLASK-T01 rev2.
