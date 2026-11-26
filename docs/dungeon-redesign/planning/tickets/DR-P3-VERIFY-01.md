# DR-P3-VERIFY-01 — Đối chiếu K-A và bàn giao bản chơi thử P3

Parent milestone: DR-P3
Kind: VERIFY
Status: DONE
Revision: 2
Session assignment: `$dungeon-planning next` ngày 2026-11-21 chọn đúng ticket này.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [S3 rev1](../specs/DR-P3_BUILD.md), [delta HUD/input rev1](../specs/DR-P3_HUD_INPUT_DELTA.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json).
Execution card: [DR-P3-VERIFY-01](../../../combat-v2/tasks/DR-P3-VERIFY-01.md).

## Phạm vi và đầu vào

Spec/targets P3 đã khóa, manifest ART, fixture CODE-07–09. Đầu ra của ticket là **Báo cáo kỹ thuật, actual-vs-target và checklist nghiệm thu P3**.

Cần hoàn tất [CODE-08](DR-P3-CODE-08.md), [CODE-09](DR-P3-CODE-09.md).

## Thực hiện và nghiệm thu

Chạy focused tests cho 72 cặp, 8 active, economy/offer replay, input timing/invalid và legacy isolation. Chụp cùng seed/state/viewport với target và đo phần R12 khả thi. Chơi chuỗi hai map giả lập milestone events, gồm pending/rollback/claim; ghi riêng từng chỗ inject.

Kiểm đủ H01–06. Đối chiếu move và action bằng hai ngón, kéo qua vạch giữa, hủy/resize/fresh press, cùng world point ở mép HUD trên hai thiết bị, chế độ giảm chuyển động, bốn góc và panel vi/en. Ghi bounds UI, camera, kết quả actor/cue tại mép, ảnh màu/grayscale và lời mô tả phần còn cần thiết bị thật. Smoke fixture P1 với layout lanes để bắt regression ngoài entry P3.

Giao version/entry, thao tác touch và desktop, kết quả mong đợi, coverage thật/thiếu. Có đường thử main→phụ→Dash, chọn draft→chuyển support→nâng ô→tiếp tục và ca Boss1. Ghi kết quả kỹ thuật/visual/playtest riêng, chỉ user nghiệm thu milestone.

Lưu report, trace và checklist tại `docs/dungeon-redesign/evidence/DR-P3-VERIFY-01/` kèm seed, revision, viewport, thiết bị/browser và kết quả thực tế. Xin nghiệm thu khi package đủ.

## Trạng thái bàn giao

**Technical PASS cho các ca đã chạy.** 378 test, typecheck/build, Chrome H01–H06, hai map với mốc được cấp, hồi quy P1 và đo R12 cục bộ. Hai sai lệch GLYPH-T01 rev1 đã sửa. Panel có dấu cấm cạnh glyph support không tương thích. HUD vẽ vòng theo tick hồi thật, đồng bộ với số giây. [Báo cáo và bằng chứng](../../evidence/DR-P3-VERIFY-01/README.md).

**Nghiệm thu milestone:** người dùng “duyệt tổng thể” ngày 2026-11-21 trên bản LAN sau sửa Tạm dừng. Coverage thiết bị và độ trễ giữ theo báo cáo. [Biên bản nghiệm thu](../../evidence/DR-P3-VERIFY-01/ACCEPTANCE.json).
