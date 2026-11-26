# DR-P2-SPEC-01 — Vector roster, sự kiện clear và AI

2026-11-22 · [S2 Encounters rev2](../../specs/DR-P2_ENCOUNTERS.md) · [Ticket](../../tickets/DR-P2-SPEC-01.md).

Chạy từ root bằng `node docs/dungeon-redesign/planning/evidence/DR-P2-SPEC-01/run-vectors.mjs` (Node 25.2.1 tại lượt này). Script đọc source K-W hiện hành và in [vectors.json](vectors.json). Dữ liệu thật gồm hai world được `generateWorld` tạo, roster, hash, tuyến chính và query đường đi. Cả hai dùng snapshot modifier rỗng để cô lập geometry. Seed 1 ở nấc 9/A4 là ca kiểm blue escort, ngoài lát cắt nấc 1/A0. Roll affix, danh sách terminal và phép cộng ledger là mô hình đặc tả. AI, combat và HUD P2 thuộc các ticket runtime.

## Roster và điểm tuyến chính

| K-W rev2, generator v3 | Bầy chính/phụ | Volatile chính (blue) | Kill-weight khi bỏ tự hủy → tính clear / tổng (mốc) | Elite units khi bỏ tự hủy → tính clear / tổng (mốc) | Player kills và charge thô cả hai ca |
| --- | ---: | ---: | ---: | ---: | ---: |
| Seed 808 · nấc 1/A0 | 38/7 | 30 (0) | 568 → 598/661 (496) | 80 → 80/80 (36) | 551 / 2240 |
| Seed 1 · nấc 9/A4 | 56/10 | 53 (1) | 926 → 981/1082 (812) | 333 → 334/334 (151) | 831 / 3524 |

- Sweep toàn polyline với radius 16 trên mask bỏ nhánh phụ. Lấy pack theo home, tiêm Player kill cho mọi member chính trừ Volatile, và self-detonation cho toàn bộ Volatile chính. Không tiêm terminal của pack phụ. Charge thô là tổng đóng góp trước cap, minh họa nguồn nạp. Replay gồm ID đã ghi, đổi nguyên nhân sau terminal, token cũ, zone sai, cleanup và giả self-detonation trên role khác. Kết quả cộng không đổi khi đưa các event đó vào mô hình.
- Seed 808 khớp digest đã ghi trong [P1 rev2 review](../../../evidence/DR-P1-REV2-REVIEW/browser.json). Cả hai sinh lại cùng digest, roster hash, draw count và affix hash. Seed 808 có white p000 (0 draw), blue p001 (`swift`) và amber p036 (`spines + swift`). Seed 1 có amber p014 (`rally + snareLine`), blue escorts nhận `escortSpeed`. Volatile p014/m005 là ca blue, khi tự nổ chỉ cộng 3 kill-weight và 1 elite unit.
- Hai mẫu thật đều qua 75% nếu bỏ tự hủy. Rủi ro là ở mức bảo đảm của K-W. Ví dụ biên **tổng hợp** mainKill 640/800 đúng 80%, bỏ 41 điểm tự hủy thì 599 < 600. Tương tự, mainElite đúng biên 45% mất 1 unit là dưới ngưỡng. Candidate giữ nguyên tử số bằng tổng phân bổ main khi toàn bộ main terminal hợp lệ. Vì K-W bảo đảm mainKill ≥80% và mainElite ≥45%, mô hình đạt cả hai ngưỡng mà không phụ thuộc tỷ lệ Volatile. Các mẫu xác nhận số học và cách nối roster, chưa chứng minh khả năng dọn tuyến trong một run chơi thật.

## Ca AI và contact để dùng sau lock

| ID | Input và kết quả kỳ vọng |
| --- | --- |
| E01 · Tỉnh và lan | Fixture góc dùng query K-W thật. A tại (120,72) thấy B tại (120,120) ở 1,5D. C tại (216,72) cách A đúng 3D nhưng tường chắn, và cách B >3D. Chỉ A có alert trực tiếp. B dậy do lan. C vẫn ngủ. Một bầy nằm ngoài tầm A và chỉ sát B sẽ không nhận relay của B trong tick này. Query đã kiểm hai LOS và đường vòng. |
| E02a · Hai bầy xin slot | Fixture AI tổng hợp từ bầy A/B cùng zone. Tick 100 mỗi loại có 7/5/3 đơn hợp lệ, spawn ID tăng. Nhận 6 melee, 4 ranged và 2 special ID thấp. Actor melee ID7 giữ lượt từ 100 và vẫn đi. Hai bầy chạy vào cùng góc ở 101, giữ các cue đã nhận. Grunt ID1 commit ở 126. ID7 còn đủ điều kiện nhận slot ở 127 trước một ứng viên mới từ 127, dù ứng viên mới có ID thấp hơn. |
| E02b · Leader và leash | Ca giả lập dùng p014/m005 và leader p014/m000. Volatile hộ tống speed 126,5 px/s trước D03/slow khi leader còn sống. Leader chết tại tick 220 → trở về 110 px/s ở lần tính kế. Escort còn HP 50, không respawn. Từ cách home 18D + 1 px, tương tác cuối ở tick 220, không có windup/recovery → chọn return sớm nhất tick 400. Giữ HP 50 khi về spawn và khi bị đánh thức lại. |
| E02c · Tường và đường về | Query radius 14 từ C (216,72) về A (120,72) trả đường qua (200,120) và (120,120). Đường thẳng mất LOS. Archer đã ngắm rồi mất LOS không quay đầu bắn theo Player, viên cũ chạm tường. Tách thân dùng sweep theo mask mới và vẫn để Player đi quanh góc. Phần chuyển state và path-cache chỉ là expected. |
| E02d · Hình và tie | Grunt nhận ở N, cue cone 90°/1,8D, commit N+26, hết recovery N+40. Archer commit N+39, đạn bắt đầu quét N+40. Bulwark commit N+45, cone 100°/2,8D. Volatile commit N+51. Projectile Player kết liễu nó ở fraction 0,5 bước cuối → có Player kill và hủy nổ. Lethal hit ở fraction 1 → self-detonation đã commit, không cấp kill/charge và resolve đĩa theo LOS/protection. Contact tường và actor bằng điểm thì tường thắng. |
| E02e · Affix | `spines` từ N phát quạt ±24° ở N+48, không shotgun. `delayedMarks` khóa ba tâm, phát ở N+60 dù Player rời tâm cũ, dấu khuất tường không gây hit. `snareLine` tại N+48 đến N+107: vào ngay N+48 nhận slow đến trước N+138, vào N+108 không nhận. Cả ba sớm nhất commit tiếp sau 300 tick từ commit trước. Guard 35% hoạt động ở pha tick 119, tắt ở 120, bật lại 300. Bulwark có cùng hướng guard 50% thì hit 100 còn 50, không cộng với 35%. |
| E05 · Tiến độ và charge | Ba white Player kills ×4×0,96 → 11,52 charge. White tự nổ cộng 1 kill-weight. Blue escort tự nổ cộng thêm 3 kill-weight/1 elite unit. Charge vẫn 11,52, số Player kills vẫn 3. Kết liễu blue trước commit là ca riêng cấp 8×0,96, vẫn chỉ cộng 3/1 một lần. |

**Kiểm tài liệu và vector đạt.** Khả năng chạy AI ở cảnh đông, contact của resolver sau tích hợp, tác động tới pacing/charge thực tế, visual và thiết bị chưa kiểm. Các chi tiết geometry, phân xử cùng deadline, RNG affix và nguồn clear vẫn là đề xuất cho lock P2.
