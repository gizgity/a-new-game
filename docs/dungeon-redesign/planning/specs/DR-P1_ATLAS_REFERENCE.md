# DR-P1-SPEC-01 — Memo quan sát Atlas

Revision: 2 · 2026-11-16 · **DONE — PROVISIONAL PLANNING CONCLUSION; G01 đóng tạm cho planning theo user**. Không lock/experience acceptance.
Task: [SPEC-01 rev6](../tickets/DR-P1-SPEC-01.md); [execution card](../../../combat-v2/tasks/DR-P1-SPEC-01.md).
Scope: research/quan sát/comparison theo [plan P1 §4](../DR-P1_PLAN.md#4-atlasreference-audit-và-protocol-đóng-g01), giữ R06/C09 và S1 rev3. Không artwork, runtime, tuning, DDR hoặc approval mới.

## 1. Kết quả và phương pháp

Đã mở và quan sát trực tiếp ba video PoE1 công khai qua YouTube player; ghi title/creator/ngày công bố trên trang và timestamps từ player. Không dùng search snippet/transcript thay quan sát hình. User ngày2026-11-16: **“cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”** (hội thoại hiện tại, không permalink). Cho phép dùng kết luận gần đúng hiện có để đi tiếp planning, supersede yêu cầu phải chứng minh≥6unique transitions trước khi hoàn tất SPEC-01. **Chưa có ledger6transitions chính xác**; không viết lại điều đó thành đã quan sát. [Memo rev1](DR-P1_ATLAS_REFERENCE_R1_HISTORY.md) giữ nguyên findings/gap cũ. G01 đóng **tạm cho planning**, số/cảm giác sẽ đối chiếu lại lúc nghiệm thu game; không xác nhận R06 là số đo PoE.

Quan sát qua screenshots/checkpoints của browser; sample B chạy player 1× không chủ động seek trong lượt 00:18–02:20. Đây **không** là kiểm từng frame: giữa checkpoints có khoảng chưa quan sát, không chứng minh video nguồn không edit/cut hoặc đã xem trọn mọi giây. Sample A có tua lại để kiểm checkpoints; một số ảnh sau seek hiển thị frame cũ/khung player chưa ổn định, loại khỏi ledger. Sample C chỉ pilot, không đủ90s. Không có raw video/ảnh bên thứ ba được lưu/copy vào repo; quyền xem công khai không là quyền dùng asset production.

## 2. Source ledger — truy cập 2026-11-16

| ID / nguồn trực tiếp | Creator / ngày trên trang | Context đọc được / UNKNOWN | Cách dùng |
| --- | --- | --- | --- |
| A · [Path Of Exile,Groundslam Marauder 2.4, Level 80 Strand Map](https://www.youtube.com/watch?v=6v4-lqPFgPE) · duration player4:44 | KpShamino /2016-09-12 | Title ghi Ground Slam/Marauder/2.4; HUD Strand/monster level80/Standard, nhiệm vụ Zana/rogue exiles, pack-size bonus28%. Map tier/gear/movement setup/speed gốc UNKNOWN | Checkpoints khoảng00:10–01:35, có backtrack/loot và VFX; không đủ ledger6transitions; không chọn làm sample định lượng |
| B · [Spark Inquisitor 3.10 - T14 Strand Map run [Path of Exile Gameplay only!] PoE](https://www.youtube.com/watch?v=F1IGw-TKlVk) · duration player4:18 | Felix Knappitsch / channel @bashtart /2020-04-14 | Title Spark/Inquisitor/3.10/T14; HUD Strand/level81/Delirium league, Einhar, pack-size bonus25%, curses/speed mods. Có fog và nội dung Breach về sau. Gear/movement setup/speed gốc UNKNOWN | Entry ở00:18; checkpoints đến02:20, span122s. Đủ span nhưng chưa6transitions tách chắc; không coi nội dung league là density map thường |
| C · [Path of Exile 3.1 \| T4 Strand Map and Boss](https://www.youtube.com/watch?v=XjpfYdZXRwM) · duration player5:34 | P S / channel @pisan1200 /2017-12-22 | Title3.1/T4; thấy entry Strand, fire-projectile VFX và Essence ở01:10. Exact build/league/map mods/speed gốc UNKNOWN; không suy tên skill từ hình | Pilot checkpoints00:12/00:21/00:29/01:10; span58s, không đủ90s; bỏ qua đoạn không quan sát thay vì gọi đã xem liên tục |

Ngày/title là metadata source, không chứng minh representative mapping. Không dùng aggregate statistics, tier hiện tại hoặc patch mới suy ngược các video lịch sử.

## 3. Observation ledger

Timestamp làm tròn tới giây, chỉ ghi điều nhìn thấy ở checkpoint. Khoảng giữa hai checkpoint là **inspection window**, không asserted exact onset/clear duration. C = combat nhìn thấy, T = vị trí/đường đi đọc được, O = bị VFX/loot/UI che; C/T có thể cùng xảy ra. Không cộng các checkpoint thành số pack.

| Source / checkpoint | Quan sát trực tiếp | Loại / hạn chế đếm |
| --- | --- | --- |
| A00:10 | Portal và message vào Strand, vùng cát/shipwreck | T; chưa xác định biên cụm đầu |
| A00:17 | Player tiến dọc dải bờ biển, có khoảng nền trống | T; không suy đoạn trống là spawn-safe6D |
| A00:25 /00:28 /00:30 | Fire/impact, loot và enemies còn HP ở cùng dải ven bờ; tại00:30 thấy ít nhất3hostile HP bars riêng | C/O; **lower bound≥3 enemy đang thấy trong một frame**, không phải3packs/3clusters hoặc tổng kill. Loot không đồng nghĩa full clear |
| A00:45 | Enemy nameplate màu xanh cùng VFX lớn và nhiều silhouette | C/O; nhóm/rarity count tổng UNKNOWN, không chốt rare từ màu loot |
| A00:55 /01:05 /01:15 | Nhiều nhãn loot; objective Zana tiến tới hoàn tất, vẫn có combat ở các checkpoint sau | C/T/O; objective không thay Boss/map clear hoặc countpack |
| A01:25 /01:35 | Quay qua khu shipwreck/loot đã thấy; tại01:35 nền và loot đọc rõ hơn | T/O; không tính revisit thành một cluster mới |
| B00:10 /00:18 | Hideout/portal rồi message vào Strand; HUD mở map mods/Einhar | T/O; entry nằm trong sample, không lấy hideout làm traverse map |
| B00:25 /00:33 | Combat quanh beasts, sau đó HUD Einhar có tiến độ2/7 | C/O; beast progress không là số pack/leader hoặc rarity distribution |
| B00:40 /00:47 | Giao chiến ở đoạn cong/ven bờ, tại00:40 có ít nhất3hostile HP bars riêng; về00:47 có fog/VFX | C/T/O; ≥3enemies thấy cùng frame, ownership/grouping UNKNOWN |
| B01:04 | Tuyến cát đọc được, phần hiệu ứng ở phía sau; objective4/7 | T/O; không đủ onset/endpoints để đo empty cluster gap |
| B01:14 /01:22 /01:31 | Combat ở đường hẹp gần cây/đá; loot Chaos Orb giữ qua các checkpoint | C/T/O; không tính loot lặp thành nhóm mới, minions/NPC không tính enemy |
| B01:41 | Tiến qua khu cát rộng hơn, objective6/7 | T/O; không đếm6beasts thành6transitions |
| B02:00 /02:20 | Combat/loot và đường viền encounter; tại02:20 thấy nội dung/loot Breach | C/O; không gộp encounter spawn vào mật độ packs bố trí sẵn |
| C00:12 /00:21 /00:29 | Entry/shipwreck→loot→tiến dọc bờ, fire VFX che body | C/T/O; snapshots không đủ theo dõi các pack trước contact |
| C01:10 | Gold nameplate Noble Dead và Essence encounter; ít nhất1rare được nhận diện ở checkpoint này | C/O; không coi1rare là1ordinary pack; đoạn00:29–01:10 chưa quan sát nên không chứng nhận continuity/transition count |

**Các đại lượng chưa đo được:** số packs/cluster ban đầu, pack ownership/escort count, số cluster độc lập, rare fraction toàn map, total population, peak active-visible count. Không cộng lower bounds ở nhiều frames vì có thể cùng enemies. Không đổi UNKNOWN thành0.

## 4. Spacing/cadence và comparison với R06

| Quan sát / phép đối chiếu | R06 giữ nguyên | Suy luận được / không suy được |
| --- | --- | --- |
| A00:30: enemy bên phải cách Player theo trục ngang khoảng0.25–0.35bề rộng frame, ước lượng bằng mắt; đang combat, không đo spawn centers | Cluster2–3packs, gap biên3–6D | Có nhiều hostile positions quanh Player. Đây là screen separation tại contact, **không** là gap hai spawn envelopes; camera calibration/world scale UNKNOWN, không đổi sang D |
| A00:17/01:35 và B01:04 có nền trống xen combat; B00:40 tuyến cong, C entry có shipwreck | Tuyến chính uốn, pocket/corridor/nhánh tùy chọn | Hỗ trợ ý định di chuyển giữa vùng chiến đấu ở mức định tính. Ba clip đều Strand, chưa chứng minh nhánh/loop, ba kiến trúc hoặc khoảng chuyển cụ thể của game |
| B chạy player1× từ00:18 đến02:20,122s elapsed; beast objective/loot xen combat và league encounter | Không deadline; cadence là feel, không rule clear timer |122s chỉ độ dài cửa sổ; chưa xác định được từng engagement onset/end/clear nên **không** suy clear-time/cluster hoặc TTK. Recording speed gốc vẫn UNKNOWN |
| A00:25–00:30 có cả loot và enemies còn sống; B01:22–01:31 cùng loot quay lại | Đếm theo pack placement, không theo VFX/loot | Không đếm mỗi cast/corpse/drop hoặc revisit là một bầy. Chưa xác minh6unique transitions; user cho kết luận tương đối ở rev2, giữ hạn chế này |
| A/B có tăng pack size; B Einhar/fog/Breach; C Essence |45–70packs,8–18escorts+leader;30–60active/stress80–120 | Không xác nhận hoặc bác bỏ các số này từ ba mẫu. Không lấy rare/league mobs làm tỷ lệ leader của game; giữ các số R06 làm baseline thử, feasibility SPEC-02/03 vẫn bắt buộc |

### Kết luận gần đúng dùng cho planning — hiệu lực theo user

| Mục | Con số/kết luận tạm | Cơ sở / mức chắc chắn / giới hạn |
| --- | --- | --- |
| Nhóm giao chiến lớn ở B00:18–02:20 | Ước khoảng **3–5vùng giao chiến/chuyển đoạn lớn trong122s**; không gọi là số pack hoặc ledger6unique transitions | **Ước lượng/inference, độ tin cậy thấp**: các cửa sổ00:25–00:33,00:40–00:47,01:14–01:31 và vùng encounter cuối có thể gộp/tách khác nhau; có phần không quan sát/VFX. Không dùng objective beasts để suy nhóm, không suy tần suất chuẩn PoE |
| Khoảng cách nhìn thấy lúc combat | A00:30 enemy bên phải cách Player ngang khoảng **0.25–0.35W** (W=bề rộng frame) | Ước lượng bằng mắt từ checkpoint, không spawn-envelope gap; không quy sang D hoặc dùng làm chứng minh geometry game |
| Số bầy game / nhịp cụm / khoảng chuyển | **Giữ baseline thử R06:45–70packs/map theo chặng;2–3packs/cụm;3–6D giữa biên cụm** | Đây là **số thiết kế đã duyệt của game**, không số đếm từ video. Footage hỗ trợ định tính tiến tuyến→giao chiến→đoạn chuyển, chưa chứng minh trị số hoặc mỗi map luôn fit |
| Quy mô bầy / tải thấy được | **Giữ8–18escorts+leader; thường30–60active, stress80–120 theo R06** | Baseline nghiệm thu/tune của game. Exact escorts/peak visible trong footage UNKNOWN; không cộng bars/corpses/drop/league spawn để hợp thức hóa số |
| Clear cadence | Đoạn B dài122s; **không đặt giây/pack hoặc deadline mới** | Không pin onset/end/recording speed gốc, nên không đủ căn cứ định TTK/clear-time. Kết luận tương đối không biến unknown thành số bịa |

**Kết luận:** tạm giữ R06 làm điểm bắt đầu thử; hướng nhiều nhóm giao chiến nối bằng đoạn di chuyển ngắn phù hợp quan sát định tính. Không có cơ sở thay density/rarity/route/camera lúc này. Planning SPEC-02/03 tiếp tục từ baseline đó cùng các giới hạn trên; geometry feasibility, route budgets và approved targets vẫn phải đủ trước lock P1. Không lùi các yêu cầu đó tới nghiệm thu bằng waiver Atlas.

## 5. Amendment user và việc kiểm lại khi nghiệm thu

Nguồn: user **“cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”**,2026-11-16, hội thoại hiện tại không permalink. Chỉ điều chỉnh mức chính xác của **Atlas reference/conclusion SPEC-01**; không duyệt toàn S1/P1 lock/targets/runtime hoặc milestone acceptance. Không DDR vì user không gọi design-decision.

**ATLAS-SAMPLE-01:** findings rev1 vẫn đúng (chưa6transitions exact); trạng thái mới **DEFERRED_TO_ACCEPTANCE_BY_USER**, không blocking planning SPEC-01. Không bắt user duyệt lại R06 hoặc tìm thêm footage trước bước design tiếp. Nếu sau này có footage tốt hơn có thể cập nhật research; bằng chứng nghiệm thu trọng tâm là game thực, không phải bắt buộc chứng minh count PoE mới được nghiệm thu world.

| Mốc / owner | Việc cập nhật / evidence cần có |
| --- | --- |
| P1 SPEC-02/03 trước lock | Pin annotated roster/collider/envelope/placement, worked feasibility/budgets theo R06. **Vẫn là gate trước lock**, không dùng số tương đối/video thay chứng minh fit |
| P1 VERIFY-01/02 khi nghiệm thu world | Đối chiếu actual pack/cluster placements và shortest-path gap giữa biên với spec đã khóa; báo seed/version/counts/budgets/margins thật. Camera/readability/touch/desktop riêng; fixture chưa có combat phải ghi rõ. Cập nhật kết luận memo bằng evidence P1 đúng scope |
| P2 khi nghiệm thu combat | Kiểm clear/đoạn chuyển/active-visible counts/cảm giác kéo bầy trên runtime và hai nền tảng; tách ordinary packs/Boss adds/encounter extras, không extrapolate toàn map từ một frame. Nếu cần tune, trình delta/impact/approval theo scope, không tự đổi baseline |

**suggestedPrompt kế tiếp:** user gọi $dungeon-planning next để selector chọn một design task đủ dependency; dự kiến SPEC-02. Chỉ khi user giao mốc VERIFY/acceptance tương ứng mới đo/cập nhật tiếp, không chạy task khác trong lượt ghi nhận quyền tương đối này.

## 6. Validation và gate

Source pages/player/metadata đã mở trực tiếp; timestamps/checkpoint observations và phép trừ140−18=122s được đối chiếu. UI seek có frame cũ thì loại khỏi dữ liệu (A00:20 crop không đủ cảnh, A00:35/40 stale); không giả đã xem montage như continuous footage. Không lưu video/asset ngoại vào runtime.

Docs/links/proofs/status kiểm khi bàn giao; không game build/typecheck/tests. Research **DONE — kết luận tạm theo amendment user**, AC1 hiệu chỉnh đã đạt; G01 đóng cho planning. Exact six-transition audit vẫn chưa có, đã deferred đúng scope. Không user visual/spec lock/playtest approval; milestone P1 vẫn NOT_SPEC_READY/NOT_LOCKED vì các design outputs/targets khác chưa hoàn tất.

**NEXT ACTION: user gọi $dungeon-planning next để thực hiện một design task được selector chọn; không làm sibling trong lượt này.**
