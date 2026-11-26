# Đạn xuyên · Mẫu chuyển động rev2

User duyệt hình tĩnh bằng “oki duyệt” sau khi nhận lại ảnh rev2, ngày 2026-11-25. Phạm vi là mũi nêm, lóe nòng và mảnh sáng tại chạm. Mẫu này chạy ba lớp đó trên game P2 thật qua server review riêng. [Chơi qua Wi-Fi](http://192.168.1.12:4191/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=a2-motion-r2).

Vào Tạm dừng → Kỹ năng → Trang bị → Chính → Đạn xuyên. Bắn dọc lối ra vài phát rồi tiến gần bầy và bắn theo hướng có hai quái nối tiếp. Mũi đạn nhìn rõ cả khi hụt. Khi xuyên, chớp hiện tại từng điểm thật. Có thể gắn Đa đạn để thử trường hợp nhiều viên. Giữ dấu ngắm ngắn, thân đạn độc lập.

## Nguồn và tỉ lệ

[Hình tĩnh đã duyệt](concept-r2.png) · [Nguồn ba lớp PNG alpha](motion-source-r2.png). ImageGen dùng ảnh hình tĩnh làm input. SHA-256 nguồn là `5DCDCF86EC75B30F02E8946E93829E67CB9C24F17D3D11455AFBD7CC7FB534DE`. Model/seed không được cung cấp. Output theo điều khoản dịch vụ hiện hành.

Packing dùng crop alpha theo ba ô và thêm ba frame vào bản sao atlas hiện hành. Chiều dài thân tối đa 39 đơn vị renderer và bề dày 17, pivot ở mũi. Chiều dài giới hạn theo phần quãng bay đã đi sau chiếu camera. Lóe nòng dùng event phát, chạm dùng hit thật và hướng đoạn bay. Recipe tạm trong `.tmp/a2-motion-pack.mjs` và `.tmp/a2-motion-review.config.ts`. Build `npm run build -- --config .tmp/a2-motion-review.config.ts --outDir .tmp/a2-motion-review-dist`, copy cặp atlas từ `.tmp/a2-motion-pack` vào `assets/dungeon/p2/` của build rồi chạy Vite preview với outDir đó.

## Kiểm trên renderer thật

Typecheck và build review PASS. Chrome vào đủ bốn viewport qua Wi-Fi, lấy được dấu ngắm, lóe nòng, viên xa khỏi nhân vật và chạm quái. Kiểm 320 Canvas, touch mô phỏng 390/844 và chuột ở 1440 WebGL. Trong ảnh 390 chụp theo hướng dọc, khung sprite viên đạn khoảng 25 × 13 CSS px sau zoom. Trace xác nhận Graphics đường bay rỗng. [Trace](motion-browser-r2.json) · [Đối chứng cũ](baseline-M390-A2dart.webp) · [Viên đạn rev2](motion-M390-A2dart.webp) · [Chạm rev2](motion-M390-A2contact.webp).

Chrome 390 ghi được cùng một viên va hai mục tiêu và giữ cả hai hiệu ứng chạm trong cùng khung có báo đòn quái. [Trace xuyên hai quái](motion-pierce-r2.json) · [Ảnh màu](motion-M390-A2pair.webp) · [Cùng khung ở ảnh xám](motion-M390-A2pair-gray.webp).

Thiết bị thật, Safari và kiểm bốn góc chưa xác minh. Sau khi nhận link mẫu chuyển động, người dùng “oki duyệt” ngày 2026-11-25.

## Tích hợp vào bản P2

Ba frame đã duyệt được tách nguyên pixel từ atlas review vào `public/assets/dungeon/p2/a2-vfx-r2.png` và metadata riêng. So sánh 13.888 pixel PASS. PNG SHA-256 `74E300D36B9E004F59F0665912461FF1308DCA1212DAB70FA812736D95D6ECB1`. JSON SHA-256 `CF17CBB05454B10632D316DCD2A34F0847CFE09CB10E2738F582AB732F7E5624`. Renderer lấy hướng chạm từ đoạn bay thật và dùng chung pool sprite cho hai atlas. Vite tải atlas A2 ở entry P2.

Typecheck/build, 436 test PASS. Route thường seed 808/42 khớp 6.043 tick đến Victory. Chrome trên bản tích hợp kiểm đủ pha A2 ở 320 Canvas, 390/844 touch mô phỏng và 1440 chuột. Đổi A2 sang A1 và thấy lưỡi kiếm ở 390. [Trace bản tích hợp](integrated-browser-r2.json) · [Parity](integrated-parity-r2.json) · [Ảnh trong bản tích hợp](integrated-M390-A2dart.webp).

Bản nghiệm thu hiện hành chạy ở [P2 qua Wi-Fi](http://192.168.1.12:4189/a-new-game/?playtest=dungeon-p2&review=vfx&lang=vi&v=a2-integrated-r2). Phạm vi approval trên là hình và chuyển động A2 rev2. Vòng nghiệm thu VFX cả tám kỹ năng theo DR-P2-CODE-11.

## Prompt ImageGen

> Create a new transparent PNG VFX concept sprite sheet for the original game CURSEBREAK, using the approved bottom row of the attached concept board as the precise design reference. This request is ONLY for the three isolated effects, no screen, HUD, characters, labels, decorative panels, background, or text. Wide landscape sheet, three clearly separated items in a single row around 17%, 50% and 83% of image width, all centered vertically, with ample fully transparent gaps and edges. Each item should occupy roughly a quarter of total canvas width. All drawn with the original angular basalt/fractured gemstone material, strong ivory readability and subtle mint jade. First: compact muzzle spark from the left swatch in the board, a single short angular four-point warm ivory gem flash with a tiny mint sliver at each side perpendicular to shot direction. Second: exact substantial physical short wedge of the middle swatch but oriented horizontally, pointed tip facing RIGHT and long axis perfectly horizontal. A solid pale ivory angular front half with readable flat face, dark obsidian faceted back and side, narrow bright jade fissure through the side, one dark edge, high contrast. Flat minimal facet count and no texturing noise, no next bolt, no flying trail, no outer glow beyond an extremely local contact. Its sharp rightmost tip is centered vertically. Last: one compact directional impact taken from the right swatch, a pale ivory angular core where it hits, extending RIGHT into a few short jade and ivory shards. No ring, no beam, no motion streak, no distant sparks. Effects are asset studies for 20–30px gameplay rendering: preserve a strong coherent ivory mass and clean alpha. Retain the edgy original aesthetic of the attached board; do not copy any third-party game. Output with true alpha transparency, no visible checkerboard or opaque rectangle.
