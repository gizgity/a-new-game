# DR-P4-CONCEPT-02 — Chốt target Seal Binder

Parent milestone: DR-P4
Kind: CONCEPT
Status: ACCEPTED · USER CONCEPT APPROVAL · rev2
Revision: 2
Session assignment: “next” · 2026-11-25.
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CONCEPT-02.md)

Dependencies (artifact, trong P4): [SPEC-03](DR-P4-SPEC-03.md).

## Phạm vi và đầu ra

Gói [DR-P4-BINDER-T01 rev1](../references/DR-P4-CONCEPT-02/README.md) đề xuất tạo hình con dấu đá treo, tỷ lệ và ba dấu báo theo K-B §2–5. Tỷ lệ và camera theo phòng Warden P2 đã nghiệm thu.

- Dùng game-art, mở Art Bible, ảnh Warden P2 đã duyệt, Player/Grunt và screenshot/clip phòng thật ở tỷ lệ chơi. Ghi rõ approval cũ dùng để đối chiếu hierarchy và asset identity. Tạo mockup có nhãn concept cho Tam ấn có thứ tự, Vành phong tỏa có vùng trong/ngoài đọc được và hai nhánh Thập tự giao nhau; đánh dấu vùng an toàn trong cả ảnh tĩnh và animation.
- Đối chiếu ít nhất ba game/cảnh chơi liên quan, có nguồn/quyền, mốc, thiết bị/tỷ lệ nếu biết, quan sát, cách vận dụng và giới hạn. Có thể dùng nghiên cứu SPEC-01 nếu đúng scope. Giữ hình ảnh của CURSEBREAK nguyên bản và ghi riêng provenance cho ảnh tạo mới.
- Bàn giao manifest, keyframe/clip và ảnh ghép dưới `planning/references/DR-P4-CONCEPT-02/`. Đo nhịp theo K-B. Đối chiếu 320/390 dọc, 844 ngang, desktop, thang xám, bốn góc và năm adds. Tách actual phòng và hình ghép. Chỉ xin duyệt khi cue trùng hình spec và đọc được qua mọi ca trong scope.

## Acceptance

- [x] Đã kiểm Player, Binder, cue và năm adds trong 29 khung, gồm bốn cỡ, bốn góc ở hai layout, thang xám và cắt nhánh tại cửa. [Kết quả](../references/DR-P4-CONCEPT-02/view-check.json)
- [x] Bản review ghi ID/revision, target use, nguồn, giới hạn và khác biệt. [Manifest](../references/DR-P4-CONCEPT-02/manifest.json)
- [x] Prompt chính xác và ba ảnh truyền vào ImageGen của `seal-binder-v1.png` được ghi lại, lấy từ log phiên 25-11, hash khớp. [Prompt](../references/DR-P4-CONCEPT-02/prompt.json)
- [ ] Người dùng duyệt tạo hình, tỷ lệ và ba dấu báo rev1.
- [ ] [ART-02](DR-P4-ART-02.md) và [CODE-05](DR-P4-CODE-05.md) nhận đúng target đã duyệt và thông số chuyển động. Trước approval chỉ tạo concept theo lượt selector đã giao.

## Phản hồi rev1 · 2026-11-26

Người dùng xem rev1 và phản hồi “vẫn chỉ có 3 đòn thui hả, update thêm đi, thử thách xíu, đòn đánh vẫn còn đơn giản quá”. Rev1 không được duyệt. Hồ sơ giữ làm lịch sử. Tạo hình con dấu ba phiến chưa bị phản đối.

Người dùng sau đó uỷ quyền: “tham khảo các game tương tự thử, hiện tại nhận xét của t là đón đánh quá dễ né, làm boss mất đi thử thách, và số move của boss từ 3-5 là tạm ổn. m tự quyết định làm thế nào để boss vẫn có thể đánh được, và thú vị nhất có thể”.

[Hướng trận rev2 · Ấn Truy](../references/DR-P4-CONCEPT-02/rev2/DIRECTION.md) được agent chốt theo uỷ quyền đó, sau khi đối chiếu Hecate, Bone Hydra, Witch of Urns và Siege Engine. Rev1 dư 2–4 lần thời gian cần né. Rev2 có năm đòn, mỗi đòn còn dư 2–7 tick: Ấn truy, Vành kép, Thập tự ấn, Giáng ấn và Kích ấn. Ấn tích ở lại trên sàn, Giáng ấn đè lên ấn tích thì Binder kẹt 120 tick ×1,5, pha 2 ghép combo. Hướng này thay ba hàng Binder của R08 theo tiền lệ Archer rev2. Đây chưa phải visual approval.

[Probe dư tick](../evidence/DR-P4-CONCEPT-02-R2/README.md) ngày 26-11 đo trên phòng Warden thật và đã sửa bảng nhịp. Giáng ấn và Vành kép ở bản nháp không né được. Thập tự ấn và Kích ấn vẫn dư 18 và 7–20 tick. Bảng mới giữ dư nhỏ nhất 2–5 tick. Phiên Claude Code này không có ImageGen. Codex cũng không có trên PATH.

**Bước tiếp theo** là concept rev2 theo game-art. Cần ImageGen cho pose bay lên, giáng, kẹt và decal ấn tích. Hình ghép năm đòn và hai combo dựng trên phòng Warden thật. Đo dư tick, kiểm bốn cỡ, thang xám, bốn góc và năm adds, bổ sung khung hoặc clip có mốc cho bốn trận đối chiếu. Đủ hồ sơ mới trình duyệt.

## Rev2 concept-only · 2026-11-26 · tạm dừng

Người dùng đổi phạm vi: “bỏ qua, chỉ cần concept đủ để m có thể vẽ lại, tạo sprite bằng code là đủ, t chỉ cần duyệt concept art là đủ, k cần mockup”, sau đó “chốt kết quả đang có, handoff r tạm ngưng đi”. Mockup trên phòng, view-check bốn cỡ, thang xám, bốn góc và mốc clip đối chiếu bỏ khỏi scope.

[Concept sheet rev2](../references/DR-P4-CONCEPT-02/rev2/concept-sheet.png) gồm năm nguồn ImageGen riêng có nền trong suốt: Khép/Bay lên, Giáng, Mở, Kẹt và Ấn tích. [README](../references/DR-P4-CONCEPT-02/rev2/README.md) và [prompt.json](../references/DR-P4-CONCEPT-02/rev2/prompt.json) ghi prompt nguyên văn, trace và lần sinh bị loại. Claude đã kiểm hash output và input khớp file, sau khi sửa một lỗi gõ hash. Codex dùng Void Archer rev1 làm reference thay Warden như brief, lệch nhỏ đã ghi lại. Sprite vẽ bằng code là chỉ dẫn mới của người dùng cho ART-02. Muốn thay quy tắc art hiện hành thì cần `$design-decision` trước ticket đó.

- [x] Người dùng duyệt concept sheet rev2: “ok, concept đã duyệt” (2026-11-26). [Biên bản](../references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json)
