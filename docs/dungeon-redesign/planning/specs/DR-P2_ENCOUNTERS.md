# S2 · K-E — Bầy quái, nạp bình và ranh giới encounter

Revision: 3 · 2026-11-22 · **DRAFT · NOT LOCKED**. Spec nháp của [DR-P2](../DR-P2_PLAN.md). SPEC-01 cung cấp §1–2 và phân loại Volatile, SPEC-02 bổ sung §3–5. Số nền lấy từ [R05–R10](../../REVIEW_V1.md#r05) và [Q30/Q46–Q54](../../DESIGN_CHECKLIST.md). Chi tiết mới là đề xuất cho lock P2. [Vector roster](../evidence/DR-P2-SPEC-01/README.md) · [Kiểm thứ tự tick và checkpoint](../evidence/DR-P2-SPEC-02.md).

## 1. Roster và danh tính

- [K-W rev2](../locks/DR-P1_LOCK_R2.json) là nguồn duy nhất của `packAnchors`, home/cluster, collider, vai trò, độ hiếm và hai mẫu số. Spawn ID là số nguyên dương tăng theo thứ tự ASCII `memberId` của roster. Dành dãy kế tiếp cho Boss/adds theo thứ tự tạo, gắn mọi ID với session. Mỗi member giữ điểm spawn gốc và home của bầy. Khởi tạo từ roster đóng băng, kiểm ID trùng, datum thiếu và occupancy sai trước khi công bố session combat. Affix/HP/state sống nằm bên K-E. Giữ 45–70 bầy, placement và RNG của K-W.
- Hệ số HP/damage nền theo thứ tự white escort **1/1**, white leader **3/1,3**, blue leader **7/1,6**, amber leader **15/2**, blue escort **2,5/1,2**. Collider runtime theo K-W, leader **20/22/26 px**, escort **14 px** hoặc **22 px** với Bulwark. Volatile chỉ là hộ tống. Dùng công thức R09 với hai bảng nấc/Ascension, D01 tối đa +75% HP và D02 tối đa +40% damage. Giữ số lẻ đến resolver. D03 tối đa +25% speed quái thường. Các cap là trên bucket node, sau đó mới áp modifier speed affix và slow. Boss/adds giữ profile riêng tại Slice.
- **Candidate RNG:** lấy `hashSeed('dr-p2-affix-v1|' + JSON.stringify([worldSpecVersion, generatorVersion, mapSeed, nodeId, depth, ascension, modifierSnapshotId, packId]))` rồi dùng `WorldRandom.integer` mỗi lần rút. Pool thứ tự cố định `swift, rally, directionalGuard, spines, delayedMarks, snareLine`. White 0 draw. Blue rút 1. Amber rút 1 rồi rút từ pool loại ID đầu và loại cả nhóm active nếu draw đầu là active. Bầy amber có hộ tống blue rút thêm 1 từ `escortSpeed, escortGuard` dùng chung. Tính một lần khi khởi tạo, cùng identity/pack tái tạo cùng kết quả, không chạm stream roster/placement/offers.

## 2. AI, navigation và cue đòn

| State | Điều kiện và hành vi |
| --- | --- |
| Dormant / alert | Đo tâm–tâm ở cùng zone. Một member sống cách Player ≤7D và có LOS, hoặc bầy nhận hit hợp lệ của Player, đánh thức cả bầy. Đọc alert trực tiếp theo thứ tự pack ID rồi spawn ID. Bầy mới nhận alert trực tiếp chỉ phát một lượt lan trong tick đó. Lan đến bầy có cặp member sống cách ≤3D và có LOS, đo từ member đã phát hiện/nhận hit. Bầy chỉ nhận alert lan sẽ không tiếp tục chuyển tiếp. Hit thức dậy có hiệu lực AI từ tick kế. Actor dormant vẫn nhận hit tay hợp lệ. Auto K-A chỉ xét actor active đúng zone. |
| Chase / wait | Một vùng giao tranh trong lát cắt một Player là các bầy đang nhắm cùng Player trong cùng zone. Các bầy kéo về từ hai lối dùng chung ngân sách **6 melee / 4 ranged / 2 special** ngay từ lúc xin windup. Xét sau cập nhật vị trí và trước cue, giữ slot từ lúc bắt đầu đến commit/hủy. Ưu tiên tick đầu liên tục đủ điều kiện, rồi spawn ID tăng. Nếu mất range/LOS trước admission thì mất lượt cũ. Mỗi actor chỉ giữ một yêu cầu, ưu tiên active nếu sẵn sàng, đủ hình học và có slot special, sau đó mới thử đòn role. Actor chờ vẫn di chuyển, không phát cue. Commit/hủy trả slot cho lượt admission kế. |
| Windup / recovery | Dừng tịnh tiến tự chủ và khóa pose/hướng gameplay lúc nhận đòn. Slow chỉ đổi tốc độ di chuyển. Hình báo và hit dùng chung input hình học và mask hiện hành. Mất LOS sau khi nhận đòn để tường/mask chặn hit tại contact, không đổi điểm ngắm. Kết thúc windup ở deadline, hoặc hủy nếu chết trước đó hay token/zone hết hợp lệ. Commit giữ lịch đã phát. Recovery bắt đầu từ tick commit. |
| Return / dead | Member cách home bầy **>18D** và đủ **180 tick chơi liên tiếp** vắng tương tác thì trả về điểm spawn đã đóng băng. Tương tác là nhìn thấy Player trong 7D, nhận hit hợp lệ của Player hoặc hit Player thành công. Tại deadline ưu tiên hoàn tất cue đã nhận rồi mới return khi rời recovery. Return xóa yêu cầu chưa nhận, giữ HP/affix/ID và deadline cũ. Đến spawn trong 1 world px thì dormant. Phát hiện/hit trực tiếp có thể đánh thức lại. Chết là terminal. Quay về/cull không hồi HP, cấp charge hoặc tạo respawn. |

**Đi đường.** Dùng `WorldQueries.canOccupy / lineOfSight / sweepDisc / move / path` với radius thật và zone. Melee theo đường tới khoảng cách tấn công. Archer khi ngoài cự ly hoặc khuất LOS tìm điểm ở 5D quanh Player trên tám hướng bắt đầu từ +X theo chiều kim đồng hồ, giữ điểm có occupancy, LOS và đường ngắn nhất, hòa dùng thứ tự hướng. Nếu không có điểm hợp lệ thì theo hướng tiếp cận Player bằng đường K-W. Khi sát dưới 3D, ưu tiên các điểm trên để lùi. Khi đã ở 3–7D và có LOS, giữ vị trí đủ để xin đánh. Dùng điểm Player làm fallback chỉ khi có occupancy theo radius actor. Khi không có đường, giữ vị trí hợp lệ và thử lại khi đích đổi cell hoặc mask đổi. Cache theo cell đích/radius/zone/maskVersion, kiểm đoạn đi kế tiếp trước khi dùng. Return tìm đường đến spawn cũ bằng cùng API. Nếu điểm spawn tạm không đến được, giữ chỗ hợp lệ và tìm lại khi mask hoặc vị trí đổi. Không teleport để hoàn tất return.

**Tách thân.** Trong chase/wait/return, trộn hướng đường đi với lực tách theo mức overlap từ các actor sống lân cận. Tổng hiệu chỉnh giới hạn bằng nửa tốc độ bước, sau đó giới hạn tổng delta tại tốc độ actor. Nếu tâm trùng, actor ID thấp nhường về +X, ID cao về −X. Dùng mẫu vị trí đầu lượt và sweep/move, thử hướng gốc khi phần tách bị tường chặn. Actor không gây damage khi chạm thân. Camera/cull chỉ thay lượng trình bày hoặc bỏ công việc không ảnh hưởng kết quả. CODE-02 cần trace ngoài camera, góc hẹp, đường vòng, chỗ né và invalidation khi cửa đổi mask.

### 2.1. Đòn theo vai trò

Đơn vị **D = 32 world px**, clock K-A 60 Hz. HP/damage/speed dưới đây ở nấc 1/A0 trước rarity/mod. Windup, recovery và chu kỳ lấy R07. Các góc, bán kính đạn và điểm chụp sau đây là candidate. Tick deadline tính theo elapsed thời gian simulation, tạm dừng đóng băng.

| Role · HP/damage/speed | Slot · windup/recovery/chu kỳ (tick) | Admission và vùng contact |
| --- | --- | --- |
| Grunt · 60/5/100 px/s | Melee · 26/14/51 | Player ≤1,8D và có LOS. Cone bán kính 1,8D, góc toàn phần 90°. |
| Archer · 45/6/90 px/s | Ranged · 39/21/84 | Player ≤7D và có LOS. Đạn thẳng 7D, tốc độ 7D/s, radius 0,1D. Từ một viên thêm D04 (tối đa +2), dàn đều trong quạt ±12° nếu nhiều viên, một lần hit/volley/Player. |
| Volatile · 45/10/110 px/s | Special · 51/—/— | Player ≤2D và có LOS. Đĩa bán kính 2D chặn theo LOS, nổ và tự hủy tại commit dù Player đã rời hình. |
| Bulwark · 140/9/70 px/s | Melee · 45/45/96 | Player ≤2,8D và có LOS. Cone bán kính 2,8D, góc toàn phần 100°. Guard trước mặt góc 100°, giảm 50%, tắt guard role trong windup/recovery. |

Chụp origin từ tâm actor, hướng đến tâm Player tại admission. Tâm trùng dùng hướng actor đang nhìn. Cue dùng shape đã chụp, renderer đọc `actorId, attackId, startTick, commitTick, origin, direction, shape, phase`. Đĩa/cone/lane xét tâm Player như K-A, projectile quét với collider. Tường thắng khi hòa contact. Giữ post-hit protection và Dash của Player theo R09/K-A, cùng batch với hit của Player. Khởi phát viên đạn ở tick N, quét từ tick N+1.

**Modifier hình học R05.** Candidate áp D05 tối đa +25% vào bán kính cone/đĩa, gồm cự ly admission lấy theo bán kính của đòn role. Với lane, nhân bề rộng và giữ chiều dài 4D. D12 tối đa +30% vào tốc độ viên đạn, giữ range, collider và cue deadline. Chụp cùng giá trị đã scale cho cue và contact. Ở biên cap, đĩa Volatile 2D thành 2,5D, dây rộng 0,6D thành 0,75D và đạn 7D/s thành 9,1D/s.

**Candidate ranh giới commit.** Một batch K-A có một điểm kiểm tra deadline giữa các contact có fraction <1 và nhóm fraction =1. Trước ranh giới này, hit kết liễu hủy cue tới hạn. Tại ranh giới, actor còn sống commit. Volatile chốt `selfDetonated`, đặt HP về 0 và phát đĩa đã cam kết; hit fraction =1 cùng tick không thể đổi nó thành Player kill. Đòn đã cam kết của các role khác vẫn resolve nếu chủ đòn chết ở fraction =1. Thứ tự contact K-A trong mỗi nhóm, wall tie, chain sau hit cha và số thứ tự emission vẫn áp dụng. Resolver hiện tạo emission trước khi đi qua toàn bộ contact. CODE-03 cần thêm điểm kiểm tra này trong cùng batch và hồi quy K-A, tránh gọi resolver hai lần cho cùng tick. Terminal xét sau toàn batch theo §3.3.

### 2.2. Sáu affix và hai passive hộ tống

| ID · baseline R07 | Quy tắc candidate |
| --- | --- |
| `swift` · +20% speed leader | Chỉ di chuyển. |
| `rally` · +15% speed đồng minh ≤5D | Đo tâm–tâm, cùng zone có LOS, leader sống, không tự buff. Nhiều nguồn cùng loại lấy một giá trị. |
| `directionalGuard` · 90°, 35%, bật 2s / tắt 3s | Pha từ tick chơi của node, bắt đầu bật: `tick % 300 < 120`. Hướng theo facing trước contact, dùng mức cao nhất giữa các guard hợp lệ. Guard role Bulwark vẫn tắt đúng windup/recovery, guard affix theo chu kỳ riêng. |
| `spines` · bốn đạn, 50% damage/viên | Cue 48 tick, CD 300 tick từ commit. Dùng điều kiện 7D/LOS, projectile speed/range/radius của Archer, quạt đều từ −24° đến +24° quanh hướng chụp, thêm D04 nếu có, một hit/volley. Damage dựa trên damage đã scale của leader trước defense. |
| `delayedMarks` · ba đĩa 1D, 50% damage/dấu | Cue 60 tick, CD 300 tick. Chụp điểm Player ≤7D có LOS. Ba tâm là điểm chụp và ±1,25D theo phương vuông góc hướng ngắm. Chỉ nhận cast nếu cả ba tâm hợp lệ trong mask, cùng zone và có LOS từ leader. Các dấu cùng nổ tại deadline, mỗi dấu thử hit một lần, LOS từ tâm dấu. |
| `snareLine` · lane 4D × 0,6D, slow 20% trong 1,5s | Cue 48 tick, CD 300 tick. Xin đòn khi Player ≤4D có LOS. Chụp origin/hướng và cắt lane bởi tường từ origin. Lane hiệu lực 60 tick từ commit (N đến N+59), lần tiếp xúc hợp lệ đầu tiên áp slow 90 tick. Không damage, không chặn Dash. |
| `escortSpeed` / `escortGuard` · +15% speed hoặc giảm 20% damage | Cùng passive cho các blue escort của bầy, sống cùng zone với leader. Speed cùng mức với Rally lấy một lần. Guard hộ tống áp mọi hướng, dùng mức cao nhất với guard hướng hợp lệ. Leader chết thì aura dừng ngay cho lần tính speed/defense kế tiếp, kể cả contact sau trong cùng batch. |

Ba active cùng slot special, dùng một pose windup riêng mỗi lần, sau đòn tức thời có thể xin đòn tiếp từ tick sau nếu luật role/CD cho phép. Geometry phải hợp lệ trước admission. Sau commit giữ đạn/lane đã phát đến hạn hoặc theo quy tắc cách ly khi gate đổi zone. Speed sau node nhân với `1 + swift + max(rally, escortSpeed)` rồi nhận slow hợp lệ lớn nhất. Guard lấy mức cao nhất, không cộng dồn lượng giảm. Hit có direction từ điểm phát/tiếp xúc của K-A. Slow dây chỉ ảnh hưởng tốc độ đi bộ, không đổi Dash, nhịp cast hay protection. D04 không tăng số dấu nổ hoặc lane.

## 3. Ledger, bình và thứ tự tick

### 3.1. Nguồn ghi và phân loại terminal

Owner K-E của một map giữ `runId, identity, token, lastBatchTick, phase`, registry spawn và các bản ghi terminal đã nhận. Runtime giữ một nguồn HP Player trong actor của resolver. K-E áp heal lên actor đó trước damage batch, resolver ghi damage, settlement thay tài nguyên ở đúng giao dịch §4/Slice §3. HUD chỉ đọc bản đã công bố. Registry giữ `spawnId, kind, zone, memberId/role/rarity, killWeight, eliteUnits` từ K-W hoặc K-B. Event từ resolver đã xác định `target, owner, source, killId`; dấu tự nổ đến từ bước commit §2.1. Mọi terminal có token và tick của batch.

| Nguồn terminal | Thay đổi nếu Player sống ở cuối batch |
| --- | --- |
| Player kết liễu member K-W, kể cả đòn trực tiếp, chain, echo, trụ thuộc Player | Cộng kill-weight và elite units theo registry. Cộng charge 4/8/20 theo rarity × scalar K-A. |
| Volatile roster tự nổ tại commit hợp lệ | Cộng kill-weight và elite units theo registry. White 1/0, blue escort 3/1. Charge 0, không tạo kill event K-A hay kill credit. |
| Player kết liễu add K-B | Cộng charge 4 × scalar cho adds white trong lát cắt. Hai thanh tiến độ giữ nguyên. |
| Boss kết liễu hợp lệ | Chuyển cờ xét thắng sau cả batch. Charge và hai thanh giữ nguyên từ sự kiện Boss. |
| Cleanup, cull, leash, mất zone hoặc event sai loại/owner | Không là terminal hợp lệ để phát tiến độ hoặc tài nguyên. |

- Kiểm identity/token, tick phải là bước gameplay kế và map còn nhận batch. Replay tick cũ là no-op. Batch sai phiên hoặc thiếu tick được loại trước khi áp ledger, không tự nhảy clock. Producer không truyền đủ batch hợp lệ thì ngừng công bố bước mới và báo lỗi nội bộ. Claim/draft có sequence riêng từ WorldSession command header, không dùng số tick thay sequence.
- Kiểm target/zone/kind bằng registry của bước hiện tại. Một terminal hợp lệ cho mỗi `(token, spawnId)`, kể cả hai source phát lại ID hoặc báo vừa kill vừa tự nổ. Dùng kết quả đã phân xử của resolver/commit, không chọn theo thứ tự đến của event. Từ chối stale token trước khi tra ID. Registry và ledger mới khi replay map. Không lấy rarity, giá trị charge hay tổng clear từ UI.
- `killed*100 >= 75*totalKill` và `earnedElite*100 >= 45*totalElite`, giữ số nguyên và mẫu số cố định. `killed` là kill-weight đã clear, `earnedElite` là elite units đã clear. Đi hết tuyến chính và xử lý terminal hợp lệ cho cả bầy thì tử số bằng `mainKill/mainElite` của K-W, kể cả Volatile tự nổ. User mở draft khi muốn. Điều kiện nhận cửa cần draft phát sinh đã được giải quyết.

### 3.2. Bình

- Baseline F/touch theo [K-A Actions](DR-P3_ACTIONS.md). Một press edge hợp lệ tạo tối đa một yêu cầu mỗi tick. Giữ nút, key repeat và nhả không uống thêm. Pointer cancel trước khi lấy mẫu bỏ edge. Blur/pause/map/draft xóa held và preview, resume cần fresh press. Không có hàng đợi uống. Yêu cầu bình độc lập với main, Ward và Dash.
- State gameplay gồm `charge` từ 0 đến 100, `reuseReadyTick` và `hot` hoặc null. Vào lượt đầu đầy HP/charge, sẵn bình. Kiểm theo thứ tự sai phiên/không playing/đã chết → đầy HP → reuse chưa đủ → charge dưới 40. Từ chối không đổi charge, deadline hoặc HoT. Khi hợp lệ tại N, trừ 40, đặt `reuseReadyTick=N+30`, dùng `flaskHeal` K-A cho cả phần tức thời và phần dần. Hiệu lực bình trong 0,70–1,25, nạp charge trong 0,65–1,50. Tính bằng scalar đã resolve của node. Dùng số lẻ suốt mô phỏng, chỉ làm tròn khi hiển thị. Nạp có cap, bỏ overflow.
- Heal tức thời `0,35 × maxHP × flaskHeal`, clamp tại maxHP. Thay và hủy phần HoT cũ **trước** lần heal dần của tick đó. Nếu heal tức thời đạt full thì HoT mới bằng null, kể cả bị đánh ngay sau đó. Nếu còn thiếu HP, lưu tổng `0,20 × maxHP × flaskHeal` và deadline, chia đều vào 240 tick chơi từ N+1 đến N+240, gồm bước cuối. Mỗi bước chỉ cộng phần đến hạn tính từ số tick, clamp tại maxHP và dọn HoT ngay khi full hoặc hết lịch. Hit không ngắt HoT còn hiệu lực. Chết dọn HoT và khóa bình. Pause không chạy HoT/reuse và không bù theo thời gian thật.

### 3.3. Thứ tự xử lý và công bố

| Pha | Hợp đồng |
| --- | --- |
| 1 · Đầu tick | Xác thực đang playing, sống, token và input mới. Nhận bình trên HP/charge đầu bước. Uống hợp lệ thay HoT, hoặc áp phần HoT tới hạn nếu không uống. Charge từ damage batch chưa có ở pha này. |
| 2 · K-A actions | Giữ phân xử Dash thắng phụ/main. Bình đã áp độc lập. Ward đến commit theo K-A được resolver đưa vào batch trước contact. Dash protection/chặn hit có ưu tiên trước Ward, sau đó Ward hấp thụ rồi phần dư trừ HP. Dùng protection và deadline K-A/R09, không sinh i-frame từ bình. |
| 3 · Di chuyển và damage | K-W sweep. Nếu cửa đã mở và có bước qua hợp lệ, giữ request và vị trí hợp lệ phía ngoài trước mặt phẳng cửa đến pha 5. Actor và điểm phát chiêu vẫn ở zone dungeon trong bước này. Xử lý toàn bộ batch K-A cùng các terminal sau contact. |
| 4 · Kết quả cuối batch | Player chết → defeat, giữ kết quả hit cho chẩn đoán, khóa combat, bỏ entry đang xét và không công bố charge/tiến độ mới, draft hoặc clear. Nếu sống, áp ledger/cap charge đúng một lần. Với Boss chết hợp lệ, chốt outcome và chuyển settlement. Với dungeon, tính mốc giữa map trên snapshot sau ledger. |
| 5 · Draft, cửa và HUD | Khi tới 45%, gọi trigger K-A với reward state hiện hành nếu mid chưa phát. Sau khi chọn kết quả trigger, đồng bộ progress vào WorldSession rồi xét request qua cửa từ pha 3. Công bố một snapshot nhất quán cho HUD. Charge mới dùng được từ bước gameplay kế. |

### 3.4. Draft, cửa và lỗi

| Điều kiện | Kết quả |
| --- | --- |
| Cùng tick đạt hai mốc, hoặc đang có mid pending khi đạt 75% | Nếu trigger trả `pending`, đóng băng offers/claimId rồi gửi progress với `draftPending=true` trước khi xét entry. Cơ hội qua cửa trong tick đó hết hiệu lực. Pending chưa mở panel có combat tiếp. Mở panel mới pause. Đóng khi chưa chọn giữ pending và offers. |
| K-A trả `claimed` hoặc claim mid hợp lệ | Giữ receipt K-A. Một lần commit tăng rev và bỏ pending. Nếu còn panel, giữ freeze. Khi trở lại playing mới sync `draftPending=false` qua WorldSession, xác định cửa bằng ngưỡng 75%. Player vẫn cần đi qua cửa bằng bước mới. |
| K-A trigger mid trả `empty-pool`, lỗi dữ liệu hoặc lỗi `other-pending` | Ledger, HP và charge cuối batch giữ giá trị thật. Đặt trạng thái mid lỗi, projection `draftPending=true` làm điều kiện giữ cửa. UI hiện lỗi và Retry, không hiện offer giả. Không tự retry trong mỗi tick. Retry dùng cùng run/node/catalog, seed và build rev tại lần phát hiện mốc. Nếu conflict đã được xác nhận và giải quyết theo K-A thì thử lại từ state hợp lệ. Lỗi dữ liệu còn nguyên trả cùng lỗi, map cho thoát/reset theo luồng hiện hành. Pool ít nhưng không rỗng hiện đúng số. |
| Claim sai token/window/rev/ID hoặc trùng | K-A giữ state khi reject. Cùng claim và selectedId đã chốt trả receipt cũ, lựa chọn khác trả lỗi. Edit/claim áp tuần tự trên snapshot đã công bố. Lỗi không mở cửa hoặc trừ nhầm tài nguyên. |
| Đề nghị qua cửa | Chỉ `approach` với bước sweep hợp lệ khi cửa đã mở. Ở cuối batch, xác nhận cùng token, request còn mới, sống, threshold đạt, chưa có blocker và K-B đã dựng được encounter từ room binding. Nếu reject, Player ở vị trí hợp lệ phía ngoài, cửa không chuyển `engaged`. Khi request đã bị tiêu/hủy, đi lùi quá 1D phía dungeon để `approach` arm lại. Pause/reset hủy request. |
| Entry thành công | `resolveEntry` chuyển `engaged`, cập nhật mask và đặt Player ở `bossEntry` trong cùng giao dịch cuối tick, Boss chạy từ tick kế. Dọn tấn công còn ở dungeon, mục tiêu/preview cũ và hủy windup chưa commit nhắm vào vùng dungeon, giữ CD theo K-A. Mang sang HP, maxHP, charge, reuse, HoT, Ward gắn Player, Dash/CD và protection đang còn. Không hồi ở cửa. |

Nếu `WorldSession.progress` reject snapshot do token/sequence/tổng sai, hủy request, dừng bước đang công bố và báo lỗi. Không thay mẫu số hoặc giả unlock. Pause chặn `progress` như K-W. Sau claim mid trong panel, lần resume gửi snapshot trước bước move đầu tiên. Chính sách rearm và mask giữ API K-W. Game loop P2 giữ crossing đến cuối batch để hit chết hoặc draft đến hạn cùng tick có thể chặn entry.

## 4. Cửa và hợp đồng downstream

| Ranh giới | Input và output |
| --- | --- |
| WorldSession / K-W | K-E chiếu `{totalKill,totalElite,killed,earnedElite,alive,draftPending}` qua sequence mới. Gate và mask đọc từ K-W. Chuyển động cửa theo rev2. Vị trí/mask có hiệu lực đồng thời tại entry §3.4. |
| K-B / P4 | Nhận `identity, token, entryRequest, room mask/anchor, tick, revision` và trạng thái tài nguyên. Gửi emissions, actor/add lifecycle vào cùng clock/batch. Verdict dựa trên HP Player/Boss cuối batch và encounter binding hợp lệ. [Spec lát cắt](DR-P2_SLICE.md) giữ quota/cue/queue chi tiết. |
| K-X / P5 | Nhận `runId, identity, token, outcome, tick, playerAlive, clearId` và rewards/resources snapshot. P2 staging checkpoint trong bộ nhớ theo [Slice §3](DR-P2_SLICE.md#3-bàn-giao-an-toàn-trong-một-map). P5 sở hữu giao dịch bền vững, restore, bank meta và recovery giữa node. |
| K-U / P6 | Đọc snapshot `tick/phase, HP/maxHP, charge/reuse/HoT, kill/elite, draftStatus, gate, outcome, error`. Charge/reuse/HoT đều từ simulation, panel qua state K-A. P6 sở hữu shell/audio/tutorial. |

**Key i18n dự kiến cho P2.** Tái dùng `dungeonFlask`, `p3GateMeter`, `p3OpenReward` và các key claim P3. Các lý do gameplay mới dùng key ở cả hai dictionary khi triển khai. Bad token, pause hoặc dead discards không bật feedback bình lặp.

| Lý do | Key · vi / en |
| --- | --- |
| Full / thiếu charge / reuse | `p2FlaskFull` · Máu đã đầy / Health is full. `p2FlaskChargeLow` · Chưa đủ điểm nạp bình / Not enough flask charge. `p2FlaskReusing` · Bình đang hồi / Flask is on cooldown. |
| Trigger lỗi / entry lỗi hợp lệ / checkpoint lỗi | `p2DraftRetry` · Chưa mở được thưởng. Thử lại. / Couldn’t prepare the reward. Try again. `p2EntryRejected` · Chưa vào được phòng Boss. Lùi lại rồi tiến qua cửa. / Couldn’t enter the boss room. Step back and cross again. `p2CheckpointRetry` · Chưa xác nhận được kết quả. Thử lại. / Couldn’t confirm the result. Try again. |

## 5. Ca kiểm trên giấy

| ID | Precondition → expected |
| --- | --- |
| E01 | Seed lại từ cùng identity → anchors, role, rarity, affix IDs giống nhau; thay orientation/viewport không đổi roster/draw. Cảnh hai bầy thông và bầy thứ ba khuất tường → trace chỉ bầy hợp lệ nhận alert. |
| E02 | Nhiều actor cùng xin windup ở cùng vùng → 6/4/2 cue tối đa, bên chờ vẫn di chuyển. Giết leader → bỏ aura ngay, escort còn HP/có thể đánh. Kéo bầy, đi đủ điều kiện leash rồi quay lại → HP không phục hồi, không có kill trùng. |
| E03 | Cùng tick tới đúng 75% và 45% thì có một pending, cửa giữ khóa. Retry trigger lỗi giữ cùng offers khi phục hồi. Claim rồi resume mới mở cửa khi đủ ngưỡng. |
| E04 | HP20/100, charge100 ở tick N → HP55, charge60. Sau 60 tick chơi nhận 5 HP từ HoT, pause giữ nguyên. N+29 không uống được, N+30 đủ điều kiện thay HoT. Nếu heal đạt full trước hit cùng batch, phần HoT còn lại hết hiệu lực. |
| E05 | 3 white Player kill, net gain modifier 0,96 → 11,52 charge. White Volatile commit thêm 1 kill-weight, blue escort Volatile thêm 3 kill-weight và 1 elite unit, charge giữ 11,52. Replay cùng ID hoặc stale token giữ nguyên tất cả. [Vector K-W](../evidence/DR-P2-SPEC-01/README.md). |
| E06 | Request hợp lệ khi projectile ngoài đang bay chỉ commit sau terminal/draft arbitration. Cùng tick Boss và Player chết → defeat. Fail→retry checkpoint giữ verdict và payload, refill/receipt publish một lần. |

[Bảng trước/sau và kiểm API hiện hành](../evidence/DR-P2-SPEC-02.md) mở rộng E03–E06 và phân biệt kết quả thực thi với expected P2.
