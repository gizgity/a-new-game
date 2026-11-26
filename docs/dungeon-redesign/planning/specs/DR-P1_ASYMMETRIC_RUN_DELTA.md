# DR-P1 — Phòng bất đối xứng và seed mỗi dungeon mới

Revision 3 · 2026-11-19 · HỒ SƠ SPEC LOCK DR-P1 REV2 · CHỜ FEEDBACK  
Nguồn yêu cầu người dùng: “duyệt, và nhớ phòng seed random mới mỗi lần vào 1 dungeon mới”. Approval áp dụng concept phòng bất đối xứng rev2 và yêu cầu seed mới. [Concept và bằng chứng đoạn mẫu](../../evidence/DR-P1-ROOM-SHAPES-R2/README.md) · [Baseline đã khóa](../locks/DR-P1_LOCK.json).

## Vòng đời seed

| Tình huống | Hành vi yêu cầu |
| --- | --- |
| Vào dungeon mới | Cấp `mapSeed` ngẫu nhiên uint32 khác 0 đúng một lần lúc tạo identity cho dungeon đó. Hai node trong cùng expedition nhận seed khác nhau. Ghi seed cùng identity trước khi tạo map và bật input. |
| Retry, đặt lại hay trở lại cùng dungeon | Dùng lại identity gồm `mapSeed`, generator version và modifier snapshot. Seed giữ nguyên qua lần thử bố trí pack thất bại hoặc UI reset cùng node. |
| Fixture kiểm lỗi/tái hiện | Cho phép seed chỉ định. URL baseline đã lưu các ca canary giữ tác dụng của seed cụ thể. Đường chơi thử dungeon mới mặc định cấp seed ngẫu nhiên khi tạo lượt thử mới. |
| Reload | P5 giữ identity cho node đã tạo trong expedition và dùng lại qua reload. Fixture P1 memory-only giữ identity trong vòng đời lượt thử. Muốn tái hiện sau reload dùng seed đã ghi trong URL review. |

Nguồn entropy chỉ thuộc lớp cấp identity. P5 sở hữu persist/atomic entry theo K-X/P0. Generator, camera, texture và viewport đọc identity hoặc RNG stream được dẫn xuất. Kiểm nhận diện layout phải chuẩn hóa phép xoay/lật. Hai seed khác nhau có thể chọn cùng vài mẫu phòng trong catalog hữu hạn. Tiêu chí variety đo trên cả mặt bằng, vị trí cổng và nhánh.

Candidate bất đối xứng dùng `worldSpecVersion=1`, `generatorVersion=3` và `placementSpecRevision=2`. Version 2 tiếp tục tái hiện baseline khóa rev1 qua `rev=1&seed=808`. Trong fixture rev2, lần mở mặc định và nút **Mới** cấp seed từ nguồn entropy của trình duyệt, bỏ giá trị 0 và seed đã dùng trong lượt mở fixture. **Đặt lại**, **Thử lại** và đổi qua ca **Cửa** dựng lại bằng cùng identity. URL có `seed` dùng đúng giá trị chỉ định, identity không hợp lệ trả lỗi trước khi vào map. [Hợp đồng seed/replay G2](DR-P1_WORLD.md) · [Fixture](../../../../src/dungeonFixture.ts).

## Mặt bằng toàn tuyến

- Dùng graph và roster G2 làm đầu vào cho mẫu. Sảnh chính có lõi đặt pack với cánh lệch. Hầm mộ phụ có hốc nối về phía ngoài. Ba mẫu phòng và thứ tự chọn nằm trong [mẫu mặt bằng](../../evidence/DR-P1-ROOM-SHAPES-R2/run-layout.mjs). Nhánh kết thúc và loop đều có đường nối kiểm được. Seed layout chọn graph như G2. Stream `room-templates-r2` độc lập chọn mẫu và vị trí cổng. Đầu vào là mapSeed, thứ tự region/edge ổn định và bản catalog tương ứng version.
- Các cổng ngang chia sẻ miệng 6D tại khe giữa phòng. Trục cổng nhận một trong ba độ lệch `−1D`, `0`, `+1D` so với trục giữa hai phòng. Duyệt phòng theo thứ tự `canonicalRegions` để chọn mẫu 0–2 rồi duyệt `edges` để rút độ lệch cổng ngang. Cổng thẳng đứng ở trục `−2D` so với tâm phòng, không tiêu draw. Cánh phòng chính thu về phía ngoài nhánh để giữ đường tới carrier phía trong. Mẫu canonical được chiếu một lần qua D4 lên mask grid 16 px, cùng phép chiếu với anchors và hướng cửa.
- Đoạn cuối về Boss dùng ngoặt ngắn, với gate lệch khỏi trục phòng trước và lòng phòng Boss có hốc một phía. Gate nằm ở tiết diện 6D giữa vách. Đoạn 6D tiếp tục 1D sau mặt cửa trước khi mở rộng vào phòng Boss để cả hai chân trụ có vách đỡ. Mặt chặn, mốc discovery ở 0,5D phía ngoài và mốc Boss entry 1D phía trong theo pháp tuyến đã transform. Pose Player đứng trước cửa khóa dùng 1D phía ngoài để có đủ chỗ cho bán kính 16 px. Cải tiến chuyển động `open → engaged` theo ticket riêng. [DR-P1-GATE-CLOSE](../../../combat-v2/tasks/DR-P1-GATE-CLOSE.md).
- Runtime kiểm polyline entry→gate trong khoảng 140–220D và sweep từng đoạn với bán kính Player 16 px trên mask loại nhánh phụ. Audit thiết kế còn đo đường A* với cùng bán kính. Giữ G2 count 45–70, kill weight tuyến chính ≥80% và elite units tuyến chính ≥45%. Tính ngân sách từ member theo home đã chốt. Giữ roster và home khi thử tối đa 16 lần đặt, dùng cùng identity nếu retry. Kiểm toàn bộ member và khoảng hở giữa cụm trên mask.
- Chạy lại cùng identity phải cho cùng hash mặt bằng trên mọi viewport. Khi tiếp tục thay đổi hình học hoặc port sau lock, dùng revision và generator version đã được duyệt cho identity đó.

