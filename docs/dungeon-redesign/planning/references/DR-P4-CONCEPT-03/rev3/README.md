# Abyss Regent · concept rev3

**Trạng thái: NEEDS REVIEW · AWAITING USER VISUAL APPROVAL.** Target `DR-P4-REGENT-T01`. Đây là concept tạo hình tĩnh, chưa phải mockup hay sprite runtime.

[Concept sheet](concept-sheet.png) · [Thang xám](concept-sheet-gray.png) · [Prompt và provenance](prompt.json)

## Quá trình

Rev1 và rev2 do Claude tự vẽ bằng SVG. User giữ tạo hình (“tạo hình thì ok r”) nhưng loại nét vẽ: “m k có khả năng vẽ concept, svg là k đủ để thể hiện”. Rev3 sinh bằng Codex ImageGen. Ảnh đầu vào là các concept đã duyệt của Warden, Archer, Binder và Player Q7C; sketch SVG rev2 được truyền vào để giữ bố cục tạo hình. Sáu pose sau còn nhận thêm pose Đứng làm reference để giữ identity. Lần đầu pose Quạt bị lệch: đầu giáo thành lưỡi liềm. Claude đã loại bản đó và sinh lại; hash bản bị loại ghi trong [prompt.json](prompt.json).

## Bảy pose

| Pose | Đòn K-B | Đọc ở pose |
| --- | --- | --- |
| Pha 1 · Đứng | — | Mũ trùm nhọn, mặt nạ ngà, mão hào quang đồng, giáo-trượng, năm mảnh void |
| Pha 1 · Xuyên tuyến | Lane 7D theo F | Giáo nằm ngang, mũi chỉ một hướng |
| Pha 1 · Quạt | 5 viên ±28° | Tay mở đẩy ra, năm mảnh xếp thành quạt theo hướng tay |
| Pha 1 · Hai ấn | Hai disk r = 2D | Giáo cắm đứng, hai tay giơ lên, mỗi lòng bàn tay một ấn son nhỏ |
| Chuyển pha 1,4s | Freeze K-B §3.2 | Mão nổ thành mảnh, mặt nạ nứt, giáp bung ra lộ lõi void, ấn ngực chuyển tím |
| Pha 2 · Nện | Disk r = 3D | Nửa mặt nạ vỡ, mảnh void quay quanh đầu, hai tay nâng chùy qua đầu |
| Chết · dọn | Cleanup | Thân sụp, giáp vai rời ra, giáo gãy, chùy rơi, mảnh mờ dần |

Dấu cảnh báo, đạn và vùng trúng do renderer vẽ theo snapshot K-B, không vẽ sẵn trên actor.

## Checklist (Claude xem trên PNG)

| Mục | Kết quả |
| --- | --- |
| Chất vẽ | PASS. Painterly cùng mức với Warden, Archer và Binder. |
| Identity bảy pose | PASS sau khi sinh lại Quạt. Mũ, mặt nạ, mão, giáp vai ba tầng, tabard son và giáo đồng nhất. |
| Silhouette hai pha | PASS. Pha 2 có mão gãy, mặt nạ vỡ, hem rách, vết nứt tím và chùy. |
| Palette | **Cần user xem.** Obsidian bị ngả tím mận, gần tông đá tím của Archer. Đồng, son và mặt nạ ngà vẫn tách Regent khỏi Archer, và khác hẳn mint của Player. |
| Thang xám | PASS. Thân sáng hơn nền tối, mặt nạ, gai và mảnh vẫn đọc được. |
| Camera ¾ | PASS ở mức concept. Thấy đỉnh mũ và vai. Bốn hướng chưa vẽ. |
| Alpha | PASS. Bảy PNG RGBA nền trong suốt, kích thước 1086–1536 px. |
| Mockup phòng thật 320/390/844/1440, bốn góc, năm adds | **Chưa làm.** Theo tiền lệ concept-only của Binder rev2, user quyết định có miễn hay không. |

## Đối chiếu game

Ba nguồn tái dùng từ [SPEC-01](../../../evidence/DR-P4-SPEC-01.md#đối-chiếu-game-tham-khảo):
- **Furi:** tách pose báo đòn theo từng nhịp combo.
- **Hades II:** vùng trúng nằm trên sàn, dấu trên actor nhỏ và cục bộ.
- **Titan Souls:** Boss tối tách khỏi nền nhờ điểm sáng và viền.

Chỉ tham khảo cách giải quyết vấn đề, không lấy asset.

## Giới hạn

Ảnh tạo theo điều khoản dịch vụ áp dụng; không tuyên bố CC0 hay độc quyền. Chưa có approval. Không đổi gameplay, K-B, Art Bible hay DDR. Sprite runtime thuộc ART-03 sau khi target được duyệt.
