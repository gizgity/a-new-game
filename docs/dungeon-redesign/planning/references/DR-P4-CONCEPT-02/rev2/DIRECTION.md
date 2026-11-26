# Seal Binder · Hướng trận rev2 · Ấn Truy

Status: DIRECTION CHOSEN UNDER USER DELEGATION · chưa có concept/visual approval · 2026-11-26
Thay bản đề xuất A/B cùng ngày, bản đó chưa được chọn.

**Uỷ quyền.** Người dùng, hội thoại hiện tại, 2026-11-26: “tham khảo các game tương tự thử, hiện tại nhận xét của t là đón đánh quá dễ né, làm boss mất đi thử thách, và số move của boss từ 3-5 là tạm ổn. m tự quyết định làm thế nào để boss vẫn có thể đánh được, và thú vị nhất có thể”. Uỷ quyền này cho agent chọn hướng trận. Concept rev2, spec delta và artwork vẫn cần duyệt đúng scope.

Baseline: [rev1](../README.md), R08 ba hàng Seal Binder, [K-B rev5 §2.3](../../../specs/DR-P4_BOSSES.md#23-bảng-pattern). Tiền lệ supersede: [Archer rev2](../../DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json).

## 1. Vì sao rev1 dễ né

Player đi 260 px/s (`src/game/movement.ts`), tức 0,135D/tick, nên 1D mất khoảng 7,4 tick. Lấy 12 tick phản ứng như hồ sơ rev1.

| Đòn rev1 | Báo | Cần để né | Dư |
| --- | --- | --- | --- |
| Tam ấn, dấu 1 r 1,7D | 51 | 12 + 13 = 25 | 26 tick, gấp 2 |
| Vành phong tỏa | 66 | 12 + 6 = 18 | 48 tick, gấp 3,7 |
| Thập tự, nửa rộng 0,4D | 60 | 12 + 3 = 15 | 45 tick, gấp 4 |

Ngoài thời gian dư, rev1 còn ba điểm yếu:
- Mọi hình đều chụp P ở S, nên chỉ cần bước đi là ra khỏi hình. Đứng một chỗ rồi né cuối cũng an toàn.
- Mỗi đòn chỉ có một lớp đe dọa và không để lại gì trên sàn.
- Không có cửa phản công riêng. Người chơi chỉ né rồi đánh khi Boss hồi đòn.

## 2. Đối chiếu bốn trận

| Trận và nguồn | Quan sát | Vận dụng cho Binder | Giới hạn |
| --- | --- | --- | --- |
| **Hades II · Hecate** (Supergiant, Early Access 2024). [Kotaku](https://kotaku.com/hades-2-hecate-boss-fight-guide-1851460602) · [Destructoid](https://www.destructoid.com/hades-2-hecate-boss-guide-best-strategies-and-approach/) | Sóng lửa có thể bắn hai lần liên tiếp, nên người chơi lao vào sau sóng đầu sẽ trúng sóng thứ hai. Lửa chéo đi kèm vòng phép. Cửa đánh mở khi bà hết chuỗi đòn. | Mỗi đòn có lớp hai để phạt cách né theo phản xạ, như Vành kép và Ấn truy. Cửa đánh chính nằm cuối chuỗi. | Không dùng phân thân hay hóa cừu. Hecate thiên về đạn, Binder thiên về vùng sàn. |
| **Hades · Lernaean Bone Hydra** (2020). [Prima Games](https://primagames.com/gaming/hades-boss-guide-lernaean-bone-hydra) · [GamePressure](https://www.gamepressure.com/hades/the-bone-hydra/zdebbd) | Khoảng 2/3 HP, Hydra gọi thêm đầu, trận đông dần. Ở Extreme Measures sàn hẹp hơn, khó lo cả đầu phụ lẫn Boss. | Ấn tích tích lũy trên sàn làm trận chật dần theo lịch sử trận. Kích ấn là cách dọn sàn có rủi ro. | Ấn tích vô hại khi nằm yên và có giới hạn số lượng, không thành quái phụ có HP. |
| **Death's Door · Witch of Urns** (Acid Nerve, 2021). [The Outer Haven](https://www.theouterhaven.net/2021/07/deaths-door-boss-guide-how-to-defeat-witch-of-urns) · [Gamepur](https://www.gamepur.com/guides/deaths-door-how-to-beat-the-witch-of-urns-grandma) | Pha sau ném nhiều bình cùng lúc hơn. Linh hồn xanh có thể bị đánh bật ngược vào bà, biến mối đe dọa thành sát thương. | Pha 2 ghép đòn thành combo. Giáng ấn đè lên ấn tích làm Binder kẹt: chính dấu nguy hiểm thành công cụ phản công. | Không thêm parry/phản đạn vì đó là input mới. Phản công dựa vào vị trí đứng. |
| **Tunic · Siege Engine** (Andrew Shouldice, 2022). [TechRaptor](https://Techraptor.net/gaming/guides/tunic-siege-engine-boss-fight-guide) · [GamePressure](https://www.gamepressure.com/tunic/siege-engine/zaf9d7) | Cầu cam đuổi theo người chơi, có thể dẫn vào Boss để gây sát thương. Đứng sau Boss tránh được đòn xa, có điểm yếu phía sau. | Bóng Giáng ấn đuổi theo Player rồi khóa. Người chơi dẫn bóng lên ấn tích để mở cửa kẹt. | Binder không có điểm yếu theo hướng, vì trận top-down ¾ và cue không phụ thuộc facing. |

Nguyên tắc chung từ [Salt & Steel boss design](https://salt-and-steel.pages.dev/docs/15/boss-design) và [Boss phases: readable, learnable, beatable](https://molbv.github.io/blog/2025-07-08-boss-phases.html): độ dài báo theo mức nguy hiểm, pha sau rút ngắn cửa báo, mật độ tăng theo quy luật chứ không ngẫu nhiên. Nguồn trên là bài hướng dẫn và bài viết công khai dùng cho nghiên cứu. Mốc clip, thiết bị và bản build chưa được ghi. Concept rev2 sẽ bổ sung khung hình hoặc clip có mốc trước khi trình visual.

## 3. Hướng đã chọn: Ấn Truy

Mỗi cú đóng dấu để lại một **ấn tích** son trên sàn. Ấn tích vô hại khi nằm yên. Pha 1 có tối đa 4, pha 2 tối đa 5, cái cũ nhất mất khi vượt giới hạn. Đòn sau dùng ấn tích làm điểm nổ hoặc điểm neo. Binder đuổi theo vị trí mới của Player trong từng nhịp chứ không chụp một lần ở S.

**Cửa phản công.** Bóng Giáng ấn đuổi Player rồi khóa. Nếu điểm khóa cách tâm một ấn tích ≤0,6D, con dấu đè lên dấu cũ và **kẹt 120 tick**, nhận ×1,5 base hit trực tiếp như hở chuông Archer. Ấn tích đó bị tiêu. Người chơi giỏi đứng trên dấu cũ chờ bóng khóa rồi mới né, đổi rủi ro lấy cửa sát thương lớn.

### Năm đòn

Thông số là đề xuất cho SPEC delta. Cột “Dư” là số tick còn lại sau 12 tick phản ứng và thời gian đi bộ tới ô cách hình ≥0,25D (K-B §4.2). [Probe phòng Warden seed 808](../../../evidence/DR-P4-CONCEPT-02-R2/README.md) đo trên 1.508 vị trí Player. Bản nháp đầu ước tính tay sai cả hai chiều. Giáng ấn 26 và Vành kép lõi C+24 dư 0 và −2, tức không né được. Thập tự ấn 42 và Kích ấn 48 còn dư 18 và 7–20, vẫn dễ. Bảng dưới đã sửa theo số đo.

| Đòn | Cách chơi | Đề xuất | Dư nhỏ nhất đo được |
| --- | --- | --- | --- |
| **Ấn truy** (thay Tam ấn) | Ba dấu r 1,5D. Mỗi dấu chụp vị trí Player ở đầu cue riêng, cách nhau 14 tick. Đứng yên sẽ trúng. Chạy thẳng một hướng thì bị ấn tích chặn đường quay lại. Mỗi dấu để lại ấn tích. | 10/dấu, cue 30 mỗi dấu (pha 2: 28), hồi 36 | 5 (pha 2: 3) |
| **Vành kép** (thay Vành phong tỏa) | Dải ngoài [3D,5D] nổ ở C, active 6 tick. Lõi [0,3,5D) nổ ở C+28. Cả hai dấu hiện từ S. Phải vào lõi tránh dải ngoài rồi bước ra qua mép 3,5D khi dải tắt. | 18 + 18, cue 48, active 6 mỗi lớp, hồi 42 | Lớp 1: 28. Lớp 2: 2, nội suy giữa C+24 (−2) và C+30 (4). |
| **Thập tự ấn** (thay Thập tự) | Mỗi ấn tích bắn một chữ thập ±3D, rộng 0,8D, lần lượt theo thứ tự đặt cách 10 tick. Dưới 2 ấn tích thì thêm một chữ thập qua P. Sau Ấn truy, sàn thành lưới khe chéo. | 14/nhánh, cue 27, hồi 36 | 3, tính như mọi nhánh nổ cùng lúc |
| **Giáng ấn** (mới, cửa phản công) | Con dấu bay lên, bóng r 1,6D đuổi Player 30 tick rồi khóa. Giáng sau 28 tick. Trượt thì để lại ấn tích. Khóa trên ấn tích thì kẹt. | 26, hồi 48 hoặc 120 khi kẹt | 2, nội suy từ 0 ở mức 26 |
| **Kích ấn** (mới) | Mọi ấn tích nổ thành disk r 1,5D theo thứ tự đặt, cách 12 tick, rồi bị xóa. Phạt đứng gần dấu cũ và mở lại sàn. | 12/dấu, cue 44, hồi 36 | 3 với cụm vuông 2D, 8 với hàng thẳng, 16 với tam giác |

Gap giữa các đòn giảm từ 24 xuống 18. Damage mỗi đòn giữ gần mức rev1, vì độ khó đến từ nhịp và lớp chứ không từ máu.

### Lượt chọn và hai pha

- **Pha 1 (>50% HP):** Ấn truy → Giáng ấn → Vành kép → Thập tự ấn, lặp lại. Khi có ≥3 ấn tích ở đầu lượt, chèn Kích ấn trước lượt kế. Lượt đầu trận luôn là Ấn truy để sàn có dấu trước Giáng ấn đầu tiên.
- **Pha 2 (≤50% HP):** chỉ Ấn truy rút cue từ 30 xuống 28, còn dư 3. Probe cho thấy rút ×0,85 làm Thập tự ấn và Kích ấn âm dư, nên hai đòn này giữ cue. Độ khó pha 2 đến từ tối đa 5 ấn tích và combo. Ghép hai combo, đòn sau báo ngay khi đòn trước hết active, không có gap: **Ấn truy → Giáng ấn** (dấu mới vừa đặt là mồi kẹt) và **Vành kép → Kích ấn**. Cửa kẹt giữ 120 tick.
- Tiếp viện 5 Grunt và ba đợt giữ theo R08. Không đổi HP 2.400, luật modifier, Warden, Archer hay Regent.

## 4. Vì sao vẫn đánh được

- Mọi lớp đều có cue riêng trước khi gây hit, không có đòn nổ không báo. Dư tối thiểu 2 tick khi né đúng, theo cùng phép đo §4.2 của K-B.
- Người chơi chủ động chọn rủi ro: đứng trên ấn tích để dụ Giáng ấn. Mỗi vòng Pha 1 có ít nhất một cơ hội kẹt sau Ấn truy.
- Cửa đánh thường vẫn có ở hồi đòn 36–48 tick. Kích ấn xóa sàn để trận không bị chật vô hạn.
- D05 phóng radius theo §4 phải được kiểm lại với các khe hẹp hơn. Nếu tổ hợp làm mất lối né, giới hạn giá trị roll, không thu nhỏ cue.

## 5. Phạm vi supersede và bước tiếp

- Thay ba hàng Seal Binder trong R08 và K-B §2.3. Thêm K-B §2.6 Seal Binder · Ấn Truy, cùng cách Archer §2.5.
- Giữ tạo hình con dấu đá ba phiến và tỷ lệ rev1. Bổ sung pose bay lên, giáng, kẹt và decal ấn tích.
- **Concept rev2:** hình ghép năm đòn, ấn tích, bóng đuổi, kẹt và hai combo pha 2 trên phòng Warden thật. Kiểm 320/390/844/1440, thang xám, bốn góc và năm adds. Đo dư tick theo bảng trên. Bổ sung khung hình hoặc clip có mốc cho bốn trận đối chiếu. Chỉ trình duyệt visual khi đủ.
- Sau visual approval: SPEC delta K-B rev6 §2.6 với chứng minh lối né §4.2 cho bố cục ấn tích xấu nhất.
