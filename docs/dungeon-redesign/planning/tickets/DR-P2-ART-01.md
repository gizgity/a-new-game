# DR-P2-ART-01 — Bàn giao nguồn định danh bầy đã duyệt

Parent milestone: DR-P2
Kind: ART
Status: DONE
Revision: 2
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [PACK-T01 rev2](../references/DR-P2-CONCEPT-01/rev2/README.md). Q7C cung cấp tham chiếu góc, nhịp và palette.
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-ART-01](../../../combat-v2/tasks/DR-P2-ART-01.md)

## Intent và scope

Hiện trạng: 17 mẫu đã duyệt có thân, trang bị và ba tư thế riêng.
Outcome: Source production riêng và atlas/mapping đủ bốn hướng cho 17 mẫu trong renderer P2.
IN: Bàn giao tạo hình Grunt, Archer, Bulwark và Volatile theo đúng cấp. Nhận diện cấp qua hình dáng và trang bị.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CONCEPT-01](DR-P2-CONCEPT-01.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Tạo nguồn production bằng ImageGen với concept đã duyệt làm reference. Giao 15 role/cấp của Grunt, Archer, Bulwark và hai Volatile hộ tống. Pin frame/pivot/scale/atlas ID, alpha, quyền và bytes. Mapping có đứng, đi, lấy đà, ra đòn, hồi đòn, trúng đòn và chết theo state mô phỏng. Ghi riêng pose affix chủ động theo trạng thái S2. Volatile kết thúc ở tự nổ hoặc chết khi bị hạ, hồi sống là N/A. Gắn Grunt trắng làm nguồn tiếp viện trong phòng Boss.
Output dự kiến: Source/atlas và manifest, bảng vai trò/cấp/hướng/phase, báo cáo evidence/DR-P2-ART-01 cho CODE-08.

## Visual, UI và môi trường

Target PACK-T01 đúng rev/hash và lock P2 trước production. Cue động theo CODE-08.

## Acceptance và evidence

- [x] So 17 mẫu và bốn hướng trên capture P1/P3 tại 320/390 dọc, 844 ngang, 1440 desktop, crowd, thang xám và bốn góc. Giáp tay Grunt lam thấy rõ nhất ở hướng Nam và Đông tại 320 px. Hướng Bắc và quái che nhau là ca kiểm thêm khi tích hợp.
- [x] Ghi seed, revision, ảnh nguồn, kích thước/tải, mapping và kết quả tại [báo cáo](../../evidence/DR-P2-ART-01/README.md) và [manifest](../../art/DR-P2-ART-01/manifest-v1.json). Kiểm export, typecheck và build PASS.

## Readiness và bàn giao

Technical PASS cho bộ nguồn và 492 khung atlas. Visual target PACK-T01 rev2 đã được user duyệt. Đã đối chiếu source với target trong ảnh ghép. Kiểm renderer, timing và playtest bản tích hợp thuộc CODE-08 và VERIFY-01.

NEXT ACTION: CODE-08 dùng atlas và mapping này khi các dependency còn lại đã hoàn tất và ticket được giao.
