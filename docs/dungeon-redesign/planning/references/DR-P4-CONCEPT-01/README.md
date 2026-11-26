# Void Archer · DR-P4-ARCHER-T01 rev1

**Chờ người dùng duyệt visual** · 2026-11-25. Duyệt bộ dáng Void Archer, tỷ lệ và cách báo Quạt tên, Ngắm đường, Liên xạ trong bản ghép. [Bản xem có tua từng tick](review.html) · [Tám tư thế nguồn](void-archer-v1.png) · [Manifest](manifest.json).

Void Archer có mũ phẳng khe mắt, một vây vai gãy, áo chẻ tà tím và cung ngạnh bạc giữ tay trái. Tay phải kéo dây. Hình chiếm khoảng 2× Player/Grunt theo chiều cao thân đứng, cung vượt đỉnh mũ. Tách khỏi Archer thường nhờ vai lệch, mũ cứng và cung chẻ. Tách khỏi Warden nhờ thân hẹp, dáng kéo ngang và cung sáng. [Ảnh Warden và năm Grunt trên bản P2 đã nghiệm thu](layers/P2-baseline.webp).

![Ngắm đường, 390 dọc và năm Grunt](stills/M390-lanes.webp)

## Ba đòn

| Đòn | Nhận diện khi xem | Tick theo K-B rev4 |
| --- | --- | --- |
| Quạt tên | Kéo cung mở, năm hướng tách từ cùng gốc. Nét đứt khi báo, nét hổ phách trước phóng, chỉ còn từng viên khi bay. Có ca sáu hướng với D04. | Báo 48, một lần phát, bay tới hết range hoặc tường, hồi 36 |
| Ngắm đường | Archer hạ trọng tâm. Ba làn hẹp cùng hướng, hai khe sàn tối để né, dấu báo chuyển sang biên liền và sáng hơn khi active. | Báo 60, active 8, hồi 48. Mỗi làn rộng 0,6D và khe chuẩn 1,4D |
| Liên xạ | Ba hướng hẹp, ba dấu nhỏ trên cung cho ba lần phát. Dấu giảm lần lượt theo nhịp, QTE hoặc tài nguyên không xuất hiện trong HUD. | Báo 54, phát 54/69/84, hồi 42 sau loạt cuối. Đạn đã phát tiếp tục bay trong hồi |

[Bảng keyframe ba đòn](stills/patterns-mobile.webp) · [D04 sáu hướng](stills/M390-fan-d04.webp) · [Ngắm đường dừng ở cửa đóng](stills/M390-gate.webp). Bản xem cung cấp tua tick, play lại và thang xám. Các tọa độ shape, số hướng và độ dài clip nằm trong [snapshot cảnh](scenes.js).

## Kiểm nhất quán

| Hạng mục | Kết quả ở mức concept |
| --- | --- |
| Nhận diện và vật liệu | **PASS.** Cung ngạnh giữ khoảng âm, vây vai đổ một phía, chìm thân graphite/amethyst. Điểm sáng nằm ở cạnh bạc và khe mắt. Mũ phẳng đọc khác hẳn hood Archer thường và mão Warden. |
| Camera, tỉ lệ, pivot | **PASS.** Có bốn hướng đứng với lưng riêng, bốn pose chiến đấu minh họa hướng tây. Hình neo chân cùng camera K-W, body chuẩn hóa theo 80 world px, Player và Grunt 40. Tỷ lệ đã ghép trên ảnh chụp, không có frame sản xuất. |
| Palette và thứ tự đọc | **PASS.** Player mint/ivory ở trên layer cue. Báo sớm hồng `#FF6F87` nét đứt, cận phát hổ phách `#FFE599`, active `#FFEDCE`, đạn tím nhạt. Floor và HUD ở capture giữ nguyên. Vạch khắc xám chéo trên sàn có trong capture ban đầu và tồn tại cả sau hồi đòn. |
| Viewport, năm adds và thang xám | **PASS** ở các cảnh đã chụp. [320 dọc](stills/M320-fan.webp), [390 + 5 adds](stills/M390-lanes.webp), [cùng ảnh thang xám](stills/M390-lanes-gray.webp), [844 ngang](stills/L844-burst.webp), [1440 desktop](stills/D1440-lanes.webp). Cung và khoảng hở giữa các làn vẫn nhận ra khi bỏ màu. |
| Mép, góc và cổng | **PASS** cho dấu gần người chơi trong các ca chẩn đoán. [Bốn góc touch](stills/corners-mobile.webp) · [Bốn góc desktop](stills/corners-desktop.webp). Cảnh ép camera có thể cắt phần xa của làn khỏi viewport; HUD capture gốc vẫn là lớp trên cùng. Cảnh cửa đóng dùng `firstWallHit`, cho 3 làn dài 3,4996875D khi range gốc 7D. |
| Dùng ảnh và kiểm actual | **UNKNOWN** cho target runtime P4. Alpha nguồn kiểm để ghép bằng 8 vùng ảnh rời. Hướng chiến đấu còn lại, movement/hit/death, thiết bị thật, hitbox actual và playback gameplay thuộc bước sau. |

