# DR-P2-CODE-11 rev4 · Bản P2 tích hợp

Bản P2 tích hợp Đạn tinh thạch và menu rev2 mà người dùng xác nhận “ok, đạt” ngày 2026-11-25 trên bản thử cổng 4193. Hồ sơ này dùng bundle chính `dungeonFixture-lWW3SV6L.js` và `dungeonActionFixture-miDNJZ-D.js`. [Chi tiết phạm vi đã duyệt](../../../combat-v2/tasks/DR-P2-SUPPORT-REVIEW.md) · [Mở bản P2 qua Wi-Fi](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r4).

## Cách thử

1. Mở **Tạm dừng → Trang bị**. Bấm ô Chính hoặc Phụ để chọn chiêu. Bấm **Chi tiết** để xem thông số. Mở một ô hỗ trợ đang gắn để đọc hiệu ứng và chênh lệch nếu thay. **Túi đồ** có các mục Kỹ năng, Hỗ trợ và Nâng cấp.
2. Trên điện thoại, giữ nút Chính để đánh và kéo để ngắm, giữ kéo rồi thả cho chiêu Phụ đặt điểm. Xoay máy và vuốt danh sách hỗ trợ. Trên desktop, ngắm bằng chuột, giữ chuột trái cho Chính và dùng Q/E cho các ô Phụ.
3. Thử ở lối trống rồi gần bầy. Bản [Chain + Xuyên gắn sẵn](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r4&loadout=both) cho xem nảy rồi xuyên ngay ở bầy đầu. Có các bản gắn sẵn [đạn gốc](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r4&loadout=base), [Chain](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r4&loadout=chain) và [Xuyên](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r4&loadout=pierce). Nếu gặp lỗi, gửi chiêu, thao tác và thiết bị.

| Chiêu | Dấu hiệu cần thấy |
| --- | --- |
| Liềm quét | Lưỡi kiếm đi theo cung, đuôi thuôn còn một nhịp sau lưỡi. |
| Đạn tinh thạch | Lóe nòng, mũi nêm bay tách khỏi dấu ngắm ngắn và chớp tại từng quái trúng. Đạn gốc dừng ở quái đầu, đạn có Chain rẽ sang quái gần. |
| Sóng xung | Xung phát từ chân nhân vật, các vết rạn và mảnh nổi lên ở rìa. |
| Tia hội tụ | Tia bám hướng trong khi giữ, có nhịp lóe trúng và tắt khi nhả. |
| Chấn nổ | Lõi và các mảnh bùng đúng điểm đặt. |
| Vùng trì hãm | Thân lốc và biên vùng đọc được trong bầy, có nhịp xung trong thời gian tác dụng. |
| Giáp hộ thân | Mảnh giáp xuất hiện quanh người và tan khi hết hiệu lực hoặc cạn khiên. |
| Trụ xuyên kích | Thấy trụ đáp đất và viên đạn hổ phách khi có quái trong tầm. |

## Kết quả kỹ thuật

- Typecheck, build và 437/437 test đạt. Ca resolver kiểm bốn cấu hình, làn trống và tường chắn đích Chain. Replay đối chứng đến Victory qua 6.043 tick, cùng hash với baseline. Đây là replay riêng chưa dùng A2 mới. [Replay](parity.json).
- Chrome qua Wi-Fi kiểm cả tám chiêu ở 390×844 touch mô phỏng và 1440×1000 chuột/phím, A1/A2 ở 320×720 Canvas và 844×390 WebGL. Kiểm riêng cả bốn preset, hướng/sát thương của cùng một viên Chain và dữ liệu Chi tiết tám chiêu. [VFX tám chiêu](browser.json) · [Bốn preset](presets.json) · [Trace Chain](combat.json) · [Clip trận](chain.webm) · [Thông số tám chiêu](all-skill-stats.json).
- Menu qua kiểm chữ, chiều rộng, cuộn và xoay ở 320×568, 375×667, 390×844, 568×320, 844×390 touch mô phỏng và 1440×900 desktop. Entry P2 thường giữ starter mặc định và bảng pause chỉ xem, các preset dành cho `review=vfx`. [Trace menu](ui-browser.json).
- Rev2 cổng 4193 đã được người dùng nghiệm thu trong phạm vi Đạn tinh thạch/menu. Người dùng xác nhận “duyệt” ngày 2026-11-25 trên bản tích hợp `v=p2-vfx-r4` cổng 4189. Nghiệm thu phạm vi VFX tám chiêu. Thiết bị và trình duyệt của lượt duyệt chưa được nêu.

[Hồ sơ tích hợp rev3](../DR-P2-CODE-11-R3/README.md).
