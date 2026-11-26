# DR-P2-VERIFY-01 — Bàn giao chơi thử Hầm Ấn Vỡ

2026-11-23 · DR-P2 rev1 · Hầm Ấn Vỡ nấc 1/A0 · map seed 808, reward seed 42. Build local từ working tree nhánh `codex/dungeon-skill-rework` trên nền `dc16744`. SHA-256 `dist/index.html` bắt đầu `d8bb993c3cf7`; bundle và asset có hash trong [trace](route.json). Technical PASS. Visual và playtest bản tích hợp chờ người dùng. [Ticket](../../planning/tickets/DR-P2-VERIFY-01.md) · [Card A-H2](../../../combat-v2/tasks/DR-P2-VERIFY-01.md).

## Bản chơi

- [Desktop trên máy đang chạy preview](http://localhost:4173/a-new-game/?playtest=dungeon-p2&lang=vi).
- [Điện thoại hoặc máy khác cùng Wi-Fi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi).

Preview Vite phục vụ thư mục `dist`. Đã mở bản build qua cả hai địa chỉ trên Chrome của máy chạy preview. Đường LAN còn phụ thuộc máy này, Wi-Fi và firewall. [Kiểm preview](input-preview.json).

## Checklist chơi thử

1. **Vào và kéo bầy.** Từ lối vào đi xuống theo trục phòng chính. Kéo hai nhóm lại, ưu tiên hạ thủ lĩnh và thử né một dấu báo vừa hiện. Desktop dùng WASD, giữ chuột trái để đánh Chính, giữ Q rồi thả khi đã ngắm Phụ 1, Space để Lướt. Trên touch, kéo cần trái, giữ/kéo Chính để ngắm, giữ rồi thả Phụ 1 và chạm Lướt. Đạt khi vẫn đọc được hướng né, nhất là lúc bầy ép vào góc dưới. Kiểm riêng lúc xoay ngang trên touch.
2. **Dùng bình và nhìn tiến độ.** Sau khi mất máu, nhấn F hoặc chạm bình một lần. Giữ nút để thử một lần nhấn chỉ tiêu 40 điểm. Bấm thử lúc máu đầy hoặc thiếu điểm để đọc phản hồi. Nút hóa đá, hồi dần hiện dấu `+` cạnh HP và Lướt còn một lượt vẫn sáng. Mở bản đồ để đọc hai thanh; đến 45% thưởng Elite chỉ có một lựa chọn giữa map. Đủ 75% dọn quái mà còn thưởng chưa nhận thì cửa vẫn khóa. Nhận thưởng rồi tiếp tục đi qua cửa.
3. **Đánh Warden và nhận thưởng.** Né hẳn khỏi quạt quét, vòng nện và làn móc cho đến khi đòn qua. Nhìn năm dấu tím trước lúc tiếp viện xuất hiện; hạ ít nhất một Grunt để kiểm thêm 4 điểm bình khi thanh chưa đầy. Khi Boss gục, panel thưởng mở một lần, HP/bình đầy và phải nhận một món trước khi đóng. Có thể thử gắn Ward vào Phụ 2 nếu nhận được Ward. Đóng panel để thấy chiến thắng.

Phản hồi ngắn theo tình huống, điều thấy trên màn hình và thiết bị/trình duyệt. Ưu tiên báo chỗ cue khó đọc, nút không nhận hoặc thao tác ngắm/né bị hụt.

## Lượt xuyên map và các ca đối chứng

Lượt chuẩn dùng A1 Liềm quét, A5 Chấn nổ, P9 và ô Phụ 2 trống qua starter thật. Tự động tạo lệnh di chuyển, ngắm, Phụ, bình và Lướt, đọc kết quả từ simulation. Dùng nguyên chuỗi lệnh phát lại vào entry P2 ở Chrome desktop và touch mô phỏng. Chọn/claim/gắn hỗ trợ và Ward qua UI thật. Touch tăng số tick được xử lý mỗi frame để phát lại; desktop chạy tốc độ thường. Đây là bằng chứng kỹ thuật cho tuyến chơi. [Timeline, ba ca và hash](route.json) · [Chuỗi lệnh nén](route-input.json.gz) · [Kết quả Chrome](browser.json).

| Mốc | Nhìn thấy trong lượt seed 808/42 |
| --- | --- |
| Bầy và bình | 70 quái đang hoạt động trong bán kính 240 world px ở tick 239. Thấy Grunt, Archer, Bulwark, Volatile, Phóng gai và Dải làm chậm trong lượt. Trace có 7 lần Lướt theo cue affix, 10 lần uống bình, và kill thủ lĩnh từ batch thật. [Cảnh bầy touch](M390-crowd.webp) · [Bình và dấu hồi dần](M390-heal.webp) |
| Draft và cửa | Tick 1355 có một mid draft tại `260/661` kill-weight và `40/80` elite. Claim P7 rồi gắn vào Chính. Qua ngưỡng dọn tại tick 3155, `500/661`, cửa mở. Đi qua cửa thật ở tick 3631 với 76 HP. [Draft](M390-mid.webp) · [Qua cửa](D1440-crossing.webp) |
| Warden và adds | Có cả Quét, Nện, Móc. Lượt tránh được Móc; quay lại sớm trong Quét/Nện bị trúng ở các tick active. Phân tích đường thoát bằng đi bộ cho đủ ba đòn ở tám biến thể phòng đã kiểm bằng focused tests. Ba đợt 5 Grunt ở tick 3931, 4394, 4729. Hạ đủ 15 add, bốn batch cộng `20 + 20 + 8 + 12` charge, đúng 4/add. [Năm dấu tím](M390-wave.webp) · [Grunt xuất hiện](M390-add.webp) |
| Kết quả | Tick 5048 báo cleared, tài nguyên reset và panel khóa đóng trước claim. Nhận A7 Ward một lần, gắn Phụ 2 rồi đóng tới chiến thắng. Đã chạy lại test lỗi checkpoint/retry/claim và defeat đồng tick. [Thưởng Warden](D1440-boss-reward.webp) · [Touch](M390-boss-reward.webp) |
| Đối chứng chẩn đoán | A2 Đạn xuyên/A7 Ward gán trước lúc bắt đầu, clear tick 10644 sau khi quay lại bầy để đủ ngưỡng. A1/A5 với modifier D05 +3,5% hợp lệ clear tick 4915. D05 làm bán kính Quét `128 → 132,48`, Nện `80 → 82,8`, giữ độ rộng/tầm đầu Móc. Thời gian là kết quả của trợ lý điều khiển theo từng build và tuyến chọn ở ca đó; cảm giác mạnh/yếu cần người dùng tự chơi. |

**Đối chiếu Atlas.** Lượt P2 ghi được chuyển từ hành lang vào bầy, các đoạn đông và một phòng Boss riêng sau cửa. Cảnh này phù hợp mục tiêu có các cụm giao tranh xen quãng di chuyển trong memo Atlas. Số 70 là phép đếm radius trong runtime P2; số sprite thấy trong camera và mật độ cảnh PoE dùng phương pháp khác. Memo P1 vẫn ghi giới hạn của ba video, gồm thiếu ledger sáu đoạn chuyển tiếp có thể tái lập. [Memo Atlas](../../planning/specs/DR-P1_ATLAS_REFERENCE.md).

## Actual so với target

| Phạm vi | Kết quả đối chiếu |
| --- | --- |
| PACK-T01 rev2 | Mapping đủ 17 mẫu × 4 hướng. Cung, khiên, đao và thân Volatile đọc theo silhouette; kiểm bầy thường, 80 và 120, cùng thang xám. Giáp tay Grunt lam khó phân biệt ở 320 px khi thân chồng. Tách cấp giảm thêm trong cảnh 120. [Target 320](../../planning/references/DR-P2-CONCEPT-01/rev2/M320.webp) · [Renderer 320/390/844/1440](../DR-P2-CODE-08/viewports.webp) · [Crowd](../DR-P2-CODE-08/crowd.webp) |
| WARDEN-T01 rev1 | Tỷ lệ đứng theo phần hình ở zoom 1 đạt **80 / 40 / 40 px** Warden / Player / Grunt. Hình quạt, vòng nện và làn móc khớp geometry live, head dừng theo contact/tường. Cảnh tiếp viện thấy đủ năm góc tím rồi năm Grunt. [Target](../../planning/references/DR-P2-CONCEPT-02/reinforcement-cue.webp) · [Pha đòn renderer](../DR-P2-CODE-08/warden-phases.webp) · [Ảnh tích hợp](M390-wave.webp) |
| CUES-T01 rev1 | Renderer bắt đủ hình đòn bầy, Phóng gai, Ba dấu nổ, Dải làm chậm qua ca cô lập. Phản hồi HUD đọc trạng thái K-E. Ở bốn góc, opacity HUD giảm khi chồng lên Player; viền một phần cue vẫn nằm dưới cần/nút ở hai góc dưới touch. Đây là điểm cần ưu tiên phản hồi trên điện thoại. [Target](../../planning/references/DR-P2-CONCEPT-04/README.md) · [Hình học renderer](../DR-P2-CODE-08/combat-checkpoints.webp) · [Góc touch](../DR-P2-CODE-09/M390-corner-4.webp) |
| FLASK-T01 rev2 | Mặt sáng/đá, số `x/100`, dấu `+` và Auto đọc đúng tick. Trace xác nhận A1 đổi mặt theo cooldown, A4 giữ mặt sáng trong channel, giảm chuyển động giữ vòng Auto đứng yên, một lượt Lướt giữ viền sáng. Hitbox 46 px, riêng Chính touch 64 px. [Target](../../planning/references/DR-P2-CONCEPT-03/rev2/M390-pending.webp) · [HUD 320/390/844/1440, resize, vi/en](../DR-P2-CODE-09/README.md) · [Tablet 768×1024](T768-crowd.webp) · [Desktop 1920×1080](D1920-crowd.webp) |

## Kiểm kỹ thuật, frame-time và input

- Typecheck, Vite build, **428/428 test** PASS, gồm spawn/AI/affix, hit hình học, flask, progress, lifecycle Warden, cùng tick defeat và giao dịch reward lỗi/retry. [Smoke các entry](../DR-P2-CODE-09/entry-smoke.json).
- Chrome headless 157 desktop 1440×1000 chạy 60 giây tốc độ thường sau draft, từ tick 1355 đến 4955. `requestAnimationFrame` trung bình **142,9 callback/s**, p95 **7,1 ms**, max **34,9 ms**. Hàm `DungeonView.render` p95 **0,3 ms**. Hai ca stress 80/120 từ CODE-08 là mẫu renderer đứng yên 90 frame; số này chỉ mô tả môi trường headless của máy kiểm. [Mẫu frame](browser.json) · [Stress của renderer](../DR-P2-CODE-08/README.md#kiểm-kỹ-thuật-và-giới-hạn).
- 12 lần F desktop và 12 lần tap Chrome mô phỏng touch đều được simulation nhận ở tick tiếp theo. p95 event→simulation **19,1 / 19,3 ms**, event→callback rAF kế **25,6 / 26,0 ms**. Các phép đo dùng lần nhấn bình ở entry. [Số đo và preview](input-preview.json) · [Giữ/thả/cancel/blur và hai ngón](../DR-P2-CODE-09/trace.json).
- FPS/latency hiển thị trên điện thoại hoặc tablet thật, Safari/iOS, nhiệt máy và cảm giác tay cầm **NOT CHECKED**. Các viewport touch trong hồ sơ dùng mô phỏng Chrome. Technical PASS xác nhận các ca đã chạy. Nghiệm thu visual và trải nghiệm P2 chờ phản hồi từ lượt chơi thử.
