# DR-P2-CODE-09 — Hiển thị tài nguyên, tiến độ và reward trong HUD

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 3
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: Target FLASK-T01, S2 §3–4 và HUD K-A.
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-CODE-09](../../../combat-v2/tasks/DR-P2-CODE-09.md)

## Intent và scope

Hiện trạng: HUD P3 có bố cục thật nhưng chưa phản ánh charge/HoT và tiến độ từ map sống.
Outcome: Năm nút, bình, HP, hai thanh tiến độ và reward giao tiếp đúng trạng thái thật trong layout P3.
IN: Mặt nút sẵn sàng/hóa đá, hiển thị tài nguyên, tiến độ và reward.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CONCEPT-03](DR-P2-CONCEPT-03.md), [DR-P2-CONCEPT-04](DR-P2-CONCEPT-04.md), [DR-P2-ART-03](DR-P2-ART-03.md), [DR-P2-CODE-07](DR-P2-CODE-07.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Map state thật qua vi/en t(key), không tự tính thời gian riêng. Giữ phối hợp joystick+nút, F và fresh press khi pause/blur/orientation; phản hồi reject đúng trạng thái và giữ cục diện camera/playRect. Kế thừa build/panel K-A và UI reward sau Boss.

Áp mặt đá ART-03 theo [FLASK-T01 rev2](../references/DR-P2-CONCEPT-03/rev2/README.md) và phản hồi [CUES-T01](../references/DR-P2-CONCEPT-04/README.md). Bình hóa đá khi HP đầy, chưa tới reuse hoặc charge <40. Dấu hồi dần cạnh HP đọc từ HoT độc lập. Chính/Phụ hóa đá theo cooldown hoặc slot chưa gắn. Lướt chỉ hóa đá khi hết lượt, một lượt vẫn viền sáng. Giữ số/phím, vòng hồi đọc tick, vòng Auto của Chính trở lại khi sẵn sàng và Auto bật. Lớp visual không đổi tiếp nhận input, lý do từ chối hay đệm lệnh đã khóa trong K-A.
Output dự kiến: HUD/evidence/DR-P2-CODE-09, ảnh/trace vi-en và parity cho VERIFY-01.

## Visual, UI và môi trường

Lock P2 và exact FLASK-T01/CUES-T01. Dùng vị trí, hitbox và routing P3.

## Acceptance và evidence

- [x] Chrome đo hitbox/inset/resize và kiểm trạng thái bình ở 320/390/844/1440. Kiểm giữ, hủy, F, tap, chuột giữ ngắm, draft/retry hai thanh trên touch, defeat 320 và thưởng Boss desktop. Đối chiếu thang xám và bốn góc touch/desktop.
- [x] Đối chiếu năm mặt nút, Lướt 0/1/2, slot Phụ trống và trạng thái sau gắn Ward, cooldown A5 và phím. Trace ghi A1/A4 giữ đánh, Auto bật/tắt và reduced motion. Ghi phần cue còn chồng dưới HUD touch.
- [x] [Báo cáo, ảnh, trace vi/en và giới hạn](../../evidence/DR-P2-CODE-09/README.md). Typecheck/build, 428 test và smoke bốn entry PASS.

## Readiness và bàn giao

Technical PASS. Đã đối chiếu với target đã duyệt. User visual và user playtest của bản tích hợp chờ VERIFY-01.
NEXT ACTION: Lần `$dungeon-planning next` kế tiếp thực hiện DR-P2-VERIFY-01.
