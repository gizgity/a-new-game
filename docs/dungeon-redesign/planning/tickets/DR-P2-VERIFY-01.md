# DR-P2-VERIFY-01 — Đối chiếu và bàn giao một map combat để nghiệm thu

Parent milestone: DR-P2
Kind: VERIFY
Status: DONE
Revision: 3
Session assignment: `next` ngày 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: Plan §4 và Slice §4, R12.
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-VERIFY-01](../../../combat-v2/tasks/DR-P2-VERIFY-01.md)

## Intent và scope

Hiện trạng: Cần chứng minh combat thật xuyên map và đối chiếu độc lập với target đã duyệt.
Outcome: Evidence kỹ thuật, actual-vs-target và checklist user playtest ở đúng bản chơi.
IN: Đối chiếu và bàn giao một map combat để nghiệm thu.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-08](DR-P2-CODE-08.md), [DR-P2-CODE-09](DR-P2-CODE-09.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Chạy typecheck/build và focused regression đã định trong các ticket. Chơi tuyến chính từ entry với build tự roll, giữ event trace, mobile/desktop, Boss+adds và handoff reward. Chạy stress/edge cases có nhãn chẩn đoán, camera/resize/4 góc, browser/device có sẵn, compare vi/en và báo cáo frame/input theo R12. Kiểm lại tham chiếu Atlas ở mức coverage thật.
Output dự kiến: Báo cáo evidence/DR-P2-VERIFY-01 gồm build/seed/route, số đo/phạm vi, screenshots, checklist hai nền tảng, trạng thái visual/playtest độc lập.

## Visual, UI và môi trường

Target P2 + K-W/K-A exact đã pin. User quyết định nghiệm thu sau khi có link chơi và hướng dẫn.

## Acceptance và evidence

- [x] Seed 808/42 phát lại lệnh từ starter tới draft, qua cửa thật và hạ Warden ở tick 5048 trên Chrome desktop/touch mô phỏng. Ba đợt 5 Grunt, một lần claim Ward rồi gắn Phụ 2. Đối chứng A2/A7 và D05 có nhãn chẩn đoán.
- [x] Đối chiếu 17 mẫu, 80/40/40, cue, HUD A1/A4/Auto/Lướt, 320/390/844/1440, tablet 768 và desktop 1920. Ghi sai khác độ đọc Grunt lam ở 320, cấp quái trong bầy 120 và cue chồng HUD touch ở góc dưới. Thiết bị thật và nghiệm thu user còn chờ.
- [x] [Hồ sơ](../../evidence/DR-P2-VERIFY-01/README.md) có seed, hash build, trace, ảnh, input/frame-time headless, phạm vi R12, đối chiếu Atlas và checklist bàn giao trên desktop/Wi-Fi.

## Readiness và bàn giao

Technical PASS trên các ca đã chạy. Visual tích hợp và user playtest P2 chờ người dùng. Typecheck/build và 428 test PASS. Báo cáo có link chơi và các điểm cần xác nhận trên thiết bị thật.
NEXT ACTION: Nhận phản hồi nghiệm thu P2 từ lượt chơi thử của người dùng.
