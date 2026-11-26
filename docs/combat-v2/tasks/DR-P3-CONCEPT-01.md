# DR-P3-CONCEPT-01 — Pose Player và tám nhóm kỹ năng

Status: ACCEPTED · VISUAL DESIGN
Kind: DESIGN
Revision: 1
Owner approval: “Duyệt visual DR-P3-SKILL-T01 rev1” · 2026-11-19 · hội thoại hiện tại
Last updated: 2026-11-19
Related phase: DR-P3 · sau SPEC-01 và SPEC-02
Source request: User “$dungeon-planning next”, ngày 2026-11-19, hội thoại hiện tại.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, Art Bible, DDR, index ảnh Q7C, K-W rev2, S3/Actions/Resolution rev1.

## 1. Thay đổi và kết quả

P1 rev2 đã có Player Q7C và world fixture. Một bộ keyframe cho A1–A8 cho thấy cách dùng pose và cue để người chơi phân biệt vũ khí, đích và tác dụng giữa các hiệu ứng trên nền dungeon thật. Phạm vi là concept pose/VFX và đối chiếu thị giác. Gameplay, collider, camera, controls/glyph, panel, source production và tích hợp nằm ngoài phạm vi ticket.

## 2. Phương án đề xuất

Dùng Q7C về silhouette, tay thuận, góc nhìn và vật liệu. Bộ rev1 đề xuất pose cast/channel/shield, cue hình cung/tia/vòng theo từng family, cùng mẫu trụ thấp của A8. Dùng nền K-W rev2, ở cấp 1 trước support. Đánh dấu rõ mốc phát của mỗi family theo Actions rev1. Mobile dọc 320/390, ngang 844, desktop 1440 và khu vực sát tường/cửa. Supersedes: NONE.

## 3. Binding

- Baseline Q7C 0041064 và world P1 rev2 đã nghiệm thu. [Index ảnh](../../art-reference/README.md) · [Nghiệm thu P1](../../dungeon-redesign/evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json).
- Approved target DR-P3-SKILL-T01 rev1. [Bảng hình, checklist, nguồn và hash](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/README.md).
- Phạm vi đã duyệt gồm silhouette của pose hướng đông, dấu hiệu từng family, lớp threat và tỷ lệ tương đối của trụ. Pivot, chi tiết nối nòng, các hướng phát còn lại và nhịp chuyển pose được hoàn thiện từ spec và identity Q7C khi vào ART-01. Cơ chế hit, equip, damage và thời lượng tiếp tục theo S3/Actions/Resolution.

## 4. Kết quả kiểm

- [x] Có keyframe startup/commit/active/end cho tám family. A7 bật ngay và action về idle.
- [x] Có ảnh ghép tại tỷ lệ chơi và baseline HUD/roster cùng frame, 4 viewport, grayscale từ đúng frame và tám ca shield ở góc phòng.
- [x] Có query cửa đóng cho dải A4 và mô tả tầm/hình học từng family theo Actions rev1.
- [x] Có source, prompt, quyền sử dụng, capture trace và SHA-256.

## 5. Gate và bàn giao

Technical PASS cho việc dựng và xem bộ concept, cùng query world của ca cửa. Visual rev1 đã được người dùng duyệt. Runtime P3, build và playtest chưa chạy. Bằng chứng hướng mới là hướng đông. Hướng bắc dùng pose Q7C trong ca cửa. Pose gốc nam/tây là phần ràng buộc kế thừa cho production. ART-01 cần spec lock P3.

**NEXT ACTION:** Lượt next tiếp tục với DR-P3-CONCEPT-02.
