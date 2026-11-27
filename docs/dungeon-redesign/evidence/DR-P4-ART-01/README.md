# DR-P4-ART-01 — Hồ sơ nguồn production Void Archer

2026-11-27 · Technical PASS trong phạm vi bộ nguồn · Visual/playtest: NOT CHECKED. [Manifest](../../art/DR-P4-ART-01/manifest-v1.json) · [Card A-H2](../../../combat-v2/tasks/DR-P4-ART-01.md) · [Target Archer rev2](../../planning/references/DR-P4-CONCEPT-01/rev2/README.md).

## Đầu ra

- Bảy sheet ImageGen riêng tại `docs/dungeon-redesign/art/DR-P4-ART-01/source/`: `body` (idle/move/hit/death), `nail`, `beak`, `sweep`, `cord` (windup/active/recovery), `stuck` (gục lộ chuông/đứng dậy), `prop` (đinh planted/spent). Bốn hướng cho mọi sheet thân. Brief và prompt nguyên văn trong `briefs/`, trace/generationId trong manifest (beak: Codex không cung cấp).
- Atlas 74 khung `public/assets/dungeon/p4/archer-v1.{png,json}`, tái xuất bằng [export_archer.py](../../art/DR-P4-ART-01/export_archer.py) (`py … export_archer.py --inspect`). [Registration](../../art/DR-P4-ART-01/registration-v1.json) ghi crop, scale, pivot từng khung; [contact board](../../art/DR-P4-ART-01/contact-board.png) có vạch pivot.
- Box logic 320, pivot chân (160,168), idle cao 97 world px theo concept. Alpha lọc ngưỡng 192 vì ImageGen để lại halo alpha thấp quanh sprite.

## Đã kiểm

- Mở từng sheet bằng Read sau lọc alpha: nhận dạng khớp heron.png (mỏ ngạnh, cánh tấm tím, dây đồng, lồng ngực + chuông, chân gập ngược), scale gần như hằng số, bốn hướng đọc được; Exporter không báo khung chạm mép hay vượt box.
- Hash nguồn và runtime trong manifest.

## Chưa kiểm / giới hạn

- **Scale và pivot là ước lượng tự động** (pose cao nhất mỗi hàng = chiều cao idle); chưa đo trên renderer, có thể lệch giữa các pha.
- Một số ô không hoàn toàn đúng hướng yêu cầu (ví dụ hit Nam nhìn nghiêng; đinh gần như không thấy ở nail/active hướng Bắc). CODE-05/VERIFY-01 cần quyết định giữ hoặc sinh lại.
- Chưa có ảnh ghép 320/390/844/1440, thang xám, đông adds và bốn góc: thuộc VERIFY-01 với renderer thật. Đã không tạo mockup vì ticket này dừng ở nguồn production.
- Dây cung vẽ bằng code (CODE-05), không có sprite. Chưa có visual approval của user cho actual trong game.
