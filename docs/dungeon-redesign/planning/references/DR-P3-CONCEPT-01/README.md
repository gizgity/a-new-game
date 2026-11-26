# DR-P3-SKILL-T01 · Pose Player và tám nhóm kỹ năng

Revision 1 · 2026-11-19 · DR-P3-CONCEPT-01 · TARGET / APPROVED VISUAL.

[Bảng keyframe A1–A8](keyframes-v1.png) · [Card thiết kế](../../../../combat-v2/tasks/DR-P3-CONCEPT-01.md) · [Actions rev1](../../specs/DR-P3_ACTIONS.md) · [Resolution rev1](../../specs/DR-P3_RESOLUTION.md)

## Ảnh đối chiếu ở tỷ lệ chơi

| Ca | Baseline và concept trong cùng ảnh | Kết quả quan sát |
| --- | --- | --- |
| 320 × 720 dọc | [A6 trên đám đông và quạt địch](M320-compare-v1.png) | PASS. Viền đứt cyan và dấu hướng vào trong đọc được cạnh quạt amber. Player và các cụm quái còn thấy rõ. |
| 390 × 844 dọc | [A5 có màu](M390-compare-v1.png) · [cùng ảnh grayscale](M390-grayscale-v1.png) | PASS. Có thể phân biệt tâm nổ đặt xa Player, vòng nổ và quạt địch kể cả khi mất màu. |
| 844 × 390 ngang | [A8 trên đám đông và quạt địch](L844-compare-v1.png) | PASS. Trụ thấp, nòng ngang và chân đế nhận ra được ở 1:1. Cue địch vẫn nổi hơn trụ. |
| 1440 × 1000 desktop | [A4 có màu](D1440-compare-v1.png) · [cùng ảnh grayscale](D1440-grayscale-v1.png) | PASS. Tia bản phẳng đọc theo trục hẹp và khác hình quạt. Vai, mask và hai tay Player còn đọc được ở pose channel. |
| Bốn góc phòng | [A7 tại NW/NE/SW/SE ở 390 và 1440](corners-v1.png) | PASS. Shield tách thành đoạn quanh chân. Player và cue nằm trong playRect ở tám vị trí. |
| Cửa Boss đóng | [A4 hướng bắc](D1440-gate-v1.png) | PASS cho hình. P1 `firstWallHit` trả mặt chặn ở 121,99 world px từ tâm, so với tầm cơ sở 208 world px. Viền tia gặp mép chân cửa theo projection. |

Ảnh nền là capture Phaser fixture P1 rev2 seed 808 trong Chrome 157, DPR 1, có HUD và roster tĩnh. Hook phục vụ chụp đặt pose và camera, ẩn riêng Player để ghép từ cùng frame và chèn quạt cảnh báo amber ở các ca crowd. Ảnh grayscale chuyển trực tiếp vùng chơi của đúng ảnh màu. Các ô keyframe và góc phòng cắt ảnh ở tỷ lệ 1 CSS px. [Thông số capture](capture-v1.json) · [Nghiệm thu baseline P1 rev2](../../../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json).

## Phần hình đã duyệt

Mốc tính từ lúc action bắt đầu, theo 60 tick mô phỏng mỗi giây và cấp 1 trước support. Bảng hình ưu tiên pose và lớp cue. Các ô “Biên tại commit” lặp lại lát cắt của cùng một lần phát. K-W dùng `D = 32` world px và `q = 0,75`. Tâm, tầm, biên nhận hit và vòng đời lấy từ spec action/resolver.

