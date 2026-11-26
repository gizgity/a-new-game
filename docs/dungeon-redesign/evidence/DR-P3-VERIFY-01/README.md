# DR-P3-VERIFY-01 — Kiểm tích hợp P3

Ngày 2026-11-21 · `codex/dungeon-skill-rework`, worktree trên `dc16744` · [Lock DR-P3 rev1](../../planning/locks/DR-P3_LOCK.json) · [Card A-H2](../../../combat-v2/tasks/DR-P3-VERIFY-01.md).

**DR-P3 đã nghiệm thu.** Người dùng xác nhận “duyệt tổng thể” ngày 2026-11-21 trên bản LAN sau khi sửa Tạm dừng. Kết quả kiểm kỹ thuật và đối chiếu hai trạng thái glyph ở bên dưới. [Biên bản nghiệm thu](ACCEPTANCE.json).

**Cập nhật sau phản hồi điện thoại.** Người dùng xác nhận “oki duyệt” ngày 2026-11-21 cho bản sửa Tạm dừng tự mở trên bản LAN `touchPause=1`. Chrome 390 dọc và 844 ngang giữ joystick và preview khi tiêm `blur` lúc bắt đầu chạm mà trang còn focus. Chuyển tab và Escape vẫn mở Tạm dừng. 379 test, typecheck/build PASS. Mẫu điện thoại và trình duyệt chưa được nêu. [Card và approval](../../../combat-v2/tasks/DR-P3-TOUCH-PAUSE-01.md) · [Trace trước/sau](touch-pause.json).

## Kiểm lại sau khi sửa

| Ca | Kết quả trên Chrome 157, seed 808, bộ kỹ năng `field` |
| --- | --- |
| 01A · Dấu cấm hỗ trợ | Ca Chain → Vùng trì hãm hiện glyph Chain 18 px và dấu cấm 14 px bên cạnh. Panel báo đúng lỗi vi/en, không có nút xác nhận và build giữ nguyên. Hủy bỏ dấu. Chuyển sang socket Chính hợp lệ gắn đúng một bản Chain, số mảnh giữ nguyên. [320 touch](M320-incompatible-r2.png) · [320 grayscale](M320-incompatible-gray-r2.png) · [1440 desktop](D1440-incompatible-r2.png) · [1440 grayscale](D1440-incompatible-gray-r2.png) |
| 01B · Vòng hồi chiêu | A6 sẵn sàng ẩn vòng. Khi commit, vòng theo deadline của ô, còn nửa vòng sau khoảng 300/600 tick và hiện 5 giây. Pause giữ nguyên tick, vòng và số. Vòng ẩn ở deadline. Glyph và hitbox giữ nguyên. Vòng vàng Auto đứng yên với reduced motion và nằm ngoài vòng hồi Chính. [390 ready](M390-cooldown-ready-r2.png) · [390 còn 5 giây](M390-cooldown-half-r2.png) · [1440 ready](D1440-cooldown-ready-r2.png) · [1440 còn 5 giây](D1440-cooldown-half-r2.png) · [Auto và hồi Chính](M390-auto-and-main-cooldown-r2.png) |

Hai ca hồi chiêu đọc cùng snapshot mô phỏng. Chrome dùng bước khung để đối chiếu tỷ lệ và kích hoạt handler của pause/resume ở giữa khoảng hồi. Regression dùng A1–A3 và hai ô phụ đổi kỹ năng khi đang hồi để kiểm deadline/tỷ lệ giữ theo ô. Typecheck, build và `npm test` 378/378 PASS. [Trace bản sửa](repair.json) · [Build và tests bản sửa](checks-repair.json) · [Card 01A](../../../combat-v2/tasks/DR-P3-VERIFY-01A.md) · [Card 01B](../../../combat-v2/tasks/DR-P3-VERIFY-01B.md).

Ở lượt kiểm bổ sung chạy clock tự nhiên, Chrome giả lập gửi pointerdown/up vào Pause sau khi kéo thả A6 và không gửi click. Kết quả giống nhau khi bỏ các phần tử vẽ vòng trong phiên đối chứng. Kích hoạt nút bằng DOM giữ nguyên tick và tỷ lệ trong 500 ms, rồi đếm tiếp khi resume. Cần thử thao tác chạm Pause ngay sau khi thả Phụ trên điện thoại thật. [Trace điều hướng touch](repair.json).

