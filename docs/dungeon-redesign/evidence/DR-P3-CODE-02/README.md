# DR-P3-CODE-02 — Bằng chứng resolver

Ngày 2026-11-20 · **Technical PASS** · local worktree trên `dc16744` · lock DR-P3 rev1, Resolution rev1, Actions rev1, K-W rev2.

| Ca | Kết quả thực |
| --- | --- |
| Ma trận | Đối chiếu 72 cặp, 35 hợp lệ và 37 từ chối. Test thêm support trùng, vượt số socket và cấp ô không hợp lệ. |
| S01–S03 | A2 nhận 5 viên, 18,75 trước guard và 0,32s interval. A1 Lv5 hit 408 và echo 163,2. Timing A4 truyền qua `DungeonActions`, vào channel tick 8, pulse tick 12/16. Nhả ở 13 và giữ lại ở 14 cho pulse tiếp ở 26. |
| S04–S07 | Field 9,6 damage/pulse, slow 60% thường và 20% Boss, nhịp 0,5s. Ward thay bằng 92 và chặn ở 96 với maxHP160, HP giữ nguyên khi cấp khiên. A5 CD 3,5/5,25s theo B04/D11. Trụ chặn ở 8s, field/shield ra 6,4/4,8s trong vector duration. |
| W01–W05 | White Grunt ở depth9/Asc4 được 352,8 HP và 13,23 damage. Final đạt 39.200 HP và 62,72 damage. Khi maxHP 100→160, HP35→56 giữ tỷ lệ. Vector 3 white kill cho 11,52 charge trước giới hạn do P2 quản lý. |
| Volley, pierce, chain | 5 viên ghi một hit vào cùng Boss. Trace ba pierce rồi hai hop cho H1–H6. Viên đến muộn gặp target đã ghi và đi qua. Tường trùng điểm H4 giữ đúng H1–H3, tổng 56,25. Gate K-W đang mở/khóa và đóng giữa đường bay cho kết quả theo mask hiện hành. |
| Echo, Ward, batch | A5 commit ở 15, echo ở 26 trong family riêng với 96 damage. Dash hoặc đổi zone hủy echo chờ. A3 lấy vị trí Player lúc echo. Echo projectile quét từ tick kế, không phát thêm echo con. Ward hết hạn đúng tick. Ties của cast field/trụ, replay và cleanup giữ một kill có đúng owner/source. Batch song tử cho `playerAlive=false` ở cả hai thứ tự cast. |

`npm run build` (gồm typecheck) PASS. `npm test` PASS 342/342. Bộ focused PASS 18/18. Vite báo kích thước chunk Phaser như lượt trước. [Trace từ các test đã chạy](resolver.json) · [Focused tests](../../../../tests/dungeon-resolver.test.mjs).

## Giao cho các ticket tích hợp

- `resolveDungeonSkill` cấp timing, stat và cấu hình volley. CODE-05 dùng `supportsDungeonSkill` cho điều kiện compatibility. K-W/P5 là bên cấp modifier hợp lệ, P2/P4 cấp profile và hệ số rarity.
- `DungeonDamageResolver.step` nhận một frame mỗi tick chơi. Consumer cấp token, actor map và các ordinal cast/emission ổn định trong session. Impact tức thời ở fraction 1, projectile mới bắt đầu quét tick kế. Batch trả hit, killId và trạng thái Player. `wardFor` đọc snapshot Ward hiện tại. Consumer dùng killId cho progress/charge idempotent và xử lý terminal sau batch. Cleanup xóa projectile, echo và Ward của session.
- CODE-03/04 nối action với emission cho từng kỹ năng, pulse/shot và vòng đời field/trụ. Kết quả lượt này là kiểm logic Node với clock thật và world queries K-W. Fixture chơi tích hợp cùng playtest thiết bị nằm ở các ticket sau.