| Family | Pose và nhịp hình | Hình học và dấu hiệu nhận diện |
| --- | --- | --- |
| A1 · Liềm quét | Lấy đà bằng `player/east/windup` Q7C → kiếm tay phải quét tại +6 → về pose chờ qua recovery đến +14 | Cung mint 150°, bán kính 3,2D, khóa hướng lúc lấy đà và lấy tâm Player lúc commit. |
| A2 · Đạn xuyên | Nâng súng tay trái → giật ngắn ở +3. Vệt đạn tách khỏi người từ +4, recovery đến +8 | Một vệt mint hẹp với đầu sáng, bám tia contact. Tầm 7D. Kết thúc khi hết quãng bay/lượt xuyên hoặc chạm tường. |
| A3 · Sóng xung | Hai tay thu → mở ngực và dang vũ khí ở +5 → recovery đến +11 | Vòng mint có răng hướng từ tâm Player lúc phát, bán kính 3,2D. Đổi hướng nhìn để nguyên tâm vòng. |
| A4 · Tia hội tụ | Nâng súng trái → hạ thấp và ghì súng trong channel từ +8. Lõi tia nhấn ở tick hit đầu +14 và mỗi interval hợp lệ. Nhả tắt hình | Dải cyan dài tới 6,5D, ngang 0,7D, đầu phẳng cắt ở tường. Trục hình lấy từ tâm mô phỏng. Vị trí vệt nối nòng trong asset có thể tinh chỉnh để đọc rõ trong cả bốn hướng. |
| A5 · Chấn nổ | Nhắm xuống điểm giữ → vươn tay ở +15 → recovery đến +27 | Preview nét đứt, dấu tâm hình thoi có dấu cộng. Viền mint liền và nhấn tại tâm khi nổ. Tầm đặt 6D, vùng nổ bán kính 3D. |
| A6 · Vùng trì hãm | Thu người để đặt khu vực thấp → mở field +12 → Player rời pose qua +21. Field pulse từ +42, pulse cuối rồi gỡ ở +252 | Tầm đặt 5D, bán kính 3,5D. Viền cyan ngắt quãng, dấu nhỏ hướng vào trong và nền rất mỏng. Chỉ nhấn theo pulse thật. |
| A7 · Giáp hộ thân | Từ tư thế chờ, khép tay ngắn với shield đã bật tại +0, action trở về idle ngay. Gỡ shield khi cạn hoặc +180 | Lục giác cyan phân đoạn quanh chân, thấp hơn mask và core. Đây là cue trạng thái gắn Player, kích thước hình không biểu thị collider hoặc vùng sát thương. |
| A8 · Trụ xuyên kích | Tay hạ nòng khi đặt ở +15. Trụ còn tại điểm cũ khi Player thoát pose qua +24. Phát đầu nếu có đích ở +45, phát cuối rồi gỡ ở +315 | Preview đánh dấu đúng một điểm trong 5D. Trụ thấp ba chân obsidian, thân dưới một nửa silhouette Player theo mẫu. Nòng chỉ theo aim của trụ. Vệt đạn nhỏ, đường bay tối đa 7D. |

**Preview điểm đất.** Các keyframe hiển thị tâm và viền mảnh cho điểm hợp lệ sau clamp/LOS theo Actions rev1. Cách vẽ báo invalid sẽ được đối chiếu khi tích hợp preview.

## Consistency và giới hạn

- **PASS ở phạm vi ảnh.** Hình giữ mask ivory nhọn, giáp jade bất đối xứng, core mint, kiếm phải và súng trái. A4 thấp hơn pose đứng theo động tác gồng. Pose ghép neo vào tâm world và cùng zoom của baseline. Tỷ lệ tham chiếu là thân Player 40 world px, pose A4 khom khoảng 35 và trụ khoảng 20.
- **PASS ở phạm vi ảnh.** Dùng `#9DFFE2` / `#E9FFF0` ở Player và điểm nhấn, `#6BF3D0` ở viền hit, `#63D9F5` ở field/beam/shield. Quạt imminent giữ `#FFE599`. Ảnh đúng tỷ lệ cho thấy threat trước hiệu ứng đang duy trì. Tín hiệu vẫn dựa vào hình khi grayscale.
- **PASS cho alpha của source.** Đã kiểm 16 ô pose và một trụ có đệm trong suốt và silhouette có dữ liệu. Ảnh ghép sử dụng khung pose đo theo alpha. ART-01 sẽ chuẩn hóa pivot và export từng hướng từ nguồn production riêng.
- **UNKNOWN cho pose mới ngoài hướng đông và chuyển động liên tục.** Ca hướng bắc ở cửa dùng pose `charged` từ atlas Q7C làm đại diện. Nam/tây kế thừa góc và tay thuận Q7C để ART-01 vẽ pose tương ứng. Cadence nhìn thật, mask clipping khi di chuyển, layering với VFX dày, input touch/chuột và cảm nhận thiết bị thật thuộc kiểm tra trên build P3 sau lock.
- Roster/cue trong bộ ảnh là fixture chụp tĩnh. Trace chỉ xác nhận capture, geometry từ world query và các điểm ghép. Cột A2/A8 minh họa vệt đạn đã phát. Va chạm, nhịp gây damage và lựa chọn mục tiêu lấy từ S3/Actions/Resolution.

## Nguồn và approval

[Manifest SHA-256 và binding](manifest-v1.json) · [Source pose ImageGen](player-pose-source-v1.png) · [Prompt chính xác](player-prompt-v1.txt) · [Source trụ ImageGen](turret-source-v1.png) · [Prompt chính xác](turret-prompt-v1.txt).

Đầu vào là Player source Q7C “visual approved q7c” và runtime đã nghiệm thu trên code 0041064, cùng world P1 rev2 đã nghiệm thu ngày 2026-11-19. Đã truyền các ảnh gốc vào ImageGen built-in. Tool không cung cấp seed/model. Quyền dùng output theo điều khoản dịch vụ áp dụng. Hai file source phục vụ concept, còn tài liệu runtime Q7C giữ provenance riêng. [Index ảnh accepted](../../../../art-reference/README.md) · [Manifest Q7C](../../../../q7c/runtime-assets.json).

Người dùng xác nhận **“Duyệt visual DR-P3-SKILL-T01 rev1”** ngày 2026-11-19 trong hội thoại hiện tại. Phạm vi gồm silhouette pose hướng đông, hình từng cue A1–A8, thứ tự thị giác khi chồng lớp threat và tỷ lệ trụ. ART-01 cần thêm spec lock P3.
