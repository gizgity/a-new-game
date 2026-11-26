# DR-P3-ART-02 — Bộ glyph dùng trong draft và control

Status: DONE · PRODUCTION SOURCE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 lock rev1 và DR-P3-GLYPH-T01 rev1
Last updated: 2026-11-20
Related phase: DR-P3 · sau CONCEPT-02
Source request: “$dungeon-planning next”, hội thoại hiện tại. Ưu tiên “goal là gen image ít nhất có thể” ngày 2026-11-20.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, GAME_BRIEF, ART_BIBLE, approved reference index và DDR.

## 1. Thay đổi và kết quả

Chuẩn bị một gói 20 glyph cho CODE-09. Ba glyph dùng symbol Q7B hiện có. Mười bảy glyph còn lại được vẽ dưới dạng SVG production riêng theo target. Phạm vi gồm source, export, mapping và đối chiếu. Bố cục HUD, kết nối trạng thái, input, gameplay và nghiệm thu device thuộc các ticket tích hợp.

## 2. Phương án sản xuất

Tiếp tục cơ chế `<use>` với SVG tĩnh của HUD Q7B. Dùng `currentColor` cho tint theo vai trò hoặc trạng thái ở view, `viewBox` 24 × 24, đệm trong suốt, nét gãy và hình đơn giản. Kiểm tại 24 CSS px ở control và 18 CSS px ở socket. Supersedes: NONE.

## 3. Binding

- [Lock DR-P3 rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [DR-P3-GLYPH-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json) ràng buộc hình và nghĩa từng glyph. Padding và độ dày nét được tinh chỉnh khi xuất để đọc ở 18/24 px.
- [Q7B](../../../public/assets/ui/hud-icons.svg) cấp `melee`, `shoot`, `dash`. Các đường vẽ mới do repo author theo hình đã duyệt. Nguồn nghiên cứu và quyền dùng ghi trong manifest target.
- Điều kiện tương thích, số bản, hồi chiêu và Auto lấy từ simulation, với vị trí theo target HUD/panel riêng khi CODE-09 tích hợp.

## 4. Acceptance

- [x] 20 ID ánh xạ đúng, ba Q7B và 17 mới. Symbol có viewBox và alpha, tải qua SVG `<use>` tại 18 và 24 CSS px.
- [x] Hình, nét và tỉ lệ so được với target ở DPR 1 và 2. Xem được ở màu và grayscale.
- [x] So trên capture P1 rev2 seed 808 với 320/390 dọc, 844 ngang, 1440 desktop, crowd và bốn góc. Các trạng thái mẫu dùng dữ liệu minh họa ghi nhãn.
- [x] Bàn giao provenance, diff từng ID, ảnh và trace. Typecheck và build PASS.

## 5. Approval gate

APPROVED FOR IMPLEMENTATION trong phạm vi source/export. “Duyệt visual DR-P3-GLYPH-T01 rev1”, 2026-11-19, và “Duyệt khóa DR-P3 rev1”, 2026-11-20, từ hội thoại hiện tại. Nếu silhouette lệch đáng kể hoặc binding sai thì dừng tại phần đối chiếu trước tích hợp.

## 6. Thực hiện

[SVG production](../../../public/assets/dungeon/p3/glyphs-v1.svg) thêm 17 symbol, 3.352 B, không phát sinh ảnh ImageGen. [Báo cáo](../../dungeon-redesign/evidence/DR-P3-ART-02/README.md) chứa diff hình từng ID, usage CSS và ảnh tái kiểm. [Manifest](../../dungeon-redesign/evidence/DR-P3-ART-02/manifest-v1.json) ràng buộc source/export và bằng chứng bằng SHA-256. Scope audit PASS cho source và evidence. Commit chưa tạo.

## 7. Bàn giao

Technical: PASS. Visual target: APPROVED. Kiểm renderer tích hợp và playtest thuộc CODE-09/VERIFY-01.

**NEXT ACTION:** Lượt `$dungeon-planning next` sau thực hiện DR-P3-ART-03 theo selector.
