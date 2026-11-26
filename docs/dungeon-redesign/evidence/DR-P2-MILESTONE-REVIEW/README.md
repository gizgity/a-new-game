# Nghiệm thu tổng thể DR-P2 · Hầm Ấn Vỡ

Bản tích hợp rev4 ngày 2026-11-25. Tuyến một hầm dùng map seed 808, reward seed 42, starter và thưởng theo luồng thật. Phần VFX tám chiêu, Đạn tinh thạch, menu và âm thanh đã có duyệt riêng. Lượt này chờ người dùng nghiệm thu trải nghiệm xuyên hầm, từ bầy đầu đến thưởng Warden. [VFX và menu đã duyệt](../DR-P2-CODE-11-R4/README.md) · [Âm thanh đã duyệt](../DR-P2-CODE-10/ACCEPTANCE.json).

[Mở bản P2 qua Wi-Fi](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&lang=vi&v=p2-vfx-r4). Mở trên điện thoại hoặc máy tính cùng mạng với máy chạy Vite. Bản này bắt đầu bằng trang bị theo lượt và mở thao tác trang bị ở các cửa sổ thưởng. [Bản tập tám chiêu và Chain + Xuyên gắn sẵn](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=p2-vfx-r4&loadout=both) dùng để kiểm lại thao tác ngắm và đổi trang bị khi cần.

## Chơi thử một lượt

1. **Kéo bầy và dùng bình.** Đi xuống khỏi điểm xuất phát, dùng lối rộng để gom hai bầy, né một dấu báo rồi dùng bình khi mất máu. Trên điện thoại kéo cần trái, giữ/kéo nút Chính, giữ rồi thả Phụ 1 vào điểm ngắm và chạm Lướt. Trên desktop dùng WASD, chuột trái cho Chính, giữ Q để ngắm Phụ 1 rồi thả, Space để Lướt, F để dùng bình. Đạt khi dấu báo và hướng thoát đọc được lúc bầy ép sát, một lần dùng tiêu 40 điểm và dấu cộng bên HP hiện khi đang hồi dần.
2. **Mở thưởng giữa hầm và qua cửa.** Mở bản đồ để xem Thưởng Elite và Cửa Boss. Đến ngưỡng 45% điểm Elite sẽ có một lượt **Mở thưởng**. Nhận một món và thử gắn vào ô hợp lệ trong **Trang bị**. Cửa cần 75% điểm dọn và thưởng giữa hầm đã nhận. Đi qua cửa thật sau khi đã mở.
3. **Hạ Warden và nhận thưởng.** Né trọn quạt Quét, vòng Nện, làn Móc. Nhìn năm dấu tím trước khi Grunt xuất hiện. Nếu bình chưa đầy, hạ một Grunt tiếp viện để thấy thêm 4 điểm. Khi Warden gục, HP và bình về đầy. Chọn đúng một món ở bảng **Thưởng hạ Boss**, đóng bảng và kiểm màn Chiến thắng.

Nếu gặp lỗi, gửi mốc, thao tác và thiết bị/trình duyệt. Trên điện thoại ưu tiên cho biết cue có bị che ở hai góc dưới và thao tác giữ, thả có đúng lúc xoay ngang hay không.

## Đối chiếu target và bằng chứng

