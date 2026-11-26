# Dấu báo combat và phản hồi HUD · DR-P2-CUES-T01 rev1

**Đã duyệt phần visual bổ sung.** User xác nhận “ok duyệt” ngày 2026-11-23 sau khi xem các ảnh bổ sung của CUES-T01 rev1. Dấu báo được đối chiếu với hai spec nháp S2. Ảnh dùng cho lượt duyệt là concept ghép trên nền renderer P3. Bộ này dùng chung artwork và bố cục P2/P3 đang có.

| Phần cần xác nhận | Điều nhìn thấy | Nguồn và tiêu chí tích hợp |
|---|---|---|
| Đòn thường | Hình quạt của Grunt/Bulwark, tia ngắm của Archer và đĩa nổ của Volatile. Viền rõ trên nền trong, chừa thấy Player và khoảng trống né. [Cảnh bầy 45 quái](../DR-P2-CONCEPT-01/rev2/M390.webp) | CODE-08 đọc geometry và phase thật theo [Encounters §2.1](../../specs/DR-P2_ENCOUNTERS.md#21-đòn-theo-vai-trò). Viền liền ở cảnh sắp commit, ví dụ sớm hơn dùng nét đứt. |
| Ba affix chủ động | [Phóng gai](spines.webp) tách bốn tia vàng. [Ba dấu nổ](delayedMarks.webp) có ba đĩa và dấu tâm cố định. [Dải làm chậm](snareLine.webp) là lane tím có vạch ngang. | Cue ghép riêng từng đòn trên M390, seed 808, camera/zoom như PACK-T01 rev2, 30 quái ở trạng thái sắp commit. [Bầy 80](../DR-P2-CONCEPT-01/rev2/crowd-80.webp) đã đặt hai cue cạnh nhau. [Tọa độ và case](cue-scenes.json) · [Encounters §2.2](../../specs/DR-P2_ENCOUNTERS.md#22-sáu-affix-và-hai-passive-hộ-tống). |
| Boss gọi tiếp viện | [Năm dấu ngoặc tím](../DR-P2-CONCEPT-02/reinforcement-cue.webp) báo đúng chỗ [năm Grunt xuất hiện](../DR-P2-CONCEPT-02/reinforcements.webp). | CODE-08 vẽ 5 vị trí từ cue đã khóa, gỡ cue khi spawn/hủy. Mẫu báo 36 tick chơi theo [Slice §2.4](../../specs/DR-P2_SLICE.md#24-tiếp-viện-queue-và-k-e--k-b). |
| Trạng thái cửa và lỗi tạo thưởng | [75% · Chờ chọn thưởng](../DR-P2-CONCEPT-03/rev2/M390-pending.webp), [Cửa Boss mở](../DR-P2-CONCEPT-03/M390-open.webp) và [Thử lại](../DR-P2-CONCEPT-03/M390-error.webp) dùng vị trí trong HUD P3. | CODE-09 lấy gate/draft từ snapshot thật. [Bản đồ 320](../DR-P2-CONCEPT-03/M320-map.webp) giải thích vì sao còn khóa và dùng lại hai thanh P3. [Encounters §3.4](../../specs/DR-P2_ENCOUNTERS.md#34-draft-cửa-và-lỗi). |
| Phản hồi bình và hồi máu dần | Nhãn ngắn khi bấm lúc [thiếu điểm](../DR-P2-CONCEPT-03/rev2/M390-mixed.webp), [chưa dùng lại được](../DR-P2-CONCEPT-03/rev2/M390-all.webp) hoặc [máu đầy](../DR-P2-CONCEPT-03/rev2/M390-full.webp). [Dấu + cạnh HP](../DR-P2-CONCEPT-03/rev2/M390-hot.webp) khi hồi dần. | CODE-09 dùng lý do từ kết quả thực và tick chơi. Thông báo chỉ xuất hiện khi phản hồi, số nạp đọc từ charge. Người chơi có thể dùng lại bình dù hồi dần còn hiệu lực. [Encounters §3.2](../../specs/DR-P2_ENCOUNTERS.md#32-bình). |

Các mốc HIT, thời gian và điều kiện đóng/mở dùng từ S2. Ảnh ghép ở 390 px để duyệt cách đọc. Các hồ sơ gốc có ảnh 320/844/1440, bầy đông, thang xám và ca mép HUD. Kiểm độ che cue, màn hình thật, timing và actual-vs-target nằm ở VERIFY-01.

## Phạm vi các approval đã có

| Target | Quyết định đã ghi nhận |
|---|---|
| [PACK-T01 rev2](../DR-P2-CONCEPT-01/rev2/manifest.json) | 17 tạo hình thân/trang bị, ba tư thế. Source P2 riêng từ ART-01. |
| [WARDEN-T01 rev1](../DR-P2-CONCEPT-02/manifest.json) | Tạo hình Boss, tỷ lệ 2:1, tư thế và dấu báo ba đòn. ART-02 có source riêng. |
| [FLASK-T01 rev2](../DR-P2-CONCEPT-03/rev2/manifest.json) | Mặt sẵn sàng và mặt hóa đá cho 5 nút. ART-03 xuất mặt đá sau lock. |
| [HUD P3](../DR-P3-CONCEPT-03/rev4/manifest-v4.json) và [panel/desktop](../DR-P3-CONCEPT-04/manifest-v1.json) | Bố cục, cụm nút, panel và hình nền UI tái dùng. |

[Manifest của lượt duyệt bổ sung](manifest.json) liên kết đúng ảnh, nguồn và revision.
