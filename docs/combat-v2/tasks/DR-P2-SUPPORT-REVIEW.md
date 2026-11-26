# DR-P2-SUPPORT-REVIEW · Đạn Chain và chi tiết kỹ năng

Status: ACCEPTED — USER PLAYTEST APPROVAL (mẫu rev2)  
Revision: 2  
Nguồn: phản hồi người dùng về Xuyên + Chain, thông số kỹ năng và tên hỗ trợ đang gắn, ngày 2026-11-25.

## Rev2 · Đạn tinh thạch và menu co giãn

Ngày 2026-11-25 user báo rev1 vẫn chỉ thấy xuyên, menu vỡ và chữ tràn, sau đó yêu cầu đạn gốc dừng ở địch đầu, chỉ hỗ trợ mới cấp nảy/xuyên và đổi tên chiêu. Tên trong mẫu là **Đạn tinh thạch / Crystal Bolt**. Hành vi gốc, Chain riêng và Xuyên riêng theo chỉ dẫn trực tiếp. Mẫu chọn nảy trước khi gắn cả hai. Phần A2 base +1 xuyên, thứ tự Xuyên trước và contact Chain cùng tick của K-A là **STALE đối với candidate A2 rev2**. Giữ A8, socket compatibility, chỉ số hỗ trợ và các approval trước theo đúng phạm vi.

Đạn gốc dừng ở lần trúng đầu. Chain chọn địch sống chưa trúng gần nhất trong 4D có đường nhìn, tối đa hai lần. Mũi đạn chuyển hướng và gây sát thương khi va chạm ở tick tiếp theo của hành trình. Xuyên cho đi thẳng qua hai mục tiêu, dừng ở địch thứ ba nếu chưa gặp tường hoặc hết tầm. Nếu cả hai cùng gắn, ưu tiên Chain khi có đích, dùng lượt xuyên cho các lần chạm còn lại. Đoạn bay nảy ngắn có tốc độ hạ theo khoảng cách để nhìn được góc rẽ. VFX dùng đầu đạn ngọc sáng và chớp chạm từ dữ liệu mô phỏng.

Menu tạm dừng gộp điều hướng thành Tùy chọn / Trang bị / Túi đồ. Bảng chọn hiện hỗ trợ đang gắn ở đầu, tên lựa chọn và thay đổi chỉ số bên dưới. Điện thoại dọc mở bảng từ đáy, điện thoại ngang mở bên phải để cuộn phần danh sách riêng. Mỗi hàng tự tăng chiều cao theo nội dung. [Bốn cấu hình chơi, clip, trace và ảnh](../../dungeon-redesign/evidence/DR-P2-SUPPORT-REVIEW/R2/README.md). Người dùng xác nhận “ok, đạt” ngày 2026-11-25 trong hội thoại sau khi nhận link Wi-Fi cổng 4193 với `v=support-r2&loadout=both`. Nghiệm thu mẫu Đạn tinh thạch, thứ tự Chain trước Xuyên và menu rev2. Thiết bị và trình duyệt người dùng chưa được nêu. SHA-256 của candidate.patch là `8769cbd98e2d4b0ec7e5f80939bf5d288aa4c3f53d0e2ff621622347d2524eb6`. Đã tích hợp vào P2 chính theo lượt `next`. Preset đọc query ở điểm vào fixture rồi truyền vào run để mô phỏng dùng được ngoài browser. [Bằng chứng bản tích hợp](../../dungeon-redesign/evidence/DR-P2-CODE-11-R4/README.md).

## Rev1 · Chain và Xuyên (lịch sử)

