# DR-P2-AUX-AIM-READY — Ô Phụ hóa đá không mở ngắm

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-23
Owner approval: Yêu cầu trực tiếp của người dùng “khi skill bị disable và hiện đá xám, dùng phím cũng k thể gọi nhắm lên được”.

P2 dùng cùng state hồi chiêu cho mặt đá và quyền bắt đầu ngắm bằng Q/E hoặc chạm nút. Phím/nút đã nhấn lúc khóa cần một lần nhả và nhấn mới khi ô sáng. Giữ-thả khi đã bắt đầu hợp lệ, hủy ngắm, luật cooldown/đệm lệnh và K-A tiếp tục quyết định cast. Phạm vi là điều kiện mở ngắm trong entry P2. [Target mặt đá](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-03/rev2/README.md).

Acceptance: Q khi A5 còn cooldown và E khi ô trống không mở preview hoặc gửi intent; touch cùng rule; nhấn mới khi A5 sáng mở preview, thả tạo đúng một yêu cầu.

Technical PASS trên Chrome desktop và touch mô phỏng. [Trace](../../dungeon-redesign/evidence/DR-P2-LIVE-REPAIR/input-and-body.json).