Nền và HUD là các lớp PNG từ capture Phaser của hồ sơ Warden rev1, seed 808 / reward 42, DPR 1, 320×720, 390×844, 844×390 và 1440×1000. Gốc vật thể và dấu ghép lấy camera `q=0,75` của K-W và hình học K-B rev4. HUD hiển thị trạng thái capture P3 của phòng chẩn đoán. Ảnh P2 Warden để đối chiếu là capture renderer trong bản đã nghiệm thu ngày 25-11. Ảnh ghép và các mốc tua là minh họa thiết kế, chưa đo combat thật, cảm ứng thiết bị, FPS hay Safari. [Capture Warden rev1](../DR-P2-CONCEPT-02/README.md) · [Hồ sơ nghiệm thu cảnh P2](../../../evidence/DR-P2-MILESTONE-REVIEW/ACCEPTANCE.json) · [28 ảnh kiểm và đồng hồ playback](view-check.json).

## Đối chiếu ba game

| Nguồn hình và bối cảnh | Điều áp dụng | Giới hạn |
| --- | --- | --- |
| **Furi · The Burst**, bài của studio ngày 09-03-2016, ảnh Burst Path/Hit, có clip trận từ 11-03. [Ảnh và bài studio](https://www.thegamebakers.com/try-again/) · [Clip trận](https://www.youtube.com/watch?v=GG2vW4u6r4I) | Phân biệt nhắm, loạt đạn và khoảng phản công. Dùng đầu vệt cắt rõ ở vật cản, nhịp rút cung riêng sau lần phát. | Build và thiết bị capture chưa có. Tường động, parry và góc camera khác P4. |
| **Hades II · Eris**, hình gameplay trong phần Eris, Early Access tháng 06-2024. [Khung trận và nguồn](https://store.epicgames.com/news/how-to-take-down-every-boss-in-hades-2-so-far?lang=en-US#eris-strife-incarnate) | Nguồn bắn và nhiều đe dọa trên mặt sàn cần phân biệt. Liên xạ giữ ba nhịp và vị trí các dấu gần thân, vệt bay tách khỏi dấu báo. | Không suy số đạn, collider, thời lượng hoặc thiết bị từ khung. |
| **Titan Souls · titan trong điện đá**, ảnh gameplay của nhà phát hành, game phát hành 2015. [Ảnh nhà phát hành](https://cms.devolverdigital.com/api/media/file/1760424068079-tital-souls-ss-06.jpg) · [Mốc phát hành](https://store.steampowered.com/app/297130/Titan_Souls/) | Dạng cung và một mũi tím vẫn phân biệt với sàn; áp dụng thân tối, một viền bạc sáng và vệt đạn cục bộ. | Tỷ lệ titan và cơ chế một mũi khác P4. Ảnh không cho biết build hoặc thiết bị capture. |

Nguồn ngoài chỉ dùng để đối chiếu. ImageGen nhận ảnh Archer Q7C, Warden P2 đã duyệt visual và cảnh P2 đã nghiệm thu làm input thật. [Prompt và provenance](prompt.json). Model và seed sinh ảnh không được cung cấp. Điều khoản dịch vụ áp dụng. Source concept và artwork production có quy trình riêng.

**Phạm vi duyệt:** Dáng và tỷ lệ Void Archer, cách phân biệt ba dấu báo/nhịp và cách trình bày ở kích thước chơi trong rev1. Quy tắc K-B và duyệt playtest theo gate riêng.
