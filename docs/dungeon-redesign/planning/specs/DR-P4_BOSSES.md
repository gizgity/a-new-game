# S4 · K-B — Boss roster, encounter và điều kiện node hợp lệ

Revision: 7 · 2026-11-27 · DRAFT · NOT LOCKED · Void Archer theo SPEC-04, Seal Binder theo SPEC-05, các profile còn lại theo SPEC-01–03. Rev7 chỉ cập nhật §5/§6 (target Regent rev3, binding concept-only, đóng G-P4-04) theo [audit P4-AUDIT-01/02](../DR-P4_READINESS_AUDIT.md); luật §1–4 giữ nguyên rev6.
Phạm vi baseline: [R05/R08–R11 do C09 duyệt](../../REVIEW_V1.md#r08), [Warden P2 §2–3 đã khóa](DR-P2_SLICE.md), [nghiệm thu P2 rev4](../../evidence/DR-P2-MILESTONE-REVIEW/ACCEPTANCE.json). Tài liệu này phân rã baseline và các quyết định còn mở để có thể làm từng ticket trước lock.

## 1. Chủ sở hữu và dữ liệu bàn giao

K-W giữ node identity, layout, pose entry/Boss, mask version và cửa. K-E giữ tiến độ, điều kiện qua cửa, commit entry, ledger charge và điều phối kết quả. K-A giữ active/defense/CC, hit và kill theo batch. K-B xuất profile/đòn, snapshot admission, cue, tiếp viện và terminal sống/chết từ combat thật. K-X chọn node hợp lệ, giữ cùng identity/profile/mod từ preview tới entry và sở hữu mọi ghi profile. K-U tiêu thụ trạng thái trình bày và audio qua snapshot thật.

Đề xuất ràng buộc dữ liệu, chưa đặt tên API production:

| Ranh giới | Dữ liệu tối thiểu |
| --- | --- |
| K-X → K-B trước entry | Input và kết quả preflight §4.3, gồm node ID/depth/Ascension, room datum và profile/mod snapshot. Binding entry xác minh lại seed/version và digest sau khi K-W cấp identity. |
| K-E → K-B ở cửa | token/identity, request ID, tick, spawn ID, mask version và layout, chuẩn bị với mask engaged biệt lập. Nếu dữ liệu/neo/đường/cụm không hợp lệ, từ chối trước commit. |
| K-B → K-A và renderer | Token/zone, owner/cast/emission, snapshot shape/đạn, hit group, phase và tick start/commit/end. Cue và hit dùng geometry đã chụp trên cùng mask. K-B công bố thêm phase Regent, phase của đòn đang chạy, tiến độ animation chuyển pha và wave cue từ state thật. |
| K-A → K-E/K-B cuối batch | Một batch token/tick hợp lệ, terminal actor, HP trước/sau của Boss, Player alive/HP sau defense và kill có danh tính. K-E tiêu thụ ledger một lần rồi phân loại terminal, K-B điều phối clock, rotation và adds cho trận còn sống. |
| K-E → K-X | Envelope kết quả rev1 ở §3.4 gồm `normal-clear`, `final-clear` hoặc `defeat` và snapshot sau batch. K-X xử lý settlement bền vững và bank theo kind. |

## 2. Roster, pattern và thời gian

### 2.1. Hệ trục và điều kiện lấy đà

D = 32 world px, 60 tick/s. R08/R09 giữ base HP 2.400 cho Boss thường ở nấc 1–8 và 14.000 cho Regent ở nấc 9/A0 trước mod. Warden theo [S2 Slice §2](DR-P2_SLICE.md#22-trạng-thái-đòn-và-admission-vào-batch) và config P2 hiện hành. **Đề xuất rev2** là các giá trị kỹ thuật R08 chưa ghi: khoảng cách admission, collider/tốc độ ba Boss mới, góc và thông số đạn còn thiếu, neo/offset của lane và dấu, active window và nhịp nối final còn thiếu. Với Archer, phạm vi thay thế R08 nằm ở §2.5. Các đề xuất cần qua readiness/lock DR-P4.

Khi bắt đầu báo đòn ở tick S, lưu tâm Boss O, tâm Player P, hướng đơn vị F = (P − O) / |P − O| và N = (−F.y, F.x). N quay theo chiều kim đồng hồ trong tọa độ world có +Y hướng xuống. O, P, F, N, các tâm, hình, tham số đạn và mod đã resolve được giữ đến hết đòn. Facing sprite không tham gia hình học. Combo chụp snapshot mới khi bắt đầu báo đòn thứ hai.

Cùng token, zone Boss và mask engaged là điều kiện admission. Boss đứng yên từ đầu báo tới hết hồi và gap, ngoại trừ chuyển động Archer đã được nhận ở §2.5 và cú bay/giáng của Binder ở §2.6. Player vẫn đánh được. Đề xuất tái dùng thân Boss r = 1D và tốc độ áp sát 120 world px/s, nhận D03 và slow K-A theo cap §4. Không gây damage khi chạm thân. Trong `approach`, trước hết thử tại O. Nếu thiếu LOS, neo không ở mặt sàn, quá cự ly, P nằm ngoài mọi vùng trúng sau wall clip hoặc thiếu lối né, thử lại bằng route/sweep/path K-W. Đề xuất cho ba Boss mới dùng dải O–P từ 2D đến 6D, riêng Vành kép của Binder từ 3,5D đến 4,5D. Chọn pose gần nhất tới được trong các vòng quanh Player cách 0,5D và tám hướng theo K-W. Ngang điểm lấy vòng gần rồi hướng +X theo chiều kim đồng hồ. Nhận đòn theo vị trí thật, Player còn sống, có LOS và vị trí/collider hợp lệ. Candidate pose không hợp lệ giữ đòn đầu rotation và tái tìm theo nhịp Warden tối đa mỗi 6 tick khi điều kiện đổi. Tính đầy đủ của phép tìm, stress góc/cửa và các phương án từ chối trước entry thuộc SPEC-03.

### 2.2. Hình học, motion và hit

- **Lane** là dải chữ nhật với cap phẳng, đo chiều dài từ neo của từng đoạn lên trục và chiều rộng toàn phần. Dùng wall clip centerline của K-A, cùng point LOS từ neo đến tâm Player. Lane hai phía biểu diễn bằng hai nửa từ cùng neo, cắt từng nửa độc lập. Cue và contact lấy hợp các đoạn đã clip và LOS của cùng mask. Không vẽ phần bị tường che hoặc phần lane bị cắt. Neo lane phải hợp lệ, mỗi đoạn còn độ dài dương.
- **Disk/vành** xét tâm Player. Biên hình đóng dưới epsilon K-A và điểm nằm trong mặt sàn có LOS từ tâm hình. Vành tính cả hai biên trong/ngoài, phần lõi an toàn. Các dấu có tâm trên sàn cùng zone và nhìn được từ O lúc admission. Chạm tường không dịch hoặc bẻ hướng hình đã chụp. Mask đổi hoặc token mất hiệu lực làm snapshot và đòn hết giá trị.
- **Đạn** phát từ O, góc liên tục quanh F, lấy snapshot hướng, radius, speed, range và chỉ số viên. Cue thể hiện hành lang của từng hướng đã tính với K-W wall sweep theo radius đầu đạn. Khi xét vùng có thể chạm Player, dùng tổng radius đạn và Player (0,5D), với LOS từ tâm đạn ở contact. Cùng fraction thì tường thắng. Cuối range có thể chạm trước khi kết thúc nếu không có wall tie. Beam/disk/annulus xét tâm Player theo K-A.
- **Modifier đề xuất cho ba Boss mới.** D04 thêm tối đa một viên vào mỗi volley Quạt Regent ở nấc đủ điều kiện. Giữ góc biên và chia đều hướng trong cung theo số viên, lập lại snapshot cue và proof với số viên thật. D12 chỉ scale speed, không đổi range/cue. D05 scale radius disk và bán kính ngoài của vành, giữ lõi 3D, không đổi chiều rộng lane hay tạo dấu mới. Warden theo binding P2. D01/D02 và các cap ở §4. SPEC-03 kiểm cả tổ hợp cộng dồn. Khi chưa chứng minh được pose/roll hợp lệ thì không phát cue hoặc công bố node.
- **Cue và vùng trúng.** Mỗi phần của shape/volley dùng cùng ID và geometry cho windup, lúc commit và actual. Hiện tất cả tâm/lane/hướng từ S. Trong chuỗi nhiều nhịp, đánh dấu phần sắp nổ hoặc phóng và giữ dấu cho các phần còn chờ. Sau khi hết cửa hit thì tắt dấu nguy hiểm tương ứng. Đạn thật đọc vị trí live từ resolver. Các gói CONCEPT nhận hình và timeline này để kiểm đọc đúng ở tỷ lệ chơi.

### 2.3. Bảng pattern

Trong bảng, C = S + số tick báo. Khoảng hit liên tục [C,E) với E = C + số tick active. Chuỗi deadline có mốc cuối ghi riêng, hit hoặc release tại fraction 1 của các mốc đó. Với chuỗi, E là tick deadline cuối và hồi đòn bắt đầu **sau batch ở E**. Với đạn báo “bay”, E là tick batch đã chấm dứt viên cuối của volley vì range/tường/contact. Recovery dài R tick, bắt đầu ở E. Admission đòn tiếp sau E + R + gap, có thể muộn hơn khi chưa có pose hoặc đang xử lý tiếp viện/chuyển pha theo §3. Pattern đầu mỗi trận là dòng đầu profile. Rotation tuần tự theo bảng.

| Profile và đòn | Hình đã snapshot tại S (damage trước scale) | C − S / active hoặc deadlines / R |
| --- | --- | --- |
| Warden · Càn quét | Cone quanh F, 150° / 4D, 18 | 42 / 9 / 36 |
| Warden · Nện xích | Disk tâm P, radius 2,5D, 24 | 54 / 8 / 42 |
| Warden · Phóng móc | Neo O, hướng F, rộng 0,8D, range 7D, tốc độ 6D/s, 14 | 51 / bay / 42 |
| Void Archer · Đóng đinh | Disk tâm P, radius 0,75D, 12. Để lại đinh tại tâm | 54 / C / gộp hồi và gap 60 |
| Void Archer · Sải mỏ | Hành lang 0,8D, tối đa 5D, 18 một hit. Dừng tại đinh mở cửa phản công | 60 / tối đa 20 / 36 hoặc 120 khi mắc |
| Void Archer · Quét cánh | Cone 150° radius 2,25D về phía cánh được chọn, 14 | 48 / 8 / 42 |
| Void Archer · Thu dây | Dải 0,6D giữa O và đinh, 10. Thu đinh khi active kết thúc | 54 / 8 / 36 |
| Seal Binder · Ấn truy | 3 disk r = 1,5D. Dấu i khóa tâm tại vị trí Player live ở S + 14i, nổ sau 30 tick (pha 2: 28). 10 mỗi dấu, để lại ấn tích | 30 hoặc 28 mỗi dấu / deadline S+30, S+44, S+58 (pha 2: S+28, S+42, S+56) / 36 |
| Seal Binder · Vành kép | Tâm O. Lớp 1 vành [3D,5D] active 6 từ C. Lớp 2 disk lõi r = 3,5D active 6 từ C+30. 18 mỗi lớp, mỗi lớp một hit group | 48 / [C,C+6), [C+30,C+36) / 42 |
| Seal Binder · Thập tự ấn | Mỗi ấn tích trong tập ≤3 ấn tích mới nhất bắn một chữ thập trục F/N, ±3D, rộng 0,8D, theo thứ tự đặt cách 10 tick. 14 mỗi chữ thập. Không có ấn tích: một chữ thập qua P | 27 / [C+10i, C+10i+6) / 36 |
| Seal Binder · Giáng ấn | Bóng r = 1,6D đuổi Player 30 tick rồi khóa tâm L. Disk tâm L, 26. Trượt để lại ấn tích, đè ấn tích thì kẹt 120 tick | 30 + 28 / L+28 / 48 hoặc 120 khi kẹt |
| Seal Binder · Kích ấn | Mỗi ấn tích trong tập nổ disk r = 1,5D theo thứ tự đặt cách 12 tick, rồi bị tiêu. 12 mỗi dấu | 44 / C+12i / 36 |
| Abyss Regent · Xuyên tuyến (cả hai pha) | Lane theo F từ O, dài 7D, rộng 0,8D, 24 | 54 / 8 / 48 |
| Abyss Regent · Quạt (cả hai pha) | 5 viên góc −28/−14/0/14/28° quanh F, bán kính 0,125D, range 7D, 7D/s, 8 mỗi volley | 48 / bay / 42 |
| Abyss Regent · Hai ấn (pha 1) | Hai disk r = 2D lần lượt ở P, P + 2,5DN, 12 mỗi dấu | 60 / C, C+18 / 48 |
| Abyss Regent · Nện (pha 2) | Disk tâm P, r = 3D, 32 | 66 / 8 / 60 |

Boss thường và Regent pha 1 gap 24 tick sau mỗi đòn, riêng Seal Binder gap 18 theo §2.6. Đề xuất cho pha 2 là **Xuyên tuyến → Quạt → Nện** lặp, gap 36 sau Xuyên tuyến và 24 ở hai cạnh còn lại; không làm ngắn recovery của đòn trước để bù. Quạt có cue 48 tick riêng, với hướng được chụp lúc bắt đầu cue mới. Quyết định khi nào phase/wave được xen vào timeline do SPEC-02 chốt.

Cụm dấu chỉ gây hit tại các deadline. Giữa hai dấu báo, các vùng chưa nổ vẫn được vẽ cảnh báo. Void Archer chọn đòn theo §2.5, Seal Binder theo §2.6.

### 2.4. Admission vào batch và quyền sở hữu

1. Một attack có cast ID ổn định trong session; mỗi volley/dấu có emission index riêng theo thứ tự release. Lane nhiều phần, cone/disk hoạt động nhiều tick và vòng có một group cho cả đòn. Một lần chạm Player hợp lệ ở mỗi group, dù chặn bằng Dash/i-frame hay Ward. Va chạm bị wall/LOS reject không tiêu group. Giữ hậu quả theo K-A, không thêm invulnerability của Boss. Viên đầu được xét theo fraction rồi cast, emission, index viên, spawn ID. Các viên cùng group còn lại có thể bay nhưng không lặp damage lên Player.
2. Ngay trước phase `atDeadline` xử lý contact đã có với fraction < 1. Ở deadline, chỉ phát volley/pulse hoặc bắt đầu active nếu Boss còn sống lúc phase đó. Với hit continuous đã bắt đầu, giữ contact đến hạn trong tick hiện tại. Viên mới phát chỉ quét từ tick kế. Contact đều dùng cùng thứ tự K-A trong đoạn endpoint. Damage terminal quyết định sau toàn batch; cleanup chặn nguồn cũ ở tick tiếp. Đây là binding theo [K-A §4](DR-P3_RESOLUTION.md#4-batch-damage-kill-và-ranh-giới-consumer) và [resolver đang chạy](../../../../src/game/dungeon/damageResolver.ts), với nhiều lane/vành/nhịp là phần cần triển khai sau lock.
3. Bàn giao một snapshot có profile/pattern/phase, token, maskVersion, bossSpawnId, attackId, S/C/E hoặc các deadline, O/P/hướng, geometry, clip, emission indices và live projectile khi có. Admission nội bộ nhận candidate cùng witness đường né tĩnh. [Các vector SPEC-01](../evidence/DR-P4-SPEC-01.md) minh họa các case mỗi pattern. Chuyển pha, wave và verdict theo SPEC-02. Proof lối né qua seed, góc và mod theo SPEC-03 và SPEC-04.

### 2.5. Void Archer · Sếu Khâm Liệm

[Concept rev2 đã duyệt](../references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json) thay riêng ba hàng Archer và rotation Archer của R08. Spec này giữ thời lượng trong concept và định nghĩa các biên kỹ thuật dưới đây để kiểm trước lock.

- **Đinh và lượt chọn.** Đinh là snapshot vô hại, đi xuyên được và tồn tại tối đa một cái theo khóa `[token, bossSpawnId, castId]`. Đóng đinh ở pose có LOS, cách P 2–6D, thực hiện pulse và đặt đinh cùng deadline C, kể cả khi Player né hoặc chặn pulse. Lượt kế tiếp sớm nhất C+60. Sau hồi các đòn khác dùng gap 24 tick. Lần đầu có đinh và lần kế sau Quét cánh ưu tiên Sải mỏ. Sau hai lần lao trượt trên cùng đinh, ưu tiên Thu dây ở lượt kế tiếp, kể cả khi Player đang áp sát. Nếu chưa có đinh, chọn Đóng đinh. Ở lượt tự do, chọn Quét cánh khi khoảng cách ≤2,25D, rồi Thu dây khi >5D và trục hiện tại không thể mắc đinh. Ca còn lại chọn Sải mỏ. Quét cánh chụp hướng từ O về sườn có P so với facing đang dùng, hòa chọn cánh theo chiều kim đồng hồ. Trục cone là pháp tuyến về cánh đó. Mỏ mới khóa hướng tại đầu windup S.
- **Dải quét và thứ tự.** Gọi O là tâm Boss ở S. Trong C+1 đến C+20, Boss đi tối đa 0,25D/tick trên trục F. Sweep thân dùng r=1D với K-W. Tâm mỏ dùng cùng trục làm mốc va chạm, dừng ở lần trục đi vào đĩa mắc r=0,6D quanh đinh, trong đoạn từ O tới 5D. Player hit xét tâm trong dải quét nửa rộng 0,4D theo shape phẳng, cùng LOS và chuyển động Player của batch K-A. Chỉ xét phần dải mà đầu sweep chạm tới trong tick, gồm mặt đầu tại endpoint, và dùng fraction của contact với Player. Đi sát thân chỉ tạo hit Sải mỏ khi thỏa shape đó. Cùng fraction trong epsilon K-A, thứ tự là tường/cổng → đinh → Player. Tường và đinh cắt dòng quét tại fraction chạm. Player hit trước vẫn đi qua defense/hit-group chuẩn và Boss tiếp tục lao. Mắc tại tick J tiêu đinh ngay trong batch và kích hoạt trạng thái hở chuông ngay sau sự kiện va chạm. Hết quãng hoặc chạm tường mà chưa mắc tính là trượt, hồi từ cuối tick đó. Cue khóa chỉ đường ngắm đến điểm cắt thật. Phần đường ngắm vượt đinh nếu cần để chỉ hướng phải dùng nét phân biệt với phần gây hit.
- **Hở chuông.** Trong 120 tick mô phỏng kể từ sự kiện mắc mỏ, mục tiêu thân giữ cùng spawn ID/radius và khả năng target của K-A. Tại tick J, hit đến sau fraction mắc mới nhận hệ số. Tại đúng fraction mắc, áp trạng thái hở sau khi phân xử tường/đinh/Player trên đường mỏ, rồi resolve các hit độc lập cùng fraction theo thứ tự K-A. Hết cửa đúng tại fraction tương ứng của tick J+120, không tính hit tại điểm hết hạn. Lượt mới sớm nhất J+144 sau hồi và gap. Base hit trực tiếp hoặc AoE gốc trúng thân từ Player nhận ×1,5 trước defense/Ward và lưu HP phân số theo resolver hiện hành. Echo, hop chain, DoT và proc thứ cấp dùng hệ số thường. Áp vào từng hit khi resolve. Với damage đã tính ở cast 21,5, hit trực tiếp vào cửa hở đưa 32,25 sang defense, echo của cùng cast vẫn đưa 8,6. Animation và dấu rung đọc sự kiện hở chuông từ snapshot. Boss vẫn nhận sát thương ở hệ số thường ngoài cửa hở.
- **Thu dây và bước chéo.** Dây chụp hai đầu hợp lệ và có LOS tại S, cap phẳng, kiểm tâm Player. Nếu Player đã ở ngoài đoạn vào lúc S, vị trí đó có thể là witness đứng yên nếu đủ clearance. Thu ở E chỉ xử lý đúng đinh đã chụp. Sau lần mắc đầu tiên ở hoặc dưới 50% HP, dùng bước chéo trước mỗi lượt Sải mỏ đủ điều kiện thứ hai. Đếm từ cú Sải mỏ sau lần mắc mở khóa. Chọn bên có sweep r=1D dài 1,5D sạch theo pháp tuyến trục tới P. Nếu cả hai bên sạch, ưu tiên bên xa đinh hơn, hòa theo chiều kim đồng hồ. Đi trong 36 tick, vô hại. Nếu sweep bị ngắt, chốt tại vị trí hợp lệ cuối và xét admission mới với Player tại đó. Nếu cả hai hướng bị chặn, xét Sải mỏ từ pose hiện tại. Bước xong mới chụp aim mới và báo đủ 60 tick. Nếu chính cú mắc và hit xuống 50% ở cùng batch còn sống thì dùng HP cuối batch để mở latch.
- **Admission.** Sải mỏ chấp nhận khi trục khóa có nguy cơ chạm Player hoặc dừng trước P vì mắc đinh. Nếu xa hơn và không có đinh trên trục 5D, approach rồi xét lại pose trước khi mở cue. Cần witness đứng ngoài phần sweep và đường di chuyển để dụ thành công ở các datum bắt buộc theo §4.2. Thu dây có thể nhận khi Player ở ngoài shape với witness đứng yên như trên. Pose Quét cánh thuộc dải [1,5D, 2,25D] sau khi kiểm overlap. Kiểm P trong cone thực tại S, xoay chân trụ hoặc đổi pose hợp lệ trước S nếu cần. Đinh cần đứng trên mặt sàn và cùng zone. Nếu không đủ chỗ, thử approach/tái kiểm theo §2.1 bằng pose thật và giữ lượt đã chọn. Thiếu witness trả `WAIT`. Cụm giải thuật không phát đinh giả hoặc dời đinh giữa nhịp. Snapshot xuất hướng và điểm cuối sweep, token/ID đinh, điểm dây, trạng thái mỏ/hở chuông, deadline và cánh bên nào.

### 2.6. Seal Binder · Ấn Truy

[Concept rev2 đã duyệt](../references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json) thay ba hàng Binder rev1 và rotation Binder của R08 theo [hướng trận](../references/DR-P4-CONCEPT-02/rev2/DIRECTION.md). Bảng §2.3 ghi hình và nhịp. Mục này định nghĩa trạng thái, chọn đòn và biên kỹ thuật để kiểm trước lock.

- **Ấn tích.** Snapshot vô hại, đi xuyên được, khóa `[token, bossSpawnId, markSeq]`, ghi tâm và tick tạo. Ấn truy tạo một ấn tích tại tâm mỗi dấu ở deadline của dấu đó, kể cả khi Player né hoặc chặn. Giáng ấn trượt tạo một ấn tích tại L ở deadline. Tối đa 4 ở pha 1 và 5 ở pha 2. Vượt giới hạn thì tiêu ấn tích cũ nhất. Ấn tích mới cách tâm ấn tích cũ <1,5D thì tiêu ấn tích cũ (gộp). Tâm phải trên mặt sàn cùng zone. Dấu nổ ngoài sàn không tạo ấn tích. Terminal, reset, token mất hiệu lực hoặc đổi mask dọn mọi ấn tích trước khi publish cue mới.
- **Ấn truy.** Ba dấu, dấu i bắt đầu cue ở S+14i, chụp tâm bằng vị trí Player live ở đầu cue đó. Admission ở S chỉ xét pose, LOS từ O và tâm dấu đầu. Dấu 2 và 3 kiểm lại LOS từ O và mặt sàn tại tick chụp. Nếu không hợp lệ, dấu đó bỏ, không dời tâm, không tạo ấn tích. Đòn kết thúc ở deadline dấu cuối còn hiệu lực. Mỗi dấu là một hit group riêng. Pha 2 dùng cue 28 cho cả ba dấu.
- **Vành kép.** Cả hai lớp hiện cue từ S. Lớp 2 dùng lõi 3,5D cố định, D05 chỉ phóng bán kính ngoài của lớp 1. Player trong lõi ở lớp 1 phải bước ra qua mép 3,5D trong 24 tick sau khi lớp 1 tắt.
- **Thập tự ấn.** Chụp F/N và tập ấn tích tại S. Tập ban đầu là ≤3 ấn tích mới nhất. Nếu tập không có witness theo §4.2, bỏ dần ấn tích cũ nhất trong tập tới khi có witness. Tập rỗng thì dùng một chữ thập qua P. Nếu chữ thập qua P vẫn không có witness, thay lượt bằng Kích ấn khi còn ấn tích, ngược lại bằng Ấn truy, và ghi lý do thay lượt vào snapshot. Lane clip theo §2.2. Mỗi chữ thập là một hit group. Ấn tích không bị tiêu.
- **Giáng ấn.** Trong 30 tick đầu, Binder bay lên và bóng đuổi tâm Player live, vô hại, không có hit. Ở S+30 khóa L bằng vị trí Player và kiểm mặt sàn, LOS từ O và witness §4.2. Thiếu điều kiện thì giữ bóng đuổi, tái kiểm mỗi 6 tick tới tối đa S+60, quá hạn trả `WAIT` cho lượt đó. Giáng ở L+28 tức một deadline. Thân Boss dời về L tại deadline nếu `canOccupy(L, r=1D)` sạch, ngược lại giữ O. Ấn tích gần L nhất có tâm cách L ≤0,6D làm Binder **kẹt**. Ấn tích đó bị tiêu, không tạo ấn tích mới. Không có thì tạo ấn tích tại L. D05 **không** áp cho Giáng ấn vì probe cho thấy r=1,84D không còn lối né 28 tick.
- **Kẹt.** Áp sau khi phân xử deadline giáng trong batch, 120 tick mô phỏng. Hệ số ×1,5 cho base hit trực tiếp hoặc AoE gốc trúng thân, cùng biên fraction, echo/DoT/proc và lưu HP phân số như hở chuông Archer ở §2.5. Hết đúng tại tick +120, lượt mới sớm nhất +144 sau hồi và gap.
- **Kích ấn.** Chụp tập ấn tích tại S theo thứ tự tạo. Nếu hợp disk không có witness, bỏ dần ấn tích cũ nhất trong tập tới khi có witness. Ấn tích bị bỏ không nổ và vẫn còn. Mỗi dấu nổ là một hit group, rồi ấn tích đó bị tiêu. Tập rỗng thì không chọn Kích ấn.
- **Chọn đòn.** Pha 1 (>50% HP): Ấn truy → Giáng ấn → Vành kép → Thập tự ấn, lặp. Đầu trận luôn là Ấn truy. Ở đầu lượt có ≥3 ấn tích thì chèn Kích ấn trước lượt kế, không đếm vào rotation. Pha 2 bắt đầu ở admission đầu tiên sau batch có HP sau batch ≤50%, không freeze. Pha 2 lặp hai cặp: **Ấn truy → Giáng ấn** và **Vành kép → Kích ấn**. Trong cặp, đòn sau mở cue ngay sau active của đòn trước, không hồi/gap ở giữa. Mỗi đòn vẫn đủ cue và kiểm admission. Kích ấn rỗng tập thì đổi thành Thập tự ấn với chữ thập qua P.
- **Gap.** Binder dùng gap 18 sau hồi mỗi đòn hoặc mỗi cặp.
- **Snapshot.** Xuất danh sách ấn tích, tập ấn tích của đòn, tâm/deadline từng dấu, L và trạng thái bóng, kẹt và tick hết hạn, lý do bỏ/thay lượt, phase và vị trí trong cặp.

## 3. Clock, tiếp viện và kết thúc

### 3.1. Một thứ tự ở cuối tick

Kế thừa [R08](../../REVIEW_V1.md#r08), [R10](../../REVIEW_V1.md#r10), [K-A §4](DR-P3_RESOLUTION.md#4-batch-damage-kill-và-ranh-giới-consumer) và [Warden/P2 §2.4–3](DR-P2_SLICE.md#24-tiếp-viện-queue-và-k-e--k-b). Các lựa chọn tích hợp cho Regent và final bên dưới là đề xuất chờ lock P4. Warden dùng nguyên cadence, hit và checkpoint đã nghiệm thu trong P2.

1. K-E xác minh token, identity, gate engaged và tick kế tiếp. Giải hết batch K-A theo §2.4, gồm hiệu ứng đã tới hạn và kill hợp lệ. K-E cập nhật HP/tài nguyên và ledger đúng một lần. Batch cũ, lặp hoặc sai session không được enqueue, đổi pha, spawn hay settle thêm.
2. Chọn terminal trước lịch tiếp viện hoặc chuyển pha. Nếu Player chết, kết quả là defeat bất kể HP Boss. Nếu Player sống và Boss vừa bị hạ trong encounter hợp lệ, có clear theo profile thường/final. Cả hai nhánh giữ snapshot sau batch và dọn trận tại T theo §3.4.
3. Khi cả hai còn sống, so `100 × hpBefore > pct × maxHP` và `100 × hpAfter ≤ pct × maxHP` theo thứ tự 75, 50, 25. Ghi mốc đã chạm và đưa vào hàng đợi cùng lúc. Burst qua nhiều mốc giữ đủ FIFO. Mỗi mốc chỉ một lần kể cả HP tăng, pause hoặc retry. Regent riêng dùng lần vượt 50% này để kích hoạt chuyển pha một lần, độc lập với việc wave 50% đã spawn hay chưa.
4. Nếu bắt đầu chuyển pha, giữ kết quả hit/kill và tiến độ đòn đã xảy ra trong batch T, bước vào freeze trước khi nhận cue mới hoặc spawn tiếp viện từ deadline cuối batch T. Nếu không freeze thì kiểm deadline wave đang báo, sau đó xét admission mới ở khoảng hợp lệ theo §3.3. Một cue vừa kết thúc ở T sẽ không mở đòn hoặc cue mới trong cùng tick.

### 3.2. Chuyển pha Abyss Regent

Sau tick T vượt 50%, chốt latch và trao snapshot cho clock encounter. Dừng vòng chạy fixed step ngay sau T, kể cả khi frame còn delta. Chuyển pha dài **1.400 ms thời gian trình bày đang chạy**. Trong khoảng này tick mô phỏng giữ T. Tất cả vị trí, aim, damage, AI, phase timer của đòn, đạn/hazard, cooldown, HoT, Dash, protection và deadline tiếp viện đứng tại snapshot sau T. HP và collider giữ nguyên. Camera và các hiệu ứng gameplay giữ cùng snapshot, chỉ animation chuyển pha tiến. Clock thuộc owner encounter, renderer chỉ đọc tiến độ.

- **Đòn còn dang dở.** Giữ snapshot và các deadline của đòn phase 1 đã được nhận, gồm windup, nhịp chưa phát của cùng đòn, active, hồi và gap còn lại. Tiếp tục đòn từ tick T+1 theo §2. Sự kiện đã xử lý ở T không phát lại. Đạn/hiệu ứng đã phát của hai phía tiếp tục theo clock thường. Khi hồi và gap của đòn cũ đã hết, đòn Boss mới đầu tiên là Xuyên tuyến của pha 2, sau khi xét wave hợp lệ. Nếu ở `approach` khi latch, bỏ lựa chọn pattern pha 1 còn chưa nhận. Duy trì phase của pose/attack đã nhận trong snapshot để cue cũ được hiển thị lại trước bước mô phỏng đầu tiên sau freeze.
- **Cue tiếp viện đang báo.** Giữ đúng pad, wave ID và deadline. Nếu deadline > T thì tiếp tục tới tick đó. Nếu deadline = T, giữ cue đã tới hạn và xác minh pad ở cuối batch T+1. Hai nhánh giữ đủ thời gian báo và kiểm lại Player còn sống sau batch. Wave chưa báo vẫn ở FIFO. Trong freeze không phát đạn, spawn mới hay đổi pad.
- **Pause/blur và input.** Chỉ tính thời gian trình bày khi trận đang ở foreground và chưa pause. Bấm Pause, mất focus hoặc tab ẩn thì dừng cả clock chuyển pha. Trở lại dùng thao tác Tiếp tục, chạy nốt phần còn lại và bỏ thời gian đã trôi khi pause. Host vẫn tiếp nhận pause/blur khi combat input đang bị khóa, kể cả khi adapter như `DungeonActionInput.pause` bỏ qua trạng thái input disabled. Khi bắt đầu freeze, khi pause và khi trở lại, hủy preview/held/edge/buffer, nhả capture, bỏ delta tích lũy. Nhả phím/chạm cũ hoặc nhấn trong freeze không phát lệnh. Sau thu hồi freeze, manual cần fresh press, auto-main trở lại theo mode/cadence K-A. Action đã được K-A nhận tiếp tục theo luật K-A, gồm windup phụ kiểm lại lúc commit, A4 manual thiếu fresh hold dừng trước pulse kế. Không biến cast được nhận trước freeze thành lệnh mới.
- **Kết thúc freeze.** Khi đủ 1.400 ms, công bố pha 2 và dựng lại dấu báo còn hiệu lực. Chuyển sang mô phỏng ở bước 60 Hz kế tiếp với tick T+1. Không lấy phần delta thừa của frame chuyển pha để chạy bù. Nếu đã pause thì Tiếp tục chỉ chạy clock còn lại. Freeze kết thúc tự nhiên tiếp tục combat sau khi hết animation.

### 3.3. Hàng đợi tiếp viện

- Wave theo `[token, bossSpawnId, pct]`. Mỗi wave gồm đúng năm white Grunt sử dụng binding HP40/damage3/r14 trước scale của Warden P2, chưa thêm leader/affix. Chờ số add sống bằng 0 rồi spawn cả nhóm, giữ cap 5. Dùng tập add sống sau K-A ở tick hiện tại. Kill add thật của Player được K-E tính charge như white, không cộng Boss-progress, elite draft hoặc meta. Cleanup add không phải kill.
- Sau hồi và gap của đòn, xét wave đầu hàng trước windup kế tiếp. Trong khoảng nối **Xuyên tuyến → Quạt** ở pha 2, giữ 36 tick gap và ưu tiên cue Quạt mới dù đang chờ pose. Wave có thể vào sau hồi và gap của Quạt. Đạn đã phóng còn bay theo §2. Scheduler đọc snapshot thật. Proof cảnh có adds/đạn thuộc SPEC-03/VERIFY.
- Tái dùng [pad và thứ tự slot Warden](DR-P2_SLICE.md#24-tiếp-viện-queue-và-k-e--k-b) cho room đã qua admission. Mỗi slot cần mặt sàn, đủ clearance và nối được với `bossEntry` trong mask engaged. Khi mở cue B, yêu cầu cả năm slot cách Player 4–7D và không overlap thân sống. Chọn cụm có khoảng cách cực đại tới Player nhỏ nhất, hòa theo `u`, rồi `v`. Deadline B+36 phải ≥ `lastSpawnTick + 240` kể từ wave thứ hai. Khi chưa hợp lệ thì tiếp tục đòn khi có pose. Proof tập pad trên room/mod thuộc SPEC-03.
- Tại deadline hoặc tick hoãn theo §3.2, sau batch kiểm lại token/mask, còn sống, cap, clearance, overlap và khoảng cách **≥4D** theo vị trí Player đã di chuyển. Chỉ ghi cả năm spawn ID sau khi K-E chấp nhận đăng ký. Pop đúng head, đặt `lastSpawnTick` bằng tick spawn thật. Add chỉ tham gia AI/hit từ tick sau. Không có spawn một phần hoặc đổi slot đã báo.
- Nếu pad mất hợp lệ, ghi cue hụt và giữ head/lastSpawnTick. Thử cue mới sau một đòn và gap, hoặc sớm nhất 24 tick sau hụt khi chưa nhận được đòn do thiếu pose. Khi cue hụt tại T không mở cue/đòn khác trước T+1. Nếu đăng ký ID bị từ chối do lệch token/sequence thì dùng nhánh discard/fault của K-E, giữ an toàn và không công bố wave hoặc thưởng. Không xóa wave vĩnh viễn trừ terminal hoặc session bị hủy.
- Riêng Binder, một cặp pha 2 và toàn bộ Giáng ấn → kẹt hoặc hồi → gap là một nhịp đã nhận. Các mốc 75/50/25 enqueue sau batch, cue wave chỉ được nhận khi nhịp kết thúc. Terminal/reset dọn ấn tích, bóng, trạng thái kẹt theo token.
- Riêng Archer, thời đoạn đợi sau Đóng đinh và toàn bộ bước chéo → báo → lao → gục hoặc hồi → gap thuộc một nhịp đã nhận. Các mốc 75/50/25 vẫn enqueue sau batch, nhưng cue wave chỉ được nhận khi nhịp kết thúc. Terminal/reset dọn ngay đinh, dây, trạng thái hở chuông và bước chéo theo token, trước khi có thể publish thêm cue.

### 3.4. Kết quả và settlement

K-E phát envelope đề xuất rev1 bất biến khi đã qua kiểm tra cuối batch. Trường chung gồm `schemaVersion=1, runId, nodeId, identity, token, bossSpawnId, profileId, profileRevision, endedAtTick, outcomeId, kind, playerAlive, snapshot`. `snapshot` là giá trị sau batch trước refill, gồm build và revision, reward state và catalog reference của K-A, HP/maxHP và charge từ K-E, trạng thái tài nguyên và timer từ K-A/K-E, dữ liệu recap thực có. Không truyền tham chiếu mutable. Consumer xác minh schema, depth/profile, token, run/node, ID và verdict đúng scope trước mutation.

| Kind | ID và điều kiện | Publish trong P4 |
| --- | --- | --- |
| `normal-clear` | Player sống, Boss thường chết. `outcomeId = clearId = JSON.stringify([runId,nodeId,'boss-clear'])`. | Dựng pending và claim ID K-A cố định theo P2. Sau commit cùng chuyển gate cleared, công bố `postBoss`, đủ HP/charge, bình, hai phụ và Dash sẵn, dọn trạng thái combat. |
| `final-clear` | Player sống, Regent ở nấc 9 chết. Dùng công thức clear ID như trên cho node final. | Publish terminal victory và tổng kết từ snapshot sau batch, không tạo pending/claim hoặc cửa sổ chỉnh build. Không có lượt combat tiếp để refill. K-X xử lý bank final/bonus và điều kiện unlock. |
| `defeat` | Player chết sau batch, kể cả khi Boss cùng chết. `outcomeId = JSON.stringify([runId,nodeId,'defeat'])`, không có `clearId`. | Publish terminal defeat. Không gọi reward trigger, mở cửa, refill hoặc bank phần Boss hiện tại. |

Tại T, khóa input và tick, hủy latch/cue, queue, đòn, đạn/hazard, các nguồn phụ và dọn adds thuộc token. Cleanup không phát thêm hit/kill/charge. Kiểm terminal xong rồi mới cho phép staging. P4 giữ envelope, staged payload và receipt trong bộ nhớ. Khi chuẩn bị lỗi, giữ màn settlement và state trước refill, không giao quyền hành động hoặc công bố kết quả một phần. Retry phải còn đúng token và outcome ID. Normal dựng pending đúng một lần sau khi thành công ở bước tạo offer, giữ nguyên offers/claim qua lỗi storage giả lập hoặc gate command. Các thao tác prepare có thể lỗi xong trước khi commit, sau đó công bố đồng bộ với thay đổi gate nếu là clear, không có input xen giữa. Nếu đã commit, lệnh lặp trả snapshot/receipt hiện hành từ lần commit hoặc edit mới nhất, không ghi đè phiên bản mới. Claim/edit dùng idempotency K-A và giữ checkpoint cũ khi prepare lỗi. Reset/exit vô hiệu token, staged và receipt của instance P4, không nhận lại lệnh cũ dù trùng outcome ID.

P5/K-X sở hữu durable transaction, kiểm idempotency theo run/node/outcome, restore, bank, Ascension và tree. Defeat giữ phần meta của các Boss trước đã bank theo R10. P4 bàn giao kết quả đã xác thực và ca trong bộ nhớ. [Vector SPEC-02](../evidence/DR-P4-SPEC-02.md) ghi ordering, clock và fail/retry dự kiến theo từng ca.

## 4. Scale, room và cửa né trước node

### 4.1. Scaling và phạm vi modifier

K-A §5 áp depth, Ascension và node mod cho Boss thường. Final dùng hệ số depth 1. Resolve mod cộng dồn theo [R05](../../REVIEW_V1.md#r05), rồi lấy cap riêng Boss trong bảng. Cue và deadline giữ cùng quy tắc giữa Ascension và thiết bị. Trước preview, kiểm riêng điều kiện roll theo nấc (gồm D04 từ nấc 3) và cấm ba mod D04+D05+D12 cùng **một** node. Cả ba có thể đồng thời có hiệu lực do đi qua các node khác nhau.

| Mod | Tác động Boss |
| --- | --- |
| D01 · HP | +75% tối đa. Boss thường lấy base 2.400, Regent 14.000. Tính threshold theo maxHP đã scale. |
| D02 · Damage | +40% tối đa. Damage theo đòn trong §2, không thay shape hoặc số hit group. |
| D03 · Di chuyển | +15% tối đa đối với Boss, áp trong approach. Slow theo K-A. Không rút windup/hồi. |
| D04 · Thêm đạn | Boss tối đa +1 viên cho Quạt Regent. Archer luôn tạo một đinh. Phóng móc Warden giữ một đầu móc như P2. K-X xét hiệu lực cả nguồn đạn còn lại trên tuyến theo R05 trước khi quyết định bỏ roll vô hiệu. |
| D05 · Vùng | Boss tối đa +15%. Warden theo P2. Archer áp riêng radius Đóng đinh và Quét cánh. Binder tăng disk Ấn truy/Kích ấn và bán kính ngoài lớp 1 Vành kép, không áp cho Giáng ấn và lõi lớp 2. Regent tăng disk và bán kính ngoài vành. Lõi vành, bề rộng lane/dây/mỏ, radius mắc đinh và khoảng giữa ấn giữ theo §2. |
| D12 · Tốc độ đạn | +30% tối đa. Chỉ tăng tốc viên đạn và đầu móc, giữ range. Tính thời gian bay/clip theo tốc độ đã resolve. |

Với A4 ở cap D01/D02, Regent có 39.200 HP và Nện 62,72 damage trước defense. B06 thay bước đi thực tế của Player theo K-A. Các chứng minh trên mask dùng 260 px/s cơ sở và kiểm thêm +20% B06 cho ba Boss mới. Thời điểm admission dùng tốc độ đi bộ của snapshot thực và bước nguyên tick, không giả định chỉ số buff để làm cho đường né cơ sở hợp lệ.

### 4.2. Chứng minh đường né từ pose đã chụp

Warden giữ phép kiểm P2. Với ba Boss mới, dùng world units K-W, r16 Player, r32 Boss, clock 60 Hz và mask engaged. Trước khi phát cue ở S, xác minh cả origin, các tâm/lane, LOS và mối đe dọa thật tới P theo §2. Sau **12 tick phản ứng**, còn tối đa `windup − 13` bước đi, tức tới điểm an toàn ít nhất một tick trước khi hit đầu tiên xảy ra. Thử tám hướng world chuẩn hóa, số bước nguyên tăng dần. Mỗi điểm đến phải ở trong 7D tính từ P, sweep r16 trên mask engaged sạch và không quét qua thân Boss. Trên runtime, xét cả thân add sống tại snapshot. Không dùng Dash, i-frame hoặc ăn một lần hit để chứng minh.

Tại điểm đến, cần khoảng cách ≥0,25D với **hợp vùng nguy hiểm** trong toàn cửa sổ đòn. Với lane/disk/vành, dùng biên hình từ §2. Với đạn, lấy capsule tới đúng điểm clip, trừ radius viên và Player. Có thể bỏ bớt LOS che để phép đo lối né bảo thủ hơn, còn vùng trúng/cue thật cùng dùng shape, clip và LOS chuẩn §2. Giữ điểm đến an toàn qua toàn chuỗi disk hoặc mọi volley là một chứng minh đủ cho nhiều deadline. Combo Regent ghép đường né Xuyên tuyến với đường né Quạt từ điểm đứng sau đòn đầu, re-aim tại cue Quạt mới. Trường hợp đóng băng giữ thời gian phản ứng còn lại theo tick mô phỏng §3.

Asymmetric K-W v3 có cùng footprint Boss ở các biến thể art hiện hành, với tám phép xoay/lật. Datum gồm mask chuẩn hóa, transform, gate segment, bossEntry, Boss anchor và pad set. Dùng hệ `u` từ gate hướng vào Boss, `v` theo gateEnds, đơn vị D. Đề xuất trước preview: bắt buộc tìm được pose, đường né cho mọi đòn của profile và hai nhịp combo tương ứng từ các điểm đại diện **(6,0), (9,−14,43), (8,13,43)**, đồng thời cửa vào/pad hợp lệ theo K-W/P2. Stress riêng ở cổ cửa, hốc đông và hai góc theo [bộ ca SPEC-03](../evidence/DR-P4-SPEC-03/README.md). Stress có thể trả `WAIT` nếu một đòn chưa nhận được pose, với điều kiện còn đường Player đi bộ về vùng bắt buộc trong mask.

Tại runtime, ưu tiên pose hiện tại rồi route tìm pose theo §2. Mất đường né hoặc thiếu chỗ đặt dấu thì giữ đúng lượt đòn và chờ tái kiểm khi Player đổi vị trí hoặc trạng thái liên quan đổi. Không báo cue hoặc hit ở trạng thái `WAIT`, không dời hình/đổi đòn sau cue. Thiếu witness ở một góc không suy thành PASS tại góc đó. Cảnh nhiều adds, pose ở các điểm liên tục giữa mẫu, cue nhìn qua HUD tại biên và khả năng trận vẫn tiến khi đổi vị trí phải kiểm ở CODE/VERIFY. C2 bảo đảm khoảng lối né trong world lane về hình học, chất lượng đọc cue touch/desktop còn cần target và renderer thật.

Archer kiểm thêm cặp Đóng đinh → Sải mỏ, gồm đi ra khỏi vòng trong windup, sang phía sau đinh trong 60 tick trước khi khóa, rồi thoát hành lang sau khi khóa. Probe cho phép Player đi bộ tối đa 2D từ điểm đại diện trước khi Đóng đinh chụp vị trí. Tick runtime vẫn chụp đúng vị trí Player tại S. Kiểm cả hướng trượt, vị trí cận/xa và đổi pose bước chéo. Dùng sweep thân r32 cho mỏ và bước chéo, sweep r16 cho Player. Hai hướng thoát tách nhau là phép stress tại mép. Admission live vẫn theo chuẩn tối thiểu một witness. D03 chỉ ảnh hưởng approach. D12 không áp vì bốn đòn Archer dùng pulse, chuyển động Boss và dải dây. [SPEC-04 có probe theo datum](../evidence/DR-P4-SPEC-04/README.md).

Binder kiểm thêm như sau:
- Ba dấu Ấn truy đuổi theo đường đi thật của Player, gồm dấu trước còn chờ nổ.
- Hai lớp Vành kép, tính lại 12 tick phản ứng sau khi lớp 1 tắt.
- Thập tự ấn và Kích ấn với bố cục ấn tích tạo từ witness Ấn truy, Player đứng ngay trên ấn tích.
- Giáng ấn khóa tại Player.
- Cặp Vành kép → Kích ấn.
- Stress cụm ấn tích 1,5D/2D với luật bỏ dần.

D12 và D04 không áp vì Binder không có đạn. [SPEC-05 có probe theo datum](../evidence/DR-P4-SPEC-05/README.md).

### 4.3. Bàn giao điều kiện hợp lệ cho K-X

- **Input bất biến.** Version K-B/K-W/K-A, node/depth/Ascension, profile ID/revision, Boss thường trước đó trên tuyến đang xét, mod riêng node và tổng modifier đã resolve (gồm B06), và danh tính datum được kiểm. Nấc 1–8 chỉ chọn ba Boss thường. Từ nấc 2, Boss thường khác Boss thực sự đi ở node liền trước. Nấc 9 chỉ nhận Regent. Với preview chưa cấp seed, dùng toàn bộ tập datum khả dụng đã pin và xác minh lại datum thật khi bind entry, giữ vòng đời seed của K-W/K-X.
- **Kết quả version 1.** `LEGAL` kèm profile, fingerprint của datum/tổng stat và witness cho các case bắt buộc. `REJECTED` kèm `PROFILE_DEPTH`, `ADJACENT_REPEAT`, `INVALID_MODS`, `ROOM_OR_PADS` hoặc `NO_ESCAPE` và case lỗi. `UNVERIFIED` khi thiếu/chưa hỗ trợ datum, binding, stats hoặc proof; không phát preview cho candidate đó. `WAIT` là kết quả pose live, không cấp quyền publish node.
- **Phạm vi tạo tree.** K-X chỉ công bố candidate đã hợp lệ trên tuyến được cung cấp. Trước khi công bố, có thể bỏ tổ hợp lỗi hoặc thử giá trị roll hợp lệ thấp hơn theo R05 rồi kiểm lại. Nếu không có candidate hợp lệ, trả lỗi tạo node/tree cho owner K-X. K-B không tiêu RNG, đổi seed, sửa chiến thắng hoặc ghi profile. Khi candidate đã công bố, giữ fingerprint và thông số cố định. Nếu entry tái kiểm sai datum/stat/profile hoặc mất điều kiện, K-E từ chối trước khi commit gate, giữ snapshot và trả lý do. Không reroll ngầm hoặc shrink cue trong combat.

[Proof trên mask và ca từ chối](../evidence/DR-P4-SPEC-03/README.md) xác minh các trường hợp đại diện. Probe design chỉ cấp bằng chứng hình học và giao diện, chưa xác nhận trình phát cuộn combat, renderer hay tree K-X.

## 5. Chỉ mục visual và evidence

| Target ID | Phạm vi |
| --- | --- |
| DR-P2-WARDEN-T01 | [Rev1 đã duyệt](../references/DR-P2-CONCEPT-02/README.md) cho Dungeon Warden, ba đòn và cue adds. Giữ phạm vi cũ. |
| DR-P4-ARCHER-T01 | [Sếu Khâm Liệm rev2 được duyệt concept](../references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json). Tạo hình sếu-nỏ, đinh, cánh, dây, mỏ gập và chuông hở. |
| DR-P4-BINDER-T01 | [Concept rev2 Ấn Truy được duyệt](../references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json). Năm pose Khép/Bay lên, Giáng, Mở, Kẹt và decal ấn tích. Concept-only, không mockup theo chỉ dẫn người dùng. |
| DR-P4-REGENT-T01 | [Concept rev3 được duyệt](../references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json). Bảy pose: Đứng, Xuyên tuyến (giáo ngang), Quạt (năm mảnh void xếp quạt theo tay), Hai ấn (ấn son trên hai lòng bàn tay), chuyển pha 1,4s (mão nổ, mặt nạ nứt, lõi void), Nện pha 2 (mão gãy, nửa mặt nạ vỡ, chùy), Chết/dọn. Concept-only, chưa có mockup room. |

Mỗi target mới cần đối chiếu ba game/cảnh tương tự trước khi trình duyệt, mở approved image refs, mockup trên room/HUD thật, trình tỷ lệ chơi touch dọc/ngang và desktop, góc, thang xám, adds.

**Binding mockup theo target (rev7).**
- Archer rev2 có bộ ảnh tỷ lệ chơi.
- Binder rev2 là concept-only theo chỉ dẫn người dùng ngày 2026-11-26: “chỉ cần concept đủ để m có thể vẽ lại, … t chỉ cần duyệt concept art là đủ, k cần mockup”. Sprite Binder vẽ bằng code theo [DD-0004](../../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code).
- Regent rev3 được duyệt bằng “Duyệt rev3”, chưa có câu trả lời riêng về miễn mockup. Cần người dùng xác nhận khi trình lock.

Với Binder và Regent, chứng minh tỷ lệ chơi, góc, thang xám và adds nằm ở ảnh ghép production của ART-02/03 và actual của VERIFY-01. Nhịp visual dùng snapshot live khi tích hợp. SPEC lưu vector hình học/tick và expected. VERIFY lưu technical trace, actual-vs-target, checklist người chơi và coverage thiết bị riêng.

## 6. Điểm còn mở trước readiness

| Gap | File/ticket và công việc | Điều kiện đóng | Prompt khi ticket đến lượt |
| --- | --- | --- | --- |
| G-P4-04 · Target Regent · **ĐÃ ĐÓNG 2026-11-27** | Binder có target qua [CONCEPT-02 rev2](../tickets/DR-P4-CONCEPT-02.md), Regent qua [CONCEPT-03 rev3](../tickets/DR-P4-CONCEPT-03.md). | Đủ bốn target có approval đúng revision. Kiểm tỷ lệ chơi của target concept-only theo binding §5. | Không còn. Bước kế là audit readiness rồi lock P4. |
