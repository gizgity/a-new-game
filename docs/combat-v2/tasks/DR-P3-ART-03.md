# DR-P3-ART-03 — Nguồn ảnh HUD và panel

Status: ACCEPTED · USER VISUAL APPROVAL FOR PRODUCTION SOURCE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 lock rev1, DR-P3-BUILD-T01 rev4 và DR-P3-DESKTOP-PANEL-T01 rev1.
Last updated: 2026-11-20
Related phase: DR-P3 · ART production
Source request: `$dungeon-planning next`. Ưu tiên người dùng ngày 2026-11-20 “goal là gen image ít nhất có thể”.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, GAME_BRIEF, ART_BIBLE, approved reference index và DDR.

## 1. Thay đổi và kết quả

Bàn giao nguồn riêng và ba runtime export cho CODE-09. Phạm vi gồm minh họa header, chân dung HP và mặt ấn. Glyph, bố cục, màu theo role, Auto, input, gameplay và tích hợp thuộc các ticket tương ứng.

## 2. Phương án sản xuất

Một tranh production dùng chung cho header và crop chân dung. Vẽ mặt ấn tĩnh bằng SVG, theo cấu trúc khung vector của Q7B và màu vật liệu của target P3. CODE-09 áp màu role và state bằng CSS. Supersedes: NONE.

## 3. Binding

- [Lock DR-P3 rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [delta HUD/input rev1](../../dungeon-redesign/planning/specs/DR-P3_HUD_INPUT_DELTA.md).
- [Mobile rev4](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/manifest-v4.json) và [desktop/panel rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1.json).
- [Player Q7C và runtime HUD](../../art-reference/README.md), [hồ sơ nguồn concept](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/art/PROMPTS.md). Source concept và ảnh renderer dùng làm tham chiếu.

## 4. Acceptance

- [x] Export chạy ở đúng kích thước, có đệm/điểm neo và alpha theo role. Ghi nguồn, prompt và SHA-256.
- [x] Cùng cảnh P1 ở 320/390 dọc, 844 có inset và 1440. So HUD mở/đóng với target, HP thường/thấp, glyph, crowd/grayscale và bốn góc đại diện. Ca SE chuyển sang CODE-09 H05.
- [x] Typecheck/build và kiểm byte export được đóng gói.

## 5. Approval gate

Phê duyệt touch “duyetj” và desktop/panel “duyệt” ngày 2026-11-20. Người dùng xác nhận “Duyệt khóa DR-P3 rev1” cùng ngày. Phạm vi production là source/export của ba thành phần trong mục 1. Nếu lệch đáng kể, dừng tại kiểm ảnh trước tích hợp.

## 6. Thực hiện

Một frame ImageGen dùng cho hai WebP. Mặt ấn SVG do repo author. Ba export tổng 46.311 B. [Ảnh và cách dùng](../../dungeon-redesign/evidence/DR-P3-ART-03/README.md) · [Binding và provenance](../../dungeon-redesign/evidence/DR-P3-ART-03/manifest-v1.json).

## 7. Bàn giao

Technical PASS cho source/export trên 13 ảnh ghép. Người dùng xác nhận **“duyệt”** ngày 2026-11-20 trong hội thoại hiện tại cho ba export production rev1 trong manifest đã bàn giao. Renderer HUD tích hợp và playtest còn chờ. Trên ảnh ghép 390, bounds Player ở SE giao vị trí nút Bình. CODE-09 sẽ kiểm H05 tại đúng camera/hitbox P3.
