# DR-P3-TOUCH-PAUSE-01 — Điều kiện tự mở Tạm dừng

Status: ACCEPTED · USER PLAYTEST APPROVAL  
Kind: IMPLEMENT · Revision 1 · 2026-11-21  
Source request: Người dùng báo Tạm dừng tự mở khi bắt đầu di chuyển hoặc ngắm trên bản LAN, hội thoại hiện tại.  
Owner approval: [DR-P3 spec lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json), [Actions rev1](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md) và [HUD/input delta rev1 H01–H04](../../dungeon-redesign/planning/specs/DR-P3_HUD_INPUT_DELTA.md).

## Phạm vi

Trước sửa, `DungeonActionInput` mở pause ngay khi cửa sổ phát `blur`, kể cả khi tài liệu vẫn có focus. Chrome tái hiện cùng biểu hiện khi cấp blur giả lập lúc bắt đầu chạm. Sự kiện gốc từ thiết bị người dùng chưa được ghi trực tiếp.

Sau sửa, việc bắt đầu di chuyển hoặc ngắm tiếp tục khi trang còn focus. Pause thật vì tab bị ẩn, cửa sổ mất focus, nút Tạm dừng hoặc Escape vẫn theo H04. Phạm vi là định tuyến `blur` trong entry P3, với layout, gameplay, glyph, metadata spec lock và entry P1 theo baseline đã duyệt.

## Kiểm tra và bàn giao

Ca Chrome dọc/ngang với input pointer thật của trình duyệt và ca tiêm `blur` lúc chạm. Kiểm tab thật bị đưa xuống nền, Escape, pause chủ động và fresh press. Build và tests trước khi cập nhật preview LAN. Thiết bị người dùng xác nhận lại qua link đã cập nhật.

**Technical PASS.** Chrome seed 808 ở 390×844 và 844×390 nhận joystick và preview xuyên qua `blur` được tiêm lúc bắt đầu chạm khi `document.hasFocus()` vẫn đúng. Baseline mở Tạm dừng trong bốn ca tiêm. Chuyển sang tab thật và Escape tiếp tục mở Tạm dừng. Unit test kiểm focus rời thật và tab ẩn. Typecheck/build và 379 test PASS. Bản build `dungeonActionFixture-BJsTB3eF.js` đã chạy trên preview LAN cổng 5173. [Trace trước/sau](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/touch-pause.json).

**Nghiệm thu bản sửa.** Người dùng xác nhận “oki duyệt” ngày 2026-11-21 trong hội thoại hiện tại, ngay sau khi được gửi link LAN `touchPause=1` và hướng dẫn kiểm joystick, Phụ 1. Approval áp dụng cho sửa lỗi Tạm dừng tự mở, trên bản `dungeonActionFixture-BJsTB3eF.js`. Mẫu điện thoại và trình duyệt chưa được nêu.

**NEXT ACTION** Chờ người dùng giao planning DR-P2 sau [nghiệm thu tổng thể DR-P3](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/ACCEPTANCE.json).
