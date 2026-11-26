# DR-P3-SKILL-VFX-R2 · Tám mẫu VFX ở tốc độ chơi

Revision 1 · 2026-11-22 · **Người dùng đã duyệt bước visual rev1**. [Mở trên điện thoại cùng Wi‑Fi](http://192.168.1.4:5173/a-new-game/vfx-review/) · [Mở file local](index.html) · [Card A-H2](../../../../combat-v2/tasks/DR-P3-SKILL-VFX-R2.md).

Chạm tên chiêu để phát tại 1×. **So bản cũ** dựng lại cue rev1 trên cùng nền. **¼×**, **Xám**, **Báo đòn** và **Mép sân** dùng khi muốn xem chuyển động, độ đọc, chồng telegraph và bốn góc. Bên dưới là ảnh chụp P3, Canvas phủ ở trên là mẫu ghép. Clip gameplay P3 cũ có đủ tám chiêu để đối chiếu ngoài bộ ghép này. [P3 CODE-08 1× và ¼×](../../../evidence/DR-P3-CODE-08/motion/index.html)

## Đối chiếu game cùng thể loại

| Tham chiếu đã xem | Nhìn thấy và cách vận dụng trong CURSEBREAK |
| --- | --- |
| **Diablo IV**, gameplay tiền phát hành BlizzCon 2019, GIF Sorceress khung 29, 58, 88 và 117 | Lõi xanh-trắng sáng tại nguồn và đầu chạm, nhánh mảnh lộ rõ trên nền đá tối. A4 dùng lõi sáng và nhánh ngắn đổi hình trong dải tia, đầu cắt theo wall contact của K-A khi tích hợp. Không sao chép tia lan nhiều hướng, VFX ánh sáng môi trường hay quy tắc skill của Diablo. [Bài Blizzard](https://news.blizzard.com/en-us/article/23189677/diablo-iv-feature-overview) · [GIF gameplay của Blizzard](https://bnetcmsus-a.akamaihd.net/cms/gallery/NHTX8K6RPYHO1572717238667.gif) |
| **Last Epoch**, Tempest Strike cho 1.0, clip chính thức tại 1,42 / 3,56 / 4,98 giây | Gió có dải sáng xoắn lên trên một chân hẹp, nhìn khác ngay vùng phóng điện dù cả hai cùng dùng tông lạnh. A6 dùng dải gió cuộn, hạt bụi xoay và chân lốc tại điểm đặt, tăng sáng ở nhịp pulse. Tham khảo cảnh PC góc cao, không lấy việc lốc di chuyển hay combo gây sát thương vào A6. [Bài Eleventh Hour Games](https://forum.lastepoch.com/t/gathering-storm-and-tempest-strike-rework-coming-to-last-epoch-feb-21st/62368/1) · [Clip Tempest Strike](https://forum.lastepoch.com/uploads/default/original/2X/e/ea6132b27e0f179a4f1d91730fd2a44d56d03aef.mp4) |
| **Torchlight: Infinite**, Carino Zealot of War, Clockwork Ballet, clip chính thức tại 4,19 / 12,56 / 14,65 giây | Tách đầu đạn nóng, chớp tại va chạm và mảnh lửa lan ra mặt đất trong crowd. A2/A8 có vệt bay rõ hướng và tia lửa cục bộ, A5 có lõi bùng, lưỡi lửa văng và tàn. Giữ thể tích sáng nhỏ hơn footage để P3 đọc được trên điện thoại. Không sao chép quạt đạn, hỏa lực liên thanh hoặc bố cục của Torchlight. [Trang XD](https://torchlight.xd.com/us/ep7) · [Clip Carino](https://poster.xdcdn.net/xd-website/homepage/torchlight/videos/ss5_divineshot_en.mp4) |

Các cảnh tham chiếu chỉ dùng để học chuyển động và độ đọc. Mẫu chỉ chứa hình thuộc repo CURSEBREAK. VFX động vẽ bằng code, atlas trụ dùng nguồn ART-01, không thêm ảnh sinh mới.

## Tám chiêu

| Chiêu | Mẫu mới | Binding khi tích hợp |
| --- | --- | --- |
| **A1 Liềm quét** | Lưỡi mint dày có mép ivory xé qua theo hướng vung, mảnh xước theo nhát chém. Đọc được hướng quét kể cả grayscale. | Cone 150°/3,2D, lấy hướng từ windup và tâm lúc commit. Không thêm hit theo phần đuôi. |
| **A2 Đạn xuyên** | Giật nòng, đầu sáng, vệt nhọn đi thẳng, tia lửa cục bộ tại điểm xuyên. | Bám path, contact và wall stop thật. Vệt chỉ đi sau đầu đạn. Mẫu có hai vị trí chạm minh họa. |
| **A3 Sóng xung** | Xung tách mảng, nở nhanh từ chân nhân vật và rã thành mảnh theo hướng tỏa ra. | Tâm lấy lúc commit. Xung phạm vi 3,2D đã gây hit khi phát. Chuyển động lan về sau là dư âm. |
| **A4 Tia hội tụ** | Tia cyan có lõi trắng, nhánh giật ngắn trong dải và bật sáng theo pulse. | Trục và đầu tia theo K-A 6,5D, rộng 0,7D, clip tường. Nhả/hủy tắt theo trạng thái channel. Bản mẫu dùng một đường đặt trước. |
| **A5 Chấn nổ** | Lửa bùng từ điểm đặt. Có lõi nóng, lưỡi lửa vọt lên, mảnh than hồng bay rồi tắt. | Phát tại commit, hitbox 3D và điểm đất K-A. Dư âm kết thúc dưới 0,65s, không tạo vùng cháy gây damage. |
| **A6 Vùng trì hãm** | Lốc gió có chân và thân xoắn, hạt bụi quanh chân. Mỗi pulse siết luồng và tăng sáng cục bộ. | Field 3,5D trong 4s ở Lv1, pulse mỗi 0,5s, kết thúc theo instance. Không thêm lực hút/đẩy. |
| **A7 Giáp hộ thân** | Sáu mặt giáp lao vào vị trí, lóe khi giao mép, giữ sáng nhẹ và bung khi hết. | Xuất hiện ngay lúc commit. Giữ đến khi shield hết/cạn. Mẫu này trình ca hết hạn sau 3s. |
| **A8 Trụ xuyên kích** | Trụ obsidian hạ xuống, bụi bật ở chân. Có giật nòng, chớp amber và vệt đạn ngắn riêng. | Tái dùng atlas ART-01. Spawn/shot/contact/expire theo runtime 0,5s cadence và 5s lifetime. Mẫu không thể hiện AI tìm mục tiêu. |

Support đi theo dữ liệu thật. Đa tiễn vẽ từng viên, xuyên nhấn ở từng contact, chain nối đúng các hop đã resolve, echo có sắc độ nhẹ hơn. Bán kính, thời lượng và nhịp do support điều chỉnh đọc từ số đã resolve. Nhóm đổi stat hoặc cooldown dùng cue sẵn có, tránh thêm vụ nổ ngoài event. Binding đầy đủ cho support thuộc lượt tích hợp.

## Đối chiếu và gate

- [Capture](capture.json) ghi seed 808, bundle `dungeonActionFixture-OLYTrOYu.js`, bốn viewport và điểm chiếu. Tám cảnh góc dùng ảnh H05 của [CODE-09](../../../evidence/DR-P3-CODE-09/README.md). Các cảnh góc kiểm vùng màn hình và HUD. Hình học clipping/pattern quanh tường thuộc bước renderer.
- Chrome kiểm đủ tám chiêu ở 320/390 dọc, 844 ngang và 1440 desktop. [Trace mẫu](qa.json) ghi số pixel và biến đổi giữa hai frame. Đã xem ảnh ở tỷ lệ P3, so màu lửa, sét, gió, grayscale và telegraph mẫu. Player vẫn đọc được ở ca crowd; overlay ép góc dùng để đánh dấu vị trí nếu cần điều chỉnh sâu khi tích hợp. Kết quả thiết bị vật lý, combat dựa input/kill thật, âm thanh và hiệu năng runtime còn chờ.
- Candidate chỉ đề nghị thay phần chuyển động/màu VFX của A1–A8 trong SKILL-T01 rev1. Pose, hình học K-A, cấp tài nguyên, thời điểm hit, damage, hỗ trợ, HUD, camera và luật input giữ theo hợp đồng đã khóa. [K-A Actions](../../specs/DR-P3_ACTIONS.md) · [SKILL-T01 rev1](../DR-P3-CONCEPT-01/manifest-v1.json)
- Ngày 2026-11-22 người dùng chốt cả phiên rev1 đã review và bước làm lại rev2, đồng thời ghi rõ “tạm, t chưa thật sự hài lòng nhưng vẫn xem như đã có”. Rev1 lưu làm mốc đối chiếu. [Rev2](rev2/manifest.json) là mẫu hiện hành cho chuyển động và màu VFX A1–A8.
