# Bản thử Đạn tinh thạch và menu rev2

Các liên kết mở cùng trận, đủ tám kỹ năng và đủ hỗ trợ. Mỗi bản gắn sẵn cấu hình của ô Chính. Từ điểm xuất phát đi xuống gặp bầy đầu, giữ nút đánh chính. Trên máy tính dùng S và điều khiển đánh chính.

| Cấu hình | Quan sát |
| --- | --- |
| [Đạn gốc](http://192.168.1.12:4193/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=support-r2&loadout=base) | Chạm địch đầu là dừng. |
| [Chain](http://192.168.1.12:4193/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=support-r2&loadout=chain) | Rẽ từ lần chạm đầu có đích hợp lệ, tối đa hai lần. |
| [Xuyên](http://192.168.1.12:4193/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=support-r2&loadout=pierce) | Đi thẳng qua hai địch, dừng khi trúng địch thứ ba. Khoảng trống không tiêu lượt xuyên. |
| [Chain + Xuyên](http://192.168.1.12:4193/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=support-r2&loadout=both) | Nảy trước. Khi hết lượt nảy hoặc hết đích hợp lệ, dùng Xuyên theo hướng hiện tại. |

Trong **Tạm dừng → Trang bị**, chạm ô hỗ trợ đã gắn để đọc tên và so sánh hoặc **Chi tiết** để xem số thực. Trong **Túi đồ**, thử chuyển Kỹ năng / Hỗ trợ / Nâng cấp. Xoay máy khi bảng chọn đang mở và vuốt xuống cuối danh sách.

[Clip trận thật](http://192.168.1.12:4193/a-new-game/chain.webm) · [Clip lưu trong repo](chain.webm) · [Trace khớp sprite và tick gây sát thương](combat.json) · [Mô phỏng bốn build và làn trống](four-builds.json) · [Bốn preset qua giao diện](presets.json) · [Chrome và số liệu bố cục](ui-browser.json) · [Đủ tám bảng chi tiết](all-skill-stats.json).

TypeScript của overlay và build Vite PASS. Chrome touch 320×568, 375×667, 390×844, 568×320, 844×390 và desktop 1440×900 đã thao tác menu, đo tràn ngang bên trong khung, đo chữ lọt nút, kiểm Túi đồ/Hỗ trợ/Nâng cấp/Chi tiết. Đã kiểm vuốt và xoay 390×844 ↔ 844×390 khi modal đang mở. Chỉ xem bằng tiếng Anh cũng đã kiểm. Người dùng nghiệm thu bản thử qua “ok, đạt” ngày 2026-11-25 sau khi nhận link Chain + Xuyên. Thiết bị và trình duyệt của lượt thử chưa được nêu.

[Bản thay đổi nguồn chính xác của mẫu](candidate.patch) áp dụng được lên các file source hiện tại trong một checkout độc lập. Trong workspace này dùng `npm run build -- --config .tmp/support-r2.config.ts --outDir .tmp/support-r2-dist`. File clip được chép vào outDir để xem từ điện thoại. Mẫu và các preset chỉ phát qua Wi-Fi cổng 4193. Candidate chưa nhập bản P2 chính.
