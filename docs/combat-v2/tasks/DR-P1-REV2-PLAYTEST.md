# DR-P1-REV2-PLAYTEST — Bản chơi thử spec phòng bất đối xứng

Status: ACCEPTED · USER PLAYTEST APPROVAL (SPEC FIXTURE)  
Kind: IMPLEMENT  
Revision: 1 · 2026-11-19  
Source request: “next tới khi ra bản chơi thử đc, k cần dừng lại hỏi, feedback trên bản thử của spec only”.

## Phạm vi và quyền

User giao tiếp qua các bước cần thiết đến bản thử spec để phản hồi trong game. Quyền thử áp dụng cho fixture P1 trên nhánh dungeon rework. Approval concept rev2 và seed lấy theo [delta phòng](../../dungeon-redesign/planning/specs/DR-P1_ASYMMETRIC_RUN_DELTA.md). Chuyển động đề xuất được đưa vào bản thử theo yêu cầu mới, trạng thái visual và lock rev2 chờ phản hồi từ bản thử. Baseline [lock rev1](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json) là nguồn của camera, art pack, fog, budget, roster và contract gate. Bản thử giữ ranh giới simulation fixture. Combat, progression/save thật, mở milestone mới và Pages/main nằm ngoài scope.

## Kết quả cần thấy

- Mẫu phòng, cửa lệch, nhánh và đoạn vào Boss từ mask rev2 xuất hiện trong renderer tại C2 trên touch và desktop. Rev1 vẫn tái hiện qua `rev=1`.
- Mới cấp seed khác, Đặt lại giữ identity, URL seed chỉ định tái lập. Bản thử hiển thị seed để báo lỗi.
- Cửa thử dùng chính state reducer, chặn cùng tick engaged, báo ngưỡng ngay và chạy hai tấm trượt cỡ 300 ms. Pause giữ frame, reset/rebuild hủy animation, cleared có quyền ưu tiên.
- Giữ cue và Player trên cửa, dùng bản quyền/crop từ ART-01 của dự án. Motion kỹ thuật dựa trên [storyboard](DR-P1-GATE-CLOSE.md) và [đăng ký ngưỡng theo mask mới](../../dungeon-redesign/evidence/DR-P1-ROOM-SHAPES-R2/README.md#đối-chiếu-env-sương-và-minimap-trên-toàn-tuyến).

## Bàn giao

Typecheck/build và 313 tests đạt. Chrome kiểm seed/reset, touch, WASD bốn hướng, pause giữa chuyển động, va chạm hai chiều và các state pending/clear. Đã mở đúng build qua HTTP LAN và file offline. [Bản thử, checklist và ảnh runtime](../../dungeon-redesign/evidence/DR-P1-REV2-PLAYTEST/README.md).

## Nghiệm thu bản thử

Người dùng xác nhận “duyệt r” ngày 2026-11-19 trong hội thoại bàn giao bản chơi thử DR-P1 rev2. Phạm vi duyệt là fixture spec đã bàn giao, gồm phòng bất đối xứng, seed mới khi bấm **Mới**, giữ seed khi **Đặt lại** và chuyển động cửa Boss. Coverage thiết bị giữ theo báo cáo kỹ thuật. Hồ sơ khóa spec rev2 và nghiệm thu milestone theo workflow riêng.

NEXT ACTION — chuẩn bị gói khóa spec DR-P1 rev2 theo bản thử đã được duyệt khi user giao `next`.
