# DR-P3-SPEC-03 — Đặc tả giao dịch build và phần thưởng

Kind: DESIGN
Revision: 1
Status: PROPOSED
Owner approval: NONE cho phụ lục mới
Last updated: 2026-11-19

User gọi `$dungeon-planning next`. Selector giao [ticket SPEC-03](../../dungeon-redesign/planning/tickets/DR-P3-SPEC-03.md). [S3 Build rev1](../../dungeon-redesign/planning/specs/DR-P3_BUILD.md) nêu invariant và ngân sách. Đầu ra của bước này là [S3 Rewards rev1](../../dungeon-redesign/planning/specs/DR-P3_REWARDS.md) để CODE-05/06 và K-X có cùng kỳ vọng cho mỗi lệnh và mỗi lần reload.

[V1](../../dungeon-redesign/REVIEW_V1.md) được user duyệt qua “all y” ngày 2026-11-14. Chi tiết payload, seed stream, hoán đổi ô và thứ tự commit/retry là đề xuất cho lock P3. Ticket áp dụng chung hai nền tảng, không có target hình. Việc tạo concept, tích hợp storage và gameplay thuộc các ticket sau theo [Harness](../HARNESS.md).

## Điều kiện đạt và kiểm chứng

- Ledger ghi trước/lệnh/sau cho chuẩn bị, draft và sau Boss, gồm swap hai CD khác nhau, chuyển copy trùng loại, salvage lặp, cap và chi phí nâng. Đang combat hoặc chỉ có notification thì lệnh chỉnh bị từ chối.
- Đối chiếu seed 42 bằng streamSeed/WorldRandom trong repo cho catalog mở sẵn và đầy đủ. Mỗi catalog có vector starter, mid và Boss 1. Kiểm tương thích starter, tính duy nhất của offers, phụ Boss 1, replay và ngân sách 17 lần chọn.
- Đọc trace rollback entry, reload pending Boss, lỗi ghi, retry, callback từ node cũ và terminal theo R10. Các ledger là kết quả kỳ vọng ở mức thiết kế. Chưa có claim, save hoặc playtest P3 chạy trong game.

Điều kiện soạn đặc tả đã đạt. Bước tiếp theo theo thứ tự ledger là [DR-P3-CONCEPT-01](../../dungeon-redesign/planning/tickets/DR-P3-CONCEPT-01.md).
