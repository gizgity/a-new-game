# DR-P2 — Delta tích hợp âm thanh chiến đấu

Revision: 1 · 2026-11-24 · DRAFT

## Phạm vi khóa

Bổ sung âm thanh trình bày cho entry `?playtest=dungeon-p2`, từ tám chiêu của Player đến tiếng Player mất HP. Nền là [DR-P2 lock rev1](../locks/DR-P2_LOCK.json). Target là [mẫu âm thanh rev2](../references/DR-P2-COMBAT-AUDIO/rev2/README.md), được duyệt qua [“ok, duyệt”](../references/DR-P2-COMBAT-AUDIO/rev2/APPROVAL_R2.json). Phạm vi delta chỉ gồm audio của entry P2. Nhạc, menu, âm quái hoặc Boss riêng, Bình, Lướt, audio P6, hình ảnh và gameplay thuộc các phạm vi khác.

## Điều kiện phát

Chỉ dùng `action.events` và `batch` trả về từ `DungeonP2Run.step()`. Đọc frame sau khi bước mô phỏng hoàn tất. Cue thi triển đọc `commit`, cue tiếp xúc đọc hit có `damage > 0` và đúng owner/target. Một tick bị bỏ hoặc không tạo batch hợp lệ không phát âm. [Entry](../../../../src/dungeonFixture.ts) · [Bước P2](../../../../src/game/dungeon/p2Run.ts) · [Resolver](../../../../src/game/dungeon/damageResolver.ts) · [Chiêu phụ](../../../../src/game/dungeon/auxSkills.ts).

| Sự kiện | Cue và quy tắc |
| --- | --- |
| A1 Liềm quét | `blade` lúc commit. `cut` khi cast lần đầu làm mục tiêu mất HP. |
| A2 Đạn xuyên | `bolt` lúc commit. `stick` khi cast lần đầu làm mục tiêu mất HP, kể cả phát đi qua nhiều đích. Đạn chạm tường hoặc hết tầm chỉ có `bolt`. |
| A3 Sóng xung | `pulse` lúc commit. Ba vòng dội nằm bên trong mẫu. `stone` khi cast lần đầu làm mục tiêu mất HP. |
| A4 Tia hội tụ | `ray` lúc commit, một lần. `spark` ở nhịp đầu gây mất HP. Các nhịp sau duy trì theo mô phỏng và im về audio. Thả trước commit giữ im lặng. |
| A5 Chấn nổ | `blast` khi batch ghi nhận vùng gốc A5 đã resolve, kể cả vùng trống. Đối chiếu `batch.areas[].family` với `batch.families[].id` và `echo === false`. Một lần mỗi cast, bỏ echo và mọi tiếng chạm theo đích. |
| A6 Vùng trì hãm | `field` lúc commit, một lần. `fieldHit` ở nhịp đầu làm mục tiêu mất HP, gain 0,65. |
| A7 Giáp hộ thân | `ward` lúc commit. Khi giáp hấp thụ hết, phần tiếp xúc giữ im lặng. Nếu đòn xuyên giáp và Player mất HP, dùng `hurt`. |
| A8 Trụ xuyên kích | `plant` lúc commit. `turret` gain 0,75 vào tick batch chấp nhận family gốc của một phát thực tế. `turretHit` gain 0,62 ở lần đầu phát đó làm mục tiêu mất HP. Tiếng cóc đôi nằm bên trong mẫu. |
| Player mất HP | `hurt` tối đa một lần mỗi batch nếu `hit.target === player.id` và `hit.damage > 0`. Ward hấp thụ hết, né và bảo hộ sau đòn đều im về audio. |

`batch.families` hiện chứa ID, cast, emission và echo. P2 cần nhận diện nguồn A8 ngay ở tick phát. Cho phép đưa thêm `source` và `owner` có sẵn của emission vào metadata family đọc ra, lọc family gốc với `source === 'A8'` và owner Player. A8 có thể hết hạn trong chính tick bắn, còn `batch.paths` chỉ phản ánh đường bay. Cả lịch thử bắn không tìm được đích và snapshot trụ sau bước đều thiếu dữ kiện để kết luận đã bắn. Metadata bổ sung chỉ phục vụ nhận diện sự kiện và phải qua kiểm parity của resolver.

## Trộn âm và vòng đời

