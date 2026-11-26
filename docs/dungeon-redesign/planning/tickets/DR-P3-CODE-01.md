# DR-P3-CODE-01 — Clock và điều phối hành động dungeon

Parent milestone: DR-P3
Kind: CODE
Status: DONE
Revision: 2
Session assignment: Đã chọn ở lượt `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [Actions rev1](../specs/DR-P3_ACTIONS.md), [delta HUD/input rev1](../specs/DR-P3_HUD_INPUT_DELTA.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json)
Execution card: [DR-P3-CODE-01](../../../combat-v2/tasks/DR-P3-CODE-01.md).

## Phạm vi và đầu vào

K-W rev2 và SPEC-01 theo precedence trong delta HUD, nguồn DungeonInput/WorldCamera. Đầu ra của ticket là **Action state/intent theo tick, đọc được qua fixture**.

Cần hoàn tất [SPEC-01](DR-P3-SPEC-01.md). Các ticket dùng trực tiếp kết quả này gồm CODE-03, CODE-04.

## Thực hiện và nghiệm thu

Thêm đường nhập dungeon cho WASD/LMB/Q/E/Space/F và touch có pointer identity. Tách `playRect` phủ game root và vùng thao tác trực tiếp, lấy bounds tương tác thật từ UI. Nhận joystick ở điểm trống nửa trái, khóa pointer khi kéo qua trung tuyến, nhận đồng thời pointer combat khác và flush qua panel, mất capture, resize hoặc blur. Dùng transform camera không shake cho cursor, giữ filter nearest-visible/sticky/override từ Actions. Điều phối cadence, CD, lock và Dash priority/charges theo R09. Trả intent hợp lệ cho bình, P2 sở hữu lượng heal/charge.

Hai thiết bị tạo cùng trace simulation cho cùng intent. Đối chiếu H01–04 trong delta và ca T01–09 liên quan trong Actions. Dash trước commit hủy, sau commit giữ effect/CD, auto-toggle không reset, blur và thả ngoài vùng aim trực tiếp không sinh cast. Perfect Dodge không phát thưởng cũ.

Đính kèm kết quả focused test, typecheck/build và trace hoặc snapshot state theo ca trên tại `docs/dungeon-redesign/evidence/DR-P3-CODE-01/`. Lỗi/retry phải để state có thể kiểm lại.

## Trạng thái bàn giao

Technical PASS trên fixture `playtest=dungeon-p3`. [Báo cáo và trace H01–04/T01–08](../../evidence/DR-P3-CODE-01/README.md). Typecheck, build và 324 test PASS. Bàn giao state/intent cho CODE-03/04 và lệnh bình cho P2. Nghiệm thu thiết bị thật theo VERIFY-01.
