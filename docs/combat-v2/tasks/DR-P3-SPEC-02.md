# DR-P3-SPEC-02 — Đặc tả cách skill nhận support và ghi nhận kill

Kind: DESIGN
Revision: 1
Status: PROPOSED
Owner approval: NONE cho phụ lục mới
Last updated: 2026-11-19

User gọi `$dungeon-planning next`. Selector giao [ticket SPEC-02](../../dungeon-redesign/planning/tickets/DR-P3-SPEC-02.md) sau [S3 Actions rev1](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md). Một đầu ra là [S3 Resolution rev1](../../dungeon-redesign/planning/specs/DR-P3_RESOLUTION.md) để CODE-02 và VERIFY dự đoán cùng kết quả từ cùng cast, loadout, snapshot node và contact.

## Phạm vi và điều kiện đạt

- Đối chiếu từng ô trong ma trận 9×8 với R02. Mỗi support có hiệu lực, tradeoff, giới hạn và lý do từ chối khi gắn sai.
- Chuyển R02/R03/R05/R09 thành thứ tự tính stat. Dùng ví dụ có thể tính lại cho hiệu ứng theo cấp, cap, depth/Ascension, final, tỷ lệ HP và charge thập phân.
- Đặc tả thứ tự tiếp xúc tường/địch, vòng đời volley/echo/field/trụ/shield và identity của một kill. Có ca đạn nhiều nhánh, tranh kill, cleanup và giao lại cùng event.

Nguồn baseline là [R01–R12 V1](../../dungeon-redesign/REVIEW_V1.md), user “all y” ngày 2026-11-14, cùng [K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json). Quy tắc mới để phân xử hòa, xếp family và xử lý echo thuộc candidate P3. Target hình không áp dụng cho bước tài liệu. CODE-02 sẽ cần lock P3 theo [Harness](../HARNESS.md) và [A-H2](../TASK_CARD_TEMPLATE.md). Giao dịch túi/reward, AI, implementation và playtest nằm ngoài ticket.

## Kết quả kiểm tra tài liệu

Đã so khớp từng ô với bảng R02 bằng script đọc Markdown (35 ✓, 37 —). Đã tính lại các trường kết quả của 7 ca stat S01–S07 và 5 ca scaling W01–W05. Đối chiếu bằng tay các ca xuyên/chain chạm tường, echo ở tick 26, tranh kill 8 HP, gửi lại killId và cleanup theo Actions/R02/R10. Các ca branch và hit là trace kỳ vọng, chưa chạy resolver trong game. Phụ lục rev1 tiếp tục ở trạng thái PROPOSED.

Bước tiếp theo theo ledger là [DR-P3-SPEC-03](../../dungeon-redesign/planning/tickets/DR-P3-SPEC-03.md) cho giao dịch build và offers có thể khôi phục.
