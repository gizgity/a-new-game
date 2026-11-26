# DR-P2-CONCEPT-02 — Chốt target pose và telegraph Chain Warden

Parent milestone: DR-P2
Kind: CONCEPT
Status: ACCEPTED
Revision: 1
Session assignment: dungeon-planning next · 2026-11-22
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: Slice §2 và Q7C Chain Warden.
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P2-CONCEPT-02.md)

## Intent và scope

Hiện trạng: Boss atlas có pose arena. R08 Dungeon bổ sung Phóng móc, phòng khóa và adds.
Outcome: DR-P2-WARDEN-T01 đọc được ba đòn và wave adds từ cue cùng vị trí có thể né.
IN: Tạo hình mới, chiều cao đứng 2:1 so Player/Grunt tiếp viện và pose/telegraph Chain Warden.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-SPEC-03](DR-P2-SPEC-03.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Dùng game-art. Đối chiếu 3 game/cảnh Boss có geometry/telegraph ở thiết bị phù hợp. Mở Q7C pattern sheet và capture cửa P1, thử reuse pose theo hướng. Làm mockup keyframe/motion windup→active→recovery của cả 3 đòn, cue adds, mô phỏng clip tường và biên để so spec. Nếu thiếu pose/asset, lập đúng một output/art ticket cho nguồn riêng trước code.
Output dự kiến: Manifest/ảnh/clip tại planning/references/DR-P2-CONCEPT-02; user approval cho target này trước CODE-08.

## Visual, UI và môi trường

Mở đúng refs Q7C đã duyệt. Không tính transform của Q8C là pose target của Dungeon.

## Acceptance và evidence

- [x] Trên ảnh giữa phòng, khi không nhìn HUD vẫn phân biệt cone/circle/lane và cue adds. So cue với mask ở khoảng cách chơi, timed overlay, portrait/landscape/desktop, grayscale, crowd và bốn góc ảnh hưởng.
- [x] Ghi seed, revision, input và kết quả vào output dự kiến; đối chiếu phạm vi theo Plan §4. Kiểm nguồn, overlay, scale và manifest trước khi xin duyệt visual.

## Readiness và bàn giao

Design-only. Mở khi selector chọn ticket và dependencies đạt. Approval đúng scope mới ghi vào progress.
[Bộ ảnh rev1](../references/DR-P2-CONCEPT-02/README.md). Đã kiểm tỷ lệ, camera, ba đòn, năm slot tiếp viện và stress bốn góc. HUD che một phần cung ở góc trái touch. Đã lập [ART-02](DR-P2-ART-02.md) cho nguồn mới sau lock.

Technical / visual / user playtest: CONCEPT CHECKED / USER VISUAL APPROVED / NOT CHECKED
User xác nhận “duyệt” ngày 2026-11-22 ngay sau khi xem DR-P2-WARDEN-T01 rev1.