## Kiểm kỹ thuật

| Phạm vi | Kết quả thực tế |
| --- | --- |
| 8 active và 9 support | `npm test` 378/378, gồm oracle đủ 72 cặp (35 hợp lệ), A1–A8, hit/miss và chặn tường, Dash quanh tick commit, pause/cancel, cap và batch kill, nâng ô Lv1–5, RNG và 17 lượt draft. Typecheck/build PASS. Vite báo chunk Phaser lớn hơn 500 kB sau minify. [Kết quả và build ID](checks.json) |
| Hai map qua K-W và K-A | Generator v3 tạo n1 seed 808 và n2 seed 809, thưởng seed 42. n1 rollback JSON về entry, offer lặp `A7/P7/P4`, token mới từ chối lệnh cũ. Boss pending `P9/P7/A7`, giả lập một lần ghi lỗi giữ pending, retry cấp một A7. Gắn A7 vào Phụ 2, chuyển build đã xác nhận vào input n2. n2 giữ A7 và offer `A2/P7/P9`, claim lặp giữ một receipt, callback n1 bị từ chối kể cả khi thay token bằng token n2. [Trace](two-maps.json) |
| H01–H02 | 390 dọc kiểm hai tâm joystick, kéo qua giữa rồi dùng ngón hai giữ Chính, ngắm Phụ 1, hoặc Dash. Cancel và mất pointer capture trả joystick về 0. Cancel bỏ Phụ đang ngắm. Touch vào HP không tạo move. Chuột nhả Q trên nút bản đồ không cast. [HUD](browser.json) · [Input](input.json) |
| H03–H04 | A6 đặt cùng độ lệch 80 world px về đông trên 390 dọc, 844 ngang và desktop 1440, sai số chiếu lớn nhất 0,00136 CSS px, cùng windup 12/CD 600 tick. Ở cửa Boss khóa, cả ba cùng nhắm 80 world px theo hướng vào cửa, điểm không hợp lệ và CD giữ nguyên. Với camera cố định để ép điểm ngắm cách mép hitbox 3 px, chuột và touch 844 ngang đều nhận cùng điểm và CD. Auto chọn cùng target khi hai layout dùng cùng `visibleRect`. Resize khi giữ preview xóa lần nhả cũ. Lần nhấn mới 844 ngang đi từ tick 143 vào simulation ở tick 144. Đã kiểm đứng clock khi blur/mở panel và thả phím cũ sau khi đóng. [HUD](browser.json) · [Input](input.json) |
| H05–H06 | Sáu viewport R12, đủ 24 ca ép camera bốn góc và sáu ảnh grayscale SE. Năm hitbox touch ≥44 CSS px, không giao nhau. Đã đo inset giả lập 24/24/10 px ở 844 ngang. Đổi vi/en, Auto và reduced motion, bản đồ, pause, draft mở lại giữ offer, cuộn panel, gắn/tháo support, lỗi thiếu mảnh, đổi một bản lấy 2 mảnh rồi nâng main Lv2. Boss retry trong fixture giữ offer rồi equip A7. [Trace](browser.json) |
| P1 và đường mặc định | P1 trên 1440 giữ lane, `playRect` x24/y196/rộng1392/cao732, WASD di chuyển, 0 thao tác Storage. Touch 390 vào P1 độc lập với HUD P3. Đường mặc định vào menu và canvas. Chrome không thấy tải module action/HUD P3 ở hai entry này. [Input](input.json) · [HUD](browser.json) |

**Dữ liệu được cấp cho fixture.** Probe hai map dùng generator và API K-A thật. Mốc mid/Boss, rollback và lỗi ghi được cấp bằng bộ nhớ, build sang n2 được truyền như payload P5 tương lai. Fixture trình duyệt dùng quái tĩnh, tiến độ và Boss clear mô phỏng, checkpoint bộ nhớ. Ca visual góc ép camera, chèn cue quạt amber và đặt HP 18. Flask mới có lệnh và vị trí, P2 phụ trách charge và hồi máu. AI động, Boss production, chuyển node và lưu đĩa còn thuộc các mốc sau.

