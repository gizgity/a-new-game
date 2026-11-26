# DR-P1-ROOM-SHAPES rev2 — Concept và kiểm mặt bằng

Ngày 2026-11-19. Người dùng “nhìn ổn hơn r đó, làm đi” sau khi xem bản phác bất đối xứng. Chốt hướng để dựng concept và kiểm mẫu cục bộ. [Card](../../../combat-v2/tasks/DR-P1-ROOM-SHAPES.md) · [Sơ đồ đã xem](../DR-P1-PLAYTEST-FEEDBACK-01/asymmetric-layout.png).

## Hình ảnh để review

| Cảnh | Baseline P1 rev1 | Concept rev2 | Kiểm hình phòng cùng tỷ lệ |
| --- | --- | --- | --- |
| Đại sảnh chữ L và lối xuống hành lang | [C00 portrait 390](../../planning/evidence/CODE-06/C00-390-center-locked-color.png) | [Góc tường ở 390](M390-hall-composite-concept.png) · [Toàn cảnh](hall-concept.png) | [Góc sảnh](M390-hall-clear.png) · [Góc ngoặt](M390-elbow.png) |
| Ngưỡng và phòng Boss | [Cửa P1 trong Phaser](../../planning/evidence/CODE-07/scenario-gate.png) | [Cửa và tường ở landscape](L844-boss-composite-concept.png) · [Toàn cảnh](boss-concept.png) | [Ngưỡng 844](L844-gate.png) · [Phòng Boss 1440](D1440-boss.png) |
| Mật độ ở mobile | [Stress C07 320](../../planning/evidence/CODE-06/C07-320-center-locked-gray.png) | [Khung ghép vật liệu 320](M320-hall-composite-concept.png) | [Sảnh 150 quái](M320-hall.png) · [Grayscale](M320-hall-gray.png) |

Concept ImageGen sử dụng ảnh project-owned. Khung P1 thật và Player atlas được ghép ở tỷ lệ C2, khẩu độ cửa 6D dùng để căn xấp xỉ ảnh vẽ. Hai bản concept thể hiện bố cục, ngưỡng và vật liệu. Exact mask/collision lấy từ dữ liệu hình học. Caption COMPOSITE CONCEPT được đặt bên trong vùng xem. [Prompt gốc, inputs và SHA-256](image-provenance.json) · [Bốn khung ghép concept](concept-composites.json).

32 khung kiểm hình phòng offline dùng kit môi trường và sprite P1 đã duyệt, WorldCamera C2, cutaway hiện hành và khung HUD từ screenshot runtime. Viewport gồm 320, 390, 844 landscape và 1440 desktop, thêm bốn góc hợp lệ ở 390/1440. HUD và minimap nằm ngoài phần dựng nên phản ánh screenshot gốc. Actor trong cảnh đông là pose tĩnh. [Danh sách viewport, pose và screenshot](composites.json).

| Hạng mục visual | Kết quả mẫu |
| --- | --- |
| Shape và chiều sâu | Hai concept có biên tường gấp vuông, tường obsidian xanh xám, recess lõm và cửa lệch. Sảnh, đoạn ngoặt, ngưỡng và lòng phòng rộng đều nhìn được trong bộ ảnh. |
| Tỷ lệ và UI | Sử dụng camera q=.75, giữ ảnh UI gốc ngoài playRect. Không có UI chồng lên vùng chơi. Các frame cửa dùng pose tĩnh đã duyệt. |
| Player và cue | Ảnh đông 320 và grayscale cho thấy Player và cue đọc được trong làn giữa ở pose kiểm. Lượt đầu đặt Player vào cụm tĩnh làm silhouette khó đọc, nên kiểm lại ở làn giữa. Di chuyển xuyên đám đông và cutaway trong combat thật cần kiểm khi runtime có. |
| Bốn góc, touch và desktop | 8 ảnh pose ở góc và 4 viewport có trong metadata. Trong các pose mẫu, mép tường hiện đúng hướng. Scroll chủ động, động tác đóng cửa, device playtest và fog của layout mới còn mở. |

## Feasibility trên đoạn tuyến

- Mẫu gồm sảnh chữ L, nhánh hầm mộ, hành lang gấp và phòng Boss có hốc về một phía. Các khẩu độ nối chính đều 6D. Mask lấy union của các hình chữ nhật căn grid 16 px. Gate nằm ở tiết diện 6D trên đường vào Boss. [Tọa độ và cổng](layout.json)
- Lần đầu, khoảng hở cụm sảnh → hầm mộ vượt 6D ở một số roster. Bản sau kéo hai neo gần hơn qua cửa nhánh và giữ vách riêng ở nửa dưới. [Audit lần đầu](layout-audit-initial.json) · [Audit sau chỉnh](layout-audit.json).
- **PASS ở phạm vi mẫu.** Chín roster C00–C08, tám phép D4, 1.637 vị trí của hai vùng kiểm thành 13.096 lượt kiểm. Tối đa 150 member ở đại sảnh và 125 ở hầm mộ. Giữ radius, role, pack, cluster và trọng số mẫu. Quãng an toàn đầu vào nhỏ nhất 10,24D. Cận khoảng cách giữa cụm từ 3,125D, đoạn đi chứng minh dài nhất 4,75D. Không overlap, không mất spawn hoặc thiếu đường rút về. Cửa mở nối được, các pose locked/engaged/cleared đều cô lập hai phía trên mask. [Script kiểm](check-layout.mjs).
- Tọa độ, port và pack footprint chỉ xác nhận cho đoạn này. Trước production cần xác nhận graph toàn run gồm nhánh kết thúc và loop, giữ hai ngân sách G2, giữ khoảng hở qua các cổng nối khác, đối chiếu fog/minimap, cập nhật ENV và khóa lại revision bị ảnh hưởng. Tỷ lệ né qua pattern Boss P4 sẽ có evidence riêng.