K-A hiện xử lý contact theo thứ tự Xuyên trước, Chain sau. A2 có một lượt xuyên cơ bản. Gắn Xuyên tăng thêm hai lượt, tức viên đạn đi thẳng qua ba mục tiêu đầu và có thể đổi hướng tại mục tiêu thứ tư. Gắn Chain cho tối đa hai lượt nảy tới mục tiêu đủ điều kiện, trong 4D, có đường nhìn và chưa trúng trong cùng lượt đạn. Hết tầm hoặc đụng tường có thể kết thúc viên trước khi Chain. [Contract K-A](../../dungeon-redesign/planning/specs/DR-P3_BUILD.md) · [Thứ tự projectile trong ghi chú Heist của Grinding Gear Games](https://store.steampowered.com/news/posts/?enddate=1600126492&feed=steam_community_announcements).

Hiệu ứng hiện hành diễn tả các lần nảy bằng nét nối. Mẫu rev1 dùng chính mũi đạn A2 đã duyệt, xoay và di chuyển trên từng đoạn lấy từ điểm chạm thật. Mỗi đoạn khoảng 3–6 tick trình bày và lóe tại đích, giữ cảnh không có nét kẻ đường bay của A2. Sát thương, tick chạm, điều kiện đích và thứ tự trong resolver tiếp tục theo K-A. Độ trễ phần nhìn của Chain là điểm cần đánh giá.

## Chi tiết kỹ năng và hỗ trợ

| Nguồn | Phần vận dụng |
| --- | --- |
| [Path of Exile 2 · Endgame Content Reveal, Support Gems 20:56](https://www.youtube.com/watch?v=ZpIbaTXJD4g&t=1256s) | Hỗ trợ gắn với từng kỹ năng và có thể sửa hành vi. Đặt số hiệu lực và thay đổi khi gắn trong ngữ cảnh của chính chiêu. |
| [UNDECEMBER · Rune Cast, Equipping and Using Runes](https://guide.floor.line.games/UD/en_US/detail/1166916576948300323) | Chọn Skill Rune để thấy Link Rune phù hợp, và chỉ số đã tính hiệu ứng Link Rune. Lọc theo ô đích rồi hiển thị delta từ build thật. |
| [Last Epoch · Attributes, ảnh scaling tags](https://support.lastepoch.com/hc/en-us/articles/46361892354843-Attributes) | Chi tiết mở riêng để xem chỉ số liên quan tới từng chiêu. Dùng nút Chi tiết luôn thấy được cho cả cảm ứng lẫn chuột. |

Mẫu có nút Chi tiết trong Trang bị và Túi đồ. Chiêu đang gắn dùng số đã tính theo cấp ô, hỗ trợ và modifier màn. Chiêu dự phòng xem số ở cấp 1. Chỉ hiện chỉ số có nghĩa với chiêu, chẳng hạn sát thương mỗi viên/cứ mỗi nhịp, tầm, nhịp phát hoặc hồi chiêu, khiên, thời lượng, Xuyên và Nảy. Ô hỗ trợ hiện tên dưới icon. Mở ô đã gắn sẽ thấy thẻ tên, mô tả và lựa chọn trả về túi ở đầu panel. Mỗi hỗ trợ tương thích có thay đổi chỉ số trước → sau khi gắn hoặc thay. Cửa sổ chỉ xem vẫn mở được chi tiết và hỗ trợ đã gắn.

## Bản kiểm và cách thử

[Chơi qua Wi-Fi](http://192.168.1.12:4192/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=support-r1). Vào **Tạm dừng → Kỹ năng → Trang bị → Chính → Đạn xuyên**. Gắn Chain vào ô trống và thử bắn gần bầy để thấy đạn đổi hướng. Gắn thêm Xuyên, mở Chi tiết và xem điều kiện nảy tại mục tiêu thứ tư. Bấm ô Chain đã gắn để đọc tên, hiệu ứng hiện tại và so sánh với món thay thế. Mở Chi tiết của Vùng trì hãm hoặc Giáp hộ thân trong **Túi đồ → Kỹ năng** để thấy thông số khác theo chiêu.

TypeScript của mẫu và build review PASS. Chrome qua Wi-Fi đã kiểm panel ở 320/390/844 touch mô phỏng và 1440 chuột, thêm pause chỉ xem bằng tiếng Anh. Mở Chi tiết đủ tám chiêu. Ca 390 giữa bầy quan sát hai đoạn nảy từ hit thật, đối chiếu sprite theo vị trí đoạn và kiểm buffer vẽ đường bay rỗng. Điện thoại thật và Safari đang chờ. [Trace UI](../../dungeon-redesign/evidence/DR-P2-SUPPORT-REVIEW/ui-browser.json) · [Tám bảng số](../../dungeon-redesign/evidence/DR-P2-SUPPORT-REVIEW/all-skill-stats.json) · [Trace Chain](../../dungeon-redesign/evidence/DR-P2-SUPPORT-REVIEW/chain-browser.json) · [Ảnh Chi tiết](../../dungeon-redesign/evidence/DR-P2-SUPPORT-REVIEW/390-skill-details.webp) · [Ảnh ô Chain](../../dungeon-redesign/evidence/DR-P2-SUPPORT-REVIEW/390-current-support.webp).

Build review độc lập dùng `.tmp/p2-support-review.config.ts` và các biến thể source tại `.tmp/p2-support-review/`. Tạo lại bằng `npm run build -- --config .tmp/p2-support-review.config.ts --outDir .tmp/p2-support-review-dist`. Phát Vite preview bằng outDir đó trên 4192. Bản P2 tại 4189 là đối chứng hiện hành.
