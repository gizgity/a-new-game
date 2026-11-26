# DR-P3-VERIFY-01B — Vòng hồi chiêu theo tick của ô kỹ năng

Status: IMPLEMENTED-NEEDS-REVIEW  
Kind: IMPLEMENT · Revision 1 · 2026-11-21  
Source request: “fix đi” sau báo cáo DR-P3-VERIFY-01, hội thoại hiện tại.  
Owner approval: [DR-P3 spec lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json) và [GLYPH-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json), “Duyệt visual DR-P3-GLYPH-T01 rev1” ngày 2026-11-19. Visual tích hợp chờ người dùng.

## Phạm vi và thiết kế

[Runtime trước sửa](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/M390-NW.png) hiện số giây ở ô đang hồi. [Target](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/inventory-v1.png) thêm vòng hồi cùng glyph. Dùng khoảng tick của `DungeonActions` để biểu diễn tiến độ trong `DungeonP3Hud.ts` và `dungeonP3.css`. Vòng Auto vàng, bố cục, hitbox, tài nguyên và luật thời gian giữ binding đã khóa. Dependency là CODE-09, Actions rev1 và kết quả VERIFY-01B.

## Kiểm tra và bàn giao

Đối chiếu cùng nút sẵn sàng/đang hồi ở 390 touch và 1440 desktop. Vòng và số đi cùng tick, đứng trong pause, giữ đúng khoảng từng ô sau đổi active/support và ẩn khi ready. Kiểm Auto/reduced motion và hitbox. Ghi evidence trong thư mục VERIFY-01. Sau kiểm kỹ thuật, visual tích hợp và playtest theo hồ sơ milestone.

**Kết quả kỹ thuật PASS.** Chrome đối chiếu ready, giữa hồi và hết hồi ở 390 touch và 1440 desktop. Regression giữ thời gian và tỷ lệ theo ô sau swap, trong pause và qua cadence của Chính. Build và typecheck PASS. [Ảnh và trace](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/README.md#kiểm-lại-sau-khi-sửa). Bản cục bộ trên `dc16744`.

**NEXT ACTION** Người dùng xem hai trạng thái đã sửa khi nghiệm thu bản thử P3.
