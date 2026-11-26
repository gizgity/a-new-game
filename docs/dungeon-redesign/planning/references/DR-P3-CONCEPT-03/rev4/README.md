# DR-P3-BUILD-T01 rev4 · Cụm combat và joystick di động

**Đã duyệt visual ngày 2026-11-20.** Người dùng xác nhận “duyetj” cho HUD mobile rev4. Nghiệm thu thiết bị vật lý và tích hợp P3 được ghi riêng. Cụm nút và joystick cập nhật theo yêu cầu trực tiếp cùng ảnh đính kèm. [Bố cục HUD rev3 và ba game đối chiếu](../rev3/README.md).

## Bố cục

| Nút | Vị trí trong cụm bên phải |
| --- | --- |
| Bình máu | Cao nhất, lệch phải, viền đỏ |
| Phụ 1 | Bên trên và lệch trái so với Chính, viền xanh dương |
| Phụ 2 | Bên trái Chính, viền xanh dương |
| Chính | Nút lớn ở phải, viền vàng. Hai vệt trên viền quay khi bật Auto. Ở chế độ giảm chuyển động, hai vệt đứng yên. |
| Dash | Thấp nhất, lệch trái so với Chính, viền tím |

Ảnh đính kèm dùng để đối chiếu thứ tự và tương quan vị trí. Nút dùng khung, glyph và tài sản CURSEBREAK có sẵn. [Điện thoại dọc](images/M390-combat-v4.png) · [Điện thoại ngang](images/L844safe-combat-v4.png) · [Auto tắt](images/M390-auto-off-v4.png).

## Điều khiển di chuyển

Chạm vùng trống bất kỳ trong nửa trái sẽ đặt tâm joystick vào đúng điểm chạm. Kéo để di chuyển bằng input P1. Joystick khóa theo ngón đầu tiên, tiếp tục nhận kéo qua đường giữa màn hình và có thể giữ đồng thời với một nút combat. Thả hoặc hủy thì vector về 0 và joystick về vị trí nghỉ. Nút HUD và panel nhận input riêng. Cần fresh press sau khi đóng panel hoặc ngắt thao tác. Contract này bổ sung phần touch của Actions §3 cho DR-P3-CODE-01/CODE-09 khi soạn lock. [Joystick đang kéo từ điểm chạm](images/M390-floating-stick-v4.png).

## Bản thử và kiểm tra

[Mở bản thử HTML offline](C:/Users/trida/.codex/visualizations/2026/11/19/01a1f40f-49fb-75d1-8b4a-f2413f328c91/CURSEBREAK-HUD-rev4.html). Cho màn hẹp, mở ở ngang hoặc dọc, chạm giữa nửa trái rồi kéo xuống trong lúc giữ ngón thứ hai trên nút Chính. Bấm Auto ở mép trên để xem viền Chính đổi trạng thái.

Chrome chạy file offline ở 320×720, 390×844 và 844×390 có inset. Đã đo mỗi nút ≥44 CSS px, không chồng hitbox, vòng Auto thay góc theo thời gian, biến mất khi tắt Auto và dừng quay khi giảm chuyển động. Input touch qua trình duyệt đã làm nhân vật P1 đổi tọa độ, nhận ngón thứ hai tại nút Chính và dừng sau up/cancel. Chế độ pause giữ joystick ở vị trí nghỉ. [Trace](browser-v4.json).

Bản thử chạy di chuyển và va chạm P1 thật. Combat, HP và các số tiến độ là trạng thái minh họa của P3. Thử tầm với ngón tay và đọc HUD trên thiết bị vật lý còn chờ. [Nguồn ghép offline](build-playtest.mjs) · [Bản xem bố cục tĩnh](mockup.html).