## Đối chiếu visual ở tỷ lệ chơi

| Target đã duyệt | Quan sát trên renderer |
| --- | --- |
| SKILL-T01 rev1 | A1 giữ pose kiếm và cung mint, A2 có lóe nòng và vệt rời, A3 vòng từ tâm Player, A4 tia đầu phẳng cắt tường. A5/A6/A8 hiển thị điểm ngắm và vòng đời theo tick, A7 dùng viền cyan phân đoạn, trụ thấp hơn Player. Pose hướng đông và hình cue bám target. Các so sánh crowd dùng roster tĩnh và quạt cảnh báo tiêm. [Keyframe target](../../planning/references/DR-P3-CONCEPT-01/keyframes-v1.png) · [Tick renderer](../DR-P3-CODE-08/ticks.png) · [Chuyển động ¼×](../DR-P3-CODE-08/motion/index.html) |
| BUILD-T01 rev4 và DESKTOP-PANEL-T01 rev1 | Điện thoại giữ thứ tự năm nút, joystick trái và viền Auto vàng. Desktop giữ HP/độ sâu trên trái, cụm LMB–Space–Q–E–F dưới phải. Draft giữ header, tab, mặt ấn và nút xác nhận ở 320 px. Nội dung offer, vị trí camera và HP thay theo state chụp. Ở SE, giảm opacity HUD giữ silhouette, Ward và quạt còn phân biệt ngay cả khi grayscale. Kiểm khả năng đọc HP khi overlay giảm opacity và tầm với ngón tay trên máy thật. [Target touch](../../planning/references/DR-P3-CONCEPT-03/rev4/images/M390-combat-v4.png) · [390 dọc](M390-hud.png) · [844 ngang](L844-hud.png) · [Target desktop](../../planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-hud-v3.png) · [1440 desktop](D1440-hud.png) · [Draft 320](M320-draft-vi.png) · [SE màu](M390-SE.png) · [SE grayscale](M390-SE-gray.png) |
| GLYPH-T01 rev1 | Glyph HUD/loadout, số giây và đếm bản trong túi có binding state. Bản sửa bổ sung dấu cấm cạnh glyph và vòng hồi chiêu theo tick. [Bảng target](../../planning/references/DR-P3-CONCEPT-02/inventory-v1.png) · [Phạm vi approval](../../planning/references/DR-P3-CONCEPT-02/README.md#trạng-thái-ở-kích-thước-sử-dụng) |

### Sai lệch trước khi sửa

| ID | Hiện trạng | Nơi sửa và điều kiện đóng |
| --- | --- | --- |
| P3-VERIFY-01A | Chọn Chain (P3) cho ô Phụ 1 đang dùng Vùng trì hãm (A6). Runtime giữ nguyên build, khóa xác nhận và hiện dòng lỗi. Dấu cấm cạnh glyph mà target quy định chưa có. [Ảnh desktop](D1440-incompatible.png) · [DOM runtime](input.json) | `src/ui/DungeonP3Panel.ts`, CSS P3. Hiện dấu cấm riêng cạnh glyph khi K-A trả `incompatible`. Giữ dòng lỗi vi/en, glyph và kiểm tra transaction. Chụp cùng trạng thái A6/P3 ở 320 touch và 1440 desktop, xác nhận dấu cấm đọc được ở grayscale và build không đổi. |
| P3-VERIFY-01B | Active đang hồi có glyph mờ và số giây thật, thiếu vòng tiến độ cooldown. Vòng Auto có scope riêng. [Ảnh Phụ 1 còn 12 giây](M390-NW.png) · [Target sẵn sàng/đang hồi](../../planning/references/DR-P3-CONCEPT-02/inventory-v1.png) | `src/ui/DungeonP3Hud.ts`, CSS P3. Hiện vòng theo cooldown mô phỏng, đếm giây vẫn khớp tick. Vòng ẩn khi ready, dừng trong pause, giữ glyph, Auto và hitbox. Chụp cùng nút sẵn sàng/đang hồi ở 390 touch và 1440 desktop. |

## Đo R12 trong môi trường hiện có

Chrome headless 157.0.8103.80 trên Windows 11 x64, Ryzen 5 3600, DPR 1, `vite preview` trên loopback, tắt cache HTTP cho từng lần chạy. Một mẫu mỗi viewport. Số thời gian đến `playing` là quan sát cục bộ, chưa đo cold start từ mạng thật. Dung lượng là tổng `encodedBodySize` của các entry trước khi mở panel, cộng cả world và Phaser.

| Entry | Tới playing | Dung lượng |
| --- | ---: | ---: |
| P1 390×844, touch giả lập | 1.129,1 ms | 7.401.875 B |
| P3 390×844, touch giả lập | 782,8 ms | 7.503.049 B |
| P3 1440×1000, chuột/phím | 634,2 ms | 7.503.049 B |

P3 thêm 101.174 B theo phép đo 390 dọc. Mẫu `requestAnimationFrame` desktop 60 giây giữ A4 trên roster tĩnh ghi 125,08 callback/s, p95 8,10 ms. Kết quả mô tả nhịp callback của Chrome headless. FPS chơi thật, tải AI động/cảnh stress, iOS/Safari và p95 từ sự kiện vật lý đến phản hồi hiển thị còn **chưa kiểm**. Ca input xác minh một lần admission trong 1 tick sau lần nhả hợp lệ. [Trace mạng và khung hình](perf.json) · [Trace admission](input.json)

## Checklist nghiệm thu bản chơi thử P3

Bản đã kiểm là worktree trên `dc16744`. Chạy `npm run dev` trong repo. Desktop mở `http://localhost:5173/a-new-game/`. Điện thoại cùng mạng dùng địa chỉ LAN của máy và cùng cổng. Nếu Vite chọn cổng khác, dùng cổng nó in ra. Nối mỗi chuỗi truy vấn dưới đây sau `/a-new-game/`.

1. **Chính → Phụ → Dash.** `?playtest=dungeon-p3&seed=808&rewardSeed=42`. Đi xuống sảnh đầu. Desktop dùng WASD, tắt Auto, giữ chuột trái, giữ Q để ngắm và nhả, Space để Dash. Touch để ngón trái trên vùng trống, kéo joystick qua giữa, dùng ngón phải giữ Chính, kéo Phụ 1 và thả, rồi Dash. Phụ có preview khi giữ. Sau cast, xem vòng và số giây trên nút, tạm dừng rồi tiếp tục để kiểm chúng đứng trong pause và vòng ẩn khi hồi xong. Nhả/hủy hoặc xoay màn hình lúc đang ngắm phải cần lần nhấn mới. Kiểm hiệu ứng ở biên HUD, khả năng đọc HP và tầm với nút khi cầm máy dọc/ngang.
2. **Draft → chuyển support → nâng ô.** `?playtest=dungeon-p3&seed=808&rewardSeed=42&actions=field`. Mở pause → **Mô phỏng mốc giữa** → **Mở thưởng**. Đóng và mở lại để kiểm offer giữ nguyên. Chọn **Chain** và xác nhận. Trong **Kỹ năng**, thử gắn vào Phụ 1 để thấy lỗi/dấu cấm và giữ nguyên build. Hủy đề xuất, gắn vào socket Chính, xác nhận; tháo về túi, phân giải lấy 2 mảnh rồi dùng 2 mảnh nâng Chính lên Lv2. **Tiếp tục** và thử Chính mới. Đổi **English** trong pause để kiểm nhãn và lỗi tương ứng.
3. **Boss 1 và rollback.** `?playtest=dungeon-p3&seed=808&rewardSeed=42&scenario=gate&checkpoint=fail-once`. Ca này vào gần cửa đã mở. Đi xuống qua cửa bằng S hoặc joystick. Mở pause → **Mô phỏng Boss bị hạ** → **Mở thưởng**. Chọn **Giáp hộ thân**. Lần xác nhận đầu báo lỗi, offer và build giữ nguyên. Thử lại, gắn A7 vào Phụ 2, tiếp tục và nhấn E hoặc Phụ 2 mới để bật Ward. Kiểm chỉ nhận một A7.

Khi phản hồi, ghi số ca, thao tác, điều quan sát được và thiết bị/trình duyệt. Checklist này áp dụng cho bản thử local của nhánh dungeon.
