# DR-P2 — Delta VFX kỹ năng A1–A8

Revision: 1 · 2026-11-24 · DRAFT

## Phạm vi khóa

Nối chuyển động và chất liệu của [mẫu DR-P3-SKILL-VFX-R2 rev2 đã duyệt](../references/DR-P3-SKILL-VFX-R2/rev2/README.md) vào tám kỹ năng trên entry `?playtest=dungeon-p2`. [Lock DR-P2 rev1](../locks/DR-P2_LOCK.json) ghim K-A và SKILL-T01 rev1. Delta đề nghị thay phần trình bày bằng rev2 trong entry P2. Pose và hình trụ tiếp tục theo SKILL-T01. Damage, thời gian, cùng các vùng và đích hợp lệ do [K-A Actions](DR-P3_ACTIONS.md), [K-A Resolution](DR-P3_RESOLUTION.md) và K-W quyết định. Sprite, HUD, camera, input, âm thanh, số sát thương và phản ứng thân theo bản P2 hiện hành. P3 và arena mặc định nằm ngoài phạm vi delta.

[Lớp hình học hiện tại](../../../combat-v2/tasks/DR-P2-ATTACK-MOTION.md) đã có dải quét, đầu đạn, vòng xung và nét nổ. Ảnh P2 thật cho thấy [A5 trong bầy ở 390](../../evidence/DR-P2-LIVE-REPAIR/M390-blast.webp), [đạn ở desktop](../../evidence/DR-P2-LIVE-REPAIR/D1440-shot.webp) và [mật độ, dấu báo ở 1440](../../evidence/DR-P2-VERIFY-01/D1440-crowd.webp). [Mẫu rev2](../references/DR-P3-SKILL-VFX-R2/rev2/so-canh.png) xác định hình, màu và thứ tự pha. Camera P3, khung thời gian dựng clip, số đích minh họa và quỹ đạo trong mẫu thuộc cảnh ghép. P2 lấy tỷ lệ, sự kiện và quỹ đạo từ trận thật của mình.

## Gắn hình theo từng chiêu

| Chiêu | Dấu hiệu phải đọc được ở tốc độ 1× | Dữ liệu làm mốc |
| --- | --- | --- |
| A1 Liềm quét | Sống ngà, mép jade rách, hai vệt cung tắt theo hướng quét. | Pose lúc nhận windup. Dải quét tại vùng cone đã resolve, theo gốc, hướng và bán kính thật. |
| A2 Đạn xuyên | Loé nòng ngắn, đầu thoi có sống tối, vết cắt chéo tại từng đích thật. | Commit/muzzle, `batch.paths` và contact cùng family/projectile. Vệt kết thúc đúng chỗ hết xuyên, chạm tường hoặc hết tầm. |
| A3 Sóng xung | Biên lóe, vết rạn từ chân, mảng vỡ nhấc lên rồi tối dần. | Disk đã resolve tâm Player lúc phát. Biên và mảnh vỡ bám vùng đi được và tầm nhìn từ tâm. |
| A4 Tia hội tụ | Sợi dẫn lạnh trong channel. Pulse có lõi gãy sáng, nhánh ngắn siết trong dải. | Đoạn beam hiện hành đã cắt tường. `channelPulse` là mốc giật, kể cả nhịp đi qua khoảng trống. Thả, hủy hoặc dừng channel làm mất sợi dẫn. |
| A5 Chấn nổ | Biên ngắn, lõi nứt, lưỡi lửa lệch, hai khối tách có khe than, rồi khói và tàn. | Tâm và disk trong `batch.areas` lúc resolve, kể cả vùng trống. Theo family để phân biệt vùng gốc và echo thực. |
| A6 Vùng trì hãm | Viền cyan khi field còn tác dụng, bốn pha lốc chung chân, dải gió siết khi pulse. | Snapshot field theo cast, tâm và bán kính thật. Pulse từ vùng A6 đã resolve, gồm pulse ở deadline trước cleanup. Khi hết/thay field, dọn biên ngay. Đuôi tan chỉ là chất liệu mờ tại điểm cũ. |
| A7 Giáp hộ thân | Sáu mảnh viền kim loại có chốt thoi, khép quanh thân, bung lúc mất giáp. | Commit A7 và trạng thái Ward thật trên Player. Hết giờ hoặc cạn giáp dừng ngay phần giáp đang hoạt động. Dùng mức hấp thụ từ batch nếu hiện nhấn va chạm của giáp. |
| A8 Trụ xuyên kích | Trụ giữ hình cũ, hạ xuống điểm đặt, vụn va đất, giật nòng và đạn amber. | Commit vị trí thật và snapshot trụ. Chỉ giật/bắn khi batch có family A8 gốc của Player, kể cả phát cuối cùng ở tick hết hạn. Đường đạn và contact theo từng emission, cả khi trụ đã biến mất. |

## Dữ liệu và vòng đời

