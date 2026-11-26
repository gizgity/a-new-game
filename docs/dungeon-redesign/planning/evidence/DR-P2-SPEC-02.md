# DR-P2-SPEC-02 — Kiểm ledger, bình và checkpoint

2026-11-22 · [S2 Encounters rev3](../specs/DR-P2_ENCOUNTERS.md) · [S2 Slice rev2](../specs/DR-P2_SLICE.md) · [Ticket](../tickets/DR-P2-SPEC-02.md).

## Kết quả chạy API hiện hành

Probe dùng source TypeScript hiện hành trong Node 25.2.1. Input K-W là generator v3, seed 808, node `dr-world-808-g3`, nấc 1/A0, modifier rỗng, snapshot `geometry-isolation-c00`. Digest `ef7949077dfb72700e2f1f2bd462401d49700a17814742c506bf4530ca6b0a1b` khớp P1 rev2. Các trạng thái progress/death sau đây được cấp trực tiếp cho API.

| API được chạy | Input và kết quả quan sát |
| --- | --- |
| K-A rewards · seed 42, catalog mở sẵn | Starter A1/A5/P9. Mid trả P8, A2, P7 và giữ nguyên khi trigger lặp. Claim P8 trả build rev1, gửi lại cùng lựa chọn sau khi đóng panel trả receipt cũ. Token cũ trả `wrong-session`. Boss trả P9, P4, A7 và giữ danh sách khi tạo lại trên cùng state. `playerAlive=false` trả `skipped/defeat`. |
| K-W WorldSession | Tổng 661/80. Progress 495/35 khóa cửa. Cấp 496/36 với draft pending thì vẫn khóa dù `eligible=true`. `progress` lúc pause trả `NOT_PLAYING`. Resume với 496/36 và pending=false thì mở. Request bị pause trả `STALE_REQUEST`; lùi >1D rồi qua bằng request mới chuyển `engaged`. `clear` với header hợp lệ chuyển `cleared`. |
| K-A node stats · vector scalar riêng | Mod giả lập B08 +8%/D10 −12% cho 0,96 charge, B07 +6%/D09 −10% cho 0,96 heal. Ba white ×4×0,96 = 11,52. Phần tức thời trên maxHP100 ở scalar này là 33,6. Input modifier của ca scalar tách khỏi seed 808. |

[Actions/input](../../../../src/game/dungeon/actions.ts) đã phát một lệnh bình qua chung `ActionFrame`; [input adapter](../../../../src/game/dungeon/actionInput.ts) lấy KeyF/pointer edge, bỏ repeat/cancel. [Resolver](../../../../src/game/dungeon/damageResolver.ts) giữ HP, áp Ward trước contact và trả kill/owner/batch. [World fixture](../../../../src/dungeonFixture.ts) hiện accept cửa trong move. P2 sẽ dời accept tới sau xét verdict/draft trong tick qua cửa. [P3 fixture](../../../../src/game/dungeon/fixtureRun.ts) dùng progress tiêm và checkpoint thưởng, chưa có bình/HoT hay settlement P2. Các trace dưới đây là **kỳ vọng từ đặc tả**, gồm kiểm số học và giao dịch trên giấy.

## E03–E06 · Vector expected cho triển khai

