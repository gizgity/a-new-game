# DR-P2 rev1 — Hồ sơ duyệt khóa đặc tả

**Chờ người dùng duyệt khóa.** Bản này chốt thiết kế cho một lượt chơi trọn vẹn từ lúc vào dungeon đến khi nhận thưởng Boss. Lát cắt là Hầm Ấn Vỡ nấc 1/A0, seed 808/42 để đối chiếu, starter và thưởng theo K-A. [Manifest DRAFT rev1](DR-P2_LOCK.json) · [Plan rev3](../DR-P2_PLAN.md) · [Audit rev2](../DR-P2_READINESS_AUDIT_R2.md).

## Đặc tả cần khóa

| Phần | Quy tắc và tiêu chí chính |
|---|---|
| Bầy và tiến độ | Bốn loại quái, sáu affix, aggro/leash/đòn theo Encounters rev3. Dọn quái và dọn elite có hai mẫu số từ K-W. Thưởng giữa map phát ở **45% elite**, cửa cần **75% dọn quái** và xử lý xong lượt thưởng đang chờ. Volatile tự nổ hợp lệ tính tiến độ, bình nhận điểm từ kill hợp lệ của người chơi. [Encounters rev3](../specs/DR-P2_ENCOUNTERS.md) |
| Bình | Tối đa **100** điểm nạp, dùng **40** mỗi lần. Ở hệ số gốc, hồi **35% tức thời và 20% trong 4 giây chơi**. Sau **0,5 giây chơi** có thể dùng lại nếu đủ điều kiện. Knockout, pause, dư máu và retry theo state/tick thật của S2. [Bình và thứ tự batch](../specs/DR-P2_ENCOUNTERS.md#32-bình) |
| Chain Warden | Một pha với **Càn quét, Nện xích, Phóng móc**. Năm Grunt ở mỗi đợt tại ba ngưỡng **75/50/25% HP**. Đòn và cue bị giới hạn bởi mask/phòng, có kiểm lối né từ vị trí hợp lệ. Tỷ lệ hình đứng Boss/Player/Grunt tiếp viện **80/40/40** tại zoom 1. [Slice rev3](../specs/DR-P2_SLICE.md) |
| Kết quả và thưởng Boss | Chốt sau cả batch. Player và Boss chết cùng batch xử lý defeat. Khi thắng, checkpoint trong bộ nhớ xác nhận kết quả trước khi refill và mở panel; retry giữ cùng verdict/offer và một lần công bố. [Bàn giao an toàn](../specs/DR-P2_SLICE.md#3-bàn-giao-an-toàn-trong-một-map) |

K-W rev2 cung cấp roster, mask, phòng và truy vấn. K-A rev1 cung cấp actions, giải quyết hit, build, reward và bố cục/input P3. Encounters và Slice xác định phần K-E và binding Chain Warden của riêng P2. P4 nhận giao diện encounter cho roster Boss rộng hơn, P5 nhận dữ liệu settlement để lưu bền vững, P6 nhận snapshot HUD/shell. [Lock K-W](DR-P1_LOCK_R2.json) · [Lock K-A](DR-P3_LOCK.json) · [Nghiệm thu P1](../../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) · [Nghiệm thu P3](../../evidence/DR-P3-VERIFY-01/ACCEPTANCE.json).

## Visual đã duyệt và giao việc

| Bộ mẫu | Phạm vi đã duyệt và owner |
|---|---|
| [PACK-T01 rev2](../references/DR-P2-CONCEPT-01/rev2/README.md) | Thân, trang bị, ba tư thế của 17 tạo hình. ART-01 làm nguồn bốn hướng, CODE-08 nhận mapping. |
| [WARDEN-T01 rev1](../references/DR-P2-CONCEPT-02/README.md) | Tạo hình, tỷ lệ 2:1, tư thế và dấu báo ba đòn. ART-02 làm nguồn Boss, CODE-08 tích hợp. |
| [FLASK-T01 rev2](../references/DR-P2-CONCEPT-03/rev2/README.md) | Mặt nút sẵn sàng và hóa đá cho năm thao tác. ART-03 làm source đá, CODE-09 nối state. |
| [CUES-T01 rev1](../references/DR-P2-CONCEPT-04/README.md) | Dấu báo đòn thường, ba affix, năm vị trí tiếp viện và phản hồi HUD. CODE-08/09 nối cue với geometry/tick và phản hồi với kết quả thật. |

Manifest pin hai spec rev3, bốn manifest visual có hash ảnh và phạm vi duyệt, plan, các hợp đồng khóa P1/P3 và hồ sơ nghiệm thu nguồn. Nội dung yêu cầu thực thi của các ticket được chụp tại [snapshot ticket](DR-P2_LOCK_R1_TICKETS.json). Trạng thái và người được giao theo ticket đang làm.

Đã kiểm hash từ ledger, hai lock đầu vào và các manifest visual, cùng các dependencies của 21 ticket. [Vector roster](../evidence/DR-P2-SPEC-01/README.md), [bình/ledger](../evidence/DR-P2-SPEC-02.md) và [đường né/cửa/tiếp viện](../evidence/DR-P2-SPEC-03/README.md) là bằng chứng planning. Actual-vs-target, nhịp đổi mặt nút Chính, tình huống HUD sát mép, chơi xuyên map, hiệu năng và thiết bị thật thuộc [VERIFY-01](../tickets/DR-P2-VERIFY-01.md).

**Quyết định đang chờ** là `Duyệt khóa DR-P2 rev1` hoặc ghi phần cần sửa. Khi lock được duyệt, lần `next` tiếp theo chọn một ticket thực thi theo dependency.
