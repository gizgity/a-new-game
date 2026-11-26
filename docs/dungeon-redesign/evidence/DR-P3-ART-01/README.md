# DR-P3-ART-01 — Bàn giao pose và VFX A1–A8

Revision 1 · 2026-11-20 · Technical PASS trong phạm vi source/export. Target [DR-P3-SKILL-T01 rev1](../../planning/references/DR-P3-CONCEPT-01/manifest-v1.json) và [spec lock DR-P3 rev1](../../planning/locks/DR-P3_LOCK.json) đã được người dùng duyệt. Ảnh kết quả là composite trên capture P1. Kiểm chuyển động, HUD và playtest P3 thuộc build tích hợp.

## Bàn giao cho CODE-08

- [Mapping pose, texture và pivot](../../art/DR-P3-ART-01/bindings-v1.json) dùng atlas Q7C cho A1, A2, A7 và các pose chờ/hồi. Dùng một sheet bổ sung cho động tác mở tay A3, ghì súng A4, cast A5 và hạ thấp khi đặt A6/A8. Các frame giữ logical box 96 × 96 và sole line 60 như Q7C.
- Atlas `public/assets/dungeon/p3/skills-v1.png` và JSON đồng hành chứa 16 pose cùng 16 hướng nòng của trụ. Pivot trụ ở (24, 28) trong frame 48 × 40. Hình chỉ đổi hướng nòng theo aim của trụ. Hàm chọn frame lượng tử hóa góc để trình bày, còn hướng bắn lấy nguyên từ mô phỏng. Trụ thấp ba chân, thân thực khoảng 20 world px.
- [Nguồn cue động](../../../../src/game/dungeon/skillCueArt.ts) trả điểm world, màu, alpha và nét theo pixel màn hình. Renderer áp projection một lần và vẽ dưới cảnh báo địch. Nhận tâm, nửa góc, bán kính, segment đạn, endpoint và độ rộng tia đã resolve. Dùng offset nòng trong mapping để nối ngắn A4 và lóe A2 ở commit. Tín hiệu nòng chỉ mang tính trình bày. Dải A4 giữ trục từ tâm mô phỏng và đầu phẳng tại wall endpoint.
- Điểm giữ của A5/A6/A8 đến từ preview đã kiểm clamp/LOS. Áp trạng thái invalid trong CODE-08, nơi có trạng thái preview hợp lệ/hủy thực. A7 vẽ lục giác khi shield còn tồn tại. Hiển thị field và trụ bằng instance ID. Pulse, flash hit, projectile và cleanup lấy từ event/clock đã khóa. [Actions rev1](../../planning/specs/DR-P3_ACTIONS.md#4-bảng-trạng-thái-và-trace-chuẩn-a1a8) · [Resolution rev1](../../planning/specs/DR-P3_RESOLUTION.md).

| Family | Trạng thái để nối với event |
| --- | --- |
| A1 | Lấy đà → pose quét và cung ở +6 → hồi đến +14 |
| A2 | Nâng súng → lóe nòng tại +3 → vệt độc lập từ +4 → hồi đến +8 |
| A3 | Thu người → mở tay và vòng răng tại +5 theo tâm commit → hồi đến +11 |
| A4 | Nâng súng → pose thấp và tia từ +8 → nhấn lõi ở tick hit thực, cơ sở +14 → ngừng khi rời channel |
| A5 | Preview tâm và vòng đứt → pose vươn tay và vòng liền ở +15 → hồi đến +27 |
| A6 | Preview → pose đặt ở +12 → vòng đứt và dấu hướng vào trong, nhấn khi pulse từ +42, pulse cuối và gỡ ở +252 |
| A7 | Shield bật ngay +0 và action về idle. Dấu bao quanh chân theo capacity và lifetime |
| A8 | Preview điểm → pose đặt ở +15 → trụ giữ tại điểm và vệt đạn theo shot, nếu có đích từ +45. Gỡ ở +315 sau nhịp cuối |

## Đối chiếu

- Player, hướng và silhouette đối chiếu ở tỷ lệ 1:1. Pose A1 dùng Q7C, A3 mở hai tay, A4 thấp hơn pose đứng, A5/A6/A8 đưa tay trái xuống điểm, A7 dùng recovery Q7C và vòng quanh chân. A4 hướng nam dùng pose deploy có nòng chĩa xuống. Hướng bắc giữ nòng lệch trái như mẫu Q7C dùng ở ca cửa, nối ngắn vào trục tia. A8 có ít facet hơn concept và vẫn đọc được bằng dáng thấp, chân đế và nòng ở 844 ngang. [Target cạnh export](target-and-export.png) · [Bốn hướng](facings.png) · [Keyframe theo trạng thái](keyframes-east.png).
- VFX lướt trên sảnh thật seed 808, q = 0,75, nền và roster lấy từ capture của renderer P1. Cung/tia/vòng, tâm nổ và quạt amber phân biệt được ở bản màu và grayscale. A7 và Player còn thấy được ở cả tám vị trí ép góc. Dùng ca stress với Player ghép lại và quạt amber tiêm vào ảnh. Các ca này kiểm shape, palette, alpha, scale và thứ bậc ở tỷ lệ chơi. [Bốn viewport và grayscale](viewports.png) · [Bốn góc dọc và desktop](corners.png) · [Thông số capture gốc](../DR-P3-CODE-ART-STUDY/README.md).
- Chrome giải mã atlas, kiểm alpha của 32 frame và đủ key pose theo bốn hướng. Kiểm hình học cung ±75°, tâm A3, A7 sáu đoạn, vòng hướng nòng và dải tia rộng 22,4 world px tới endpoint 121,99 world px từ ca cửa target. Đây là kiểm hình học nhận endpoint đã có. CODE-08 sẽ kiểm lại query và clip ở renderer thực. [Kết quả và cách chạy lại](browser-v1.json) · [Script đối chiếu](review-candidates.mjs).
- `npm run build` gồm typecheck và Vite build đều PASS. Vite báo chunk i18n vượt ngưỡng cảnh báo 500 kB. Atlas bổ sung 69.385 B PNG + 4.634 B JSON. Chưa có preload từ entry P3 và chưa đo cold start. Chi phí dựng hình, chuyển pose, cancel/pause, tách layer HUD và touch thật còn để CODE-08/VERIFY-01 kiểm.

## Nguồn

Pose bổ sung dùng **một lượt ImageGen built-in**. Đầu vào gồm [Player Q7C](../../../q7c/source/player-production-v1.png), [keyframe đã duyệt](../../planning/references/DR-P3-CONCEPT-01/keyframes-v1.png) và [ảnh arena/HUD ngang từ P1](../../planning/references/DR-P3-CONCEPT-01/L844-compare-v1.png). Dịch vụ áp dụng điều khoản quyền dùng output, seed/model không được cung cấp. Trụ và cue là hình học do repo author, không phát sinh sheet ImageGen thứ hai. [Prompt nguyên văn](../../art/DR-P3-ART-01/player-prompt-v1.txt) · [Sheet nguồn mới](../../art/DR-P3-ART-01/player-poses-source-v1.png) · [Script xuất atlas và nguồn vẽ trụ](../../art/DR-P3-ART-01/export-skill-atlas.ps1) · [Manifest hashes](manifest-v1.json).
