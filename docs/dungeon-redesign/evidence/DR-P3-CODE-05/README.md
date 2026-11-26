# DR-P3-CODE-05 · Kiểm giao dịch build

Ngày 2026-11-20 · worktree `codex/dungeon-skill-rework` trên `dc16744`. Technical PASS theo [Rewards rev1 §1–2](../../planning/specs/DR-P3_REWARDS.md) và [card A-H2](../../../combat-v2/tasks/DR-P3-CODE-05.md).

| Ca | Kết quả quan sát |
| --- | --- |
| Chuẩn bị | Từ chối phân giải active và copy đang gắn. Phân giải copy trong túi cộng 2 mảnh. Gửi lại lệnh cũ bị từ chối do revision, gửi cùng copy với revision mới bị từ chối do copy đã mất. Nâng main lên Lv2 hết đúng 2 mảnh. |
| Combat và draft | Context chưa mở panel từ chối upgrade. Mở draft thì nâng Lv2/3/4/5 với số dư 18/14/8/0. Lỗi sai token/run/node, sai cửa sổ, ô trống, thiếu mảnh và cấp trần trả nguyên snapshot hiện hành. |
| Equip | Chọn lại active hiện tại giữ revision. Đổi main A1→A2 giữ P7 ở socket cũ, trả P4 về túi. Khi chọn A5 đang mang vào ô phụ trống, ô cũ trở thành trống và A5 chỉ xuất hiện một lần. Sai vai trò hoặc chưa sở hữu bị từ chối. |
| Chuyển support sau Boss | Hai P9 ở hai active hợp lệ. Chuyển vào socket trống của ô đã có P9 bị từ chối do trùng loại. Sau khi tháo bản cũ có thể chuyển bản kia. Kiểm sai nguồn, socket đã chiếm, không tương thích và giới hạn 3/2/2. |
| Pause với clock và resolver thật | Hoán đổi A5 Lv3 và A7 Lv1 giữ cấp 3/1 theo hai ô, hai deadline lần lượt 435 và xấp xỉ 891. P4 về túi, P9 giữ socket sub2. Ward giữ capacity 37,5 và deadline, HP giữ 41. Lần thử cast ngay sau resume còn bị chặn bởi hai CD. Ca đổi active trong lúc đang windup hủy ở tick resume và chưa tiêu CD. |
| Checkpoint lỗi rồi retry | Adapter trong bộ nhớ mô phỏng ghi lỗi. Snapshot hiện hành giữ nguyên. Retry ghi rồi publish đúng một build mới. Gửi lại revision cũ bị từ chối trước khi ghi. Build đã thử round-trip qua JSON. |

`npm run build` gồm typecheck PASS. `npm test` PASS 364/364, gồm 7 ca tập trung. [Trace trước và sau giao dịch](transactions.json).

`editDungeonBuild` nhận snapshot hiện hành và context do chủ session cấp, trả build kế tiếp hoặc lý do từ chối. Các socket dùng chỉ số từ 0. Lệnh được xử lý tuần tự tại chủ session, lấy revision vừa publish cho lệnh kế. Với checkpoint, caller ghi thành công rồi mới publish kết quả. Payload build chỉ mang trang bị và mảnh, tài nguyên và deadline vẫn thuộc simulation.

Ca combat dùng clock, resolver và Ward thật trong test, với tọa độ/LOS fixture. Nối state vào entry P3, giữ binding khi có nhiều lần chỉnh trong cùng panel và kiểm luồng touch/desktop thuộc CODE-07/09. Lưu đĩa và kiểm lỗi ghi trên thiết bị thuộc P5.
