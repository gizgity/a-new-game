# DR-P2 — Bổ sung va chạm thân quái

Revision: 1 · USER APPROVED · 2026-11-23. Người dùng yêu cầu “hiện tại nhân vật đang đi xuyên qua quái, trong bản prod, nhân vật phải bị chặn bởi quái”, rồi xác nhận “lướt xuyên thân được” khi được hỏi chọn quy tắc Lướt. Approval bổ sung cho đi bộ chặn thân, Lướt xuyên thân và tường/cửa giữ theo K-W.

## Baseline và phạm vi

`DungeonEncounterProgress.move` đang sweep Player với tường/cửa của K-W. Collider của quái dùng cho hit, điều hướng và tách thân giữa quái. Bản arena mặc định gọi `separateBodies` để Player bị chặn khi đi, và bỏ body collision trong Lướt. [Movement dungeon](../../../../src/game/dungeon/encounterProgress.ts) · [Arena production](../../../../src/game/combat.ts).

## Contract bổ sung

- Đi bộ bị thân quái sống chặn theo collider hiện có của Player và quái. Áp cho quái thường, tiếp viện và Warden trong đúng zone. Quái chết giải phóng đường ở bước di chuyển hợp lệ kế tiếp. VFX, đạn và trụ là geometry riêng.
- Khi đi chéo sát mép, cho trượt dọc thân/tường trong quãng di chuyển thật. Tường/cửa ưu tiên nếu điểm tiếp xúc trùng. Quái di chuyển không được đẩy Player xuyên tường, qua cửa hoặc vào zone khác.
- **Lướt đi xuyên thân quái như arena production, vẫn bị tường/cửa chặn.** Hết Lướt trong vùng chồng thì ưu tiên bước thoát hợp lệ gần nhất theo chiều đi trong giới hạn bước; khi bị vây, cho đi ra khỏi các thân đang chồng trước, không cho đi sâu thêm hoặc dịch chuyển tức thời. Giữ thời lượng và bảo hộ Dash.
- Narrow-phase chỉ xét actor sống cùng zone ở vùng quét di chuyển, kể cả quanh mép camera. Giữ roster, số quái, RNG, radius và luật sát thương. Xác định contact đầu bằng fraction, hòa theo spawn ID. Cửa Boss đọc điểm đi thật sau khi xử lý chặn, vẫn dùng giao dịch qua cửa K-W/K-E.

## Điều kiện đạt và tác động

1. Đi thẳng vào Grunt, Bulwark, Warden dừng ở tổng hai bán kính. Đi chéo trượt quanh được; dead body và trụ không cản. Desktop và touch cho cùng kết quả với cùng input.
2. Hai thân tạo khe hẹp, bầy ép sát tường, cua hẹp, vị trí spawn add và Lướt kết thúc trong bầy đều có ca test. Player không vượt tường/cửa hoặc bị ném ra xa. Quái ở ngoài camera vẫn giữ va chạm đúng nếu đường quét giao nhau.
3. Chạy lại route seed 808/42 bằng input với bầy và Boss thật. Xác nhận ngưỡng reward, chặn cửa lúc pending, ba wave và safe reward. Đo lại chi phí body query trong bầy 30–60/80/120 vì thao tác chạy qua đám đông sẽ thay đổi.

Delta tác động `DR-P2_ENCOUNTERS` vào bước di chuyển và `DR-P2_SLICE` vào đường né khi có Warden/adds. Lượt playtest old rev1 ghi kết quả của luật cũ; route, tech parity, thể hiện áp lực, và frame-time phải tái kiểm khi tích hợp delta. Lock rev1 còn mô tả đúng bản cũ. Spec và review mới cần ràng buộc lại các artifact bị tác động.

NEXT ACTION: Tích hợp và kiểm route P2 theo đúng delta đã xác nhận.
