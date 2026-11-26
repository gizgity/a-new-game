# DR-P2-CODE-04 — Tiến độ, draft và cửa từ batch K-A

2026-11-23 · Nhánh `codex/dungeon-skill-rework`, nền `dc16744` · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-04.md) · [Encounters rev3 §3](../../planning/specs/DR-P2_ENCOUNTERS.md#3-ledger-bình-và-thứ-tự-tick) · [Lock P2 rev1](../../planning/locks/DR-P2_LOCK.json).

## Kết quả

- **E03a.** Vector tổng hợp đi qua 74/44, 75/45 và 76/46 trên hai mẫu số 100. Đúng biên 45% và 75% trong một tick tạo một draft và giữ cửa khóa. Mở draft dừng clock, đóng/mở giữ `P8, A2, P7` từ reward seed 42. Claim P8 tăng build lên rev1 một lần, receipt lặp trả cùng kết quả. Đóng draft đồng bộ lại cửa trước khi chơi tiếp.
- **E03b/c.** Cửa thật seed 808 đang mở ở 75/44. Bước qua được giữ ở phía dungeon, ngoài collider của cửa. Hit cùng tick đẩy lên 76/45, hủy request trước khi dựng Boss. Sau claim phải lùi quá 1D và bước qua mới, mask chuyển `engaged`. Ca tiêm `empty-pool`/`other-pending` giữ kill/charge, giữ cửa khóa và chỉ retry theo lệnh. Ba lần gọi dùng cùng run, node, seed, catalog và build rev0, cho lại đúng ba offer.
- **E05.** Ba white Player kill nạp 11,52 ở scalar 0,96. Hai Volatile tự nổ cộng 4 kill-weight/1 elite và giữ lượng charge. Khi ca tiêm cả kill lẫn tự nổ có hit kết liễu trước ranh giới, Player kill được tính một lần. Add white hợp lệ trong Boss nạp 3,84 và giữ hai thanh. Ca charge99 nạp tới 100. Đã kiểm replay, token cũ, zone/owner/kind sai và cleanup.
- **E06.** Lỗi dựng Boss và pause hủy request, cửa chưa đổi mask. Người chơi chết ngay bước qua cửa giữ progress trước batch và không xét draft/entry mới. Ca Boss và Player cùng chết trả defeat không verdict Boss. Ca Player sống trả verdict một lần, gate vẫn `engaged` để bên settlement xử lý. Projection bị reject hoặc thiếu batch/tick gap dừng công bố với lý do nội bộ.
- **Tuyến chính seed 808.** Dùng roster và mask K-W thật, tiêm một lần contact kết liễu A1 để chạy 551 kill qua resolver K-A và tiêm 30 terminal Volatile. Tử số tăng từ 568/80 tới **598/80**, trên tổng **661/80**, khớp `mainKill/mainElite`. Claim mở cửa. Tạo session mới với cùng seed bỏ progress và từ chối batch cũ. [Trace thực thi](trace.json).

## API bàn giao

`DungeonEncounterProgress` nhận session, roster, rewards K-A và bộ cấp header của session. Dùng `move` cho bước K-A, chạy batch trên pose trả về, rồi dùng `consume` để công bố snapshot và pose cuối bước. Caller K-B chỉ chuẩn bị encounter trong callback admission, cài encounter và cô lập nguồn damage cũ sau khi có `entry`. `registerBossAdds` ghi danh tính adds cho các batch tiếp theo. `charge` là lượng đã công bố sau cap, `chargeEarned` ghi lượng nạp trước cap cho chẩn đoán. Lệnh draft dùng header của session riêng với tick gameplay.

**Technical PASS.** `npm run build` gồm typecheck, `npm test` 410/410 với 7 ca mới. Vite báo cảnh báo kích thước chunk Phaser. Bằng chứng chạy trong Node, dùng fixture tổng hợp hoặc roster thật với đầu vào contact được tiêm như đã ghi. Uống bình/HoT, trận Boss, settlement, entry P2, HUD và playtest thiết bị thuộc các ticket tiếp theo.