**Concept phòng bất đối xứng rev2 đã duyệt.** Người dùng “duyệt, và nhớ phòng seed random mới mỗi lần vào 1 dungeon mới” ngày 2026-11-19. Kiểm design toàn tuyến đã bổ sung dưới [delta phòng và seed](../../planning/specs/DR-P1_ASYMMETRIC_RUN_DELTA.md). Spec lock và gameplay acceptance theo artifact đúng scope. Gate animation theo ticket riêng. [DR-P1-GATE-CLOSE](../../../combat-v2/tasks/DR-P1-GATE-CLOSE.md).

## Đối chiếu ENV, sương và minimap trên toàn tuyến

| Tỷ lệ và hướng Boss | Mẫu ghép rev2 | Ảnh Phaser baseline cùng viewport |
| --- | --- | --- |
| 320 dọc, C07, lên trên, cửa khóa | [PNG M320](M320-gate-binding.png) | [Gate crop](../DR-P1-VERIFY-02/M320-gate.png) · [Shell](../DR-P1-VERIFY-02/M320-entry.png) |
| 390 dọc, C00, sang phải, cửa mở | [PNG M390](M390-gate-binding.png) | [Gate crop](../DR-P1-VERIFY-02/M390-gate.png) · [Shell](../DR-P1-VERIFY-02/M390-entry.png) |
| 844 ngang, C00, xuống dưới, cửa mở | [PNG L844](L844-gate-binding.png) | [Gate crop](../DR-P1-VERIFY-02/L844-gate.png) · [Shell](../DR-P1-VERIFY-02/L844-entry.png) |
| 1440 desktop, C00, sang trái, cửa mở | [PNG D1440](D1440-gate-binding.png) | [Gate crop](../DR-P1-VERIFY-02/D1440-gate.png) · [Shell](../DR-P1-VERIFY-02/D1440-entry.png) |

- **ENV.** Dùng texture và đăng ký ART-01, Player Q7C và camera C2 trên mask toàn tuyến thực của proposal. Ảnh ghép đặt vào shell Phaser đã chụp. Cue tĩnh lấy kích thước fan review cũ. Ảnh 320 cho thấy shutter và cue cùng đọc được. Ảnh 390 và desktop có hồi tường cắt cục bộ và hai trụ cùng một root cửa. Giữ shutter đục và vẽ cue/Player trên cửa trong lần ghép này để tránh shutter mờ như đường mở. Toàn tuyến có 11.296 góc lồi/lõm qua 72 case, không có điểm nối chỉ chạm chéo. Hồi ngắn nhất 64px nên không đóng dấu mảnh góc 128px vô điều kiện.
- **Sửa sau audit.** Lượt đầu chân trụ lấn sàn ở phía Boss ở cả bốn pose cửa. Kéo đoạn ngưỡng 6D sâu thêm 1D sau mặt cửa. Cả 288 phép gắn cửa theo case/state đạt khẩu độ và footprint. Chạy lại 69.712 lượt đặt, budget, không có đường vòng khi khóa. Đường chính vẫn 157,18–219,02D. [Audit ENV lỗi ban đầu](visual-binding-initial.json) · [Audit ENV/fog sau sửa](visual-binding-audit.json) · [Audit toàn tuyến sau sửa](run-audit.json).
- **Fog và minimap.** Dùng WorldSession/WorldQueries hiện có đọc mask rev2 trong fixture thiết kế. Qua đủ 72 case để kiểm ô khuất ở góc, khóa/mở/engaged/cleared, đủ điều kiện nhưng chưa thấy cửa, tạm dừng và reset fog. Các ảnh có known cells tích lũy theo đường A* từ entry đến ngưỡng hoặc nhánh hầm mộ. Cả 288 phép đo slot không chạm playRect. Hành lang 6D ở native minimap rộng 2,31–3,05 CSS px. Khi Player áp sát, glyph Player có thể đè một phần glyph cửa. Legend và hình cửa trong playRect giúp đọc state. [PNG 10 tình huống ở 112 px](minimap-states-binding.png) · [Dữ liệu snapshot](minimap-samples.json).
- **Giới hạn.** Bốn PNG là mẫu ghép tĩnh và giữ lối vào/HUD từ baseline làm khung. Crowd, grayscale và bốn góc của mẫu phòng ở bộ ảnh concept phía trên. Tích hợp cần chạy lại camera/cue khi di chuyển, reflow vi/en, wall seam, device và playtest. Motion cửa, runtime seed mới và spec lock rev2 còn mở.

Kiểm lại bằng `check-run.mjs`, `check-visual-binding.mjs` rồi `render-visual-binding.mjs`. Hai script kiểm dùng các module truy vấn đã biên dịch vào `.test-build`; script ghép ảnh dùng Chrome headless và ghi HTML tạm vào `.tmp`.
