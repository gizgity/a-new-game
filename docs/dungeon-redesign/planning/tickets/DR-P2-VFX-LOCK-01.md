# DR-P2-VFX-LOCK-01 — Khóa delta VFX A1–A8

Parent milestone: DR-P2
Kind: SPEC
Status: ACCEPTED
Revision: 1
Lock binding: DR-P2 rev1 · [delta VFX rev1 LOCKED](../locks/DR-P2_COMBAT_VFX_DELTA_R1.json)

## Phạm vi và điều kiện hoàn tất

Ghi đúng một phần bổ sung cho entry P2. Renderer đang có đường nét và nhịp hình học, còn thiếu chất liệu của target rev2. Delta mô tả tín hiệu từng chiêu, nguồn dữ liệu thật, thứ bậc hình, nguồn production riêng và các ca kiểm mobile/desktop. Phạm vi giới hạn ở trình bày tám kỹ năng, trên nền gameplay và các bản nghiệm thu hiện hành. [Đặc tả rev1](../specs/DR-P2_COMBAT_VFX_DELTA.md) · [Manifest DRAFT](../locks/DR-P2_COMBAT_VFX_DELTA_R1_DRAFT.json).

## Đối chiếu và approval

Baseline đối chiếu từ DR-P2-CODE-08, DR-P2-ATTACK-MOTION và DR-P2-VERIFY-01. Đã đọc đường nối `DungeonP2Run.step()` vào presentation, dữ liệu projectile/field/Ward trong batch và lớp render P2. Đã mở ảnh đám đông ở 390/1440, ảnh Chấn nổ và ảnh ghép rev2. Đã kiểm SHA-256 của 19 input/output được công bố trong manifest visual rev2.

Target được duyệt ngày 2026-11-22 cho chuyển động và màu tám chiêu. Người dùng xác nhận “Duyệt khóa delta VFX DR-P2 rev1” ngày 2026-11-24. Manifest khóa giữ đúng phạm vi và bộ artifact của bản DRAFT. Đã kiểm hash bản trình, chín mục ghim baseline/artifact và 19 tệp trong manifest target. [Bằng chứng visual](../references/DR-P3-SKILL-VFX-R2/rev2/manifest.json) · [Biên bản khóa delta](../locks/DR-P2_COMBAT_VFX_DELTA_APPROVAL_R1.json).

**NEXT ACTION:** Khi người dùng giao `$dungeon-planning next`, thực hiện [DR-P2-ART-04](DR-P2-ART-04.md).
