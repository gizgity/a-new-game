# DR-P4-CODE-06 — Nối roster vào entry chơi DR-P4

Parent milestone: DR-P4
Kind: CODE
Status: DONE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: DR-P4 lock rev1 (LOCKED, 2026-11-27)
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CODE-06.md)

Dependencies (artifact, trong P4): [CODE-04](DR-P4-CODE-04.md).

## Phạm vi và đầu ra

Tạo entry chơi cô lập bằng cơ chế fixture hiện có, một node mỗi lượt. Chọn đúng profile/room/mod snapshot hợp lệ theo SPEC-03 trước khi nhận cảnh. Có ca depth1 Warden đi từ đầu map và ca đại diện cho Archer/Binder/Regent. Các ca nhảy cửa/đặt seed phải dán nhãn chẩn đoán. Input/cast/damage/terminal chạy entry thật. Gắn normal reward theo K-A, final terminal không draft, defeat không reward/refill. Giữ normal fail/retry, clear ID, pause/fresh press và reset token. Giao payload K-X có version thật, chưa kết nối save/tree/điểm meta.

## Acceptance

- [~] Ca Archer đưa được người chơi vào nhịp đầu để né vòng, dụ mỏ mắc đinh hoặc chủ động làm cú lao trượt. Reset/thoát khi còn đinh hoặc dây bỏ đúng token và mở đầu lại bằng Đóng đinh.

- [~] Chạy từ entry qua gate và batch thật cho bốn profile, đúng pause/reset, touch/keyboard-mouse, không ghi profile cũ.
- [x] Chứng minh normal reward/claim một lần trong bộ nhớ, final terminal, defeat, stale retry và không đổi `playtest=dungeon-p2` hoặc arena mặc định.
- [x] Typecheck/build và focused lifecycle/integration tests sau lock. Lưu đường dẫn chạy và nhãn injected cho CODE-05/VERIFY-01. Entry ở bước này dành cho kiểm logic, visual được tích hợp ở CODE-05 trước khi mời nghiệm thu.

Kết quả 2026-11-27: technical PASS ở mức logic/lifecycle/admission (466/466, typecheck, build), [hồ sơ](../../evidence/DR-P4-CODE-06/README.md). Ba mục [~] (ca dụ đinh/Giáng ấn, reset khi còn đinh, pause/touch/chuột-phím) chuyển VERIFY-01. Visual N/A, user playtest NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

- [~] Ca Binder đưa người chơi vào nhịp đầu Ấn truy, có ca dụ Giáng ấn lên ấn tích để kẹt và ca pha 2 có cặp. Reset/thoát dọn ấn tích theo token và mở đầu lại bằng Ấn truy. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)
