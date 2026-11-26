# S2 · Một map và Chain Warden

Revision: 3 · 2026-11-22 · **DRAFT · NOT LOCKED**. SPEC-03 bổ sung binding Chain Warden ở §2 và giữ giao dịch SPEC-02 ở §3. Lát cắt đề xuất lấy từ [R01](../../REVIEW_V1.md#r01) và [R08](../../REVIEW_V1.md#r08), thuộc [DR-P2](../DR-P2_PLAN.md).

## 1. Lát cắt đề xuất

- Lượt tự chơi chuẩn dùng Hầm Ấn Vỡ nấc 1/A0, generator v3, world seed **808**, reward seed **42**, node `dr-world-808-g3` và modifier rỗng `geometry-isolation-c00`. [Probe](../evidence/DR-P2-SPEC-03/README.md) pin digest, kiểm roster/mask K-W và starter K-A ra **A1 / A5 / ô trống**, support **P9** trên Chính. Draft dùng catalog/offer thật. Ca modifier riêng tái dùng seed 808/42 với snapshot `p2-warden-d05-035` và một D05 +3,5% hợp lệ ở nấc 1. Hai ca giữ cùng tuyến phòng, dùng riêng identity và kết quả reward theo build thật của từng lượt.
- Cảnh đối chứng đề xuất **A1 Liềm quét + A5 Chấn nổ** để kiểm quét nhiều mục tiêu ở góc tường, Dash ngắt trước commit và cửa phản công Boss. **A2 Đạn xuyên + A7 Giáp hộ thân** là đối chứng đường hẹp và lựa chọn phòng thủ. Hai bộ lấy từ catalog đã duyệt, có thể pin ở ca chẩn đoán ghi rõ injected; lượt nghiệm thu xuyên map dùng luật starter/draft thật của K-A, ô Phụ 2 giữ rỗng nếu chưa được cấp/gắn. Không chỉnh catalog, stat, phân phối hoặc grant để ép starter ra bộ đối chứng.
- Đề xuất chọn **Chain Warden** làm Boss nấc 1 vì có nhận diện Q7C dùng lại được, ba hình đòn khác nhau và đủ tình huống đánh gần, đổi vị trí, né lane. Dùng bộ đòn R08, gồm Phóng móc với cue riêng. Q7C/Q8C là nguồn identity và animation tham chiếu, không lấy phase/HP/timing của arena cũ để thay bộ R08.
- P2 sở hữu binding và encounter chơi được của một Chain Warden dưới lock P2, từ HP thật tới kết quả/reward. SPEC-03 chốt phần con tối thiểu của hợp đồng K-B cho chính lát cắt từ R08/K-E, dưới dạng proposal có delta. P4 nhận K-E, tái kiểm phần giao nhau, sở hữu roster rộng/final phase và binding K-B cho các node còn lại. P5 nối settlement lưu đĩa, P6 nối shell/HUD cuối. Không có cạnh dependency từ CODE P2 sang P4/P5/P6 chưa triển khai.

## 2. Binding một Chain Warden trên room mask K-W

### 2.1. Entry và áp sát

- K-E dựng dữ liệu bằng token/identity của request còn hiệu lực ở cuối tick entry theo [S2 Encounters §3.4](DR-P2_ENCOUNTERS.md#34-draft-cửa-và-lỗi). Kiểm `bossEntry` cho Player r16, `boss` cho Warden r32, đường nối hai neo cho Player và các cụm tiếp viện §2.4 ở mask `engaged`. Pose, đường bắt buộc hoặc binding slot không hợp lệ trả lỗi entry theo S2, giữ Player phía ngoài. Khi accept, đặt Warden tại `layout.boss`, Player tại `layout.bossEntry`, hướng Boss nhìn Player, bắt đầu mô phỏng ở tick kế. Cửa chặn sweep, LOS và cast qua hai chiều. Khởi tạo HP và damage theo R09, với 2.400 HP và damage 18/24/14 ở nấc 1/A0 không modifier. Warden có một pha, không tăng tốc theo HP hoặc gây damage khi chạm thân.
- Warden đi **120 px/s** trước D03/slow, giữ bán kính thân và collider mục tiêu **32 px**. D03 cap +15% Boss, sau đó áp slow K-A (cap 20%). D05 chỉ scale bán kính Càn quét/Nện xích, cap +15% Boss. Phóng móc giữ range/bề rộng và D12 scale tốc độ đến cap +30%. D04 ngoài nấc 1. Cùng snapshot resolve stat và hình cho cue/damage, giữ nguyên thời lượng cue. Grunt tiếp viện dùng scale role và [S2 §2.1](DR-P2_ENCOUNTERS.md#21-đòn-theo-vai-trò) với HP/damage nền riêng §2.4.
- Sau gap hoặc từ entry, thử đòn đang đến lượt theo thứ tự **Càn quét → Nện xích → Phóng móc**. Warden cần khoảng tâm–tâm **2D đến bán kính quét đã scale / 3,5D / 7D** tương ứng, có LOS tới Player và lối né theo §2.3. Nếu pose hiện tại không đạt, tìm điểm ở các vòng quanh Player từ 2D, bước 0,5D đến cự ly tối đa, trên tám hướng world từ +X theo chiều kim đồng hồ. Lọc occupancy r32, LOS và lối né. Xét theo khoảng cách đến Warden, hòa lấy vòng gần rồi thứ tự hướng. Lấy điểm đầu có K-W sweep tới được hoặc `path` r32, đi bằng `move` r32. Kiểm lại lúc xin windup theo tọa độ thật, tìm lại khi Player đổi cell, mask đổi, đường bị chặn hoặc đích không còn hợp lệ (tối đa một lần tìm mỗi 6 tick chơi). Nếu chưa có pose, giữ đòn đầu hàng và tìm lại, tránh dịch chuyển tức thì, phát đòn vào góc bí hoặc đổi thứ tự. Nện và Móc dùng cùng quy tắc cho mọi nền tảng.

### 2.2. Trạng thái đòn và admission vào batch

```text
engaged → approach → windup → active → recovery → gap 24 tick
                ↑                                    │
                └─ thử pattern kế ← cue adds nếu đủ ──┘
Cuối mỗi batch: còn sống → xét mốc và lượt tiếp theo
               có terminal → đóng trận, hủy nguồn phát còn lại
```

Mỗi windup chụp tâm Boss `O`, tâm Player `P` và hướng đơn vị `O→P`, giữ vị trí Boss tới hết recovery + gap. Pha active dùng khoảng tick nửa mở `[commit, end)` cho cone/disk, `ceil(seconds × 60)` làm tròn theo đơn vị tick. Góc liên tục trong tọa độ world. Facing bốn hướng của sprite chỉ dùng hiển thị. Mỗi đòn giữ `attackId` duy nhất và có tối đa một contact tới Player, kể cả khi Dash bảo vệ hoặc Ward hấp thụ. Quy tắc hitstop/CD/HP dùng clock và resolver K-A.

| Đòn | Windup → active → recovery | Cue và contact |
| --- | --- | --- |
| Càn quét | 42 → 9 → 36 tick | Quạt 150° quanh `O→P`, bán kính 4D trước D05. Mỗi tick active, xét tâm Player trong biên đóng và point LOS từ `O`, tại fraction 1. Giữ hình đã chụp trong cả active. |
| Nện xích | 54 → 8 → 42 tick | Tâm đĩa cố định ở `P` lúc bắt đầu windup. Bán kính 2,5D trước D05. Xét tâm Player trong biên đóng và point LOS từ `P`, fraction 1. Boss xoay pose về `P` đã chụp. |
| Phóng móc | 51 → thời gian bay → 42 tick | Dọc `O→P`, một đầu móc rộng 0,8D, bán kính 0,4D, range 7D tại 6D/s trước D12. Cue thể hiện đường đi của đầu móc cắt bởi `firstWallHit` r0,4D, với biên contact tính thêm bán kính Player 0,5D. Tâm đầu móc xuất hiện ở commit, quét từ tick kế, bước cuối cắt ở range, contact Player hoặc tường. Không kéo Player. Bắt đầu recovery tại tick kết thúc hành trình. |

- Khi quét đoạn đầu móc, dùng `rayCircleFraction` với tổng bán kính 0,9D và K-W wall sweep bán kính 0,4D từ cùng điểm. Phần nhỏ của tick = fraction theo đoạn thực đi × (độ dài đoạn / độ dài một bước bay đầy đủ). Contact cần cùng zone và LOS từ tâm đầu móc tại contact đến Player. So wall tie bằng epsilon K-A, tường thắng. Nếu không có tường, contact hợp lệ ở đúng cuối range được xét trước kết thúc vì range. Sau contact đầu tiên (kể cả contact bị bảo vệ), móc dừng. Hết range đầy đủ cần 70 bước ở tốc độ nền. Renderer nhận điểm cắt và đầu móc thật, không vẽ cả lane như vùng gây damage đồng loạt.
- Dùng ranh giới commit [S2 §2.1](DR-P2_ENCOUNTERS.md#21-đòn-theo-vai-trò). Boss chết bởi contact `<1` trước commit thì hủy đòn chưa phát. Nếu Boss sống ở ranh giới, đòn đã commit vẫn được phân xử cùng nhóm fraction 1, kể cả Boss chết ở nhóm đó. Emission đang active/đã bay đủ điều kiện của tick vẫn vào cả batch. Không dùng phase/render để quyết kết quả, không đóng batch lúc vừa thấy Boss HP0. K-E áp terminal sau toàn batch.
- Cho concept và renderer, state cần `token, bossSpawnId, attackId, pattern, phase, startTick, commitTick, endTick, origin, aim, shape, head` khi áp dụng. Pose đọc tiến độ `clamp((tick − phaseStart)/(phaseEnd − phaseStart), 0, 1)` trên clock chơi. Hook active đọc quãng đường đã đi và kết thúc sớm nếu head dừng. Tường/gate cắt cả cue và xét hit từ cùng shape (`lineOfSight` cho quạt/đĩa). Q7C là baseline nhận diện; visual target do CONCEPT-02 làm.

### 2.3. Lối né trước khi phát cue

Từ vị trí Player lúc admission, kiểm tám hướng world chuẩn hóa và các chiều dài tăng từng 0,5D, tối đa `(windupTicks − 13) × 260/60` px. Dành 12 tick phản ứng và đến đích trước commit ít nhất một tick, bằng đi bộ thường, giữ nguyên Dash. Lấy điểm đầu có Player r16 sweep sạch trong zone Boss, đoạn di chuyển tránh thân Boss r32, tâm cuối cách vùng nguy hiểm ít nhất 0,25D. Tính khoảng cách với sector/đĩa đầy đủ cho hai đòn vùng, hoặc capsule đã cắt với biên Player cho Móc. Không dựa vào nút HUD, phím, trạng thái Dash hay i-frame để chứng minh tuyến. Nếu tường che hoàn toàn hướng móc trước khi có thể chạm Player, chọn pose khác. Đánh giá đường tĩnh riêng, rồi VERIFY-01 kiểm áp lực khi có adds và cue thực trên camera C2. [Sơ đồ và vector ở cửa, vách, góc](../evidence/DR-P2-SPEC-03/README.md).

### 2.4. Tiếp viện, queue và K-E → K-B

- Sau mỗi batch mà cả hai còn sống, xét `hpBefore × 100 > pct × maxHP` và `hpAfter × 100 ≤ pct × maxHP` với `pct` lần lượt **75, 50, 25**. Đánh dấu mốc khi enqueue, giữ FIFO theo thứ tự trên, ID wave `(token, bossSpawnId, pct)`. Replay batch, pause hoặc HP tăng không thêm lại. Mỗi wave đúng **5 white Grunt** có HP40/damage3 trước scale, r14, dùng speed/đòn Grunt S2, không leader/affix. Wave spawn nguyên nhóm, đợi số adds sống trở về 0 để giữ cap 5. Boss vẫn nhận sát thương trong mọi pha, kể cả khi chờ chỗ hoặc đang báo wave.
- Tọa độ `(u,v)` tính từ tâm cửa, đơn vị D. `u` theo hướng từ cửa đến neo Boss, `v` theo `gateEnds[0]→gateEnds[1]`. Đăng ký cụm tại `u ∈ {4,6,7,8,12,16,18,20}`, `v ∈ {−9,−4,0,4,9}`. Năm slot theo thứ tự tâm, `+u`, `+v`, `−u`, `−v`, mỗi bước 1D. Kiểm từng slot r14 nối được với `bossEntry` trong mask engaged. Chọn cụm có mọi slot cách Player **4–7D** và không overlap thân actor sống. Ưu tiên cụm có khoảng cách Player–slot xa nhất nhỏ nhất, hòa theo `u` rồi `v`. 7D giúp cue ở gần camera C2, chỉ dùng để chọn cụm khi mở cue.
- Scheduler xét wave ở khoảng giữa các đòn, sau recovery và gap 24 tick, trước windup kế. Nếu còn head, đủ chỗ, có cụm, và deadline cue dự kiến cho lần nở thứ hai trở đi ≥ `lastSpawnTick + 240`, khóa đúng cụm trong **36 tick**. Trận và damage từ Player/adds vẫn chạy. Tại deadline giữ cụm đã báo, kiểm lại occupancy r14, overlap, cùng token/mask và khoảng cách ≥4D tới Player sau di chuyển, rồi spawn nguyên nhóm ở cuối batch nếu cả hai còn sống. Add bắt đầu nhận hit/AI từ tick sau. Warden xét pattern kế sớm nhất ở tick sau deadline cue, kể cả cue hụt. Gán số spawn ID theo S2 khi spawn thành công, giữ thứ tự slot. Chỉ khi đó pop queue và cập nhật `lastSpawnTick`.
- Nếu thiếu chỗ hoặc không có cụm khi xét, cho Boss tiếp tục pattern. Nếu cụm khóa mất hợp lệ lúc spawn, hủy riêng cue, giữ head và `lastSpawnTick`, thử cụm hợp lệ kế với **cue mới** sau một đòn đầy đủ. Nếu chưa thể nhận đòn vì không có pose hợp lệ, thử lại cue sau tối thiểu 24 tick chơi kể từ lúc cue hụt. Cụm khác là fallback, không dời điểm xuất hiện trong cue. Một wave đang chờ hoặc đang báo chỉ được hủy vĩnh viễn khi encounter có terminal hoặc token hết hiệu lực.
- K-B nhận `identity, token, entryRequest, profileRevision, layout, maskVersion, tick` và snapshot HP/tài nguyên K-E. Gửi admission và geometry snapshot cho renderer, emission/terminal theo `attackId, spawnId, waveId, tick, fraction, zone` cho resolver/ledger. K-E là bên duy nhất cộng charge của add (4 × scalar mỗi kill hợp lệ), giữ hai thanh tiến độ, phát verdict cuối batch và điều phối checkpoint. Sau terminal, đóng queue/cue, xóa adds sống, projectile và hazard theo token với reason cleanup. Không phát kill thêm cho những đối tượng bị dọn. Kết quả defeat và clear chuyển theo §3. P4 nhận trace/hợp đồng này làm input, rồi sở hữu binding Boss rộng hơn.

## 3. Bàn giao an toàn trong một map

### 3.1. Verdict và bản chuẩn bị checkpoint

K-E nhận một verdict tại cuối batch đã xác thực theo [S2 Encounters §3](DR-P2_ENCOUNTERS.md#3-ledger-bình-và-thứ-tự-tick). Nếu Player chết, chốt defeat trước xét Boss. Nếu Boss chết hợp lệ khi Player sống trong encounter đã admission, chốt `clearId = JSON.stringify([runId,nodeId,'boss-clear'])` và giữ `identity, token, bossSpawnId, endedAtTick, playerAlive`, cùng rewards/build/tài nguyên sau batch. Mọi retry phải đúng token và clearId. Từ thời điểm đó đóng băng tiến trình combat, xóa input và dọn nguồn sát thương/adds mà không tạo kill. Trước khi checkpoint thành công, WorldSession vẫn ở `engaged` và Player nhìn thấy kết quả đang xác nhận, với HP/charge sau batch.

Từ verdict và reward state đã giữ, gọi trigger Boss của K-A một lần để lấy pending. Staging giữ cùng pending, offers và claimId qua retry. Nếu trigger lỗi, giữ verdict, báo lý do và retry trên cùng input. Trong lát cắt nấc 1, `skipped` hoặc `claimed` khi chưa có checkpoint tương ứng là lỗi state, không được công bố thắng. Checkpoint thành công gồm schema revision, token/identity, clearId, tick verdict, checkpoint rev 1, rewards pending, tài nguyên đã refill và phase `postBoss`. HP về maxHP, charge về 100, HoT/Ward/protection hết, bình sẵn, hai phụ sẵn và Dash đủ hai charge. K-A giữ build đã có đến lúc claim/edit.

### 3.2. Công bố và retry

| Trước / lệnh | Thay đổi công bố |
| --- | --- |
| Có verdict và pending Boss, chuẩn bị checkpoint rev1 | Owner dựng payload mới và chạy bước chuẩn bị bộ nhớ có thể lỗi trước khi thay state. Sau khi chuẩn bị thành công, dùng header của WorldSession để `clear` trong cùng lượt xử lý đồng bộ, rồi đổi tham chiếu sang checkpoint đã chuẩn bị, công bố refill và mở cửa sổ `postBoss` một lần. Không có callback/input xen giữa bước clear và publish. |
| Ghi checkpoint lỗi hoặc `WorldSession.clear` bị reject | Giữ nguyên snapshot đang xác nhận và staged payload. Gate vẫn `engaged`, chưa hiện pending Boss có thể chọn, chưa refill. Báo lỗi và cho Retry với cùng verdict/pending. K-E đóng băng tick ở phase này. Owner chỉ thực hiện lệnh `clear` nội bộ khi WorldSession đang cho phép, sắp thứ tự sau resume nếu pause đã vô hiệu hóa command. |
| Checkpoint rev1 đã công bố, claim hoặc edit | K-A nhận command đúng token/window/rev. Dựng state mới kèm receipt nếu claim, bỏ pending nguyên tử với build mới. Chuẩn bị checkpoint rev+1 trước khi công bố. Ghi lỗi giữ rev, pending/offers/tài nguyên đã công bố. Retry cùng lựa chọn. Claim cùng ID đã thành công trả receipt hiện có. Mỗi edit hợp lệ sau claim cập nhật checkpoint, giữ refill của rev1. |
| Retry clear lặp hoặc reset | Nếu clearId đã công bố trong session, giữ checkpoint mới nhất, không ghi đè bằng rev1. Nếu reset, thay token, dựng lại entry với seed/map và starter của lượt tái lập. Bỏ pending/receipt/terminal của instance cũ. Token cũ bị loại ngay cả khi clearId trùng. |

Người chơi có thể chỉnh build ở cửa sổ `postBoss`, kể cả gắn một phụ đã có vào ô 2. Phải claim trước khi đóng cửa sổ và xem kết quả map. Lát cắt P2 chỉ giữ checkpoint trong bộ nhớ của instance. P5 nhận verdict/rewards snapshot để mở rộng lưu bền vững và bank meta. [Ca fail/retry và same-tick defeat](../evidence/DR-P2-SPEC-02.md).

## 4. Sẵn sàng khi kiểm được

- Từ lối vào đi tuyến chính, kéo từ hai bầy, né ít nhất một đòn affix và dùng bình sau khi bị thương. Clear thực làm tăng hai thanh và chỉ phát một draft. Đi ngang nhánh phụ mà vẫn mở cửa sau khi claim draft.
- Qua ngưỡng cửa khi đầy/thiếu bình cho cùng admission. Trong phòng có ít nhất một đường né thật cho mỗi pattern ngay sát biên trong room mask; ghi tám hướng thế giới K-W đại diện cho cả map, ba mốc adds và giá trị cue khớp hit. Phải xem cảnh live, pose/telegraph đúng scale, ngắm/chạy/né được trên desktop và touch.
- Lượt xuyên tuyến đánh Boss bằng input, giết ít nhất một add để kiểm +4 charge, nhận đúng một phần thưởng an toàn. Ca tái lập bổ sung một burst qua nhiều mốc, chết đồng tick, và lần ghi checkpoint thất bại rồi retry. Trace ghi rõ ca kiểm cưỡng bức state; dùng sát thương và sự kiện thật cho lượt xuyên tuyến.
- Kết quả visual target, kiểm kỹ thuật và nghiệm thu user lưu riêng. Chưa đo gameplay hoặc FPS trong revision nháp này.
