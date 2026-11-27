# Abyss Regent · concept rev1

**Trạng thái: NEEDS REVIEW · AWAITING USER VISUAL APPROVAL.** Target `DR-P4-REGENT-T01`. Ảnh là concept tạo hình tĩnh, chưa phải mockup, renderer trong game hay sprite runtime.

[Concept sheet](concept-sheet.png) · [Thang xám](concept-sheet-gray.png) · [Provenance](provenance.json) · nguồn vẽ [regent.mjs](regent.mjs), lệnh render [render.mjs](render.mjs)

## Hướng tạo hình

Nhiếp chính áo choàng obsidian, lơ lửng, không có chân. Bộ này gộp motif của ba Boss trước: đồng của Warden, mảnh tím của Archer và ấn son của Binder.

- **Pha 1.** Mão là vầng hào quang đồng có gai và một khe vỡ. Mặt nạ ngà không có mặt, hai khe mắt hổ phách. Ngực có ấn son hình kim cương. Tay phải cầm giáo-trượng đồng. Sau vai là năm mảnh void tím.
- **Chuyển pha 1,4s.** Mão nổ thành mảnh, mặt nạ nứt một vệt tím. Hai tấm áo tách ra lộ lõi void, năm mảnh void kéo sát vào thân. Ấn ngực chuyển sang tím.
- **Pha 2.** Mão còn lại một vành gãy, quanh đầu có năm mảnh void. Nửa phải mặt nạ vỡ, lộ void. Hem áo rách và áo có vết nứt tím. Đầu giáo đổi thành khối chùy obsidian bọc đồng.
- **Chết.** Thân sụp và quỳ xuống. Giáp vai bung ra, giáo gãy, chùy rơi. Mảnh mão và mảnh void rơi xuống rồi mờ dần, khớp với bước dọn của trận.

Mỗi đòn có một pose riêng, khớp hình của K-B §2.3:

| Pose | Đòn K-B | Đọc ở pose |
| --- | --- | --- |
| Pha 1 · Xuyên tuyến | Lane 7D theo F | Giáo nằm ngang, mũi chỉ đúng một hướng |
| Pha 1 · Quạt | 5 viên, ±28° quanh F | Tay đẩy ra, năm mảnh xếp thành quạt đều theo hướng tay |
| Pha 1 · Hai ấn | Hai disk r = 2D | Giáo cắm đứng, hai tay giơ lên, mỗi lòng bàn tay một ấn son nhỏ |
| Pha 2 · Nện | Disk r = 3D | Hai tay nâng chùy qua đầu |

Dấu cảnh báo trên sàn, đạn và vùng trúng do renderer vẽ theo snapshot K-B, không vẽ sẵn trên actor.

## Đối chiếu game

Tái dùng ba nguồn của [SPEC-01](../../../evidence/DR-P4-SPEC-01.md#đối-chiếu-game-tham-khảo). Cả ba thuộc cùng scope: Boss lớn có combo nhiều pha trên sàn top-down.

| Game và cảnh | Vận dụng cho Regent | Giới hạn |
| --- | --- | --- |
| Furi · The Burst (clip chính thức 11-03-2016) | Mỗi pha một tư thế báo đòn riêng, có nhịp hồi giữa hai đòn. Từ đó tách pose Xuyên tuyến và Quạt để người chơi nhận ra đòn nối. | Không lấy timing, parry hay hình nhân vật. |
| Hades II · Scylla and the Sirens (Early Access 21-06-2024) | Vùng đỏ trên sàn đọc cùng thân Boss. Vì vậy ấn son trên tay chỉ là dấu nhỏ, vùng trúng nằm trên sàn. | Ảnh tĩnh, không suy ra thời lượng. |
| Titan Souls · trận trên băng (2015) | Boss tối trên nền sáng vẫn tách được nhờ outline và điểm sáng. Regent dùng viền đồng, mặt nạ ngà và mảnh tím. | Nền P4 tối, xem rủi ro bên dưới. |

Chỉ tham khảo cách giải quyết vấn đề. Hình và asset của CURSEBREAK đều là bản vẽ mới.

## Checklist (Claude tự chấm trên PNG)

| Mục | Kết quả |
| --- | --- |
| Palette | PASS. Obsidian `#11141D`–`#56627E`, đồng `#6E5028`–`#FFCC80` (Boss amber theo Art Bible P1), violet `#C399FF`, son `#D8432C`. Không có mint/ngà Player trên khối lớn, chỉ mặt nạ ngà nhỏ. |
| Silhouette | PASS. Hai pha khác nhau rõ: mão nguyên/vỡ, giáo/chùy, hem phẳng/rách. Không trùng Warden, Archer hay Binder. |
| Thang xám | PASS có điều kiện. Viền đồng, mặt nạ và mảnh tím vẫn tách. Thân áo tối gần với sàn P3. |
| Camera ¾ | PARTIAL. Thấy đỉnh mũ trùm và vai, nhưng thân gần mặt trước. Bốn hướng chưa vẽ. |
| Pose theo K-B | PASS ở mức hình: bốn đòn, chuyển pha và chết. |
| Scale/mockup phòng thật, 320/390/844/1440, bốn góc, năm adds | **Chưa làm.** Rev1 làm theo tiền lệ concept-only của Binder rev2. |

**Rủi ro:** áo obsidian trên sàn `#090D19` có thể chìm khi kéo về tỷ lệ chơi. Hướng xử lý cho ART là viền đồng và rim light cục bộ, không đổi Art Bible.

## Giới hạn

- Vẽ tay bằng SVG theo [flow Claude](../../../../../../CLAUDE.md) từ 2026-11-27, không dùng ImageGen. Chất vẽ phẳng hơn các concept painterly đã duyệt của ba Boss trước.
- Chưa có approval. Không đổi gameplay, K-B, Art Bible hay DDR.
- Sprite trong game sẽ vẽ bằng code ở ART-03, sau khi target được duyệt.