- Trích các cue riêng và biến thể 0–2 từ [trình dựng rev2 đã duyệt](../references/DR-P2-COMBAT-AUDIO/rev2/render.mjs). Giữ nhịp, phổ âm và tương quan gain của mẫu. Gain mặc định 1, với ngoại lệ trong bảng. Có thể chỉnh gain tổng của entry khi kiểm trên loa thật. Tạo tài sản dùng trong trận từ nguồn này; các đoạn ghép audition phục vụ đối chiếu. Giải mã trước khi phát, tái dùng buffer và cấp voice chỉ khi phát. Biến thể luân phiên theo cue, độc lập RNG gameplay.
- `hurt` nằm ngoài bus âm đòn. Khi `hurt` thực sự phát, hạ gain âm đòn xuống 0,46, kéo xuống trong 8 ms và hồi trong 100 ms cuối của cửa sổ 270 ms. Lần `hurt` hợp lệ kế tiếp tính lại cửa sổ từ thời điểm phát của nó. Mốc lấy từ [bản mix rev2](../references/DR-P2-COMBAT-AUDIO/rev2/render.mjs). Giữ headroom đầu ra khi chồng cue.
- Mỗi lần render dùng chung ngân sách cho mọi fixed-step bắt kịp. Tối đa 8 voice đồng thời, tối đa 5 cue phát trong một render, trong đó tối đa 3 cue thường. `hurt` dùng nhóm ưu tiên, các cue còn lại tính vào ngân sách thường. Thứ tự chọn là `hurt`, `blast` và tiếp xúc, rồi các cue thi triển còn lại. Nếu hòa cấp, giữ thứ tự tick và thứ tự sự kiện. Có thể nhường voice thường để phát `hurt`. Cue vượt ngân sách bị bỏ trong lần xử lý hiện tại.
- Cooldown trình bày theo cue, tính từ lần thực sự phát, theo [chính sách nền](../../../../src/game/config/audio.ts) và [bản đồ rev1](../references/DR-P2-COMBAT-AUDIO/rev1/README.md#bản-đồ-cue-đề-xuất). Mốc ms là `blade/cut` 60, `bolt` 100, `stick` 55, `pulse` 160, `stone` 140, `ray` 90, `spark` 95, `blast` 140, `field` 70, `fieldHit` 75, `ward/plant` 70, `turret` 100, `turretHit` 55, `hurt` 85. Nhịp bên trong một cue và duck dùng thông số mẫu rev2.
- Gộp tiếp xúc theo `(session token, cast)`, riêng A8 theo `(session token, cast, emission)`. Ghi nhận sự kiện đã tiêu thụ kể cả khi mute, chưa mở khóa, thiếu buffer hoặc quá ngân sách. Giữ chống lặp qua pause. Dọn dữ liệu theo session và giới hạn lịch sử; khi bỏ bản ghi cũ, bỏ cả khả năng phát lại sự kiện của bản ghi đó. Khi vào phòng Boss, dừng âm từ khu cũ và chỉ nhận các sự kiện mới của khu mới.
- Mở khóa audio trên keydown mới hoặc chạm/bấm hợp lệ ở entry, phù hợp trình duyệt di động. Khi trình duyệt từ chối hoặc tải âm lỗi, game vẫn tiếp tục và không phát bù. Pause, draft, map, rời trang, chuyển phòng, reset và kết thúc dừng các đuôi đang phát, xóa cue chưa phát và đưa gain về mặc định. Resume chỉ nhận sự kiện mới. Khi một hit gây defeat, có thể phát một `hurt` mới sau khi dừng âm cũ nếu đang mở khóa và trang còn hiển thị. Nhấn phím, cancel, reject, buffer và mở ngắm chưa commit không tạo cue.

## Điều kiện nghiệm thu sau tích hợp

| Ca | Điều kiện đạt |
| --- | --- |
| Seed 808/42 · A1 và A5 | Chém hụt chỉ nghe vung. Chém trúng có cue chạm. Nổ vào vùng trống và vào bầy chỉ có một `blast` mỗi cast. Echo của kỹ năng không tạo nổ lặp. |
| Loadout kiểm A2/A7, rồi A3/A4/A6/A8 | Đạn chạm tường hoặc xuyên nhiều đích cho đúng cue. Beam và field nhiều nhịp vẫn gộp đúng cast. Trụ im khi thiếu đích, bắn một tiếng mỗi family thật, kể cả phát tại tick hết hạn. Giáp hấp thụ hết giữ im, còn Player mất HP phát `hurt`. |
| Chồng âm và vòng đời | Dùng batch có nhiều contact, catch-up nhiều tick, mất HP chồng nổ, đòn gây defeat, chuyển phòng, pause/resume, draft, reset, chuyển tab và trở về. Đếm cue, voice, khóa chống lặp và đo gain bus. Dùng cả trường hợp gesture đầu thành công và trường hợp audio chưa sẵn sàng. |
| Desktop và touch | Dùng entry P2 thật trên chuột–phím và viewport 320/390 dọc, 844 ngang, 1440 desktop. Kiểm đầu vào, phát, dừng, reset. Sau kiểm kỹ thuật, nghe loa điện thoại cùng Wi‑Fi để phân biệt hụt/trúng, trụ với đạn và Player mất HP khi chồng nổ. Ghi riêng độ rõ trên máy thật. |
| Parity | Cùng seed, command và input cho cùng event/HP/gate/reward/checkpoint khi có và khi không có audio. Kiểm thêm P3 và arena mặc định. Build, typecheck và test trước bàn giao runtime. |

Tài liệu này đề nghị khóa phần bổ sung audio. Bản khóa nền và hồ sơ nghiệm thu trước đó vẫn là căn cứ cho phần gameplay chúng mô tả. Các phép thử âm thanh trong trận ở bảng trên thuộc bước tích hợp.
