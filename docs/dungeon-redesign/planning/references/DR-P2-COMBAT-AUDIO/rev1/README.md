# DR-P2-COMBAT-AUDIO rev1 — Mẫu nghe và bản đồ cue

**Đề xuất ngày 2026-11-23 · chờ người dùng duyệt.** P2 đang tắt audio trong `dungeonFixture.ts`. Đề xuất bổ sung tiếng thực thi chiêu, tiếng xác nhận trúng và một âm riêng khi Player mất HP theo phản hồi chơi thử. [Mở trang nghe thử](index.html) · [Phản hồi chơi thử P2](../../../../evidence/DR-P2-COMBAT-FEEDBACK/README.md) · [Q12A đã nghiệm thu](../../../../../q12a/README.md#audit-và-event-map).

## Nghe thử

| Đoạn | Điều cần nghe |
| --- | --- |
| [Liềm quét và Đạn xuyên](melee-and-shot.wav) | Chém hụt chỉ có tiếng vung, bắn hụt chỉ có tiếng nòng. Lượt sau của mỗi chiêu có tiếng tiếp xúc. |
| [Chấn nổ và Player mất HP](blast-and-hurt.wav) | Nổ vào chỗ trống và nổ giữa 16 quái đều có một tiếng nổ. Âm Player mất HP gồm hai nhịp ngắn, cần nghe rõ cả lúc chồng vụ nổ. |
| [Sóng xung và Tia hội tụ](pulse-and-ray.wav) | Sóng xung sâu hơn Liềm quét. Tia có tiếng mở và tiếng ở lần đầu trừ HP, sau đó để khoảng trống khi giữ tia. |
| [Vùng trì hãm, Giáp hộ thân và Trụ xuyên kích](field-ward-and-turret.wav) | Ba âm đặt/bật ngắn. Vùng nhấn ở lần đầu gây sát thương. Tiếng trụ bắn nhẹ hơn Đạn xuyên của Player. |

Các đoạn ghép lấy đúng waveform Q12A. Mốc cách quãng giữa các thao tác là thời gian minh họa. Ca 16 quái dựa vào [trace Chấn nổ seed 808/42](../../../../evidence/DR-P2-HIT-VISIBILITY/browser.json). Track ghép minh họa quy tắc gộp thành một tiếng nổ.

## Bản đồ cue đề xuất

| Chiêu | Sự kiện bắt đầu | Tiếp xúc và giới hạn |
| --- | --- | --- |
| A1 Liềm quét | `swing` tại `commit`. | `light` ở lần đầu Player đánh mất HP quái của cast. Quét nhiều quái dùng cùng một tiếng chạm. |
| A2 Đạn xuyên | `gun` tại `commit`. | `shotHit` ở lần đầu Player đánh mất HP quái của cast. Đạn xuyên/lan qua nhiều đích giữ một tiếng chạm. Đạn hết tầm hoặc chạm tường không sinh `shotHit`. |
| A3 Sóng xung | `heavySwing` tại `commit`. | `heavy` ở lần đầu Player đánh mất HP quái của cast. |
| A4 Tia hội tụ | `chargedGun` khi vào channel qua `commit`. | `chargedHit` từ nhịp đầu gây mất HP. Giữ tia và các nhịp tiếp theo không lặp cue. Thả trước commit giữ im lặng. |
| A5 Chấn nổ | `detonate` từ phát vùng gốc đã được batch nhận. | Một tiếng cho vụ nổ, kể cả khi trống. Lượt echo và từng đích không có tiếng va chạm riêng. |
| A6 Vùng trì hãm | `stack1` khi đặt vùng qua `commit`. | `light2` ở nhịp đầu gây mất HP, với 65% gain cue. Các nhịp sau giữ yên. |
| A7 Giáp hộ thân | `stack3` khi bật giáp qua `commit`. | Giáp hấp thụ hết sát thương giữ yên. Nếu sát thương xuyên qua và Player mất HP, dùng quy tắc `hurt`. |
| A8 Trụ xuyên kích | `stack2` khi đặt trụ qua `commit`. | `gun` khi batch nhận một phát của trụ. `shotHit` ở tiếp xúc mất HP đầu tiên của phát đó. Hai cue dùng 60% gain. Trụ không có đích giữ yên. |
| Player mất HP | `hurt` khi `hit.target === player.id` và `hit.damage > 0`. | Ưu tiên cao hơn tiếng đánh. Mỗi batch tối đa một lần. Miss, Ward hấp thụ hết, né và bảo hộ sau đòn đều không phát `hurt`. |

- Nguồn thực thi là `DungeonActions.step().events`. Nguồn contact là `DungeonP2Run.step().batch.hits` với `hit.damage > 0` và owner/target đúng vai trò. Với A5 dùng `batch.areas` đối chiếu `batch.families` từ đợt gốc `echo === false`. Với A8 nhận phát mới từ `batch.families` theo cast của nguồn trụ. `emission` của trụ có thể tăng ở lượt tìm đích thất bại. `batch.paths` bắt đầu từ tick mô phỏng đường bay kế tiếp và tiếp tục xuất trong nhiều tick. Hai nguồn này không đại diện cho quyết định phát đạn. [Action events](../../../../../../src/game/dungeon/actions.ts) · [Resolver](../../../../../../src/game/dungeon/damageResolver.ts) · [Nguồn phụ](../../../../../../src/game/dungeon/auxSkills.ts).
- Gộp contact theo `(session token, cast)` hoặc `(session token, cast, emission)` cho từng phát A8. Ghi nhận sự kiện đã tiêu thụ ngay cả khi audio bị khóa, bị mute hoặc hết ngân sách. Dọn theo vòng đời session/room, giữ khóa của cast đang diễn ra qua pause và dùng bộ nhớ có giới hạn. Đầu mỗi render áp giới hạn Q12A một lần cho mọi tick bắt kịp. Giữ tối đa 8 voice, 5 cue mỗi frame, trong đó tối đa 3 cue thường. Ưu tiên `hurt` trước khi chọn cue thường, dùng cooldown và gain sẵn có. Bỏ phần vượt giới hạn ngay trong frame.
- Sau thao tác hợp lệ của người chơi mới mở khóa WebAudio. Pause, draft, đổi phòng, kết thúc, rời tab và reset phải dừng đuôi âm. Resume chỉ nhận sự kiện mới. Cancel/reject/buffer/ngắm chưa commit không phát. Nếu một hit kết thúc lượt, dọn đuôi cũ rồi thử phát một `hurt` của batch cuối theo điều kiện audio hiện tại.

Phạm vi chỉ gồm phản hồi của tám chiêu Player và Player mất HP trong P2. Nhạc, menu, Bình, Lướt, tiếng đòn riêng của quái/Boss và tổng hợp audio K-U thuộc luồng riêng. Thay đổi chỉ ở lớp trình bày. Delta audio nằm ngoài lock DR-P2 rev1 hiện hành, cần người dùng khóa đúng phạm vi sau khi duyệt mẫu trước khi mở ticket tích hợp.

## Bằng chứng và giới hạn

Đã so PCM 44.100 Hz của 14 cue sử dụng với nguồn Q12A tại `c30248a` bằng cùng seed tổng hợp. Các buffer khớp từng mẫu. Bốn WAV dùng gain combat Q12A `0.4` và gain riêng trong bảng, có tối đa hai voice chồng và peak từ `0.05883` đến `0.10809`. [Mốc cue, SHA-256 và số đo](manifest.json).

Chrome headless Windows đọc đủ bốn Wave, phát sau gesture qua CDP và dừng đoạn cũ khi chuyển bài. Đã kiểm layout ở 320×720, 390×844, 844×390 và 1440×1000. Cảm nhận loa thật, Safari/iOS, điều phối voice trong combat, buffer/cancel và pause bằng input trong trận cần kiểm sau duyệt. [Kết quả Chrome](browser.json).

Sau khi nghe, xác nhận **“Duyệt mẫu âm thanh DR-P2 rev1”** nếu âm nhát trúng, nổ và Player mất HP dễ phân biệt. Nếu cần sửa, ghi đoạn, nhịp cần đổi và loại loa đã dùng.