- Nối qua [`dungeonActionFixture.ts`](../../../../src/dungeonActionFixture.ts), [`skillPresentation.ts`](../../../../src/game/dungeon/skillPresentation.ts) và [`skillView.ts`](../../../../src/game/dungeon/skillView.ts). Entry P2 đang nhận `action.events`, beam, field, Ward và batch từ `DungeonP2Run.step()`. `batch.families` đã có owner, source, cast, emission và echo. Ghép `areas`, `paths`, `endings` với dữ liệu thực tại tick đó. Overlay tiếp xúc cần hit trực tiếp (`hop === 0`) và HP mất hoặc lượng hấp thụ dương. Wall/range có thể kết thúc vệt bay tại điểm thực. Đường bay kết thúc ở tường, cú hụt và bước chưa commit thiếu điều kiện hiện dấu trúng.
- [Resolver](../../../../src/game/dungeon/damageResolver.ts) đang giữ điểm va chạm bên trong `Contact` và xuất fraction trong hit. Đầu mút đường bay có thể đã bị cắt ở lần chạm sau. Khi vết cắt A2/A8 cần tọa độ chính xác, cho phép đưa điểm đã tính sẵn của contact đạn trực tiếp ra batch trình bày. Với A8, nếu snapshot trụ đã hết hạn ở tick bắn, cho phép lấy gốc/hướng từ emission gốc đã resolve để định vị giật nòng. Giữ nguyên thứ tự và kết quả resolver, so parity trên các trường gameplay hiện có.
- Support theo kết quả đã resolve. Đa tiễn có vệt riêng theo projectile, xuyên đánh dấu từng contact, chain giữ tuyến từ các hop thật, echo có nhấn nhẹ hơn tại cùng dữ liệu vùng/đường của echo. Bán kính hoặc nhịp do support đổi lấy từ instance thật. Thay đổi chỉ về stat hoặc cooldown tiếp tục dùng cue của chiêu đó.
- Tuổi pha tính theo fixed tick và khóa theo session/khu/cast hoặc family. Với cue ngắn, giữ đủ dữ liệu đến lần vẽ đầu khi render xử lý nhiều tick, tiếp đó dọn theo deadline trình bày. Pause giữ pha, đổi khu/reset/kết thúc dọn effect cũ và niên đại của chúng. Đuôi lửa, bụi và mảnh vỡ là lớp trình bày, các biên tác dụng theo đúng trạng thái K-A. Trường hợp bỏ input/hủy trước commit chỉ có pose/preview thích hợp.
- Hình chiếu dùng camera và mask P2. Giữ nét xác định biên/đường/đích trong hình học thật, cắt ở tường/cửa. Trọng tâm alpha của lớp bốc lên nằm ngay tại anchor và giữ cục bộ. Player và dấu báo nguy hiểm vẫn dễ nhận ra khi chồng với lốc, lửa, số sát thương và thân quái. Dùng sprite có giới hạn và tái sử dụng, cùng các phép vẽ động hiện hữu cho biên, path và telegraph.

## Nguồn production và bằng chứng

Tạo nguồn ImageGen riêng sau khi khóa delta. Các chất liệu cần gồm dải liềm, đầu đạn và nhấn chạm, mảnh rạn, nhánh tia, bốn pha lửa/khói, bốn pha lốc, mặt giáp kim loại và vụn va đất/nòng của trụ. Dùng [sheet study đã duyệt](../references/DR-P3-SKILL-VFX-R2/rev2/elements-study.png), keyframe SKILL-T01 và ảnh P2 thật làm ảnh tham chiếu. Sheet study phục vụ đối chiếu. Giữ nguồn mới và prompt, quyền dùng, hash, frame, pivot và dải alpha. Kiểm khớp ở tỷ lệ P2 trên ảnh runtime thật trước khi nối renderer, gồm bầy có dấu báo đòn và bốn góc khung chơi. Trụ dùng hình đã duyệt, lớp hạ/vụn/nòng tách riêng.

| Ca sau tích hợp | Điều kiện đạt |
| --- | --- |
| Seed 808/42, A1/A5 trong entry thật | Quét và nổ thấy đủ pha ở 1×. Kiểm hụt/trúng, vùng nổ trống, bầy ở biên tường/cửa và lúc chồng số HP mất. Đối chiếu điểm phát và vùng resolve trong trace. |
| Loadout đối chứng A2/A7 và A3/A4/A6/A8 | Ghi rõ loadout hoặc fixture. Kiểm xuyên hai đích và tường, tâm xung khi di chuyển, tia ngắt khi nhả, pulse A6 cuối, Ward cạn sớm và hết hạn, trụ thiếu đích và phát đúng tick hết hạn. Các kết quả đọc từ batch thật của entry. |
| Cảnh đông, lớp hiển thị | So baseline, target và ảnh/clip runtime 1×, 320/390 dọc, 844 ngang và 1440 desktop, màu/xám ở bốn góc có dấu báo đòn. Ghi rõ cue bị HUD che hoặc mất tương phản. Đo frame time trước/sau cùng cảnh đông và cùng thiết lập. Kiểm WebGL và đường Canvas của entry. |
| Vòng đời và kiểm hồi quy | Typecheck/build/test, pause/resume, catch-up nhiều tick, reset và qua cửa Warden. Route seed 808/42 cùng chuỗi input giữ event gameplay, HP, gate, reward và checkpoint. Kiểm P3, arena mặc định và âm thanh P2 theo cách vào bình thường. |

Ảnh mẫu và ảnh baseline đã có. Production, kiểm trên renderer tích hợp và playtest thiết bị thật là bằng chứng phải thu ở các bước tương ứng.
