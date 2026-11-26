# DR-P2-CODE-11-REVIEW-LOADOUT · Đủ tám kỹ năng để nghiệm thu

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-24
Source request: “phiên bản nghiệm thu cần đầy đủ tất cả skill để có thể xem đc hết”, hội thoại hiện tại.

Entry P2 thường mở hai ô theo starter. Thêm `review=vfx` để build của lượt thử có đủ `A1`–`A8` từ đầu và cho đổi ô qua Tạm dừng → Kỹ năng. Dùng UI, rules gắn đúng vai, kiểm revision và simulation P2 hiện có. Chế độ thử sống trong session của entry review, không ghi save, không mở kỹ năng ở entry thường và không thêm chỉ số hay thay luật chiến đấu.

Nghiệm thu khi Chrome touch/desktop chọn được cả tám chiêu qua UI, chạy lại entry thường chỉ có starter và menu pause đọc-only. [Baseline P2](../../dungeon-redesign/evidence/DR-P2-CODE-11/README.md) · [Ticket tích hợp](../../dungeon-redesign/planning/tickets/DR-P2-CODE-11.md).

Technical PASS. Hai lượt Chrome 390 touch và 1440 chuột/phím chọn và thi triển đủ tám chiêu qua UI; entry thường vẫn A1/A5 và pause chỉ đọc. Test quyền sửa theo trạng thái pause và build revision đạt. [Trace](../../dungeon-redesign/evidence/DR-P2-CODE-11-R2/browser.json).

**ONE NEXT ACTION** Người dùng thử bộ kỹ năng trong bản nghiệm thu Wi-Fi rev2 theo [checklist](../../dungeon-redesign/evidence/DR-P2-CODE-11-R2/README.md).
