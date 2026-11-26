# DR-P3-PLAN-01 — Mở planning skill/build/reward trong lượt

Revision 1 · 2026-11-19 · DOC · DONE. User giao `$dungeon-planning next`. Selector trả `plan_milestone` cho DR-P3 theo P0 §5–6 sau nghiệm thu K-W rev2.

## Một thay đổi

Chuyển intent P3 thành [detailed plan](../../dungeon-redesign/planning/DR-P3_PLAN.md), [S3 rev1](../../dungeon-redesign/planning/specs/DR-P3_BUILD.md) và [ticket inventory](../../dungeon-redesign/planning/tickets/DR-P3-PLAN-01.md). Phạm vi gồm catalog, input, resolution, build, reward, target và đường kiểm K-A trên world P1. Thiết kế chi tiết mới cùng hình target chờ đúng ticket. Artwork, runtime, storage và planning mốc sau nằm ngoài lượt này.

## Acceptance và evidence

- Source audit phân biệt điểm vào dungeon với production, world point với aim vector, hit/kill với proc Legacy và pending payload với lưu đĩa.
- Mỗi requirement P3 trong P0 có owner/spec, task và ca nghiệm thu. Baseline số và approval V1 truy ngược về R01–R12. Ba target mới có scope và concept owner.
- Inventory gồm 19 ticket. Ledger pin chứng cứ PLAN và giữ audit trước lock, acceptance, review và lock P3 ở trạng thái chưa hoàn tất. Selector sau cập nhật phải chọn SPEC-01.
- Đây là kiểm tra tài liệu. Chưa có runtime, visual approval hoặc nghiệm thu P3. Bước tiếp theo là DR-P3-SPEC-01.
