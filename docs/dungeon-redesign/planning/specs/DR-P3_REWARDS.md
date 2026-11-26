# S3 Rewards — Giao dịch build và khôi phục thưởng

DR-P3-SPEC-03 · revision 1 · 2026-11-19 · **PROPOSED · chờ khóa DR-P3**.

[R03](../../REVIEW_V1.md#r03), [R04](../../REVIEW_V1.md#r04) và [R10](../../REVIEW_V1.md#r10) là baseline V1 đã duyệt ngày 2026-11-14. Người chơi nhận starter ngẫu nhiên, chọn một thưởng mỗi mốc, sở hữu từng bản support và đầu tư cấp vào ô. Ba cửa sổ chỉnh build, nhịp thưởng và ranh giới reload theo Q28–30/Q36/Q57–60. Các field, thuật toán lấy mẫu, thứ tự commit và ca kiểm dưới đây là đề xuất rev1. Chúng dùng chung cho touch và keyboard/mouse.

## 1. Payload giữa P3 và expedition

| Record | Trường và ý nghĩa |
| --- | --- |
| Run | `schemaVersion=1, runId, rewardSeed:uint32, catalog`. Catalog là hai danh sách ID active/support đã mở tại đầu lượt. Catalog đầu có A1/A2/A5/A7 và P4/P7/P8/P9. Catalog đủ có A1–A8 và P1–P9. P5 cấp identity, seed và snapshot, giữ nguyên qua reload. Unlock mua sau chỉ đổi catalog lượt sau |
| Entry | `runId, nodeId, depth, worldSeed, ascension, nodeMods, build, resources`. P5 chốt node và các tổng mod có dấu sau cap R05, kèm ID và giá trị mod của node. P3 chỉ đọc khi resolve stat. Entry là bản sao sau khi xác nhận node, áp tổng mod đúng một lần và giữ tỷ lệ HP theo [Resolution W04](DR-P3_RESOLUTION.md). Load lại dùng số đã lưu. P5 còn giữ tree, route và phần meta của mình |
| Build | `buildRev, ownedActives[], copies[{copyId,supportId,location}], slots[{slotId,activeId,level}], shards`. Ba slot cố định main/sub1/sub2, level nguyên 1–5, mảnh nguyên ≥0. Location duy nhất là túi hoặc cặp (slotId, socketIndex) theo trần 3/2/2. Ô ghi activeId thuộc ownedActives hoặc rỗng. Mỗi ID active xuất hiện tối đa một lần trên người. Túi active dự phòng suy ra từ tập sở hữu trừ active đang mang |
| Resources | HP/maxHP, charge bình có phần thập phân, charge và thời gian hồi Dash, cadence main và CD còn lại từng ô phụ tính theo clock simulation. Entry ở biên an toàn có danh sách combat effect rỗng. Trong node, instance/HoT đang sống và deadline nằm ở simulation. Panel chỉ đọc snapshot ở tick dừng |
| Pending | `{runId,nodeId,depth,kind,claimId,offers[]}`. Kind là mid hoặc boss. ClaimId là bộ (runId,nodeId,kind) theo giá trị, duy nhất trong lượt. Offers lưu đúng thứ tự các ID A/P. Điểm tiến độ do P2 báo, Boss clear có Player sống do P4 xác nhận sau batch. Mỗi nguồn phát tối đa một mốc mỗi node |
| Claim | `{claimId,selectedId,resultBuildRev}` cùng build sau nhận. ID bản support mới là cặp (claimId,selectedId), starter dùng nguồn riêng (runId,starter). Receipt mid chỉ thuộc lần chơi node hiện tại cho tới khi Boss clear. P5 chốt receipt Boss cùng build và trạng thái tree. P6 đọc offers/receipt, tài nguyên và lý do từ chối từ state thật |

Mỗi lần load entry/tạo session cấp token thao tác mới. Lệnh từ panel mang token, runId, nodeId (rỗng ở chuẩn bị), cửa sổ hiện hành và expectedBuildRev. ID thưởng ổn định qua reload độc lập với token dùng để loại thao tác cũ. P5 sở hữu lưu đĩa, reset profile và giao dịch meta. Fixture P3 có thể cấp entry/clear giả lập và kiểm round-trip các payload trên.

## 2. Giao dịch chỉnh build

Mở chỉnh ở chuẩn bị đầu lượt, panel draft giữa map khi người chơi mở, hoặc sau Boss trước node kế. Chỉ có thông báo pending, đứng ở cửa Boss hay pause thường đều chưa cấp quyền chỉnh. Khi mở draft, dừng toàn bộ clock theo [S3 Actions](DR-P3_ACTIONS.md). Sau khi chọn, người chơi có thể chỉnh tiếp trong cùng cửa sổ rồi đóng. Xóa input giữ, buffer và pointer cũ khi rời panel.

Mỗi command được xử lý tuần tự. Kiểm token/identity và cửa sổ, đối chiếu revision, kiểm toàn bộ điều kiện trên bản trước, lập toàn bộ delta, rồi publish một build mới với rev +1. Reject trả mã lý do và snapshot hiện hành. Hai command dựa cùng revision chỉ có tối đa một thay đổi. Khi lưu ở checkpoint, chỉ publish sau commit của P5. Retry với revision cũ không tiêu mảnh, cấp hay copy lần hai.

| Command | Kiểm và thay đổi nguyên tử |
| --- | --- |
| Equip active | Kiểm sở hữu, đúng loại main/phụ và đúng ô. Active cũ vẫn thuộc túi. Giữ các socket hợp active mới ở đúng ô, trả các copy không hợp về túi. Nếu đích chọn active đang nằm ở ô phụ kia, hoán đổi hai active và kiểm lại socket của cả hai ô trên cùng bản trước. Chọn lại active hiện tại là no-op. Cấp và CD thuộc từng ô vật lý |
| Move copy | Chỉ định copyId, vị trí nguồn dự kiến và đích. Kiểm bản còn ở nguồn, đích là túi hoặc socket tồn tại/còn trống của ô có active hợp theo [ma trận R02](DR-P3_RESOLUTION.md), và mỗi loại tối đa một bản/active sau di chuyển. Đích trùng nguồn là no-op. Đích bị chiếm trả occupied, người chơi có thể tháo bản cũ trước. Tháo/chuyển miễn phí |
| Upgrade | Chọn đúng một ô có active và level <5. Trừ lần lượt 2/4/6/8 mảnh cho một bước cấp, tăng đúng một cấp. Level trần, thiếu mảnh hoặc ô trống giữ state cũ |
| Salvage | Chỉ copy support đang ở túi mới hợp lệ. Xóa đúng copy và cộng 2 mảnh. Active, bản đang gắn hoặc ID đã xóa đều bị từ chối |

No-op giữ cả revision. Các lỗi phân biệt sai session/cửa sổ, stale revision, sai ownership/vị trí, sai vai trò, incompatible, duplicate type, occupied, insufficient shards, max level và empty slot. Panel dùng key i18n vi/en khi triển khai.

Đổi/nâng giữ HP, charge, nhịp main, CD còn lại từng ô và deadline. Cast sau dùng build mới. Effect đã phát giữ owner/stat/thời hạn lúc commit. Đề xuất windup đã nhận trước pause giữ binding cast tại lúc nhận, rồi kiểm điều kiện điểm/LOS và CD như Actions khi phát. Nếu chính active của ô đã bị thay trong panel thì hủy windup chưa commit ở ô đó, chưa tính CD. Equip không phát cast. Chỉ settlement Boss của P5 mới refill HP/charge, clear effect và đưa hai phụ/Dash về sẵn sàng theo R10.

### Ledger chỉnh build dự kiến

Các hàng độc lập, trừ chuỗi mũi tên trong cùng hàng. CD ghi bằng số tick còn lại.

| Cửa sổ và trước | Lệnh | Sau |
| --- | --- | --- |
| Chuẩn bị · main A1 Lv1 gắn c1:P4, c2:P4 trong túi, 0 mảnh | Thử salvage c1, salvage c2, gửi lại, nâng main | c1 còn gắn, c2 chỉ cho 2 mảnh một lần, main Lv2 và còn 0. Nâng sub2 trống bị từ chối |
| Draft mở · sub1 A5 Lv3/CD120 gắn c3:P4, sub2 A7 Lv1/CD35 gắn c4:P9, HP41/100, bình 7,5, shield A7 còn 40 tick | Hoán đổi hai phụ rồi đóng panel | sub1 A7 Lv3/CD120, c3 về túi. Sub2 A5 Lv1/CD35, c4 còn gắn. HP41, bình 7,5, shield giữ capacity cũ và còn 40 tick tới khi clock chạy lại |
| Sau Boss · main A1 gắn c5:P9, sub1 A5 gắn c6:P9, socket kế trống | Chuyển c5 sang sub1, tháo c6 rồi chuyển c5 | Lần đầu reject duplicate type, hai vị trí còn nguyên. Cuối chuỗi sub1 có c5, túi có c6. Hai bản P9 trước khi chuyển đều hợp lệ ở hai active khác nhau |
| Combat · reward mid đang báo, 20 mảnh, main Lv1 | Upgrade trong combat. Sau khi mở draft, nâng liên tiếp rồi thử thêm | Lần đầu reject wrong window, còn 20. Trong panel số dư lần lượt 18/14/8/0 và cấp 2/3/4/5. Lần cuối reject max level. Ở Lv2 với 3 mảnh nâng cũng bị từ chối |

## 3. Starter và danh sách offer cố định

Đề xuất dùng [streamSeed và WorldRandom](../../../../src/game/dungeon/random.ts) với attempt 0. Các pool khởi tạo mới, sắp tăng theo số ID. Dùng cùng thuật toán trên hai thiết bị. NodeId là token ổn định P5 cấp cho node, không chứa dấu gạch chéo. Cả world, mod, draw của UI và số lần mở lại đều độc lập với stream thưởng.

1. Với stream `p3-v1/starter`, gọi integer(0,length−1) một lần trên mỗi pool theo thứ tự main A1–A4, phụ A5–A8, rồi support hợp main vừa rút. Lọc cả ba theo catalog. Trang bị main/sub1, bản support ở socket đầu main, sub2 rỗng, ba ô Lv1, 0 mảnh. Không reroll starter khi load. Catalog thiếu baseline mở sẵn hoặc ID sai/trùng là lỗi dữ liệu trước tạo lượt.
2. Khi phát mốc lần đầu, dùng stream `p3-v1/<nodeId>/<kind>`. A gồm active trong catalog chưa sở hữu. S gồm từng loại support đã mở hợp ít nhất một active sở hữu, kể cả active dự phòng. Loại đã sở hữu/gắn vẫn được nhận thêm copy. Shuffle **A rồi S** bằng Fisher–Yates của WorldRandom. Lấy hai đầu S nếu có, rồi một đầu A nếu có. Với boss depth 1 và sub2 trống, lấy phụ đầu tiên trong A đã shuffle thay cho đầu A nếu có phụ mới. Xóa từng phần tử đã chọn khỏi pool.
3. Lấp tới ba offer bằng phần còn lại của S trước, rồi A, mỗi lần lấy đầu. Shuffle danh sách kết quả đúng một lần bằng cùng stream rồi đóng băng. Pool nhỏ hiện số thật. Pool rỗng là lỗi dữ liệu với catalog hợp lệ có P9, giữ trạng thái trước giao dịch. Nếu Boss 1 đã hết phụ mới và sub2 trống, catalog hợp lệ bảo đảm có phụ đã nhận đang ở túi. Cho equip bản đó ngay tại cửa sổ thưởng cùng lựa chọn draft bình thường. Không cấp thêm bản active hoặc ép lấy phụ.
4. Claim một ID trong danh sách cố định. Active thêm vào tập sở hữu, support thêm đúng một copy vào túi. Người chơi quyết định equip. Trigger lặp dùng pending/receipt đã có. Không roll lại theo build chỉnh trong panel.

### Vector đối chiếu RNG

Seed 42, nodeId `n1`, lượt nhận support ở mid nên tập ownedActives tới Boss vẫn bằng starter. Mỗi ô offer ghi đúng thứ tự hiển thị.

| Catalog | Starter main/sub1/support | Mid | Boss 1 với sub2 trống |
| --- | --- | --- | --- |
| Mở sẵn | A1 / A5 / P9 | A7, P7, P4 | P9, P7, A7 |
| Đầy đủ | A1 / A6 / P9 | P9, P5, A8 | A7, P4, P8 |

Ca biên tách riêng cho hàm lấy mẫu: pool A rỗng, S chỉ có P8/P9 thì hiện đúng hai loại. Khi A rỗng ở catalog thật, lấy tới ba support khác nhau nếu đủ. Với A2/A7 trang bị và A1 ở túi, P4 vẫn hợp lệ nhờ A1. Nếu ở catalog mở sẵn người chơi nhận A7 giữa map nhưng chưa trang bị, Boss 1 không roll A7 lần nữa và vẫn cho lấp sub2 từ túi.

## 4. Claim, checkpoint và replay

Claim kiểm session, run/node và claimId trước. Trong cùng session/node, nếu đã có receipt, retry cùng selectedId trả receipt cùng build hiện hành, chọn ID khác trả already claimed. Kiểm receipt trước kiểm cửa sổ/revision để xử lý double-click sau đóng panel. Nếu chưa có receipt thì cần panel đúng pending, expectedBuildRev hiện hành và ID thuộc offers. Commit cùng lúc build + receipt + bỏ pending. Ở mid, giữ dấu mid đã nhận trong session để trigger lặp không tạo pending mới. Ở Boss, P5 phải ghi bền cùng chuyển trạng thái tree. Lệnh đã sang node khác hoặc từ session đã load lại bị loại trước mọi mutation.

| Trước / sự kiện | Sau và kỳ vọng khi reload |
| --- | --- |
| Entry n1 có starter. Đạt mốc mid, người chơi chưa mở | Báo pending, combat tiếp tục, chặn vào Boss/chuyển node. Mở mới pause, chờ không tăng HP/CD/charge. Blur khi tab còn sống giữ nguyên và cần Tiếp tục |
| Catalog mở sẵn theo vector. Chọn P7 ở mid hai lần, chỉnh main rồi reload giữa node | Trước reload chỉ có một copy mới. Rollback entry xóa copy, chỉnh build và receipt mid của lần chơi dở, giữ worldSeed/mod. Chạm lại mốc với cùng đầu vào thấy A7, P7, P4. Token cũ hết hiệu lực |
| Boss 1 clear khi còn sống, P5 nhận cùng clear hai lần | Một commit bank/refill/cleanup và lưu build hiện hành cùng pending cố định. Reload trả về pending P9, P7, A7 ở ca vector đầu, giữ khoản đã bank và trạng thái an toàn. Không chạy lại Boss hoặc dùng lại entry cũ |
| Claim A7 tại Boss, retry hoặc lỗi ghi | Ghi lỗi thì vẫn pending với offers cũ, chưa cấp A7 và chưa chuyển tree. Ghi thành công thì có một A7 và một receipt. Retry cùng claim trả kết quả cũ. Chọn P9 qua claim đã tiêu bị từ chối. Edit build tại tree cũng phải lưu thành công trước khi xác nhận hoặc chuyển node |
| Sang n2 sau khi equip A7 rồi nhận lại callback claim n1 | Entry n2 giữ A7, cấp ô, mảnh và mod đã xác nhận. Callback n1 trả stale node/session. Reload entry n2 không tạo lại reward n1 |
| Cùng batch Boss/Player chết, hoặc clear Boss cuối khi sống | Trường hợp chết áp defeat trước settlement, chỉ giữ meta đã bank trước đó. Khi thắng final, P5 commit final/bonus và terminal một lần. Reload về kết quả. Không tạo pending build sau final. Thắng/chết/kết thúc chủ động đều chấm dứt build tạm |

Nếu ghi settlement Boss thất bại, P5 giữ màn settle để retry cùng identity, không công bố clear/bank/refill một phần. Khi đã có commit thì đọc record đã lưu. Đĩa và phục hồi sau lỗi storage thực sẽ kiểm ở K-X.

**Ngân sách một hành trình đủ chín nấc.** Mỗi nấc 1–8 có mid + boss, nấc 9 chỉ có mid, tổng 17 lần chọn. Nếu một lần lấy phụ thứ hai và 16 lần lấy support thì cùng starter có 17 bản. Ví dụ A1 mang P4/P7/P9, A5 mang P4/P8, A7 mang P8/P9, đủ bảy socket ngay trong catalog mở sẵn. Mười bản dư phân giải được 20 mảnh, đủ một ô Lv5 hoặc ba ô Lv3 còn 2 mảnh. Đây là ngân sách có điều kiện theo các bản thực sự nhận. CODE-05/06 sẽ đối chiếu transaction và replay trên fixture sau lock P3.
