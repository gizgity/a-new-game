# DR-P3-CODE-06 · Kiểm starter và thưởng theo checkpoint

Ngày 2026-11-20 · worktree `codex/dungeon-skill-rework` trên `dc16744`. Technical PASS theo [Rewards rev1 §1, §3–4](../../planning/specs/DR-P3_REWARDS.md) và [card A-H2](../../../combat-v2/tasks/DR-P3-CODE-06.md).

| Ca | Kết quả quan sát |
| --- | --- |
| Seed 42, catalog mở sẵn | Starter A1/A5/P9. Mid A7, P7, P4. Sau khi nhận P7, Boss 1 cho P9, P7, A7. |
| Seed 42, catalog đầy đủ | Starter A1/A6/P9. Mid P9, P5, A8. Sau khi nhận P5, Boss 1 cho A7, P4, P8. Đảo thứ tự catalog và gọi RNG world độc lập giữ nguyên kết quả ở cả hai vector. |
| Catalog, pool nhỏ và hết active | Từ chối seed/schema/catalog sai trước roll. Pool chỉ có P8/P9 trả hai offer. P4 có thể xuất hiện nhờ active dự phòng. Boss 1 ưu tiên phụ mới nếu có. Khi A7 đã nhận ở mid, Boss 1 giữ draft và cho trang bị A7 từ túi bằng giao dịch build. |
| Mid và reload entry | Pending chưa mở panel từ chối claim. Kiểm sai claim ID, lựa chọn, revision và token/run/node. Nhận P7 thêm đúng một bản vào túi. Retry sau đóng panel trả receipt cũ cùng build hiện hành. Reload entry bỏ copy/receipt trong node dở, roll lại đúng offers và từ chối token cũ. |
| Checkpoint Boss trong bộ nhớ | Ghi lỗi ở bước tạo pending hoặc claim giữ snapshot cũ. Retry ghi một pending, sau đó một claim. JSON round-trip giữ thứ tự offers, build và receipt. Claim A7 thêm một active dự phòng, callback khác lựa chọn hoặc từ n1 sau sang n2 bị từ chối. |
| Cadence chín nấc | 17 ID claim khác nhau, gồm 9 mid và 8 Boss. Chọn một active và 16 support để được 17 copy tính cả starter. Boss cuối thắng và ca Boss/Player chết cùng batch không tạo pending Boss. |

`npm.cmd run build` gồm typecheck PASS. `npm.cmd test` PASS 372/372, gồm 8 ca tập trung. [Trace do các test xuất](rewards.json).

`rollDungeonStarter` dùng khi tạo lượt. `triggerDungeonReward` trả pending hoặc receipt hiện có khi lặp trigger. `claimDungeonReward` kiểm context và trả snapshot cập nhật cùng receipt. Claim ID dùng mã hóa JSON của bộ `(runId,nodeId,kind)`. Copy ID ghép ID nguồn với support ID. Consumer giữ các ID này nguyên dạng qua serialize/reload.

CODE-07 nối các phép chuyển trạng thái vào fixture và cấp token/cửa sổ từ session thật. Chủ session xử lý tuần tự với `editDungeonBuild`. Với checkpoint, chủ session lưu snapshot do hàm trả về rồi publish khi ghi thành công. Lượt này kiểm hợp đồng đó bằng adapter bộ nhớ. Nguồn tiến độ và Boss được tiêm từ test. Ghi đĩa, bank/refill/tree và kết thúc lượt thuộc P5. Giao diện và playtest P3 còn ở các ticket tích hợp và nghiệm thu.
