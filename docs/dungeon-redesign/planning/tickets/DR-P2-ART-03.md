# DR-P2-ART-03 — Bàn giao mặt đá dùng trong game

Parent milestone: DR-P2
Kind: ART
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-ART-03](../../../combat-v2/tasks/DR-P2-ART-03.md)

## Phạm vi và đầu vào

Task inputs: [DR-P2-CONCEPT-03](DR-P2-CONCEPT-03.md).

Sau lock P2, tạo riêng source production từ [FLASK-T01 rev2 đã duyệt](../references/DR-P2-CONCEPT-03/rev2/README.md). Một mặt đá xám sứt cạnh có alpha, tái dùng ở 46 px và nút Chính touch 64 px. Glyph, số, vòng hồi và viền sẵn sàng lấy từ HUD/renderer trong CODE-09.

## Đầu ra và tiêu chí

Giao manifest, prompt và nguồn/quyền, file export và kích thước byte, cùng ảnh so nguồn với target ở 320 px và desktop, cả màu và xám. Cạnh đá đọc rõ giữa bầy, vùng giữa đủ tương phản cho icon và số. Asset dùng chung, chừa rõ số lượt, thời gian và phím. CODE-09 nhận đúng asset và dùng trong dungeon P2.

## Kết quả

WebP lossless 192×192, 22.278 byte, có alpha và nguồn ImageGen riêng. Đã đối chiếu bốn viewport, thang xám ở 320 và desktop, nền đông và bốn góc. Tái xuất, typecheck/build và hash trong `dist` PASS. Chuyển mặt nút theo state, độ che lúc giao tranh và thiết bị thật chờ CODE-09/VERIFY-01. [Manifest và prompt](../../art/DR-P2-ART-03/manifest-v1.json) · [Ảnh và bàn giao tích hợp](../../evidence/DR-P2-ART-03/README.md).