| Phạm vi | Quan sát và giới hạn |
| --- | --- |
| PACK-T01 rev2 | Cảnh bầy trên rev4 thấy thân khiên, cung và mảng giáp khác nhau trong cùng khung, với quái ép sát lane dưới. Bản kiểm trước có đủ 17 mẫu × 4 hướng, bầy 80/120 và thang xám. Giáp tay Grunt lam khó phân biệt ở 320 px khi thân chồng, khả năng tách cấp giảm trong mẫu stress 120. [Cảnh rev4](M390-crowd.webp) · [Target và đối chiếu renderer](../DR-P2-VERIFY-01/README.md#actual-so-với-target). |
| WARDEN-T01 rev1 | Tỷ lệ mục tiêu 80/40/40 ở zoom 1, Quét/Nện/Móc đối chiếu với geometry thật. Tuyến rev4 đi qua ba pattern, ba đợt năm Grunt và nhận thưởng một lần. [Target tiếp viện](../../planning/references/DR-P2-CONCEPT-02/reinforcement-cue.webp) · [Năm dấu báo rev4](M390-wave.webp) · [Qua cửa](D1440-crossing.webp) · [Thưởng Warden](M390-boss-reward.webp). |
| CUES-T01 rev1 và FLASK-T01 rev2 | Trace cũ đối chiếu cue bầy, affix, Auto/Lướt và trạng thái hóa đá với tick. Tuyến rev4 dùng bình 13 lần, có hồi dần và kết thúc đầy tài nguyên. Cần cảm nhận lại trên touch ở hai góc dưới vì viền cue từng lọt dưới nút. [Hồi dần rev4](M390-heal.webp) · [Đối chiếu bốn góc và HUD](../DR-P2-VERIFY-01/README.md#actual-so-với-target). |
| Phản hồi trúng đòn, kỹ năng, menu và âm thanh | Ảnh rev4 cho thấy số sát thương, nhịp ánh ngà và các lớp đòn trên bầy. Có trace riêng cho đi bộ bị thân quái chặn, Lướt qua thân, nhịp Chain và dữ liệu menu. Hai bản VFX/âm thanh đã được người dùng duyệt đúng phạm vi. [Va chạm và ngắm](../DR-P2-LIVE-REPAIR/README.md) · [Ảnh chạm đòn](../DR-P2-HIT-VISIBILITY/README.md) · [Bằng chứng VFX và menu](../DR-P2-CODE-11-R4/README.md) · [Kết quả âm thanh](../DR-P2-CODE-10/README.md). |

## Kết quả kỹ thuật

- Cổng Wi-Fi 4189 trả HTTP 200. Index và hai bundle Dungeon tải qua Wi-Fi khớp SHA-256 với thư mục dist dùng cho VFX rev4. Build/typecheck và 437/437 test từ bản tích hợp rev4 đạt. [Xác nhận bundle](lan.json) · [Kiểm tra rev4](../DR-P2-CODE-11-R4/README.md#kết-quả-kỹ-thuật).
- Chạy lại tuyến 6.043 tick từ source hiện tại qua Chrome desktop 1440×1000 tốc độ thường và touch 390×844 mô phỏng tăng tốc. Phát lại input theo tick, thao tác chọn thưởng, gắn P7 và Giáp hộ thân qua giao diện hiện hành. Cả hai nhận thưởng giữa hầm ở tick 1565, qua cửa ở tick 4625 và thắng ở tick 6042 với 100 HP, 100 điểm bình sau hồi đầy. Trace có ba đợt tiếp viện và một receipt thưởng Boss. [Trace Chrome](browser.json) · [Input nén](starter-input.json.gz) · [Replay đối chứng bản tích hợp](../DR-P2-CODE-11-R4/parity.json).
- Ca mô phỏng starter hạ 15 add, có trường hợp một add cộng 4 điểm bình. Hai ca chẩn đoán đặt sẵn Đạn tinh thạch + Giáp hộ thân và dùng D05 +3,5% diện đòn đều đi đến Victory, lần lượt qua 16.027 và 6.075 tick. Con số phản ánh tuyến và chuỗi thao tác trong mỗi ca. [Tóm tắt ba ca](route-summary.json).
- Mẫu Chrome headless desktop 60 giây có 143,9 callback rAF/s, p95 7,0 ms và p95 hàm render 0,4 ms. Xem thêm kiểm thao tác bình theo tick trên bản trước. [Mẫu Chrome rev4](browser.json) · [Đo input trước đó](../DR-P2-VERIFY-01/input-preview.json).
- Coverage thiết bị gồm Chrome mô phỏng 320/375/390 dọc và 568/844 ngang cho menu, 390 và 1440 cho cả tám chiêu, 768 và 1920 cho kiểm nhanh khung combat rev4. FPS, độ trễ hiển thị trên điện thoại thật và Safari/iOS của lượt tổng thể chưa được đo. Chờ nghiệm thu trải nghiệm trên bản Wi-Fi ở trên.

[Điều kiện đóng P2](../../planning/DR-P2_PLAN.md#4-coverage-và-điều-kiện-đóng) · [Spec tuyến và Warden](../../planning/specs/DR-P2_SLICE.md#4-sẵn-sàng-khi-kiểm-được) · [Hồ sơ kiểm map lịch sử](../DR-P2-VERIFY-01/README.md).
