# Void Archer rev2 · Sếu Khâm Liệm

**Đề xuất thiết kế và visual, chờ người dùng duyệt · 25-11-2026.** Khi hai cánh sếu mở ngang, cái cổ dài trở thành mũi nỏ. Đứng sau chiếc đinh vừa được bắn xuống nền, chờ sếu hạ cổ rồi bước lệch một nhịp. Mỏ ngạnh sẽ mắc đinh, ngực bật mở và để lộ quả chuông đồng. Lần đầu người chơi có thể tình cờ làm nó ngã. Lần sau họ có thể tự chọn nơi nó ngã.

![Ba khoảnh khắc của cú mắc mỏ](sequence.webp)

[Chọn một cách đối phó và xem từng nhịp](review.html) · [Ba tư thế gốc](heron.png) · [Phòng Warden P2 đã nghiệm thu](../layers/P2-baseline.webp)

## Ba trận đã đối chiếu

| Trận và nguồn | Điều quan sát được | Quyết định cho Sếu |
| --- | --- | --- |
| **Titan Souls · Brainfreeze.** Bản demo có người chơi trực tiếp tháng 6-2014, phát hành sau đó trên PC/PS4/Vita. [Tường thuật bốn trận của người chơi demo](https://gameinformer.com/games/titan_souls/b/playstation_vita/archive/2014/06/14/titan-souls-nods-to-from-software-go-deeper-than-its-name) · [Khung hình khối băng và lửa](https://gameguideworld.net/wp-content/uploads/2015/05/Titan-Souls-Brainfreeze-2-1024x576.jpg) · [Giải thích của Acid Nerve](https://blog.playstation.com/2014/07/03/the-origin-of-titan-souls-on-ps4-ps-vita/) | Chính khối băng trượt lên công tắc để thắp lửa. Vị trí người chơi dẫn boss đi quyết định lúc có thể đánh phần bên trong. | Đinh do sếu đặt, mỏ do sếu khóa, đường nối do người chơi chọn. Boss vẫn nhận sát thương khi đứng. Bỏ điều kiện hạ trong một hit và yêu cầu sửa phòng. |
| **Furi · The Burst.** Hồ sơ kèm hình Burst Path và clip của đạo diễn sáng tạo, 03-2016. [Bài của The Game Bakers](https://www.thegamebakers.com/try-again/) · [Gameplay của trận](https://www.youtube.com/watch?v=GG2vW4u6r4I) | Tay súng kết hợp đường ngắm với vật che và đường bị chặn. Vị trí đứng mang hậu quả khác nhau dù vũ khí vẫn là súng bắn tỉa. | Đinh tạo một mốc chung cho hai bên. Trên cùng mặt sàn, người chơi chọn nấp sau đinh, cắt ngang dây hoặc đi vòng. Chỉ giữ một đinh để xem được cả hai đầu trên điện thoại. |
| **Young Souls · Fazmore.** Bài có minh họa của Jérôme Fait, 1P2P Studio, 17-08-2021 cho bản PS4. [Phần Designing monsters và tình huống giữ xa](https://blog.playstation.com/2021/08/17/behind-the-creative-boss-design-of-rpg-brawler-young-souls/) | Fazmore dùng hỏa lực ở xa và có thể áp sát đánh người chơi giữ khoảng cách quá an toàn. Nhà thiết kế gắn hành vi với lựa chọn vị trí của người chơi. | Sếu trả lời theo vị trí ở đầu nhịp. Cận chiến đọc cánh để vòng ra sau, tầm xa đọc đinh để đổi trục. Đổi bên khi nửa máu luôn có bước chân thật và một lượt báo đòn mới. |

Các nguồn trên phục vụ phân tích cơ chế. Không rõ thiết bị ghi từng khung hoặc build chính xác. Hình riêng của CURSEBREAK lấy từ ImageGen với ba input nội bộ ghi trong [manifest](manifest.json).

## Một trận diễn ra thế nào

**Lần gặp đầu.** Sếu đứng bằng một chân, nhấc đầu như đang nghe. Nó đóng đinh đúng nơi người chơi đứng lúc vòng răng cưa xuất hiện. Khi đinh vừa cắm, cánh mở từng bên, lộ dây cung giữa hai đầu cánh. Trong lượt đầu có đinh, nó luôn thử Sải mỏ. Người mới chạy ngang vẫn sống. Người nhận ra chiếc đinh có thể quay đầu gài bẫy.

| Nhịp | Dấu báo và quyết định | Kết quả đề xuất ở 60 tick/s |
| --- | --- | --- |
| **Đóng đinh** | Nhấc chân. Vòng răng cưa cố định dưới chân người chơi, tâm cách thân sếu 2–6D. Chọn chỗ né chính là chọn chỗ chiếc đinh sẽ nằm. | Báo 54 tick, đập một lần trong đĩa 0,75D, 12 damage, cắm đúng tâm dù trúng hay trượt. Đinh cùn khi đã cắm, đi xuyên được. Có 60 tick để xếp vị trí trước khi sếu có thể khóa đòn mới. |
| **Sải mỏ** | Hai cánh banh ngang, cổ thẳng. Một hành lang rộng 0,8D hướng về điểm đã chụp. Đưa đinh vào giữa trước khi cổ thẳng rồi bước khỏi hành lang. | Báo 60 tick. Lao tối đa 5D trong 20 tick, một hit 18. Mỏ chạm đinh trước thì dừng, tiêu đinh và gục 120 tick. Trượt thì người chơi có 36 tick hồi để phản công, đinh còn lại. |
| **Quét cánh** | Ở sát sườn khi sếu rình, chỉ một cánh nâng lên. Quạt 150°, bán kính 2,25D về phía cánh đó. Vòng qua đuôi để giữ cận chiến hoặc lùi khỏi mép quạt. | Báo 48, quét 8, thu 42 tick. Một hit 14. Sếu giữ nguyên chân trụ và đinh trong suốt nhịp này. |
| **Thu dây** | Khi con mồi giữ xa và lệch hướng đinh, dây võng nối sếu với đinh, sau đó mới căng. Có thể đi qua trước lúc căng, đi vòng đầu đinh hoặc đứng ngoài đoạn để tiếp tục bắn. | Báo 54, căng 8, hồi 36 tick. Một hit 10 trên dải rộng 0,6D giữa hai đầu. Hết active thì thu đinh, lượt đóng kế tiếp tạo bố cục mới. |
| **Bước chéo** | Từ 50% HP trở xuống, sau lần gục đầu tiên ở nửa trận này, sếu có thể đổi chân trụ trước cú lao. Người chơi thấy nó di chuyển, có thể dịch sang bên kia đinh để đón nó. | Thay tối đa mỗi lượt Sải mỏ thứ hai sau khi điều kiện mở. Bước ngang 1,5D trong 36 tick, vô hại. Sau đó lấy hướng mới, báo đủ 60 tick rồi mới lao. Gặp tường thì bỏ bước ngang và báo lao từ vị trí thật. |

**Chuông lộ.** Dáng gục thấp và hai nét rung hai bên chuông báo đã gài thành công, kể cả khi tắt âm hoặc hiển thị xám. Trong 120 tick, đòn trực tiếp đánh trúng collider thân được nhân 1,5 trước bước làm tròn K-A. AoE có hit trực tiếp lên thân cũng tính. DoT và proc thứ cấp giữ hệ số thường. Dùng cùng mục tiêu Boss cho auto-aim, đánh tay và chạm. Sát thương ngoài nhịp này vẫn đủ để kết thúc trận. Người chơi có thể dành cửa phản công để dọn tiếp viện hay dùng bình nếu đang bị ép.

**Luật chọn đòn.** Sau hồi có gap 24 tick, riêng sau Đóng đinh dùng cửa 60 tick kể trên. Khi chưa có đinh thì chọn Đóng đinh. Lượt đầu và lượt kế sau một Quét cánh ưu tiên Sải mỏ để luôn có cơ hội gài. Sau đó xét lần lượt khoảng cách ≤2,25D cho Quét cánh, hoặc >5D và đường mỏ không thể mắc đinh cho Thu dây. Các ca còn lại chọn Sải mỏ. Sau hai cú lao trượt trên cùng đinh, ưu tiên Thu dây lần tới. Mọi quyết định lấy snapshot lúc báo, độc lập với thiết bị, input đang giữ và RNG. Một bước tái định vị tiếp cận theo K-W chỉ phục vụ tìm pose hợp lệ. Chờ khi thiếu pose hoặc lối thoát. Cửa đầu không buộc né trong thời gian còn lại sau khi đạn đã phát.

**Ví dụ phân biệt các nhánh.** Với đinh tại (0,0), sếu tại (102,0) world px và 1D = 32 px, đứng (-39,0) lúc khóa rồi bước sang (-39,33) khiến trục lao qua đinh. Đứng (-32,-65) từ trước sẽ làm trục lệch đinh khoảng 45 px, ngoài ngưỡng mắc 0,6D. Đứng (83,45) ở lượt chọn tự do gợi Quét cánh. Giữ (-52,76) ở lượt tự do gợi Thu dây. Các phân cảnh cận/xa bắt đầu sau lượt dạy. Dải lao kết thúc ở cự ly hoặc vật cản đầu tiên. Nếu cùng thời điểm thì tường ưu tiên trước đinh, đinh trước Player. Đinh chặn phần còn lại của đường lao và đủ rộng để gài bằng đi bộ.

## Delta so với R08 và K-B rev4

Người dùng yêu cầu làm lại sau khi xem rev1 vì tạo hình bình thường, các đòn lặp và Boss giống quái nhiều máu. Rev1 rút khỏi lượt xin duyệt. **Phạm vi xin duyệt rev2** gồm dáng sếu-nỏ, nhịp đinh → dụ lao → mắc mỏ → hở chuông, các câu trả lời cận/xa và bước chéo. Các số là ứng viên để kiểm tiếp theo. [K-B rev4](../../../specs/DR-P4_BOSSES.md) và [R08](../../../../REVIEW_V1.md#r08) lưu baseline cũ. Thay đổi chỉ áp dụng cho slot Void Archer.

Nếu chọn hướng này, thay ba hàng Quạt tên / Ngắm đường / Liên xạ và thứ tự quay vòng của Archer trong K-B. Cần bổ sung định danh đinh theo token/cast, va chạm mỏ–đinh một lần, hủy đinh/dây đúng khi chết/reset, thứ tự cùng tick với wave và giới hạn số đinh = 1. D04 không nhân đinh hoặc số chuông. Preflight K-X phải tính hiệu lực D04 theo nguồn đạn thật còn lại của node. D05 phải giữ đường thoát ở đủ vị trí, D03/D12 giữ trọn báo đòn. Ghi STALE đối với witness cũ của ba hình Archer và ba đường đi mẫu ở SPEC-01/03 khi so với ứng viên. SPEC-02 cần kiểm ảnh hưởng gục/mở ngực lên lịch wave, token và terminal. Thử cả đường đánh trực tiếp và phản công ở 75/50/25%, kể cả khi nhiều mốc vượt trong một hit. HP 2.400, ba đợt tiếp viện, verdict, ba Boss khác và phòng/camera dùng chung theo hợp đồng hiện có.

## Kiểm hình ghép

- **PASS ở mức concept.** Nguồn 2172×724 có ba tư thế với mỏ ngà, hai chân guốc, cánh nỏ tím sẫm và chuông đồng. Dáng đứng 97 world px, Player 40. Mỏ nhô dài khi chuẩn bị lao. Lúc ngã toàn thân hạ thấp, hai sườn mở. Chuông khá nhỏ ở 320 nên dáng sập và hai nét rung là tín hiệu chính. Dấu màu luôn đi cùng hình khác nhau.
- **Đã xem ở tỷ lệ chơi.** [320 dọc](stills/M320-trap-2.webp), [390 dọc và năm Grunt](stills/M390-trap-2.webp), [cùng cảnh xám](stills/M390-trap-2-gray.webp), [844 ngang](stills/L844-trap-2.webp), [1440 desktop](stills/D1440-trap-2.webp). [Danh sách 29 ảnh gồm bốn góc trên hai layout](checks.json). Lớp cuối cùng là HUD capture. Nền có một vạch chéo cũ có sẵn ở cùng vị trí cả khi sếu thu cánh.
- Ảnh nền và HUD từ capture Phaser room Boss seed 808/reward 42, DPR 1 của hồ sơ Warden. Actor và cue là phần ghép. Các cảnh ép góc kiểm bố cục gần mép. Ba pose nghiêng một phía, lật ngang khi xét góc phải. Góc quay nhìn từ trên sâu hơn và lưng/đầu trực diện cần nguồn riêng ở bước artwork. [Ảnh runtime để đối chiếu](../layers/P2-baseline.webp) · [Nguồn lớp ảnh](../../DR-P2-CONCEPT-02/README.md).
- **Còn phải kiểm trong game** đường thoát đi bộ trên mọi biến thể phòng, mask tại cửa, target tự động, nhịp hồi thực chiến, sức ép năm adds và thao tác touch/chuột phím. Ảnh concept chỉ chứng minh các tư thế và bố cục đã chụp. Playtest cần quan sát người gặp lần đầu có tự gài được, người giữ xa có lý do đổi góc, và người chơi cận chiến có kịp tận dụng ít nhất một đòn trong cửa chuông mở hay không.
