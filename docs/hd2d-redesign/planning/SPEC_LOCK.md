# Spec Lock theo Milestone — `hd2d-redesign`

- **Revision:** `1`
- **Date:** `2026-11-30`
- **Trạng thái initiative:** `H-P1_ACCEPTED · H-P2_AWAITING_USER_ACCEPTANCE`

Mỗi milestone đi theo chu trình độc lập: `spec-plan` → **User Spec-Lock** → `spec-implement` → **User Acceptance**. Không có global lock chặn trước các milestone chưa mở.

| Milestone | Lock path dự kiến | Trạng thái hiện tại |
| --- | --- | --- |
| **H-P1** | [H-P1_LOCK.json](locks/H-P1_LOCK.json) | **ACCEPTED (2026-11-29)** — “Nghiệm thu H-P1” ([Acceptance](../evidence/H-P1-VERIFY-01/ACCEPTANCE.json)) |
| **H-P2** | [H-P2_LOCK.json](locks/H-P2_LOCK.json) | **LOCKED (2026-11-30)** — `READY_FOR_USER_PLAYTEST_ACCEPTANCE` |
| **H-P3** | `docs/hd2d-redesign/planning/locks/H-P3_LOCK.json` | `NOT_STARTED` |
| **H-P4** | `docs/hd2d-redesign/planning/locks/H-P4_LOCK.json` | `NOT_STARTED` |
| **H-P5** | `docs/hd2d-redesign/planning/locks/H-P5_LOCK.json` | `NOT_STARTED` |
| **H-P6** | `docs/hd2d-redesign/planning/locks/H-P6_LOCK.json` | `NOT_STARTED` |

## Quy tắc khóa

- Chỉ tạo manifest `DRAFT` khi mọi ticket `SPEC`/`CONCEPT` của milestone hiện tại đã đạt QA `PASS` (và các `CONCEPT` đã có User Visual Approval thật nếu là target bắt buộc).
- Chỉ chuyển sang `LOCKED` và ghi `approval: { quote, date, source }` sau khi user duyệt khóa đúng revision.
