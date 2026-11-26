# DR-P2 — Rà soát trước khi chuẩn bị khóa đặc tả

Revision 1 · 2026-11-23 · **NEEDS_REPAIR**. Đã đối chiếu 19 ticket, 7 kết quả planning, 253 đường dẫn nội bộ và 166 cặp đường dẫn/SHA-256. Ô dependencies của plan, ledger và các ticket thực thi khớp. K-W khóa rev2, K-A khóa rev1 và cả ba bộ ảnh có bằng chứng duyệt trong phạm vi ghi bên dưới. Ba vấn đề còn lại nằm ở nội dung bàn giao. [Plan P2 rev2](DR-P2_PLAN.md) · [Progress](PROGRESS.json).

## Phạm vi đủ căn cứ

| Phần việc | Đặc tả, ticket và đối chiếu |
|---|---|
| Bầy, aggro, affix, geometry/tick và Volatile | Encounters rev3 §1–2 và §3.1 giao CODE-01–04. SPEC-01 có vector từ roster K-W thật, gồm ca Volatile tự nổ tăng tiến độ nhưng không nạp bình và giữ đường thắng trên tuyến chính. Dùng kết luận Atlas tạm theo approval P1, VERIFY-01 đối chiếu lại khi nghiệm thu. [Encounters](specs/DR-P2_ENCOUNTERS.md) · [Vector](evidence/DR-P2-SPEC-01/README.md) · [Atlas](specs/DR-P1_ATLAS_REFERENCE.md) |
| Hai mốc tiến độ, bình, draft, cửa và bàn giao thưởng | Encounters rev3 §3 và Slice rev3 §3 giao CODE-04/05/07, giữ pause/tick, từ chối stale action, xét kết quả sau batch và checkpoint trong bộ nhớ. SPEC-02 đã kiểm giao diện K-W/K-A, vector bình và thứ tự yêu cầu. [SPEC-02](evidence/DR-P2-SPEC-02.md) · [Slice](specs/DR-P2_SLICE.md) |
| Boss lát cắt và adds | Slice rev3 §2 giao CODE-06. SPEC-03 kiểm đường né, điểm cắt móc ở cửa và cụm adds trên tám hướng phòng. 336 tuyến né trong probe cơ sở/stress, 21 ở D05 +3,5%. Proof scheduler gồm vector dự kiến. [SPEC-03](evidence/DR-P2-SPEC-03/README.md) |
| Phạm vi nhận và bàn giao | [K-W rev2](locks/DR-P1_LOCK_R2.json) và [K-A rev1](locks/DR-P3_LOCK.json) cung cấp roster/mask/query và actions/resolve/rewards. P2 xuất contract K-E và binding Boss hẹp. Roster Boss rộng, lưu đĩa và shell đầy đủ có owner P4, P5 và P6. [P0 §5](DR-P0_PLAN.md#5-dependencies-hợp-đồng--tránh-vòng-p2p3p4) · [Workflow](WORKFLOW.md) |
| Kiểm khi có bản chơi | VERIFY-01 nhận CODE-08/09, chơi tự nhiên từ starter đến safe reward và đo riêng trên mobile/desktop. Bổ sung ca kiểm theo các mục sửa bên dưới. Runtime, FPS, input latency, thiết bị thật và nghiệm thu P2 đang **NOT CHECKED**. [VERIFY-01](tickets/DR-P2-VERIFY-01.md) · [R12](../REVIEW_V1.md#r12) |

## P2-AUDIT-01 — Nguồn sprite bầy và mapping renderer vẫn mô tả marker

[PACK-T01 rev2](references/DR-P2-CONCEPT-01/rev2/README.md) được duyệt qua “ok đúng r” cho thân, trang bị và ba tư thế của 17 mẫu. ART-01 vẫn yêu cầu source marker, ưu tiên atlas Q7C và có nhánh bàn giao 0 B. CODE-08 vẫn có marker trong phần việc. Atlas Q7C thiếu các thân và vũ khí đã duyệt. Ba ảnh pose một góc chưa là bộ sprite bốn hướng. WARDEN-T01 đo Boss đứng 80 px so với Player và Grunt tiếp viện 40 px ở zoom 1. Grunt 36 px trong mockup bầy là cảnh khác nên cần nói rõ mapping theo ngữ cảnh. [ART-01](tickets/DR-P2-ART-01.md) · [CODE-08](tickets/DR-P2-CODE-08.md) · [Tỷ lệ Boss](references/DR-P2-CONCEPT-02/README.md).

**Việc sửa.** Đồng bộ plan, ART-01 và CODE-08 theo PACK-T01 rev2. Chỉ định output production riêng và mapping đủ loại/cấp, các hướng, pose/phase và đòn đang có trong simulation. Ghi trạng thái không có, như hồi sống của Volatile. Cue đánh/affix theo geometry Encounters, và tách cue trận khỏi nhận diện cấp. Pin thước 80/40/40 của phòng Boss, tái dùng tạo hình Grunt trắng, giữ collider theo spec.

**Điều kiện đạt.** ART-01 giao bộ source/export bám 17 mẫu, với quyền, pivot, alpha và size. CODE-08 dùng đúng hai target, không khôi phục marker nhận diện cấp dưới chân. VERIFY-01 đo Actual-vs-Target và đọc Grunt lam ở 320 px, kể cả cảnh đông.

## P2-AUDIT-02 — Chưa giao nguồn và tiêu chí tích hợp mặt nút hóa đá

“ok duyệt” xác nhận hai mặt nút của cả năm thao tác ở [FLASK-T01 rev2](references/DR-P2-CONCEPT-03/rev2/README.md). CODE-09 chủ yếu ghi bình, HP, hai thanh và reward, chưa giao xuất mặt đá production và chưa yêu cầu kiểm nhịp đổi mặt khi giữ đánh Chính hoặc Auto. Mức sẵn sàng Lướt theo số lượt, một lượt vẫn dùng được trong khi lượt tiếp theo đang nạp. [CODE-09](tickets/DR-P2-CODE-09.md) · [VERIFY-01](tickets/DR-P2-VERIFY-01.md).

**Việc sửa.** Giao một owner và đầu ra production source cho mặt đá, nối dependency tới CODE-09. Ghi điều kiện sẵn sàng từ chính state P2/K-A, vòng hồi và Auto, tách hiệu ứng hồi dần cạnh HP khỏi reuse của bình. Gắn ca kiểm cả năm nút, phím tắt, touch, A1/A4 đánh liên tục và HUD đè actor/cue ở góc.

**Điều kiện đạt.** Mỗi nút có điều kiện và output truy vết được. Ảnh và trace cần so trạng thái dùng được/chưa dùng được, thời gian/số lượt, reduced motion, nhịp chuyển trong combat. Hitbox và routing theo contract P3.

## P2-AUDIT-03 — Ràng buộc phần visual bổ sung theo phạm vi duyệt

Approval PACK-T01 rev2 xác nhận thân/trang bị/ba tư thế. Approval WARDEN-T01 rev1 xác nhận tạo hình/tỷ lệ/ba đòn. Approval FLASK-T01 rev2 xác nhận hai mặt nút. Ba manifest có thêm ảnh cue affix, năm dấu tiếp viện và trạng thái HUD 75%/chờ thưởng hoặc lỗi/Thử lại. Các phần này có spec hoặc ảnh, còn binding trước lock cần chỉ rõ phần tái dùng và phần visual mới cần duyệt theo đúng ảnh. [Affix trong cảnh bầy](references/DR-P2-CONCEPT-01/rev2/scenes.json) · [Cue tiếp viện](references/DR-P2-CONCEPT-02/reinforcement-cue.webp) · [HUD chờ thưởng và lỗi](references/DR-P2-CONCEPT-03/README.md).

**Việc sửa.** Ghi mapping cho CODE-08/09 giữa cue/layout/ảnh và spec cùng phạm vi approval. Dẫn evidence nền cho thành phần tái dùng. Phần mới ngoài approval đã có thì gom đúng ảnh cần xác nhận để trình riêng, giữ nguyên phần đã duyệt.

**Điều kiện đạt.** Mỗi thay đổi visual cần triển khai có revision/hash và scope quyết định đối chiếu được. Các cảnh minh họa đọc đúng geometry/tick từ spec. Hạn chế ảnh ghép hoặc thiết bị đi vào verify, không nâng thành kết quả game đã chơi thử.

**Prompt bước tiếp theo**  
`$dungeon-planning next` — đồng bộ binding visual P2 theo P2-AUDIT-01–03. Sửa ticket nguồn sprite bầy, giao đầu ra mặt đá và chốt bảng phạm vi target/approval. Chỉ trình xác nhận các chi tiết visual mới còn thiếu. Chạy lại kiểm thử hồ sơ trước khi chuẩn bị khóa đặc tả.
