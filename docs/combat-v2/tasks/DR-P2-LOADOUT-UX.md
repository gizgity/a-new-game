# DR-P2-LOADOUT-UX · Tích hợp Trang bị và Túi đồ

Status: ACCEPTED  
Kind: IMPLEMENT  
Revision: 2  
Ngày duyệt: 2026-11-24  
Nguồn duyệt: “duyệt, giờ apply nó vào game đi, theo đúng style hiện dùng”, hội thoại hiện tại.

Tích hợp [mẫu rev2](../../dungeon-redesign/evidence/DR-P2-LOADOUT-UX/README.md) vào panel Kỹ năng dungeon, lấy màu, header, typography, nút và glyph từ panel P3 hiện hành. Bấm từ ô kỹ năng hoặc hỗ trợ và lọc theo quyền sở hữu lẫn contract build. Túi đồ có Kỹ năng, Hỗ trợ và Nâng cấp. Mở cạnh ô trên desktop, bảng đáy trên touch. Khi chọn ảnh hưởng ô khác hoặc trả bản hỗ trợ về túi, hiện ảnh hưởng trước khi xác nhận.

Phạm vi supersede: cách chọn đích và túi gộp trong panel K-A đã khóa. Giao dịch thay hỗ trợ vào ô có sẵn trả bản trước về túi cùng một revision. Luật tương thích, cấp theo ô, số mảnh, tài nguyên, thời gian mô phỏng và quyền cửa sổ build theo [K-A hiện hành](../../dungeon-redesign/planning/specs/DR-P3_BUILD.md). Bộ hỗ trợ đầy đủ trong entry review phục vụ nghiệm thu giao diện.

Điều kiện kỹ thuật: build, regression giao dịch, UI game thực trên touch/chuột phím, kiểm đóng popup và quay lại game, cửa sổ pause thường chỉ xem và draft thưởng sửa được.

Kỹ thuật PASS. Build/typecheck, 435 test, Chrome cảm ứng mô phỏng 320/390/844 và chuột phím 1440 qua Wi-Fi. Ca trình duyệt kiểm đổi chiêu, lọc/gắn/thay hỗ trợ, hủy xác nhận, đổi chỗ hai chiêu phụ, phân giải, nâng cấp, quay lại chơi, đọc bộ ở pause thường và nhận thưởng qua draft P3 mô phỏng. [Bản và cách thử](../../dungeon-redesign/evidence/DR-P2-LOADOUT-UX/README.md#bản-trong-game) · [Trace](../../dungeon-redesign/evidence/DR-P2-LOADOUT-UX/game-browser.json).

**ACCEPTED — USER PLAYTEST APPROVAL.** Người dùng xác nhận “ok duyệt” ngày 2026-11-25 sau khi mở lại bản game Wi-Fi `loadout-game-r2`. Phạm vi nghiệm thu là Trang bị và Túi đồ trong game. Hội thoại không nêu thiết bị hay browser đã dùng.
