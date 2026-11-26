# Playtest DR-P1 rev1

Candidate local trên `codex/dungeon-skill-rework`, nền `dc16744`. [Tệp và SHA-256](../DR-P1-VERIFY-01/candidate.json). [Mở bản chơi thử qua Wi-Fi](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1).

Điện thoại và máy tính cần cùng mạng Wi-Fi. Chrome mô phỏng touch đã vào game qua địa chỉ LAN bằng HTTP.

| Thử | Thao tác | Kết quả mong đợi |
| --- | --- | --- |
| Tuyến chính và nhánh | Từ điểm vào đi xuống. Đến cụm thứ năm, rẽ trái vào nhánh. Desktop dùng WASD và chuột. Touch kéo hai vùng Di chuyển và Ngắm. | Player đi dọc tường, fog mở theo đường đã đi. Nhánh xuất hiện dần trên minimap. Player và bản đồ nằm đúng lane khi đổi hướng màn hình. |
| Cửa Boss | [Mở ca cửa sẵn sàng](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1&scenario=gate). Đi xuống qua ngưỡng, rồi thử quay ngược. [Mở ca đang chờ nâng cấp](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1&scenario=pending) và đi cùng hướng. | Ca sẵn sàng vào phòng một lần, cửa engaged và chặn quay ra. Ca chờ nâng cấp vẫn khóa. Tín hiệu tiến độ được mô phỏng và có nhãn. |
| Pause và reset | Giữ hướng, bấm dừng hoặc chuyển tab, rồi tiếp tục. Thử đổi vi/en và đặt lại. | Sau resume phải thao tác mới. Reset trở lại điểm vào với fog khởi đầu. |

Fixture P1 tập trung vào đường đi, camera, fog, minimap và hình ảnh. Bộ test toàn repo đạt 311/311. Chrome mô phỏng đã qua kiểm tra giao diện và đường đi. Cần người dùng đánh giá cảm giác di chuyển, độ dễ đọc và đủ chỗ thao tác. Nếu đạt, phản hồi **“Duyệt DR-P1 rev1”**. Nếu có sai lệch, ghi ca thử, điều thấy và thiết bị/browser. [Báo cáo hình ảnh](REPORT.md) · [Báo cáo logic](../DR-P1-VERIFY-01/REPORT.md).
