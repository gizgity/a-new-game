# DR-P1 rev2 · Hồ sơ nghiệm thu world fixture

**Technical PASS cho phạm vi P1 · Chờ người dùng nghiệm thu milestone.** Spec rev2 đã khóa ngày 2026-11-19. Bản chơi thử là fixture world với Player, camera, collision, fog minimap và tiến độ Boss mô phỏng. Candidate local trên nhánh dungeon rework, nền dc16744. [Spec lock](../../planning/locks/DR-P1_LOCK_R2.json) · [Nghiệm thu bản thử spec trước đó](../../../combat-v2/tasks/DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử).

## Kiểm lại theo mặt bằng rev2

| Nội dung | Baseline và target | Kết quả rev2 |
| --- | --- | --- |
| Seed, route, query và lỗi · W01–05 | [Report G2](../DR-P1-VERIFY-01/REPORT.md) · [Delta đã khóa](../../planning/specs/DR-P1_ASYMMETRIC_RUN_DELTA.md) | Seed 808 cùng digest ở Node và 16 ca Chrome. Tuyến chính 159,18D, 598/661 kill-weight và 80/80 elite units trên route chính. Query bán kính 16 px đi được tới nhánh O01. Sáu ca reject v3 gồm identity, modifier, map đứt, main route hỏng, budget và hết 16 lần placement. Trên browser, seed 0 bị từ chối trước canvas và retry cùng seed. [Trace](browser.json). |
| Khám phá và cửa Boss · W06/W08 | [Bản thử rev2 đã duyệt](../DR-P1-REV2-PLAYTEST/README.md) · [Motion đã duyệt](../../../combat-v2/tasks/DR-P1-GATE-CLOSE.md) | Touch 390 đi từ lối vào 490 px vào sảnh. Minimap tăng từ 236 lên 996 ô đã khám phá. WASD desktop đi từ cửa mở sang engaged, về ngược bị chặn cách ngưỡng 16,02 px. Dùng thêm trace bản thử rev2 cho seed mới/đặt lại, pause giữa motion, clear và bốn hướng. [Sảnh và minimap](M390-touch-hall.png) · [Cửa mở](D1440-open.png) · [Cửa đã đóng](D1440-engaged.png). |
| Camera, input và reflow · W07 | [Matrix rev1](../DR-P1-VERIFY-02/matrix.json) · [Camera C2 V7](../../planning/references/DR-P1-CONCEPT-02/v7/index.html) · [Minimap PACK V1](../../planning/references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md) | Sáu viewport 320/390 dọc, 844 ngang, tablet 768, desktop 1440/1920 và hai ca inset mô phỏng. 16 tổ hợp vi/en ở ca pending. Camera giữ vùng 7,25D mỗi phía, HUD và controls ngoài canvas, nút ≥44 CSS px, minimap 112 px thụ động. Đổi locale và inset giữ digest/sương. [320 EN](M320-pending-en.png) · [844 EN có inset](L844-safe-pending-en.png) · [1440 EN](D1440-pending-en.png). |
| Góc phòng, cutaway và crowd · W09 | [Góc rev1 ở 390](../DR-P1-VERIFY-02/M390-NW.png) · [Mẫu ghép rev2 ở 390](../DR-P1-ROOM-SHAPES-R2/M390-southeast.png) · [Mẫu ghép rev2 ở 1440](../DR-P1-ROOM-SHAPES-R2/D1440-southeast.png) | 8 pose hợp lệ ở bốn góc M01, dùng Phaser renderer và zoom thật ở 390/1440. Player nằm trong playRect và vẽ trên tường. Mỗi pose có nhóm tường gần Player alpha 0,18, tường khác và cửa giữ alpha 1. Ảnh sảnh cùng frame ở màu và grayscale thấy Player cùng biên phòng rõ trong roster tĩnh. [390 NW](M390-NW.png) · [390 SE](M390-SE.png) · [1440 SE](D1440-SE.png) · [Grayscale](M390-touch-hall-gray.png). |

24/24 test tập trung world/queries/session/camera đạt. Bản thử đã có 313/313 test, typecheck/build và sweep 104 seed. Chrome headless trên Windows v157 có 0 exception. Ảnh góc là pose chẩn đoán đặt Player ở ô hợp lệ và đặt camera tại cùng zoom qua hook chỉ dùng khi kiểm. Ảnh sảnh và cửa ghi từ thao tác thật trong fixture. [Trace, viewport, pose và hash nguồn](browser.json) · [Kết quả bản thử](../DR-P1-REV2-PLAYTEST/README.md#kiểm-tra).

Sương áp dụng cho minimap. Có thể thấy sàn gần ngưỡng trong playRect khi glyph cửa báo khóa. Dãy terrain trên minimap còn mảnh ở 320 px và glyph Player có thể chạm glyph cửa khi đứng sát. Legend và hình cửa giúp đọc state. Device thật, Safari/iOS và độ mượt còn chưa kiểm. P2/P4 sở hữu kiểm không gian né với combat thật, P3 sở hữu tương tác đòn thật với tường, P5 sở hữu persistence expedition và P6 sở hữu full shell/device. [Giới hạn theo S1](../../planning/specs/DR-P1_WORLD.md#11-acceptance-và-evidence-cần-có).

## Phạm vi người dùng nghiệm thu

Mở [bản DR-P1 rev2 offline](C:/Users/trida/.codex/visualizations/2026/11/18/01a1ef48-9c0a-7b52-8d3f-9db433c17afc/DR-P1-rev2-playtest.html) bằng Chrome. SHA-256 khớp bản chơi thử đã duyệt. Trang Wi-Fi hiện chưa được mở lại. Auto-review chặn lệnh mở server nền chia sẻ HTML, code và asset với các thiết bị trên mạng nội bộ. Bản local dùng được trên máy có file.

1. Kéo pad trái trên touch hoặc dùng **WASD** trên desktop. Đi vào sảnh và bám một hồi tường. Kỳ vọng Player rõ, đường nối và cánh lệch đọc được, minimap thêm phần đã khám phá và HUD nằm ngoài vùng chơi.
2. Bấm **Mới**, đi một đoạn rồi bấm **Đặt lại**. Kỳ vọng **Mới** đổi seed, **Đặt lại** giữ seed và mặt bằng, phần đã khám phá trở về lúc vào.
3. Bấm **Cửa**, tiến về phía phòng Boss qua ngưỡng. Kỳ vọng vệt chặn xuất hiện khi bước qua, hai tấm cửa trượt khớp, thử lùi lại bị chặn. Nếu đang ở seed 808, kéo xuống hoặc bấm **S** để qua cửa. Có thể dừng và tiếp tục giữa chuyển động để so pose.

Phản hồi đủ để chốt DR-P1 là xác nhận scope world trên hoặc nêu seed, bước gặp vấn đề, điều quan sát được và thiết bị/browser.
