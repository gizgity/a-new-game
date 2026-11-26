# S3 — Skill, build và thưởng trong hành trình

DR-P3 · revision 1 · 2026-11-19 · **Đặc tả planning, chờ khóa theo milestone**. [R01–R12 V1](../../REVIEW_V1.md) đã được duyệt qua “all y” ngày 2026-11-14. Các giao diện và tình huống đề xuất dưới đây sẽ được cụ thể hóa trong ba ticket SPEC. [K-W rev2](../locks/DR-P1_LOCK_R2.json) là đầu vào đã nghiệm thu.

## 1. Actions và input

D = 32 world px. Dùng simulation 60 Hz trên cả hai nền tảng. Bảng [R01](../../REVIEW_V1.md#r01) là nguồn số cho damage, tốc độ, hình học, cadence, windup và recovery ở Lv1. Tất cả mốc bên dưới là thời gian simulation. Main dùng cadence, mỗi ô phụ giữ CD riêng. Di chuyển tiếp tục trong cast, với tốc độ 70% trong channel.

| Active | Đích và hiệu ứng tại commit | Ca phân biệt phải có trong trace |
| --- | --- | --- |
| A1 Liềm quét | Cone 150°, 3,2D, cần đường đánh qua world | Ba mục tiêu trong cung, một bị tường che. Hai mục tiêu lộ nhận hit |
| A2 Đạn xuyên | Đạn thẳng 7D, xuyên một địch sẵn | A→B rồi tường trước C. Ghi thứ tự contact theo quãng đường |
| A3 Sóng xung | Nova 3,2D luôn tâm Player | Đổi hướng ngắm không dời tâm hiệu ứng |
| A4 Tia hội tụ | Sau khởi động 0,12s, tick ở interval cơ sở 0,10s trên tia dừng ở tường | Nhả/giữ lại giữa hai tick không cho thêm hit. Visual giữa hai tick không gây damage |
| A5 Chấn nổ | Điểm đất tới 6D, nổ bán kính 3D tại commit 0,25s | Dash ngay trước/sau commit cho hai kết quả CD khác nhau |
| A6 Vùng trì hãm | Điểm đất tới 5D, một field, damage 8 mỗi 0,5s, slow theo cấp ô | Cast mới thay field cũ. Slow Boss theo R02, windup Boss giữ thời gian gốc |
| A7 Giáp hộ thân | Self, shield thay thế khi nhấn hợp lệ, CD bắt đầu ngay | Nhấn giữ chỉ có một lần cast. Refresh không cộng lớp hoặc hồi HP |
| A8 Trụ xuyên kích | Chọn điểm tới 5D, một trụ bắn theo cadence/tầm riêng trong R01 | Thay trụ dừng nguồn bắn cũ. Kill của đạn trụ có owner. Support projectile không tạo thêm trụ |

Auto-main mặc định bật. Chọn địch sống gần nhất trong camera, tầm và LOS khi cần mục tiêu mới. Giữ mục tiêu còn hợp lệ. Manual override khi đang giữ ngắm, nhả quay lại auto. Tắt auto thì giữ để đánh, nhả dừng yêu cầu tiếp. A3 giữ tâm Player. Ground cast clamp điểm ngoài tầm rồi kiểm tường. Điểm invalid không tiêu CD. Dùng world point từ camera hiện hành, không dùng khoảng cách màn hình làm range.

| Ý định | Keyboard/mouse | Touch | Điều kiện commit/cancel |
| --- | --- | --- | --- |
| Di chuyển, main | WASD, LMB | Joystick, vùng main giữ/kéo | Tách nguồn move/aim. Đổi mode/aim không reset nhịp |
| Hai phụ manual | Q/E với điểm ngắm, RMB/Esc hủy ngắm | Tap theo aim hiện tại hoặc giữ ngắm/thả cast, vùng hủy | Ward kích hoạt khi nhấn. Cast điểm có preview valid/invalid |
| Né, bình | Space, F | Hai nút riêng | Dash hợp lệ ngắt cast chưa phát và echo đang chờ. Bình tức thì nếu còn sống và đủ điều kiện, độc lập với cast/Dash |
| Pause/draft/quay lại | Blur, phím hoặc điều khiển mở/đóng | Blur, pointercancel, mất capture hoặc đổi panel | Cancel gesture không phát cast. Blur/tab chờ Tiếp tục. Flush held/pending input và yêu cầu nhấn mới cho manual |

Trong tick xử lý death/pause trước, rồi Dash → phụ → main. CD phụ bắt đầu khi effect phát, phần đã phát và CD đã tiêu tồn tại sau ngắt. Buffer 0,12s sát cuối action lock. Overlay pause đóng băng toàn simulation, kể cả echo, đạn, HoT, timer. SPEC-01 phải cho timeline cùng tick, hai phụ cùng nhấn, cancel vs pause, giữ qua resize, target hòa khoảng cách, geometry mép tường cho từng family và snapshot của effect kéo dài. Không lấy quy tắc ngầm từ thứ tự DOM.

## 2. Compatibility, resolution và scaling

Mỗi loại support chỉ được gắn một lần/active, mỗi bản có đúng một vị trí. Ba ô active chứa lần lượt 3/2/2 socket. Bảng sau là chỉ mục các ô ✓ của [R02](../../REVIEW_V1.md#r02), toàn bộ cặp còn lại phải trả lý do incompatible và giữ inventory.

| Support | Active tương thích | Behavior để kiểm |
| --- | --- | --- |
| P1 Đa đạn | A2, A8 | Fan, một hit mỗi target/volley-family |
| P2 Xuyên | A2, A8 | Tiêu pierce trước chain |
| P3 Chain | A2, A8 | Hop có LOS, range 4D, loại địch đã hit |
| P4 Mở rộng | A1, A3, A4, A5, A6 | Tăng radius/beam width, penalty damage và slow riêng A6 |
| P5 Lặp | A1, A2, A3, A5 | Một echo sau 0,18s, hệ số 0,40, family mới |
| P6 Kéo dài | A6, A7, A8 | Duration và penalty CD |
| P7 Tăng nhịp | A1, A2, A3, A4, A8 | Rate của đòn/tick beam/viên trụ, giữ CD phụ |
| P8 Hồi chiêu | A5, A6, A7, A8 | CD và tradeoff damage/shield/slow theo R02 |
| P9 Cường hóa | Cả tám | Damage hoặc effectiveness và penalty rate main/CD phụ |

Contract tính stat đọc base, slot level, các bản support đang gắn và node modifiers đã áp cap theo R05. Cộng cùng bucket rồi áp cap R02/R09 một lần, nhân level và hệ số echo riêng. A6 giữ damage tick 8 trước modifier, tăng base slow theo level. A7 theo capacity. Damage multiplier 0,25–3,00, rate −30%..+75%, radius/width tăng tối đa 60%, CD phụ tối thiểu 50%. Duration tăng tối đa 60% đồng thời chịu giới hạn tuyệt đối field/shield/trụ 8/6/8s. Shield tối đa 60% maxHP. Slow thường tối đa 60%, Boss nhận 35% strength và tối đa 20%. Đối chiếu thứ tự slow sát trần với ví dụ trong SPEC-02.

Đạn gặp tường kết thúc. Hit → xuyên → chain sau khi hết xuyên, toàn family dùng chung tập target đã nhận hit. Tối đa 5 projectile/volley, xuyên thêm 5 địch sau target đầu, 3 hop/projectile. Echo chỉ sinh một generation. Đề xuất mỗi damage event mang tick, action instance, family, source, owner, target và hit coefficient. Chuyển living→dead xuất đúng một kill/target cho P2 tính progress/flask. Cleanup không phát kill. P4 quyết kết quả encounter sau batch, P5 settle sau khi xác nhận sống.

Ví dụ đối chiếu số trước khi code: A2 Lv1 + P1/P3/P7 cho 18,75 damage/viên lên một Boss trong cả family. A7 Lv5 + P9 cho min(50% × 1,25, 60%) = 60% maxHP. R09 cho HP white Grunt depth9 Asc4 ở cap node bằng 352,8. P3 nhận độ sâu/Asc/mod qua payload. P2/P4 sở hữu role/rarity/profile Boss, P5 sở hữu roll/unlock. SPEC-02 phải lập ca biên cho từng bucket, gồm final không nhân thêm depth9, HP ratio trước refill và fractional charge.

## 3. Ownership, cửa sổ build và reward

Đề xuất payload trong bộ nhớ cho K-A. SPEC-03 sẽ pin field, identity, revision và cách trả lỗi. Không ghi profile từ P3.

| Dữ liệu | Invariant | Producer → consumer |
| --- | --- | --- |
| Catalog đầu lượt, seed reward | Unlock mới có hiệu lực lượt sau. Starter random 1 main + 1 phụ Lv1 + 1 support tương thích main, phụ 2 trống | P5 cấp snapshot/identity, P3 roll. Fixture có thể cấp snapshot khởi đầu hoặc đầy đủ |
| Active, support copy và ba ô | Active duy nhất trong túi không giới hạn. Hai phụ khác nhau. Cấp gắn ô. Mỗi copy ở túi hoặc đúng một socket | P3 kiểm tra toàn giao dịch rồi trả build mới hoặc lỗi cùng state cũ |
| Mảnh kỹ năng | Phân giải thủ công một support chưa dùng được 2 mảnh. Nâng ô có active, Lv1→5 tốn 2/4/6/8. Chuyển active trả support không hợp về túi | P3 áp giao dịch ở chuẩn bị/draft/sau Boss, P5 nhận snapshot đã commit |
| Offer pending | Một mốc giữa mỗi map, một sau Boss 1–8. Tối đa 3 lựa chọn khác nhau, lấy 1. Ưu tiên 2 support + 1 active chưa sở hữu. Support dùng được với ít nhất một active trong túi | P2 báo threshold, P4 báo clear batch, P3 tạo danh sách. P5 checkpoint/bank/claim, P6 hiển thị |
| Clock và effect | Giữ cấp ô và CD khi đổi, giữ HP/charge, không spawn effect từ equip. Thời gian đứng khi xem draft | P3 trả remaining/capacity/effect state thật cho view. Refill sau Boss do P5 điều phối |

Boss đầu phải có lựa chọn phụ để lấp ô thứ hai nếu còn trống. Pool cạn hiện đúng số lựa chọn hợp lệ. Cùng pending/claim ID cho cùng offers khi mở lại. Đạt mốc chỉ báo pending, người chơi chủ động mở. Pending chặn vào Boss/chuyển node cho tới khi giải quyết. Node dở reload entry, sau Boss khôi phục pending đã lưu, final chỉ có thưởng hoàn thành. Build/mảnh giữ qua node và hết hiệu lực khi kết thúc lượt. Luật lưu đĩa thuộc P5.

Oracle ngân sách: 8 × 2 + 1 = 17 draft. Lấy phụ thứ hai một lần và 16 support, cộng starter thành 17 bản. Giữ 7 bản đang gắn, 10 bản dư cho 20 mảnh, đủ max một ô hoặc ba ô Lv3 với 18 mảnh. Đây là tình huống đường đi cụ thể. SPEC-03 phải đối chiếu cả catalog đầu A1/A2/A5/A7 và P4/P7/P8/P9, ưu tiên Boss đầu so với pool support, double-click/retry, salvage copy đang gắn, swap khi cả hai phụ có CD khác nhau, claim trễ sau đổi node.

## 4. K-A ở ranh giới milestone

| Consumer | Yêu cầu / dữ liệu vào | Kết quả cần bàn giao |
| --- | --- | --- |
| P2 packs, flask và tiến độ | IDs sống, vị trí/collider/zone, clock, command manual và trạng thái flask | Hit/kill có owner duy nhất, Dash/thuốc hợp lệ, pending draft. P2 quyết aggro, charge, threshold và chọn lát cắt |
| P4 Boss | Hình học K-W, Boss flag, target, cùng damage batch | Damage/CC có cap, cue/clock nhất quán để P4 xử lý phase và death cuối batch |
| P5 expedition | Catalog, seed/identity, modifiers, cửa sổ và checkpoint | Starter/build/pending/offers có thể serialize, kết quả transaction có thể retry. P5 sở hữu storage, settlement, unlock và terminal |
| P6 shell | Auto mode, input intent, state thực của ô/HP/charge/pending | View model và chuỗi vi/en cho build, draft và nút P3. P6 ráp shell, tutorial/audio và đo full loop |

P3 kiểm bằng world rev2 với target, mod, progress và pending **injected** được ghi nhãn, đồng thời chạy action/build/reward P3 thật. Gameplay enemy AI, Boss, storage expedition và thiết bị chưa chạy phải ghi đúng giới hạn. Quy chuẩn spec chi tiết và ba target cần cho lock nằm ở [plan](../DR-P3_PLAN.md).