| Ca | Trước / tác động | Sau |
| --- | --- | --- |
| E03a · Hai ngưỡng cùng batch | World 808 có progress 495/661 và 35/80. Player kill một blue leader (3 kill-weight, 10 elite units) ở bước N. | 498/661, 45/80. Một mid pending, cửa khóa. Đóng/mở panel giữ P8, A2, P7 nếu reward build bằng starter ở trên. Claim P8 và đóng panel, sync progress trước move đầu khi resume mới mở. Probe API riêng đã kiểm đúng hai biên 496 và 36. |
| E03b · Draft đến lúc qua cửa | Đã mở cửa do kill-weight, elite 35/80. Tại N Player bước qua mặt phẳng và batch kết liễu blue leader. | Giữ Player phía dungeon trong N. Ledger ghi kill và mid pending. Request N bị hủy, gate khóa lại. Nếu Player chết trong N, defeat thắng cả draft/entry. |
| E03c · Trigger lỗi | Tiêm `empty-pool` rồi bỏ lỗi chẩn đoán, cùng seed, node và build rev. | Giữ HP, charge và progress N. UI báo lỗi, cửa giữ khóa, không có offer. Retry trả đúng pending của input cũ một lần. Pool thật nhỏ hiển thị đúng số. Không cho gọi vòng nếu lỗi dữ liệu chưa được sửa. |
| E04a · Heal và biên reuse | HP20/100, charge100, scalar 1, uống ở tick 100. Không hit. | HP55, charge60, reuse ở 130, HoT 101–340. Nhánh không uống thêm có HP60 ở 160. Pause sau tick 120 giữ HP56⅔ và còn 10 tick reuse, không bù khi resume. |
| E04b · Refresh ở biên | Từ E04a, thử ở 129 và 130 bằng hai press riêng. | 129 reject, HoT cũ vẫn tick. Tại đầu 130 HP = 55+29/12, uống → HP = 90+29/12, charge20, reuse ở 160. HoT cũ không tick ở 130, HoT mới bắt đầu 131 và dừng ở 221 khi HP đầy nếu không bị đánh. |
| E04c · Full trước hit | HP80/100, charge40, HoT cũ đang còn, F/pointer edge và 25 damage hợp lệ cùng tick. | Uống clamp HP100, charge0, HoT cũ bị thay và HoT mới không khởi tạo. Sau hit HP75. Trường hợp HP đã full đầu tick: reject bình, charge/reuse giữ nguyên kể cả bị đánh sau đó. |
| E04d · Bình với Ward và Dash | HP20/100, charge40, 64 damage từ hostile contact trong N, không có protection cũ. Một ca Ward A7 Lv1 commit cùng bình, một ca Dash sẵn và yêu cầu Ward cùng bình. | Ward case HP55 trước batch, Ward 30 hấp thụ, HP21 sau hit. Dash case bình vẫn hồi HP55, Ward nhường theo K-A, protection chặn hit. Cả hai còn charge0 và HoT 20 HP theo lịch. KeyF và nút touch đưa cùng kết quả từ cùng frame. Cancel/hold/repeat không tạo lượt uống bổ sung. |
| E05a · Tách nguồn | 3 kill white ở scalar 0,96, rồi white Volatile và blue escort Volatile tự nổ trong dungeon. Add white bị Player kết liễu trong Boss. | Ba kill +11,52 charge. Hai tự nổ +4 kill-weight/+1 elite unit, charge giữ 11,52. Add hợp lệ thêm +3,84 charge, không đổi hai thanh. Cleanup, replay kill ID và batch/token cũ giữ nguyên. |
| E05b · Charge trong batch | Trong Boss, HP thiếu, reuse sẵn, charge39 ở đầu N. Nhấn F, sau đó Player giết white add, scalar 1. | F reject vì thiếu. Charge43 sau batch. Fresh press N+1 còn đủ điều kiện thì uống, charge3. Ở nhánh charge99 và không uống, add chỉ nạp tới 100. |
| E06a · Cửa và tài nguyên | Cửa đã sẵn, qua hợp lệ, HP41/100 và charge37 cuối tick N−1. HoT còn 70 tick với scalar 1, Ward còn 30 tick, projectile dungeon đã bay nhưng không trúng trong N. | HoT cộng 1/12 HP của tick N. Hết N, Player ở bossEntry/mask engaged với HP41+1/12, charge37, HoT còn 69 tick và deadline Ward giữ nguyên. Projectile/nguồn ngoài bị cách ly. Token cũ hoặc request bị pause không đổi zone/mask. |
| E06b · Verdict tranh chấp | Boss và Player đều về 0 trong cùng batch, dù hit Boss trước. | Defeat. Không clear, pending, checkpoint hay refill. Nếu Player sống cùng batch thì stage verdict và kết thúc combat một lần. |
| E06c · Ghi pending lỗi rồi retry | Boss chết hợp lệ, Player sống HP18/100, charge27. Tiêm lỗi chuẩn bị checkpoint rev1. | Gate engaged, HP18/charge27, offer staged chưa tương tác được. Retry với cùng payload → cleared, HP100/charge100, bình/hai phụ/Dash sẵn, một pending K-A, rev1. Retry clear sau commit trả snapshot hiện hành. |
| E06d · Claim lỗi rồi retry | Checkpoint rev1 đã công bố, build rev1 từ mid, chọn P9 trong Boss. Tiêm lỗi trước publish claim rồi gửi lại cùng lệnh. | Lỗi giữ checkpoint rev1, build rev1 và pending cũ. Retry hợp lệ → checkpoint rev2, build rev2, đúng một copy P9 và receipt, pending null. Gửi lại cùng lựa chọn không đổi rev, chọn khác trả already-claimed. Reset/thay token loại mọi lệnh cũ. |

**Technical PASS cho hồ sơ, probe K-W/K-A và số học.** Phân xử P2, injection lỗi checkpoint P2 và F/touch trên thiết bị thật cần chạy sau lock với CODE-04/05/07. Không có kết quả playtest hoặc duyệt visual từ các vector này.
