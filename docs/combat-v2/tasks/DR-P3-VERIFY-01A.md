# DR-P3-VERIFY-01A — Dấu không tương thích cạnh glyph hỗ trợ

Status: IMPLEMENTED-NEEDS-REVIEW  
Kind: IMPLEMENT · Revision 1 · 2026-11-21  
Source request: “fix đi” sau báo cáo DR-P3-VERIFY-01, hội thoại hiện tại.  
Owner approval: [DR-P3 spec lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json) và [GLYPH-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json), “Duyệt visual DR-P3-GLYPH-T01 rev1” ngày 2026-11-19. Visual tích hợp chờ người dùng.

## Phạm vi và thiết kế

[Runtime trước sửa](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/D1440-incompatible.png) báo lỗi ở ca Chain → Vùng trì hãm. [Target](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/inventory-v1.png) có dấu cấm riêng cạnh glyph. Sửa phần hiển thị lỗi từ `incompatible` của K-A ở `DungeonP3Panel.ts` và `dungeonP3.css`. Tái dùng glyph nguồn và text vi/en. Quyết định tương thích, xác nhận, giao dịch, input và spec giữ binding đã khóa. Dependency là CODE-09 và kết quả VERIFY-01A.

## Kiểm tra và bàn giao

Đối chiếu 320 touch và 1440 desktop với GLYPH-T01. Dấu cấm đọc được ở grayscale, tách khỏi glyph. Xác nhận bị chặn, build giữ nguyên, dấu biến mất khi hủy hoặc chọn socket hợp lệ. Ghi evidence trong thư mục VERIFY-01. Sau kiểm kỹ thuật, visual tích hợp và playtest theo hồ sơ milestone.

**Kết quả kỹ thuật PASS.** Chrome kiểm 320 touch tiếng Việt và 1440 desktop tiếng Anh. Target, ảnh trước/sau và trace có tại [hồ sơ VERIFY-01](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/README.md#kiểm-lại-sau-khi-sửa). Build và typecheck PASS. Bản cục bộ trên `dc16744`.

**NEXT ACTION** Người dùng xem hai trạng thái đã sửa khi nghiệm thu bản thử P3.
