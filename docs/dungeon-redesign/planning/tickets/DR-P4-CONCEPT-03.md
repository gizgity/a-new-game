# DR-P4-CONCEPT-03 — Chốt target Abyss Regent

Parent milestone: DR-P4
Kind: CONCEPT
Status: ACCEPTED
Revision: 1
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [SPEC-03](DR-P4-SPEC-03.md).

## Phạm vi và đầu ra

Đề xuất đúng một gói nhận diện/pose/cue cho Abyss Regent, target ID `DR-P4-REGENT-T01`. Hiện chưa có target. K-B §2–5 định hình cue và trạng thái. Giữ silhouette của Warden P2, lane HUD, camera, bố cục phòng và luật đã duyệt. Không tạo sprite production.

- Dùng game-art, mở Art Bible, ảnh Warden P2 đã duyệt, Player/Grunt và screenshot/clip phòng thật ở tỷ lệ chơi. Ghi rõ approval cũ dùng để đối chiếu hierarchy và asset identity. Tạo mockup có nhãn concept cho hai pha, chuyển pha 1,4s, Xuyên tuyến, quạt, hai ấn hoặc nện; sau đòn một vẫn thấy nhịp nghỉ và cue mới của quạt; kiểm death và cue dọn cùng terminal.
- Đối chiếu ít nhất ba game/cảnh chơi liên quan, có nguồn/quyền, mốc, thiết bị/tỷ lệ nếu biết, quan sát, cách vận dụng và giới hạn. Có thể dùng nghiên cứu SPEC-01 nếu đúng scope. Giữ hình ảnh của CURSEBREAK nguyên bản và ghi riêng provenance cho ảnh tạo mới.
- Bàn giao manifest, keyframe/clip và ảnh ghép dưới `planning/references/DR-P4-CONCEPT-03/`. Đo nhịp theo K-B. Đối chiếu 320/390 dọc, 844 ngang, desktop, thang xám, bốn góc và năm adds. Tách actual phòng và hình ghép. Chỉ xin duyệt khi cue trùng hình spec và đọc được qua mọi ca trong scope.

## Acceptance

- [ ] Player/đòn Boss/tiếp viện phân biệt được ở tỷ lệ chơi, cue có hướng và nhịp theo geometry, thấy mép nguy hiểm khi sát tường/HUD.
- [ ] Bản review ghi ID/revision, target use, nguồn, giới hạn và khác biệt; ghi quote/ngày/source khi user thực sự duyệt.
- [ ] [ART-03](DR-P4-ART-03.md) và [CODE-05](DR-P4-CODE-05.md) nhận đúng target đã duyệt và thông số chuyển động. Trước approval chỉ tạo concept theo lượt selector đã giao.

## Kết quả rev1 · 2026-11-27

[Concept rev1](../references/DR-P4-CONCEPT-03/rev1/README.md) gồm bảy pose Claude vẽ tay bằng SVG: đứng, Xuyên tuyến, Quạt, Hai ấn, chuyển pha, Nện và chết. Có thêm sheet thang xám và [provenance](../references/DR-P4-CONCEPT-03/rev1/provenance.json). Ba game đối chiếu lấy lại từ SPEC-01. Rev1 theo tiền lệ concept-only của Binder rev2, chưa làm mockup phòng thật ở 320/390/844/1440, bốn góc và năm adds. User cần quyết định có miễn phần này như CONCEPT-02 hay không. Ticket đang chờ user visual approval, chưa có approval.

## Phản hồi rev1 · 2026-11-27

User: “tạo hình thì ok r, nhưng mà vẽ xấu quá”. Tạo hình rev1 (mão hào quang, mặt nạ ngà, giáo-trượng, năm mảnh void, pha 2 vỡ mão/mặt nạ, giáo hóa chùy) được giữ. Đây là phản hồi về hướng tạo hình, chưa phải visual approval. Nét vẽ rev1 bị loại. Rev2 vẽ lại pose Đứng làm mẫu độ hoàn thiện: [rev2](../references/DR-P4-CONCEPT-03/rev2/regent-p1-idle.png), [so với rev1](../references/DR-P4-CONCEPT-03/rev2/compare-idle.png). User chốt mẫu này rồi mới vẽ lại sáu pose còn lại.

## Rev1/rev2 SVG bị loại · 2026-11-27

User: “t suy nghĩ lại r, m k có khả năng vẽ concept, svg là k đủ để thể hiện”, rồi chọn khôi phục Codex ImageGen. Rev1 và rev2 SVG chỉ còn là sketch bố cục cho tạo hình đã được giữ. Rev3 sinh qua Codex ImageGen, dùng ảnh mẫu đã duyệt của Warden, Archer, Binder và Player, kèm sketch rev2 làm ảnh đầu vào.

## Kết quả rev3 · 2026-11-27

[Concept rev3](../references/DR-P4-CONCEPT-03/rev3/README.md) sinh bằng Codex ImageGen, gồm bảy pose painterly, sheet màu và sheet thang xám, [prompt/provenance](../references/DR-P4-CONCEPT-03/rev3/prompt.json). Pose Quạt được sinh lại vì đầu giáo bị lệch identity. Hai điểm cần user quyết định: obsidian ngả tím mận, gần tông Archer; có miễn mockup phòng thật như Binder hay không. Đang chờ user visual approval.

## Approval · 2026-11-27

**ACCEPTED · USER CONCEPT APPROVAL.** User: “Duyệt rev3” cho [concept sheet rev3](../references/DR-P4-CONCEPT-03/rev3/concept-sheet.png), giữ palette như trình bày (obsidian ngả tím mận). [Biên bản](../references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json). User không nêu riêng về mockup phòng thật. Target được ghi concept-only như Binder; kiểm tỷ lệ chơi, bốn góc và adds chuyển sang ART-03/VERIFY. ART-03 và CODE-05 nhận target `DR-P4-REGENT-T01` rev3.
