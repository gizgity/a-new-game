# DR-P4-SPEC-03 · Kiểm lối né và điều kiện trước entry

**Void Archer từ K-B rev5:** Dùng [probe SPEC-04](../DR-P4-SPEC-04/README.md) cho hình học, phụ thuộc D03/D04/D05/D12 và điều kiện lối né Archer. Ba mẫu cũ và hàng KL01 dưới đây lưu kết quả rev4.

Revision 1 · 2026-11-25 · evidence design-only cho [K-B rev4 §4](../../specs/DR-P4_BOSSES.md#4-scale-room-và-cửa-né-trước-node).

## Phương pháp và dữ liệu

[Probe](probe.mjs) đọc trực tiếp source TypeScript bằng Node 25 và TypeScript của repo, không emit build. Dùng `generateWorld` rev2, `worldSpecVersion=1`, `generatorVersion=3`, seed gốc của Warden và seed bổ sung để phủ cả 8 transform × 3 art variant. Các biến thể art cùng mask Boss hiện hành. Mỗi case ghi seed, transform, art variant, digest world, maskVersion engaged, datum gate/bossEntry/Boss và số pad vào [kết quả](results.json). Mask Boss băm theo tâm ô 0,5D qua hệ datum `u,v`, có digest chung `2edba768ebd85754bd0bb02023fb5a76ce520ab3347165906309d07904583036`. Số điểm neo và footprint lấy từ [source K-W](../../../../../src/game/dungeon/asymmetricLayout.ts) và [K-W rev2](../../locks/DR-P1_LOCK_R2.json).

- Giữ nguyên `wardenPose`, `wardenRoute` và pad K-E đang chạy. Ba Boss mới dùng shape đề xuất của K-B với clip/LOS/sweep thật của [WorldQueries](../../../../../src/game/dungeon/queries.ts). Đây là probe độc lập, runtime P4 chưa được triển khai.
- Tìm điểm đứng theo tám hướng. Đường đi bỏ 12 tick phản ứng, đến trước commit ít nhất một tick. Mỗi bước nguyên dùng 260 px/s hoặc B06 +20%, cách Player lúc mở cue tối đa 7D. Sweep Player r16 tránh wall/gate và Boss r32. Sau khi tới, giữ cách toàn bộ hình của mọi dấu/volley ít nhất 0,25D. Vùng đạn dùng radius viên + Player. Tính trên một envelope tĩnh bảo thủ, không dựa vào Dash hoặc i-frame.
- Ghép hai witness với trạng thái Player cuối đoạn Xuyên tuyến làm đầu vào cue Quạt mới. Liên xạ và các ấn dùng một đích tránh mọi deadline. Tốc độ D12 ảnh hưởng deadline/hành trình trên clock, không làm thay đổi envelope tổng nếu range giữ nguyên. Dùng mask thật để đo clip, còn pressure từ adds động và HUD/readability thuộc runtime/visual.

Chạy lại từ root bằng `node docs/dungeon-redesign/planning/evidence/DR-P4-SPEC-03/probe.mjs` và đối chiếu JSON. Probe sinh world cơ sở ở nấc 1 để lấy datum, rồi tiêm scalar hình của Boss riêng. Bảng scalar trong JSON là đầu vào bão hòa stat để kiểm K-A. Ca này chưa roll tree hoặc tạo full map ở nấc 9.

## Độ phủ và kết quả

Mỗi trong 24 datum có 40 pad Warden. Các điểm đại diện là **giữa phòng, hốc trên và hốc dưới**. Stress thêm **cổ cửa, hốc đông, góc tây bắc, góc đông bắc**. Có 168 điểm theo datum. Mỗi điểm × 13 hình đòn, và một cặp Xuyên tuyến → Quạt riêng. Warden luôn đọc proof P2, giữ nguyên ở hàng B06.

| Snapshot | Có witness | WAIT | Có witness combo |
| --- | ---: | ---: | ---: |
| Base | 2.052/2.184 | 132 | 168/168 |
| Cap hình Boss, D04 +1, D05 +15%, D12 +30% | 2.052/2.184 | 132 | 168/168 |
| Cap hình Boss + B06 +20% cho ba Boss mới | 2.052/2.184 | 132 | 168/168 |

Cả 13 đòn và combo có witness ở ba điểm bắt buộc của tất cả datum trong cả ba bộ scalar. Chỉ Tam ấn và Hai ấn có ca WAIT tại stress sát biên. Tất cả điểm WAIT có đường quay về giữa phòng theo mask r16 khi chưa xét actor động. Ví dụ seed 808, Tam ấn WAIT ở cổ cửa/hốc đông/hai góc và Hai ấn WAIT ở hai góc. Đây là kết quả giữ cue ở pose thiếu chỗ, cần playtest tình huống đứng góc hoặc quái chặn đường.

## Vector trước preview và admission

| ID | Input và điều kiện | Expected / bằng chứng |
| --- | --- | --- |
| KL01 · Cộng dồn hợp lệ | Nấc 8, profile Archer, Boss trước Binder, seed/datum 808, tổng Boss D04 +1/D05 +15%/D12 +30% đến từ nhiều node, node đang xét không roll cả ba. | Hình học mẫu bắt buộc PASS ở cap. Ở giữa phòng, Ngắm đường có ba lane, điểm đến sau 5 tick đi lệch khoảng 0,677D, cách vùng 0,377D. K-X chỉ trả LEGAL khi kiểm mod từng node và bind đúng candidate. |
| KL02 · Hình cue và hit qua cửa đóng | Seed 808, lane yêu cầu 7D từ `[1344,5248]` hướng về gate `[1344,5152]`. Dùng cùng giá trị clip cho `impactContains` của K-A và ranh giới cue đề xuất. | Clip còn 3D. Tâm `[1344,5200]` trước cửa trúng, `[1344,5144]` qua cửa không trúng. Cue dừng ở gate trên cùng shape, actual renderer thuộc VERIFY. |
| KL03 · Chuỗi qua pose mới | Seed 808, Regent tại cap hình. Ghép hai cue theo timeline §2–3 và giữ điểm né Xuyên tuyến tới cue Quạt. | Probe cho hai đường đi 5 và 18 tick. Quạt khóa hướng mới từ điểm né cũ. Giữ gap 36 tick và cue 48 tick trước khi bắt đầu bay. Mỗi cue có khoảng phản ứng riêng. |
| KL04 · D05 làm mất lối né | Mask synthetic 7,5D × 2,5D có Player `[172.8,104]`. Nện Regent từ 3D lên 3,45D với D05. Yêu cầu thêm margin 0,25D. | Base có bước đi 3,25D trong 24 tick. Ở cap, điểm xa nhất collider Player còn đứng được chỉ 3,677D, nhỏ hơn 3,70D. Mọi pose vẫn đặt tâm nện tại Player, không thể cứu bằng đổi origin. Báo NO_ESCAPE cho candidate yêu cầu đòn ở điểm đó. Đây là ca cô lập shape, không phải room được phép vào qua P1. |
| KL05 · Không lặp Boss, đúng nấc | Archer sau Archer ở nấc 4, Regent ở nấc 8, Warden ở nấc 9. Đối chứng Regent nấc 9 sau Warden. | Lần lượt ADJACENT_REPEAT, PROFILE_DEPTH, PROFILE_DEPTH. Regent ở nấc 9 qua điều kiện profile, vẫn phải kiểm datum/mod. |
| KL06 · Roll lỗi và datum thiếu | Node nấc 2 có D04, hoặc một node có cả D04+D05+D12. Tách ca không có digest/phiên bản datum được hỗ trợ. | Hai ca roll trả INVALID_MODS. Thiếu datum trả UNVERIFIED. K-X giữ candidate chưa công bố, không đổi node đã preview. |
| KL07 · Stat cap | Input scalar đã lưu, Regent A4 ở depth 9, D01/D02 cùng cap. | Hàm `scaleDungeonEnemy` thực trả 39.200 HP và 62,72 damage khi làm tròn hiển thị. Giữ windup Nện 66 tick và ba mốc wave. |

Kết quả là proof **tĩnh** ở các datum/pose đã ghi. Chưa chạy trận P4, dynamic adds, đo FPS, touch/desktop thật hoặc xác minh tree K-X. K-B rev4 vẫn chờ spec-lock.
