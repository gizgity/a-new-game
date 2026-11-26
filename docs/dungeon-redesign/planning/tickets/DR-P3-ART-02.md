# DR-P3-ART-02 — Bộ glyph dùng trong draft và control

Parent milestone: DR-P3
Kind: ART
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-20.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: [DR-P3 rev1](../locks/DR-P3_LOCK.json) · [DR-P3-GLYPH-T01 rev1](../references/DR-P3-CONCEPT-02/manifest-v1.json).
Execution card: [DR-P3-ART-02](../../../combat-v2/tasks/DR-P3-ART-02.md).

## Phạm vi và đầu vào

DR-P3-GLYPH-T01 đã duyệt, source HUD hiện có. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **Glyph exports và manifest glyph ID → skill/support/control**.

Cần hoàn tất [CONCEPT-02](DR-P3-CONCEPT-02.md). Các ticket dùng trực tiếp kết quả này gồm CODE-09.

## Thực hiện và nghiệm thu

Chuẩn bị production source riêng đúng target cho glyph mới, pin file gốc cho reuse. Kiểm viewbox, alpha, naming, mapping và khả năng đọc ở hai mật độ màn hình.

Đủ mapping 8 active, 9 support, Dash/bình/auto. So với target tại kích thước thật, lưu provenance và diff cho từng mục chỉnh.

Lưu manifest source/export, so sánh với target đúng revision và provenance tại `docs/dungeon-redesign/evidence/DR-P3-ART-02/`. Target chưa duyệt hoặc lock sai revision thì dừng trước sản xuất.

## Trạng thái bàn giao

Technical PASS cho 20 glyph, gồm ba symbol Q7B và 17 symbol SVG mới. Đã kiểm external `<use>`, viewBox và alpha ở 18/24 CSS px, DPR 1/2. Build và typecheck PASS. Hình đã so với target trên capture P1 rev2 seed 808 ở 320/390 dọc, 844 ngang và 1440 desktop. Artwork dùng 0 lượt ImageGen mới.

Bàn giao [báo cáo và ảnh](../../evidence/DR-P3-ART-02/README.md), [mapping cho CODE-09](../../evidence/DR-P3-ART-02/bindings-v1.json) và [manifest](../../evidence/DR-P3-ART-02/manifest-v1.json). Kiểm gameplay, tương tác, vị trí HUD tích hợp và playtest thiết bị thuộc CODE-09/VERIFY-01.
