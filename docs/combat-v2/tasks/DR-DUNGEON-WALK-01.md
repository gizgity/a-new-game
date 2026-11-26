# DR-DUNGEON-WALK-01 — Khôi phục nhịp bước Q7C trong bản thử dungeon

Status: ACCEPTED · USER PLAYTEST APPROVAL
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-20
Source request: Người dùng báo “chưa có animation di chuyển, nhân vật chỉ đơn giản là đổi thế chân xong giữ nguyên” trong hội thoại hiện tại.

## 1. Kết quả và phạm vi

Renderer dungeon đổi sang một frame `move` rồi giữ nguyên. Khôi phục vòng hai pose theo quãng đường thực, bốn hướng và độ nhún Q7C. Phạm vi là hiển thị Player trong bản thử world dungeon. Điều khiển, va chạm, tốc độ, camera, geometry và assets thuộc baseline.

## 2. Thiết kế và binding

Dùng `idle` / `move` của atlas Q7C, với nhịp và độ nhún hiện hữu ở `PlayerVisual`. Vị trí đã áp qua world query quyết định quãng đường. Bỏ dịch chuyển snap khi vào phòng Boss khỏi nhịp bước. Supersedes: NONE.

[Chuẩn Q7C đã nghiệm thu](../../q7c/IMPLEMENTATION.md) · [Atlas Q7C](../../q7c/runtime/atlas-inspection.png) · [Lock world rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json).

## 3. Kiểm

- Đi xa hơn một chu kỳ bằng WASD và joystick. Hai pose và độ nhún thay đổi trên renderer thật.
- Dừng/cancel hoặc giữ hướng vào tường, Player về idle. Pause giữ frame; reset bắt đầu từ idle.
- Giữ hướng Q7C và quãng đường thực. Build/typecheck, đối chiếu trước/sau trên fixture.

## 4. Approval

Tái dùng phạm vi walk Q7C đã nghiệm thu qua “duyệt q7c đạt” ngày 2026-10-26. Feedback hiện tại giao sửa thiếu nhịp bước trong bản thử.

Người dùng xác nhận “duyệt” ngày 2026-11-20 trong hội thoại hiện tại, ngay sau khi nhận bản thử local dungeon P1 rev2 seed 808. Phạm vi nghiệm thu là vòng bước Player bằng hai pose Q7C theo quãng đường thực, độ nhún và trở về idle khi dừng.

## 5. Implementation và bàn giao

Hàm chọn pose và độ nhún được dùng chung với Q7C. Renderer dungeon nhận quãng đường của từng bước world đã được chấp nhận. Trước sửa có một pose và 0 lần đổi ở cả desktop lẫn touch. Sau sửa có hai pose và 3 lần đổi trong khoảng 126–130 world px. Chrome headless kiểm WASD bốn hướng ở 1440, joystick ở 390 dọc và 844 ngang, thả/cancel, giữ phím vào tường, pause/resume và reset. Typecheck/build và 313 test đều PASS. [Trace trước/sau](../../dungeon-redesign/evidence/DR-DUNGEON-WALK-01/browser.json).

Người dùng đã nghiệm thu nhịp bước. Thiết bị và trình duyệt người dùng thử chưa được nêu. Coverage tự động ghi ở trace Chrome.

**NEXT ACTION:** Tiếp tục theo HANDOFF ở lượt `$dungeon-planning next` khi người dùng giao.
