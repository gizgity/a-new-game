# DR-P4-SPEC-04 · Sếu Khâm Liệm

[Concept rev2 đã duyệt](../../references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json) · [K-B rev5 §2.5](../../specs/DR-P4_BOSSES.md#25-void-archer--sếu-khâm-liệm)

## Hình học đã chạy

Chạy từ root bằng `node docs/dungeon-redesign/planning/evidence/DR-P4-SPEC-04/probe.mjs`. Probe đọc trực tiếp source K-W/K-A của checkout bằng TypeScript, so digest thật với từng world SPEC-03 và bật mask engaged. Mỗi biến thể dùng bảy điểm đại diện. Base, D05 +15%, và D05 +15% với B06 +20% chạy riêng. Kết quả lưu hash các source trực tiếp và kiểm giá trị resolve thật của D03/D04/D12. Phạm vi áp dụng cho Archer ghi tại K-B.

| Snapshot | Gài từ ngay điểm mẫu | Gài sau tối đa 2D chuẩn bị | Hai lối né qua hai bên | Né cú lao trượt, quét, dây và bước chéo |
| --- | ---: | ---: | ---: | ---: |
| Base | 24/168 | 168/168 | 168/168 | 168/168 mỗi nhánh |
| D05 cap | 24/168 | 168/168 | 168/168 | 168/168 mỗi nhánh |
| D05 cap + B06 | 24/168 | 168/168 | 168/168 | 168/168 mỗi nhánh |

Khi điểm đặt đinh ban đầu sát biên, người chơi có thể đi bộ tối đa 2D về một chỗ mới **trước khi sếu khóa điểm đóng đinh**. Probe thử tám hướng và ghi vị trí mới trong tệp kết quả. Hai lối ở mép tính từ vị trí khóa sau khi đã chuẩn bị, với khoảng dự phòng 0,25D. Nếu Player đứng lại ở mép, kết quả từ vị trí ngay đó chỉ chứng minh những nhánh ghi cụ thể. Các nhánh phụ được chứng minh độc lập theo pose phù hợp, chúng không tạo thành một replay liên tục.

Seed 808 ở cap D05, né vòng mất 9 tick đi sau 12 tick phản ứng. Hai hướng đi khi đã khóa mỏ mất 8 tick mỗi hướng. Tại gate thật của seed này, một fixture cô lập va chạm bằng cách đặt đinh sao cho đĩa mắc chạm đúng fraction tường 0,3999 của sweep thân r32 dài 5D. Tường thắng đinh và Player khi cùng fraction. Khi bỏ contact tường trong vector thứ hai, đinh thắng Player cùng fraction. Khi Player chạm sớm hơn 0,01 fraction, K-A có thể nhận hit trước và mỏ vẫn tiếp tục tới đinh. Fixture hòa thời điểm dùng contact Player giả lập. [Từng datum và witness](results.json)

## Vector bàn giao K-A và K-E

Clock tính theo tick 60 Hz. Timeline lấy S = 0 riêng cho mỗi nhịp đầu bảng. Các hàng sau bảng là kỳ vọng cho runtime sau lock.

| Ca | Kỳ vọng |
| --- | --- |
| Đóng đinh trúng, né, hoặc chặn | Pulse tick 54. Cả ba ca đặt đúng một đinh ở tâm đã khóa. Cửa xếp vị trí từ tick 54 tới lần sớm nhất khóa tiếp theo ở 114. |
| Sải mỏ trượt hết range | Cue tick 0, commit 60, sweep 61–80. Hồi 36 rồi gap 24. Lượt sớm nhất tick 140. Bị wall dừng sớm thì tính từ cuối tick wall. Hai cú trượt cùng đinh ưu tiên Thu dây ở lượt kế tiếp. |
| Sải mỏ mắc | Đinh ở 3D, mỏ chạm vào radius 0,6D khi đã đi 2,4D ở tick 70 fraction 0,6. Hở chuông tới tick 190 fraction 0,6. Lượt mới sớm nhất tick 214 sau hồi và gap. Hit gốc 21,5 tại 70/0,5 đưa 21,5 sang defense, tại 70/0,7 đưa 32,25. Echo đưa 8,6, hop chain và DoT giữ giá trị nguồn. |
| Quét cánh, Thu dây | Quét active [48,56), hồi đến 98, lượt kế sớm nhất 122. Dây active [54,62), thu đúng đinh khi hết active ở 62, hồi đến 98, lượt kế sớm nhất 122. Cả hai giữ đúng một nhóm hit trên Player. |
| Bước chéo | 36 tick ở bên hợp lệ, sau đó khóa mới đủ 60 tick. Bước kết thúc sớm nếu mất đường, lấy hướng từ vị trí hợp lệ cuối. Cả hai bên bị chặn thì bắt đầu xét hướng từ pose cũ. Test cả player đổi góc trong bước và đổi hướng sau khi cue đã khóa. |
| Direct vượt 75%, phản công vượt 50% và 25% | Base 2.400 HP. Từ 2.000 nhận hit trực tiếp 300 → 1.700, xếp wave 75. Trong cửa hở, hit gốc 800 → 1.200 damage và còn 500 HP, xếp tiếp 50 rồi 25. Hàng đợi sau batch giữ đủ ba mốc theo thứ tự nếu chưa phát wave. Cả ba chờ hết nhịp và recheck pad/cap/240 tick. Replay cùng batch giữ nguyên queue. Nếu cú mắc xảy ra trong batch xuống 50% thì latch dùng HP cuối batch. |
| Cùng tick có deadline và terminal | Chết trước pulse tại fraction đầu tick thì pulse không đặt đinh. Chết cùng batch với đòn đã nhận thì xử lý hết batch, sau đó hủy đinh/dây/cue/latch theo token. Cả hai chết ưu tiên defeat, không wave mới hoặc reward. Reset trong bước chéo hay Thu dây tạo token mới. Retry từ token cũ không thu đinh hay phát hit của token mới. |
| Modifier đã resolve | D03 tăng tốc approach theo cap +15%. D05 chỉ tăng bán kính vòng và cánh. D04 và D12 không nhân đinh hoặc đổi tốc/lịch lao. K-X vẫn xét hiệu lực toàn node trên tuyến. |

Probe xác nhận hình học và source stat. Các vector clock, va chạm đầy đủ với Player di chuyển, wave, lifecycle và hệ số damage là điều kiện kiểm cho CODE-02/06 và VERIFY-01. Áp lực add động, đường Camera/HUD và playtest trên thiết bị thuộc bản tích hợp.
