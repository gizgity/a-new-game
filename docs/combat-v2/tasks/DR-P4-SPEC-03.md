# DR-P4-SPEC-03 — Chứng minh lối né và điều kiện room/mod

Status: DONE · design-only
Kind: DESIGN
Revision: 1
Last updated: 2026-11-25
Source request: “next tới hết spec đi”, selector mở ticket SPEC cuối của DR-P4 theo P0 §5–6.
Docs read: HANDOFF CURRENT, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, R05/R08/R09 và lock K-W/K-A/K-E.

## Phạm vi và binding

Before: Warden đã có pose/đường né kiểm trên room P2. Fixture P4 chưa có kết quả trước preview cho roster mới và tổng modifier.

After: [K-B rev4 §4](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md#4-scale-room-và-cửa-né-trước-node) ghi witness trước cue, candidate trước preview, no-repeat, depth 9 và chính sách từ chối/thiếu datum/WAIT live. Giữ phần Boss Warden đã nghiệm thu và luật R05/R08/R09. Source trực tiếp K-W/K-A dùng để kiểm hình học. Spec lock và ba target visual vẫn chờ.

## Kiểm và bàn giao

- [x] [Probe trên K-W thật](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-03/README.md) phủ 24 biến thể art/transform, bảy điểm mỗi datum. Cả 13 đòn có witness tại ba vùng bắt buộc. Pose sát biên có WAIT được ghi rõ.
- [x] Đối chiếu clip cửa, combo hai cue, cap HP/damage và ca synthetic mất lối né tại cap D05. Đầu vào, mask và kết quả có trong JSON.
- [x] Kiểm ledger và dừng sau phần SPEC. Technical PASS hình học tĩnh. Runtime/visual/device/tree K-X chưa kiểm.

**Bước tiếp theo khi có giao việc mới:** [DR-P4-CONCEPT-01](../../dungeon-redesign/planning/tickets/DR-P4-CONCEPT-01.md).