## Gắn ENV, sương và minimap

| Phạm vi | Target cho mặt bằng rev2 |
| --- | --- |
| Sàn và hồi tường | Version 3 dùng kit modular ART-01. Sàn và các dấu entry, junction, Boss bám mask. Tường lấy run theo mặt N/E/S/W rồi ráp strip ENV-02 theo hướng đăng ký. Renderer rev2 dùng các strip cho hồi ngắn và góc. Mảnh ENV-03/04 cần footprint khớp nếu dùng trong lượt visual sau. Artwork regional đã bake theo footprint tròn áp dụng cho đúng seed, hướng và gốc đăng ký của version 2. Ba motif sàn/Boss của kit và ba mẫu hình phòng là hai lựa chọn độc lập trong generator. |
| Gate và cutaway | Root từ gate segment, view theo pháp tuyến tới Boss, khẩu độ 192 px và chân trụ ngoài mask. Giữ camera C2 và cutaway .18 trên đoạn tường liên quan. Candidate giữ silhouette cửa ở độ đục đầy đủ, Player và cue tức thì vẽ phía trên. Ảnh ghép 320 cho thấy cửa khóa vẫn đọc được khi Player đứng sát. Motion và tín hiệu frame đầu của lúc khóa theo gate ticket. |
| Sương khám phá | Dùng mask của identity hiện tại, LOS 7D và `maskVersion`. Known chỉ thêm khi đang chơi. Discovery từ ô approach độc lập điều kiện mở. Hồi khuất sau góc và sàn phía Boss khóa chỉ hiện khi LOS tới được. Dựng lại cùng identity đặt lại fog. Mở lượt dungeon mới tạo identity mới. |
| Minimap | Slot C2 112 px, content 96 px, fit toàn bounds sau D4, world XY north-up. Giữ glyph và i18n PACK V1. Chỉ vẽ known. Gate marker ở cửa khi discovered, entry khi known và Player tại root thật. Glyph có thể chạm nhau khi Player sát ngưỡng, legend state vẫn đọc ở lane riêng. |

[ENV PACK V1](../references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md) · [Minimap PACK V1](../references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md) · [Đối chiếu ảnh và audit](../../evidence/DR-P1-ROOM-SHAPES-R2/README.md#đối-chiếu-env-sương-và-minimap-trên-toàn-tuyến).

## Hồ sơ để khóa

- **Đạt kiểm design toàn tuyến.** 9 roster C00–C08 qua đủ 8 hướng, 69.712 lượt kiểm vị trí. Đủ 9 digest mặt bằng thô trước khi thực hiện xoay/lật. C00/C01 có cùng 45 pack và sinh catalog/cổng khác nhau. Cả hai ngân sách đúng G2 sau khi cộng trực tiếp từ member. Kết quả tìm đường khi mask bỏ nhánh phụ là 157,18–219,02D. Đóng cửa chặn cả hai chiều. Các span giữa cụm, lối vào và collider đều qua kiểm trên mẫu. [Audit](../../evidence/DR-P1-ROOM-SHAPES-R2/run-audit.json)
- Lượt đầu vượt 220D ở sáu tổ hợp hướng của C06/C07. Chỉnh phần thẳng trước gate từ 22D xuống 21D tính từ neo phòng cuối, giữ nhịp ngoặt. Có thêm đường kiểm độc lập dùng sweep giữa các cổng và cận chiều dài của catalog là 219,554D. [Audit lượt đầu](../../evidence/DR-P1-ROOM-SHAPES-R2/run-audit-initial.json) · [Script và công thức](../../evidence/DR-P1-ROOM-SHAPES-R2/check-run.mjs)
- **Đã kiểm gắn ENV/fog/minimap ở design.** Chân trụ lấn sàn trong lượt đầu. Sau khi nối dài ngưỡng 1D về phía Boss, 288 phép gắn state/hướng qua đủ 72 case và 288 phép kiểm slot C2 đều đạt. Kiểm dò hồi tường, LOS phía cửa, marker và vòng đời sương. Mặt bằng sau chỉnh giữ kết quả audit toàn tuyến ở trên. [Bằng chứng](../../evidence/DR-P1-ROOM-SHAPES-R2/visual-binding-audit.json).
- Acceptance seed phải có hai dungeon mới lấy hai seed, ít nhất một cặp seed tái hiện được khác mặt bằng thô sau chuẩn hóa hướng, seed cố định tái lập cùng digest, retry/reset/reload cùng node theo owner tương ứng. P1 kiểm fixture và clone cùng identity. P5 kiểm persistence của expedition thật.
- Candidate rev2 thay binding footprint/routes và hình gắn theo mask rev1 bằng delta này, `run-layout.mjs` và bằng chứng tương ứng. Scope từng ticket bị ảnh hưởng và mức đã kiểm nằm trong [gói review rev2](../locks/DR-P1_LOCK_R2_REVIEW.md). Motion từ fixture đã được người dùng duyệt cùng bản thử rev2, dùng làm target cho đúng chuyển `open → engaged`. [Motion cửa Boss](../../../combat-v2/tasks/DR-P1-GATE-CLOSE.md) · [Nguồn approval](../../../combat-v2/tasks/DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử).
