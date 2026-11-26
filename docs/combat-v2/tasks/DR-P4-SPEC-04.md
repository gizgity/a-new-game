# DR-P4-SPEC-04 — Đặc tả trận Sếu Khâm Liệm

Status: DONE · DESIGN PROBE PASS
Kind: DESIGN
Revision: 1
Last updated: 2026-11-25
Source request: “next” sau khi người dùng xác nhận “duyệt concept” cho Sếu Khâm Liệm rev2.

## Kết quả và phạm vi

[K-B rev5](../../dungeon-redesign/planning/specs/DR-P4_BOSSES.md#25-void-archer--sếu-khâm-liệm) ràng buộc state đinh, chọn đòn, sweep mỏ, hit vào chuông, wave và cleanup. Dấu báo đọc vị trí và deadline cùng snapshot với gameplay. Các witness cũ của Archer rev4 được thay bằng proof SPEC-04. [Biên bản duyệt hướng trận và hình](../../dungeon-redesign/planning/references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json)

## Điều kiện đạt

- [x] [Probe K-W/K-A](../../dungeon-redesign/planning/evidence/DR-P4-SPEC-04/README.md) chạy trên 24 datum, có ca gần cửa, hai hướng né và đường đi đến điểm gài.
- [x] Có vector thời điểm mắc, hit trực tiếp, wave vượt nhiều mốc, terminal và reset cho các ticket tích hợp. Kết quả runtime và playtest thuộc VERIFY-01.
- [x] Cập nhật ticket ART/CODE/VERIFY, progress và handoff trước khi chuyển sang concept Seal Binder.
