# DR-P4-CONCEPT-03 — Chốt target Abyss Regent

Parent milestone: DR-P4
Kind: CONCEPT
Status: PLANNED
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
