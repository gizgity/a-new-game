# DR-P4-SPEC-02 · Vector chuyển pha, tiếp viện và kết quả trận

**Void Archer từ K-B rev5:** [SPEC-04](DR-P4-SPEC-04/README.md#vector-bàn-giao-k-a-và-k-e) bổ sung ca xếp wave trong nhịp gục, ngưỡng bước chéo, cùng tick và cleanup theo token.

Revision 1 · 2026-11-25 · Design-only cho [K-B rev3 §1/§3](../specs/DR-P4_BOSSES.md#3-clock-tiếp-viện-và-kết-thúc). Tick dưới đây là tick mô phỏng, ms là thời gian trình bày đang chạy. Các ca chủ động đặt HP, cue và lỗi để cô lập hành vi kỳ vọng.

## Nguồn và ranh giới

| Nguồn | Điểm đối chiếu |
| --- | --- |
| [R08](../../REVIEW_V1.md#r08) · [R10](../../REVIEW_V1.md#r10) | Phase 50%, freeze 1,4 s, 75/50/25 và cap năm white. Xử lý chết sau whole batch, final không build draft. |
| [P2 Warden](../../../../src/game/dungeon/warden.ts) · [P2 vector settlement](DR-P2-SPEC-02.md) | Ngưỡng, pad/cue/đăng ký wave và retry checkpoint. Đây là các hành vi hồi quy, Warden P2 không có freeze. |
| [Resolver](../../../../src/game/dungeon/damageResolver.ts) · [EncounterProgress](../../../../src/game/dungeon/encounterProgress.ts) · [P2Run](../../../../src/game/dungeon/p2Run.ts) · [WorldSession](../../../../src/game/dungeon/session.ts) | K-A xử lý contact, K-E công bố verdict trước finish của Boss, gate clear theo token/sequence và chuẩn bị checkpoint trước publish. P4 cần thêm kind final/defeat và điều phối freeze. |
| [K-A input pause](../specs/DR-P3_ACTIONS.md) · [ActionInput](../../../../src/game/dungeon/actionInput.ts) · [Fixed step của fixture](../../../../src/dungeonFixture.ts) · [Q8C transform lịch sử](../../../q8c/README.md) | Reuse flush/fresh press K-A và pause/restore presentation. Host phải nhận blur cả lúc input adapter bị disable và dừng vòng fixed step khi latch. Q8C chỉ tham chiếu freeze, giữ contract input R10/K-A cho P4. |

## Chuyển pha và lịch wave

| ID | Input / thao tác | Expected |
| --- | --- | --- |
| KC01 · Active khi vượt 50% | Regent A0 maxHP14.000, HP 7.350 → 7.000 ở T=200. Xuyên tuyến cũ C=197, E=205. Đã xử lý wave 75% và có một add còn sống. | T=200 hoàn thành damage, enqueue wave 50%, snapshot clock. Sau 1.400 ms active presentation, mô phỏng từ 201. Tiếp tục active 201–204 theo shape đã chụp, kết thúc ở 205, hết hồi ở 253, hết gap ở 277. Xuyên tuyến pha 2 chỉ có thể bắt đầu từ 277 nếu pose hợp lệ. Wave 50% vẫn ở đầu hàng khi add cũ còn sống. |
| KC02 · Windup và đạn | Ở T=200 vừa vượt 50%, đòn Quạt đang báo với C=201. Một projectile từ tick trước, HoT và Dash đang active. Frame hiện tại còn dư đủ hai fixed step. | Chỉ có batch 200. Không quét đạn, tick cooldown/HoT/Dash hoặc phát Quạt trong freeze. Khi đủ thời gian, hiện lại cue cũ, tick đầu là 201 và mới xét commit Quạt. Viên Quạt mới chỉ quét từ 202. Projectile cũ tiếp tục từ đúng vị trí và range còn lại. |
| KC03 · Pause giữ clock và fresh press | Freeze đã chạy 500 ms. Ẩn tab 2.000 ms, hiện lại, bấm Tiếp tục. Có preview phụ và manual main cũ. Bấm/thả một phím khác trong khi animation vẫn đang chạy. | Clock giữ 500 ms khi tab ẩn và khi mới hiện lại. Sau Tiếp tục cần thêm 900 ms foreground, không chạy bù tick. Preview, keyup/pointerup và held cũ không tạo input. Manual A4 dừng trước pulse kế nếu không có fresh hold. Windup phụ đã nhận trước freeze vẫn tới commit theo K-A. Auto-main tiếp tục theo cadence. |
| KC04 · Deadline wave trùng chuyển pha | Wave 75% báo ở 264, deadline T=300, pad hợp lệ, lastSpawn trống. Damage ở T làm Regent vượt 50%. Lặp với cue còn 4 tick mới tới deadline. | Batch T enqueue 50% sau head 75%; freeze trước spawn. Ca deadline=300 xét lại pad sau batch 301, spawn nếu mọi điều kiện còn đúng, add active từ 302. Ca deadline=304 giữ chính deadline 304, active từ 305 nếu spawn. Không chọn pad mới trong lúc freeze. |
| KC05 · Một burst qua cả ba mốc | Regent maxHP14.000, HP 12.000 → 2.800 ở T. Duplicate batch T, rồi HP tăng qua ngưỡng và giảm lại. | FIFO [75,50,25] đúng một lần và một freeze. Replay không đổi state. Nếu burst hạ Boss về 0, kết quả xử lý terminal trước, không enqueue hay chuyển pha. |
| KC06 · Wave hụt | Cue báo ở 264 cho pad đủ năm slot. Sau move ở 300 một slot còn cách Player 3,99D. Không có pose để nhận đòn kế trong 24 tick. | Hụt tại 300, không đăng ký ID, giữ head và lastSpawn cũ. Có thể thử cue mới sớm nhất 324 với pad hợp lệ, deadline 360. Không có trường hợp tự dời slot hoặc spawn một phần. Nếu có pose theo lịch, thực hiện một đòn và gap trước lần thử lại. |
| KC07 · Cap và cadence | Wave trước spawn 400. Ở 604 còn 1 add sống. Tới cuối batch 608 add cuối chết, hết hồi/gap, đang ngoài combo và sẵn pad. | Không mở ở 604 dù deadline giả định 640 đạt interval. Mở cue 608 → spawn sớm nhất 644. Giết thật add cuối nhận white charge theo K-E. Dọn add sống khi boss terminal không cộng charge. |
| KC08 · Wave chờ sau combo | Regent pha 2 Xuyên tuyến S=0, hết hồi 110. Wave đầu hàng đủ mọi điều kiện ở 146 và Quạt có pose hợp lệ. | Bắt đầu cue Quạt ở 146, phát 194, giữ aim mới. Không xen cue adds giữa hai đòn. Nếu đạn không vướng, Quạt hết bay 254, hết hồi 296, hết gap 320. Có thể nhận wave ở 320, cue đến 356 nếu còn hợp lệ. |

## Verdict và giao dịch trong bộ nhớ

| ID | Input / thao tác | Expected |
| --- | --- | --- |
| KC09 · Cùng chết ở normal/final | Ở tick 500, contact từ Boss đã commit hạ Player. Emission hợp lệ của Player cùng batch đưa HP Boss về 0. Lặp với Warden và Regent, rồi gửi duplicate tick. | K-E phát đúng một defeat với endedAtTick=500 và ID đuôi `defeat`. Không có clear ID, freeze, wave mới, refill, thưởng hay bank Boss hiện tại. Cleanup chỉ xảy ra một lần. |
| KC10 · Normal clear và lỗi | Warden chết ở 500, Player HP18/100, charge27. Pending K-A đã được staged, tiêm lỗi prepare rồi lỗi gate command ở lần thử sau. | Vẫn giữ HP18/charge27, gate engaged, không cho chọn offer, tick không tiến. Retry đúng token/clearId thành công dùng chính pending và publish một checkpoint rev1 với HP100/charge100 cùng cooldown/recharge được reset theo P2. Claim/edit success đưa checkpoint lên rev2; retry clear trả rev2, không ghi lại rev1. |
| KC11 · Final sống và retry | Regent chết ở 500, Player HP18/100, charge27, cue wave 25% đến hạn cùng tick. Tiêm lỗi prepare terminal, retry hai lần. | Cleanup hủy wave trước spawn. Giữ envelope `final-clear` với HP18/charge27, không tạo offers/claim. Chuẩn bị lỗi giữ màn xác nhận. Retry hợp lệ publish terminal victory và recap đúng một lần. Lệnh lặp trả receipt đã publish. P4 không ghi bank/điểm/Ascension. |
| KC12 · Reset, stale và identity | Sau lỗi prepare hoặc giữa freeze, reset cùng runId/nodeId trong fixture và nhận token mới. Gửi lại command cũ, sau đó thử same ID với token mới khi chưa có verdict. | Lệnh cũ sai token bị từ chối trước mọi mutation. Token mới chưa có verdict cũng không tạo payout. Không chạy tiếp cue, wave hoặc pause clock của token cũ. |

Ví dụ các ID mà K-E phát cho K-X. Với run `r-42`, KC10 ở `node-1` cấp `["r-42","node-1","boss-clear"]` và kind `normal-clear`. KC11 ở `node-9` cấp `["r-42","node-9","boss-clear"]` và kind `final-clear`. KC09 tại `node-9` cấp `["r-42","node-9","defeat"]` và kind `defeat`. Token là trường riêng để ràng buộc giao dịch live. Envelope ở cả ba ca có `schemaVersion=1`, `endedAtTick=500` và snapshot sau batch. K-E xác thực verdict, K-A cấp offer/claim cho normal, instance P4 lưu receipt trong bộ nhớ. K-X trên P5 dùng outcome ID để commit bền đúng một lần.

**Kết quả kiểm thiết kế:** Đối chiếu ranh giới batch/commit với source, kiểm ngưỡng và số tick của các vector. Những ca trên là expected, chưa phải trace runtime P4, device test, visual hoặc kiểm lưu trữ P5.
