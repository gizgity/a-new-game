# DR-P2-HIT-RESPONSE — Nhìn ra ai vừa mất bao nhiêu máu

Status: ACCEPTED · USER PLAYTEST APPROVAL
Kind: IMPLEMENT
Revision: 1
Owner approval: “duyệt làm như mẫu đi”, 2026-11-23, hội thoại hiện tại. Phạm vi phản ứng thân và số HP mất theo mẫu rev1.
Last updated: 2026-11-23
Related phase: DR-P2, sau DR-P2-ATTACK-MOTION.

Người dùng yêu cầu “làm lại cái hiệu ứng trúng đòn cho quái và nhân vật cho rõ ràng lại coi, hiện cái dấu x lên người con quái là sao, tham khỏa game khác coi ngta làm thế nào, r hiệu ứng lượng máu bị mất hiện trên đầu quái trúng đòn nữa” trong hội thoại ngày 2026-11-23.

## Kết quả và phạm vi

Người chơi nhận ra ai mất HP ở đúng thời điểm, đồng thời đọc được lượng mất trên đầu từng quái. Delta này chỉ thay contact của DR-P2-ATTACK-MOTION và thêm số sát thương P2. Damage, collision, vị trí simulation, pose và nhịp hành động vẫn do runtime quyết định. Nguồn là DungeonHitEvent.damage và sprite đúng target. Audio và các đòn chủ động có hồ sơ riêng.

## Mẫu trình duyệt

[Đặc tả, ba game đối chiếu, ảnh và chuyển động rev1](../../dungeon-redesign/planning/references/DR-P2-HIT-RESPONSE/rev1/README.md) · [Bộ xem](../../dungeon-redesign/planning/references/DR-P2-HIT-RESPONSE/rev1/index.html). Baseline là bản body-vfx trong cùng khung hình. Art và HUD từ baseline P2, phép chiếu cùng scale. Nguồn, giới hạn, các mục kiểm và điều kiện tích hợp ghi cùng mẫu. Mốc làm việc theo CURRENT, Master Plan, Harness, Design Bible, Reference Protocol, Game Brief và Art Bible.

## Nghiệm thu

- So lại mẫu chém và Player nhận đòn ở cả dọc, ngang và desktop. Chỉ mục tiêu mất HP phản ứng. Người xem phân biệt được bên nhận đòn và vẫn đọc được telegraph.
- Số trên từng quái đúng lượng mất, kể cả HP bị chặn bởi máu còn lại, chết, hấp thụ hoặc echo. Nổ trúng bầy có cách đọc số theo từng con.
- Sau khi duyệt mới tích hợp vào entry P2 và đo chi phí bầy đông. Test riêng pause/reset/đổi phòng, Boss/add, các biên camera, phím/chuột và touch. Cần đối chiếu renderer thực ở tỷ lệ chơi trước khi xin người dùng nghiệm thu.

Target và delta rev1 đã được duyệt để tích hợp. Bản chơi body-vfx là baseline so sánh.

## Bản tích hợp

Màu sáng áp lên alpha của sprite đang vẽ, độ nghiêng chỉ ảnh hưởng renderer. Số đọc từ DungeonHitEvent.damage. Bầy đông dùng lịch hiện theo vị trí và pool tối đa 48 ô chữ đang chờ hoặc đang hiện. Canvas dùng alpha mask từ atlas, WebGL dùng tint. [Kết quả và cách thử](../../dungeon-redesign/evidence/DR-P2-HIT-RESPONSE/README.md).

Sau playtest, người dùng yêu cầu thấy va chạm rõ hơn khi quái đông. Tăng sáng và kéo dài phần lóe trên thân quái, cho thân giật ngay ở tick trúng. [Kiểm lại bầy 16 quái](../../dungeon-redesign/evidence/DR-P2-HIT-VISIBILITY/README.md).

Người dùng xác nhận “ok duyệt” ngày 2026-11-23 trong hội thoại, ngay sau khi nhận bản `hit-brighter` có index SHA-256 bắt đầu `1f99f248c4b3`. Nghiệm thu áp dụng cho phản hồi khi đánh trúng quái trong bầy trên bản này.
