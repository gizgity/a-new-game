# DR-P1-SPEC-01 — Memo quan sát Atlas

Revision: 1 · 2026-11-16 · **PARTIAL — G01 OPEN, NOT SPEC_READY**.
Task: [SPEC-01 rev5](../tickets/DR-P1-SPEC-01.md); [execution card](../../../combat-v2/tasks/DR-P1-SPEC-01.md).
Scope: research/quan sát/comparison theo [plan P1 §4](../DR-P1_PLAN.md#4-atlasreference-audit-và-protocol-đóng-g01), giữ R06/C09 và S1 rev3. Không artwork, runtime, tuning, DDR hoặc approval mới.

## 1. Kết quả và phương pháp

Đã mở và quan sát trực tiếp ba video PoE1 công khai qua YouTube player; ghi title/creator/ngày công bố trên trang và timestamps từ player. Không dùng search snippet/transcript thay quan sát hình. Tuy nhiên **chưa có ledger ≥6 lần chuyển cluster/pocket phân biệt được, không đếm trùng trong một sample đạt protocol**. Memo này không đóng G01 hoặc xác nhận bộ số R06 là mật độ PoE.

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
| A00:25–00:30 có cả loot và enemies còn sống; B01:22–01:31 cùng loot quay lại | Đếm theo pack placement, không theo VFX/loot | Không đếm mỗi cast/corpse/drop hoặc revisit là một bầy. Chưa đủ6unique transitions để đóng protocol |
| A/B có tăng pack size; B Einhar/fog/Breach; C Essence |45–70packs,8–18escorts+leader;30–60active/stress80–120 | Không xác nhận hoặc bác bỏ các số này từ ba mẫu. Không lấy rare/league mobs làm tỷ lệ leader của game; cần sample dễ đọc hơn và feasibility SPEC-02/03 |

**Delta candidate:** NONE. Không có evidence để tune R06, giảm density, nới geometry hoặc sửa approval. Kết luận cho SPEC-02/03/P2: dùng memo làm bài học phân biệt pack/cluster/visible actors, tránh đếm trùng/league contamination; chưa dùng làm reference mật độ đã đóng. Feasibility hình học và cảm giác combat vẫn kiểm riêng theo tickets.

## 5. Gap cần sửa — ATLAS-SAMPLE-01

- **Vấn đề/file:** memo này chưa có một segment đủ90s và ledger6unique cluster/pocket transitions, có before/after nhận diện và không đếm lại. Span dài của B không chữa thiếu transition evidence; frame-only checkpoints không chứng minh mọi khoảng giữa chúng liên tục.
- **Việc sửa trong SPEC-01:** chọn một đoạn creator/official continuous mapping với ít fog/loot/offscreen kills, có entry, foreground mobs đọc được; kiểm timeline chặt hơn. Có thể tiếp tục C nếu tìm được đoạn phù hợp, nhưng phải ghi rõ phần mới thực sự xem; loại Essence hoặc tách ảnh hưởng. Không mở SPEC-02/03 để né gap.
- **Điều kiện đạt:** source/context/start–end≥90s; tối thiểu6transitions có ID ổn định/landmark và time ranges cho contact/traverse/occlusion/cut; pack/member/rarity chỉ count khi có evidence hoặc lower bound/UNKNOWN rõ; spacing screen-based/limits và observed→R06 comparison cập nhật. Nếu không phân biệt pack ownership, giữ UNKNOWN, không giả2–3packs/cluster. Audit nội dung thật trước DONE, không chỉ đủ metadata/hashes.
- **suggestedPrompt:** `$dungeon-planning Tiếp tục repair DR-P1-SPEC-01 từ DR-P1_ATLAS_REFERENCE.md rev1: bổ sung một continuous PoE1 mapping segment dễ đọc ≥90s từ entry, ledger ít nhất6unique cluster/pocket transitions có landmarks/time ranges và chống đếm trùng; ghi count/lower-bound/UNKNOWN, spacing/cadence/limits và comparison R06. Không lấy beast counter/loot/league spawn làm pack count, không đổi R06 hoặc chạy sibling; cập nhật ticket/progress/handoff rồi dừng.`

## 6. Validation và gate

Source pages/player/metadata đã mở trực tiếp; timestamps/checkpoint observations và phép trừ140−18=122s được đối chiếu. UI seek có frame cũ thì loại khỏi dữ liệu (A00:20 crop không đủ cảnh, A00:35/40 stale); không giả đã xem montage như continuous footage. Không lưu video/asset ngoại vào runtime.

Docs/links/proofs/status kiểm khi bàn giao; không game build/typecheck/tests. Research **PARTIAL**, không user visual/spec lock/playtest approval. G01 vẫn OPEN; kết quả này không đạt AC1/SPEC_READY.

**NEXT ACTION: lần user next sau repair ATLAS-SAMPLE-01 trong SPEC-01; không thực hiện task thứ hai trong lượt này.**
