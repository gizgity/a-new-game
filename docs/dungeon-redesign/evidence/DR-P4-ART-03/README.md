# DR-P4-ART-03 — Hồ sơ nguồn production Abyss Regent

2026-11-27 · Technical PASS trong phạm vi bộ nguồn · Visual/playtest: NOT CHECKED. [Manifest](../../art/DR-P4-ART-03/manifest-v1.json) · [Card A-H2](../../../combat-v2/tasks/DR-P4-ART-03.md) · [Target rev3](../../planning/references/DR-P4-CONCEPT-03/rev3/README.md).

## Đầu ra

- Chín sheet ImageGen (Codex `gpt-6-luna`, ảnh concept rev3 truyền qua `-i`) tại `docs/dungeon-redesign/art/DR-P4-ART-03/source/`: `p1_body`, `p1_lance`, `p1_fan`, `p1_seals`, `p2_body` (có death), `p2_lance`, `p2_fan`, `p2_slam` (bốn hướng) và `transform` (5 khung, hướng Nam). Brief, ref, kết quả Codex và trace/generationId ở `briefs/` và manifest.
- Atlas 105 khung `public/assets/dungeon/p4/regent-v1.{png,json}` tái xuất bằng [export_regent.py](../../art/DR-P4-ART-03/export_regent.py). [Registration](../../art/DR-P4-ART-03/registration-v1.json) ghi crop/scale/pivot/neo; [contact board](../../art/DR-P4-ART-03/contact-board.png).
- Hộp logic 384, pivot (192,216), idle cao 112 world px (ước lượng). Điểm neo `headTop` mọi khung; `spearTip`, `pushHand`, `hammerHead` ở khung active là điểm bbox cực theo hướng nhìn (ước lượng). Tâm năm mảnh và lòng bàn tay Hai ấn: không đo tự động → CODE-05 hiệu chỉnh trên renderer.
- [Ảnh ghép lên capture phòng 390](../../art/DR-P4-ART-03/composite-390.png) ([2×](../../art/DR-P4-ART-03/composite-390-2x.png), [xám](../../art/DR-P4-ART-03/composite-390-gray.png)): mockup, không phải renderer.

## Đã kiểm

- Mở từng sheet nguồn bằng Read: identity khớp rev3 (mũ trùm, mặt nạ ngà khe hổ phách, mão đồng, giáp vai ba tầng, tabard son, giáo/chùy, mảnh void); pha 2 có mão gãy/mặt nạ vỡ/vết nứt tím. Ghép 390: Regent tách khỏi sàn tối, xám vẫn đọc rõ. Không cảnh báo vượt hộp/chạm mép.

## N/A và giới hạn

- Pose pha 2 cho Xuyên tuyến/Quạt và transform t1–t4 là suy ra từ concept (concept chưa vẽ riêng). Transform chỉ hướng Nam. Hai ấn không có ở pha 2.
- Vài ô lệch hướng/tư thế do ImageGen (ví dụ hướng đòn Quạt/Xuyên tuyến không luôn đúng trục nhìn; windup Xuyên tuyến hướng Nam chưa rõ); scale/pivot tự động, chưa đo renderer.
- Chưa ghép 320/844/1440, bốn góc, năm adds, visual approval, user playtest: thuộc VERIFY-01. Mockup phòng chưa được user miễn riêng cho Regent trước đó (đã xử lý ở lock rev1).
