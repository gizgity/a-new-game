# DR-P3-CODE-09 — Điều khiển và panel build/draft vi–en

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 2
Session assignment: `$dungeon-planning next`, ngày 2026-11-21.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [delta HUD/input rev1](../specs/DR-P3_HUD_INPUT_DELTA.md), [Rewards rev1](../specs/DR-P3_REWARDS.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-CODE-09](../../../combat-v2/tasks/DR-P3-CODE-09.md).

## Phạm vi và đầu vào

DR-P3-BUILD-T01 rev4 cho HUD touch, DR-P3-GLYPH-T01 cho glyph và DR-P3-DESKTOP-PANEL-T01 cho HUD desktop/foreground panel. State build/offer từ CODE-05–07. Đầu ra là **Panel/nút P3 thao tác với cùng state trên touch và keyboard/mouse**.

Cần hoàn tất [CODE-07](DR-P3-CODE-07.md), [ART-02](DR-P3-ART-02.md), [ART-03](DR-P3-ART-03.md), [CONCEPT-03](DR-P3-CONCEPT-03.md) và [CONCEPT-04](DR-P3-CONCEPT-04.md). VERIFY-01 dùng trực tiếp kết quả này.

## Thực hiện và nghiệm thu

HUD phủ sân tại entry P3. HP trên trái, năm nút và joystick theo target mobile rev4. Hai vệt vàng trên nút Chính phản ánh Auto thật, đứng yên khi giảm chuyển động. Khi dùng chuột/phím, hiện layout desktop theo target riêng. Cung cấp bounds UI cho routing CODE-01. Hiển thị ba ô, CD/charge thật, độ sâu/bản đồ/pending, level/cost, gain/tradeoff, lỗi và phân giải từ state. Dùng hai dictionary trong src/i18n.ts.

Chọn/xem trước không tiêu tài nguyên. Hai locale đủ label và lỗi ở màn hẹp. Kiểm H01–06 có safe area và bốn góc, không che silhouette/cue quan trọng. Panel cuộn được, chặn click-through, flush khi mở/đóng, blur cần Tiếp tục. Đóng panel không cast/Dash/uống nhầm.

Đính kèm kết quả focused test, typecheck/build và ảnh cùng trigger/scale với target tại `docs/dungeon-redesign/evidence/DR-P3-CODE-09/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

**Technical PASS.** HUD/panel P3 dùng state combat/build/thưởng. Chrome kiểm H01–H06 và hai entry độc lập. Đã xử lý che khuất ca SE bằng cách giảm opacity phần HUD giao Player/Ward, giữ hitbox. `npm test` 378/378 và `npm run build` PASS. Bình mới có lệnh input và hiển thị placeholder trong fixture, tài nguyên thật thuộc P2. [Báo cáo, ảnh và trace](../../evidence/DR-P3-CODE-09/README.md).

Visual tích hợp và playtest người dùng chờ DR-P3-VERIFY-01, gồm thử thiết bị thật.
