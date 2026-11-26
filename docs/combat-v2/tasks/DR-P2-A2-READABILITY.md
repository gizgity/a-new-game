# DR-P2-A2-READABILITY · Độ rõ của Đạn xuyên

Status: IMPLEMENTED · VISUAL APPROVED  
Kind: CONCEPT  
Revision: 2  
Nguồn: “viên đạn nhỏ, ux k tốt, nhìn k thấy j”, hội thoại ngày 2026-11-25.

Baseline là Đạn xuyên A2 trong DR-P2-CODE-11 rev2. Mục tiêu thấy riêng đầu đạn trên nền và nhận ra lúc chạm trong bầy. Dùng lại frame mũi thoi và chạm của [target VFX đã duyệt](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md). Mẫu tăng độ dày viên đạn, độ rộng theo khoảng bay hợp lệ, alpha của viên chính, độ lớn của lóe nòng và dấu chạm A2. Dấu ngắm ngắn vẫn hiển thị theo pha đã duyệt. Phạm vi chỉ gồm cách renderer P2 trình bày A2.

Mẫu chạy game thật từ build riêng ở cổng 4190. Build review dùng transform trong `.tmp/a2-readability.config.ts`. Khi tái tạo, chạy `npm run build -- --config .tmp/a2-readability.config.ts --outDir .tmp/a2-readability-dist` rồi dùng Vite preview với outDir đó.

Ở cùng cảnh bắn dọc seed 808, khung sprite hiển thị từ 30,8 × 13,44 lên 33 × 23,2 theo đơn vị renderer trước zoom. Khung dấu chạm đầu tiên từ 16,72 × 13,65 lên 23,56 × 17,85. So ảnh 1:1 và kiểm trận thật bằng Chrome 320 Canvas, 390 và 844 touch mô phỏng, 1440 mouse WebGL. Trace có dấu ngắm, viên đạn và chạm quái, bộ vẽ đường bay rỗng. Build/typecheck PASS. [Trace hai bản](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/browser.json) · [390 cũ](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/baseline-M390-A2dart.webp) · [390 mẫu](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/candidate-M390-A2dart.webp) · [390 chạm quái](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/candidate-M390-A2contact.webp).

[Bản Wi-Fi rev1](http://192.168.1.12:4190/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=a2-readability-r1) là đối chứng cũ. Người dùng phản hồi “chưa đủ đẹp, xem các game khác làm thế nào đi”.

## Revision 2 · Đối chiếu và hướng vẽ

| Game và mẫu chính thức | Quan sát và vận dụng |
| --- | --- |
| [Torchlight: Infinite · Carino, Clockwork Ballet, 4,10–4,30 và 12,50–12,66](https://poster.xdcdn.net/xd-website/homepage/torchlight/videos/ss5_divineshot_en.mp4) | Khung 4,10 thấy từng đầu đạn có thân tối và mép nóng nên đếm được cả khi ra nhiều viên. Khoảnh khắc trúng sáng sắc hơn phần đang bay. A2 lấy phân cấp sáng và hình khối riêng của từng viên. Mật độ và vụ nổ trong clip thuộc build Carino. |
| [Last Epoch · Shadow Rend Bow, 3,00 và 3,56](https://forum.lastepoch.com/t/new-rogue-skills-and-class-updates-coming-to-last-epoch-march-26/80542) | Màu tụ ở nguồn, sau đó khối sáng đẩy ra theo hướng bắn. Hình đầu đòn phình rõ trước khi thon về nguồn. A2 vận dụng cú chuyển gọn từ lóe nòng sang một mũi đạn sắc. Hình bóng và thể tích lớn trong clip thuộc chiêu Shadow Rend. |
| [Diablo IV · Sorceress, khung 37 và 73](https://bnetcmsus-a.akamaihd.net/cms/gallery/NHTX8K6RPYHO1572717238667.gif) · [Bài VFX của Blizzard](https://news.blizzard.com/en-us/article/23746639/diablo-iv-quarterly-updatedecember-2021#VisualEffects) | Trên nền đá tối, phần gần trắng tập trung tại điểm tác động và quầng ngoài yếu dần. Blizzard cũng mô tả impact theo hướng đòn và ưu tiên báo nguy. A2 lấy tương phản tại đầu đạn và điểm chạm. Clip Sorceress là ca đọc sáng tối, tách biệt với hình đạn cần thiết kế cho CURSEBREAK. |

Đề xuất hình riêng theo Art Bible cho A2. Đầu đạn là khối mũi nêm ngắn, cạnh cắt ngà sáng, một khe jade và sườn tối. Lóe nòng co gọn, nhả thẳng ra mũi đạn tại nhịp phát thật. Khi xuyên quái, điểm vào lóe nhỏ và mảnh sáng bật theo hướng bắn. Điểm dừng tắt sắc tại đích. Dấu ngắm ngắn là lớp chỉ hướng trước khi bắn. Phạm vi chuyển động VFX bám trang thái A2 và các contact thật.

Tiêu chí concept rev2 là nhận ra riêng ba nhịp khai hỏa, đang bay và chạm ở 1×. Tại 320/390 px, đọc được đầu đạn khi bắn dọc và ngang, lúc xuyên hai mục tiêu và lúc chồng báo đòn. Xem bản màu và xám trong cùng bố cục game. Kiểm thêm chủ thể ở bốn góc và nhiều viên khi có Đa đạn. Hình mới cần mockup theo game-art trước khi trình duyệt visual.

Đã trình hình tĩnh để xem hình khối mũi đạn, lóe nòng và chạm. Tỷ lệ, chuyển động và phân lớp còn cần mẫu ở tỷ lệ game trước duyệt visual hoàn chỉnh. [Concept, provenance và giới hạn](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/concept-r2.md).

Ngày 2026-11-25, người dùng “oki duyệt” sau khi mở ảnh tĩnh. Đã dựng mẫu chuyển động trên bản game P2 review để đánh giá độ rõ ở tỷ lệ và tốc độ chơi. [Bản thử và kiểm kỹ thuật](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/motion-r2.md).

Người dùng xác nhận “oki duyệt” lần hai sau khi nhận bản Wi-Fi `a2-motion-r2` ngày 2026-11-25. Đã tích hợp đúng ba frame và nhịp rev2 vào bản P2. Typecheck/build, 436 test, replay 6.043 tick và Chrome bốn viewport PASS. [Bản tích hợp và bằng chứng](../../dungeon-redesign/evidence/DR-P2-A2-READABILITY/motion-r2.md#tích-hợp-vào-bản-p2).
