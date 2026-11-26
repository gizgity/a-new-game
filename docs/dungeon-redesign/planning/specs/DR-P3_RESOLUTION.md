# S3 Resolution — Support, hit và quyền sở hữu kill

DR-P3-SPEC-02 · revision 1 · 2026-11-19 · **Đề xuất cho lock DR-P3**.

[R02](../../REVIEW_V1.md#r02) đã duyệt ma trận, tradeoff, thứ tự xuyên trước chain và giới hạn proc. [R03](../../REVIEW_V1.md#r03), [R05](../../REVIEW_V1.md#r05) và [R09](../../REVIEW_V1.md#r09) cung cấp cấp ô, modifier node và scaling. Dùng clock, hình học, commit/cancel và snapshot trong [S3 Actions rev1](DR-P3_ACTIONS.md). Các quy ước về identity, phân xử hòa, đường đi của chain và vị trí phát echo dưới đây là đề xuất mới. Những con số trong các ca kiểm là kết quả kỳ vọng trên giấy.

## 1. Ma trận gắn support

Điều kiện để kiểm riêng từng ô là có đúng một bản support trong túi, socket còn trống và đang ở cửa sổ chỉnh build. ✓ cho phép chuyển đúng copy vào socket. — trả lỗi không tương thích, giữ nguyên túi, socket, stat và timer. Mỗi active gắn tối đa một bản cùng loại. Giới hạn main/phụ 1/phụ 2 là 3/2/2. Muốn gắn cùng loại cho hai active cần hai copy. SPEC-03 sở hữu giao dịch equip.

| Support | A1 | A2 | A3 | A4 | A5 | A6 | A7 | A8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 Đa đạn | — | ✓ | — | — | — | — | — | ✓ |
| P2 Xuyên | — | ✓ | — | — | — | — | — | ✓ |
| P3 Chain | — | ✓ | — | — | — | — | — | ✓ |
| P4 Mở rộng | ✓ | — | ✓ | ✓ | ✓ | ✓ | — | — |
| P5 Lặp | ✓ | ✓ | ✓ | — | ✓ | — | — | — |
| P6 Kéo dài | — | — | — | — | — | ✓ | ✓ | ✓ |
| P7 Tăng nhịp | ✓ | ✓ | ✓ | ✓ | — | — | — | ✓ |
| P8 Hồi chiêu | — | — | — | — | ✓ | ✓ | ✓ | ✓ |
| P9 Cường hóa | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Tổng 35 cặp cho phép, 37 cặp từ chối. UI có thể giải thích điều kiện hành vi theo bảng dưới. Resolver dùng ma trận theo ID để không suy nhầm A4 là projectile vì có hình tia, hoặc A8 được đặt nhiều trụ vì có Đa đạn.

| ID | Kết quả trên active hợp lệ | Tradeoff và lý do loại ô còn lại |
| --- | --- | --- |
| P1 | +2 viên/volley cho A2 hoặc mỗi nhịp bắn A8, fan ±12° | −40% damage. Cần nguồn bắn đạn |
| P2 | +2 lượt xuyên mỗi viên | −10% damage. Cần đường bay xuyên địch |
| P3 | +2 hop/viên, mỗi hop ≤4D có LOS | −25% damage. Cần đạn đã hit để chuyển tiếp |
| P4 | +25% bán kính, với A4 tăng chiều rộng. A1 giữ nguyên góc cung | −15% damage và riêng A6 −5 điểm % slow. Cần hình area mở rộng được |
| P5 | Hẹn một echo sau 0,18s, hệ số hit 0,40 | Main −20 điểm % rate hoặc A5 +20 điểm % CD duration. Chỉ A1/A2/A3/A5 là lần phát rời được lặp |
| P6 | +50% duration field, shield hoặc trụ | +15 điểm % CD duration. Cần effect có thời lượng |
| P7 | +25 điểm % rate cadence main, tick beam hoặc shot trụ | −10% damage. Không tăng tốc pulse field, không giảm CD phụ |
| P8 | −25 điểm % CD duration của ô phụ | −10% damage hoặc shield, riêng A6 thêm −5 điểm % slow. Main dùng cadence |
| P9 | +35% damage cho skill gây damage (gồm tick A6), riêng A6 thêm +15 điểm % slow, A7 +25% shield | Main −15 điểm % rate hoặc phụ +20 điểm % CD duration |

## 2. Tính stat và áp cap

Input gồm active, cấp ô Lv1–5, các copy đang gắn, snapshot modifier của node đã chọn, và maxHP khi commit nếu dùng Ward. Tách bonus theo đại lượng và đối tượng. P5 cấp tổng từng mod đã cộng theo đường đi và chặn tại cap riêng R05. Nếu input chưa tổng hợp thì cộng theo ID rồi chặn đúng một lần trước phối với support. Không giảm lại một giá trị đã roll vì sang chặng khác. Snapshot stat được đọc khi phát theo Actions. Hiển thị có thể làm tròn, resolver giữ số lẻ đến hết phép tính.

| Đại lượng | Công thức / số liệu đã duyệt | Phạm vi |
| --- | --- | --- |
| Hit | base × level × clamp(1 + tổng bonus damage, 0,25, 3) × hệ số hit | B01 tối đa +120%, gồm đạn trụ. A1–A5/A8 dùng level [1, 1,20, 1,45, 1,70, 2,00]. A6 luôn level damage 1, A7 chỉ shield. Hit thường hệ số 1, echo 0,40. Guard/defense xử lý sau một lần với target thực |
| Nhịp | interval gốc / (1 + clamp(tổng rate, −0,30, 0,75)) | B02 tối đa +40%. A1–A3 cadence, A4 interval tick, A8 interval shot. Windup, recovery, duration, tốc độ đạn và CD dùng đồng hồ riêng |
| Hình học | radius hoặc beam width gốc × (1 + min(0,60, tổng tăng kích thước)) | B03 tối đa +30%. Cone tăng radius, beam giữ length. Giữ tầm đặt và quy tắc LOS trong Actions |
| CD | CD gốc × max(0,50, 1 + tổng thay đổi CD duration) | B04 tới −25%, D11 tới +25%, cộng có dấu với support. Áp từ commit đúng ô phụ. Main, Dash, bình không nhận bucket này |
| Duration | min(base × (1 + min(0,60, tổng duration)), trần tuyệt đối) | B10 tới +30%. Trần field/shield/trụ lần lượt 8/6/8s. Chỉ kỳ đã đủ interval trước hoặc đúng hạn mới được phát |
| Shield | maxHP × min(0,60, baseShieldLv × (1 + tổng bonus shield)) | Base Lv1–5 = 30/35/40/45/50%. P8 và P9 cộng vào cùng bucket shield. Refresh thay capacity còn lại bằng capacity mới |
| Slow | thường = min(60, baseLv + tổng điểm % slow). Boss = min(20, thường × 0,35), đơn vị điểm % | Base Lv1–5 = 35/40/45/50/55. Áp cap thường trước khi lấy 35% cho Boss. Slow sửa tốc độ di chuyển, giữ nguyên windup |
| Số viên / xuyên / chain | min(5, 1 + P1 thêm + B09 thêm), min(5, xuyên gốc + P2 thêm), min(3, P3 thêm) | B09 chỉ A2/A8, từ nấc 5, tối đa +2. A2 có sẵn 1 xuyên, A8 có 0 theo Actions. Mỗi số xuyên là số địch có thể hit **sau địch đầu**, mỗi hop là một target tiếp theo |

Các bucket cuối có thể có trần cao hơn giá trị đạt được từ loadout V1. Ca tiêm số sát trần chỉ kiểm hàm tính. Bộ sinh offer/mod vẫn phải tuân catalog và số socket thật.

### Ca tính stat

| Ca | Input | Expected |
| --- | --- | --- |
| S01 · Đa đạn | A2 Lv1 + P1/P3/P7, B09 đã đủ +2 | 5 viên, 2 hop, 1 xuyên. Damage mỗi hit = 75 × 0,25 = **18,75**. Interval = 0,40/1,25 = **0,32s**. Cả năm đường chỉ hit một lần lên cùng Boss trong family |
| S02 · Cấp ô và cap | A1 Lv5 + P5/P9, B01 đã đủ +120% | Hit gốc = 80 × 2 × 2,55 = **408**, echo **163,2** trước defense. Rate −35% chặn ở −30%, cadence = 0,55/0,70. Bỏ/gắn lại không phát thêm hit |
| S03 · Beam | A4 Lv1 + P4/P7 và node B02 +40%, B03 +30% | Width = 0,7D × 1,55 = **1,085D**, length 6,5D. Damage/tick = 16 × 0,75 = **12**. Interval = 0,10/1,65 giây. Channel vào tick 8, tick đầu 12, kế 16 khi giữ. Nhả ở 13 rồi giữ lại ở 14 → vào channel ở 22, hit sớm nhất 26 |
| S04 · Field | A6 Lv5 + P9/P4, không mod | Base 55 + 15 − 5 = 65 → **60%** thường → **20%** Boss. Tick damage = 8 × 1,20 = **9,6**, CD = 10 × 1,20 = **12s**. Thử Lv1 với riêng P8 cho 30% thường, **10,5%** Boss và damage 7,2 |
| S05 · Ward | A7 Lv5 + P9/P8, maxHP 160 | Capacity = 160 × min(0,60, 0,50 × 1,15) = **92**. Dù khiên cũ còn 10, sau commit vẫn 92, HP giữ nguyên. Bỏ P8 trong một ca cast riêng → cap **96** |
| S06 · CD và duration | A5 + P8, B04 −25% cho CD. A8 + P6, B10 +30% cho duration | A5 CD = 7 × 0,50 = **3,5s**. Thêm D11 +25% → **5,25s**. A8 duration = min(5 × 1,60, 8) = **8s**, CD 12 × 1,15 = **13,8s**. A6/A7 cùng bonus duration ra **6,4s / 4,8s** |
| S07 · Clamp độc lập | Input hàm thuần đã tách bucket, ngoài catalog: damage bonus −90%/+240%, rate +90%, kích thước +80%, yêu cầu 7 viên/8 xuyên/4 hop | Multiplier damage **0,25 / 3**, rate **+75%**, bán kính **×1,60**, số đếm **5/5/3**. Không lập loadout giả để tái hiện các số này |

## 3. Vòng đời effect và thứ tự contact

**Identity đề xuất.** Trong một session world, cast có số thứ tự do simulation cấp. Mỗi nhịp phát có ID con riêng trong cast. Một volley của A2 hoặc một shot của A8 cấp một family cho toàn bộ các viên. Mỗi viên có ID và ngân sách xuyên/hop riêng. Tất cả nhánh chain của volley dùng chung tập target đã hit của family. Giữ tập này đến khi viên cuối cùng kết thúc. Hit của pulse/beam dùng ID nhịp và target, nên địch có thể bị hit lại ở kỳ sau. Không dùng thứ tự DOM, thứ tự render hoặc lần gọi callback làm ID.

| Nguồn | Chụp khi phát | Hết hạn, thay nguồn hoặc gián đoạn |
| --- | --- | --- |
| A1/A3/A5 | Hình, điểm/hướng, stat, owner, family của lần đánh. Đánh một lần trên mỗi địch lộ trong hình | Commit tạo batch dù không hit. Hủy trước commit không tạo family/echo |
| A2/A8 projectile | Vị trí, hướng, stat, quãng bay, family và owner. A8 giữ Player là owner, trụ là source | Tường đứng trước hoặc đồng vị trí contact chặn viên đó. Đạn đã sinh tiếp tục sau Dash hoặc thay trụ, trừ cleanup session |
| A4/A6 | Mỗi tick beam/pulse field chỉ hit một lần trên mỗi target hợp lệ. Field lấy stat từ lần đặt, chỉ một field sống | Nhả beam khởi lại theo Actions. Thay field dừng pulse cũ và gỡ slow cũ trước pulse cùng tick. Pause giữ lịch. Tự hết hạn đúng kỳ cho pulse cuối trước dọn |
| A7 | Ward lưu owner, capacity còn lại và deadline. Hấp thụ min(capacity, damage hợp lệ), phần dư tới HP | Cast mới thay khiên, hết hạn gỡ phần còn dư. Equip hoặc mở bảng không cấp capacity mới |
| A8 trụ | Chụp stat lúc đặt. Mỗi shot có family mới và dùng target/LOS hiện hành | Thay trụ ngăn shot cũ còn chờ. Tự hết hạn đúng nhịp cho shot cuối trước dọn. Đạn sống giữ source ID dù trụ đã hết |
| P5 echo | Tại commit gốc hẹn đúng một lần sau 0,18s. Đề xuất lặp hình ở điểm/hướng **đã chụp** của A1/A2/A5, riêng A3 luôn lấy tâm Player lúc echo theo R01. Hệ số 0,40 áp trước defense mới của từng target | Đến hạn kiểm session, zone, vị trí phát hợp lệ và mask/LOS hiện hành. Tạo family mới có cờ echo. Echo không tạo echo con, không reset CD/cadence, không cần hit gốc trúng. Dash hủy echo chưa phát, pause giữ lịch |

**Thuật toán projectile đề xuất:**

1. Sinh các góc quạt đều từ −12° đến +12° nếu có nhiều viên, một viên đi đúng hướng gốc. Thứ tự viên từ trái sang phải. Áp cả khi thêm viên từ B09. Mỗi tick chỉ xét đoạn còn trong quãng bay. Trên đoạn đó lấy contact sớm nhất theo quãng đường từ đầu tick, tường thắng hòa với actor, actor hòa thì theo stable spawn ID tăng. Hai viên hòa trên cùng target phân xử theo §4.
2. Một contact được nhận khi địch còn sống/hợp lệ, đạn chưa bị tường chặn và family chưa ghi target đó. Ghi hit đúng một lần, kể cả khi defense hấp thụ toàn bộ damage. Contact target đã ghi được đi qua, không tiêu xuyên/hop, không kích hoạt chain. Nếu còn xuyên **trước hit này**, trừ 1 rồi đi tiếp theo hướng cũ. Nếu vào hit với xuyên bằng 0, chuyển sang chain khi còn hop, hoặc kết thúc viên. Gặp tường/hết range trên đường thẳng kết thúc viên ngay, không chain từ không khí.
3. Tại hit kích hoạt chain, chọn địch sống khác chưa nằm trong tập family, cùng zone, LOS và cách điểm hit ≤4D. Đề xuất chọn theo khoảng cách rồi spawn ID. Một hop nối từ hit hiện tại đến đích đủ LOS, xử lý ngay tại thời điểm contact của hit cha. Mỗi hop có range 4D riêng. Hit đích rồi trừ một hop, xét tiếp lần lượt cho tới khi hết ngân sách hoặc hết đích. Không tạo projectile mới, reset xuyên, sinh thêm fan hoặc chạy lại danh sách support.
4. Với echo projectile, viên đi theo mask hiện hành từ origin echo. Với echo area, kiểm lại vùng trúng theo vị trí địch lúc echo. Echo chỉ dùng snapshot base/stat gốc, không lấy HP đã trừ ở hit gốc rồi nhân tiếp defense. Nếu gate chia Player và điểm echo thành hai zone không tương tác, hủy phát qua gate.

**Trace xuyên → chain.** Cho A2 Lv1 + P1/P2/P3. Ba viên, mỗi hit 75 × (1 − 0,40 − 0,10 − 0,25) = **18,75**. Viên giữa có 3 xuyên (1 sẵn + 2), 2 hop. Bố trí bốn địch H1…H4 thẳng hàng trước giới hạn 7D. Sau H4 có H5 rồi H6 đủ LOS, mỗi đoạn nối ≤4D. Một địch gần hơn sau tường bị loại. Kết quả là H1(xuyên còn 2) → H2(1) → H3(0) → H4(chain) → H5(hop còn 1) → H6(0). Một viên quạt chạm H5 muộn hơn gây thêm **0**. Ở ca khác, đặt tường trùng contact H4 và để hai viên quạt còn lại trượt hết. Log đúng H1/H2/H3 và wall, tổng **56,25**, không có hop.

**Trace echo.** A5 Lv1 + P5 commit ở tick 15, phát 240 và CD 8,4s. Nếu Player không ngắt, tick 26 tạo family echo duy nhất, địch vẫn lộ nhận **96**, cùng mục tiêu có thể nhận cả hai family. Tick 37 không có echo con. Nếu Dash thắng ở tick 26 hoặc session kết thúc trước đó, chỉ còn hit gốc. Địch rời hình trước tick 26 nhận 0 từ echo.

## 4. Batch damage, kill và ranh giới consumer

Batch dùng khóa (session token, tick simulation). Đầu tick lấy các effect đã phát/đến hạn theo Actions, gồm cả hit hostile đã cam kết. Đề xuất xếp contact theo thời điểm trong bước simulation, sau đó theo cast ID, thứ tự nhịp phát, chỉ số viên và spawn ID đích tăng dần. Trong bước kết thúc ở tick N, contact của đạn đã bay dùng fraction [0,1] trên đoạn quét của bước đó. Đặt hit tức thời do commit/pulse ở deadline N tại fraction 1. Viên mới spawn ở N bắt đầu quét ở bước kế tiếp theo Actions. Hop con chạy ngay sau contact cha theo ngân sách trước khi xử lý contact độc lập cùng thời điểm tiếp theo. Ưu tiên tường trên cùng đường bay luôn được kiểm trước khi nhận hit. Các nguồn P2/P4 cùng batch cần số thứ tự emission ổn định trong session để xử lý cả damage lên Player.

Tại mỗi hit được nhận, lấy defense và HP còn lại, áp damage một lần. Chỉ chuyển **HP trước > 0 → HP sau = 0** mới tạo kill. Ghi `killId = (session, targetSpawnId)` cùng tick, cast/family/source, owner, spawn role/rarity và cờ add. Consumer nhận lại cùng killId bỏ qua. Khi gặp contact đã xử lý hoặc replay cả batch, không trừ HP lần hai. Reset tạo session mới, event cũ không hợp lệ dù target mang cùng số. Leash giữ HP. Cleanup/despawn không phát kill.

| Tình huống | Trace dự kiến |
| --- | --- |
| Hai nguồn đều đủ kết liễu | Địch còn 8 HP, không guard. Đạn trụ từ cast 11 (35) và pulse field từ cast 12 (8) cùng thời điểm. Cast 11 làm HP 8→0, tạo một kill với source=trụ và owner=Player. Pulse bỏ qua địch chết. Đảo ID hai cast thì field đến trước, HP 8→0, source=field. Nếu địch còn 30 HP trong lần đảo này, HP đi 30→22→0, kill thuộc viên trụ |
| Giao lại event / cleanup | Cùng kill white được gửi hai lần cho P2 chỉ cho một lần charge cơ sở 4. Một white add bị Player giết cũng cho charge, không cấp elite draft/material/meta. Xóa add sống khi Boss chết không tạo kill/charge. P2 quyết eligibility và tiến độ riêng theo loại spawn |
| Hai phía cùng chết | Nếu cùng batch có đòn Boss đã phát đủ giết Player và Player cũng hạ Boss, xử lý xong cả hai. P4 nhận batch kết thúc với Player chết. P5 áp defeat theo R10, không bank, refill hoặc roll Boss reward |

[CombatWorld](../../../../src/game/combat.ts) có recordedDeaths và pipeline Legacy theo combat cũ. K-A chỉ bàn giao damage và một kill có owner cho P2/P4. Khóa identity ở trên đủ để P2 đếm progress/charge một lần, không gọi proc/Mutation/Anomaly của arena.

## 5. Scaling và bàn giao liên milestone

Đối với quái, HP/damage = roleBase × rarity × depth × Ascension × (1 + nodeBonus). D01 cap +75% HP, D02 cap +40% damage. Boss thường dùng profile và bảng depth Boss. Final dùng base riêng R08, depth multiplier bằng 1. P3 tiêu thụ snapshot đã resolve, P2/P4 chọn đúng role/rarity/profile, P5 cấp depth/Ascension/mod. Các đầu vào sau kiểm công thức, không yêu cầu tree phải roll ra một đường cụ thể.

| Ca | Đầu vào | Expected |
| --- | --- | --- |
| W01 · Đầu hành trình | White Grunt hộ tống depth1/Asc0, chưa có mod HP/damage | **60 HP, 5 damage**. Cùng điều kiện Boss thường có **2.400 HP** |
| W02 · Cuối hành trình | Cùng Grunt depth9/Asc4, D01/D02 ở cap | 60 × 2,10 × 1,60 × 1,75 = **352,8 HP**. 5 × 1,35 × 1,40 × 1,40 = **13,23 damage** |
| W03 · Boss | Đòn 24 Boss thường depth8/Asc4 ở cap D02. Final depth9/Asc4 đủ D01/D02 | Đòn thường = **63,504**. Final HP = 14.000 × 1,60 × 1,75 = **39.200**, đòn nện 32 × 1,40 × 1,40 = **62,72**. Giữ cue/windup của profile |
| W04 · MaxHP | Player 35/100 trước khi tổng B05 thành +60%. Sau đó thử mở/đóng build và một refill Boss hợp lệ | Khi áp node giữ 35% → **56/160**. Mở/đóng panel giữ 56. Refill ở checkpoint được P5 commit một lần mới chuyển sang 160/160 |
| W05 · Bình | P2 nhận 3 white kill khác ID, B08 +8%, D10 −12%, ban đầu charge 0 | Mỗi kill 4 × 0,96 = 3,84, kết quả **11,52**. Ở cap D10 riêng, mỗi kill cho 2,6. Ở cap B08 riêng, mỗi kill cho 6. Charge tối đa 100. Bình dùng heal base × clamp(1 + B07 + D09, 0,70, 1,25) cho cả ngay/HoT. Với maxHP 100, riêng D09 ở cap cho 24,5 ngay và tổng 14 qua 4s |

P2 dùng hit/kill và các scalar flask, P4 phân xử outcome sau batch, P5 sở hữu refill/settlement. Phần công thức dùng chung giữa touch và keyboard/mouse. Các trace này cung cấp đầu vào và expected cho CODE-02/VERIFY-01 sau lock. Chưa đo balance, DPS hoặc hiệu năng runtime.
