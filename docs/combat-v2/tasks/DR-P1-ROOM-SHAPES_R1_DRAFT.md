# DR-P1-ROOM-SHAPES — Phòng xây bằng tường thẳng

Status: PROPOSED  
Kind: DESIGN  
Revision: 1 · 2026-11-19  
Owner approval: PENDING  
Source: phản hồi playtest DR-P1 ngày 2026-11-19, “hình dạng dungeon còn đơn điệu quá, chưa giống 1 cái phòng, hiện đang nhìn như mấy ô tròn”.

## Outcome

Người chơi nhìn một khung hình ở tỷ lệ chơi và nhận ra mình đang đi qua hành lang, bước qua ngưỡng vào phòng, hoặc vừa vào phòng Boss. Hình khối phòng hiện đọc thành chuỗi vòng tròn nối nhau vì cả pocket thường lẫn Boss đều dùng mask đĩa tròn và tường bám viền mask. [Ảnh Phaser C00 390](../../dungeon-redesign/planning/evidence/CODE-06/C00-390-center-locked-color.png) · [Geometry nguồn](../../../src/game/dungeon/geometry.ts).

## Candidate rev1

- Sảnh vào dùng khung vuông vát nhẹ và một ngưỡng đá rõ cạnh. Phòng chính dùng tường dài thẳng và góc vát. Nhánh phụ vát sâu hơn, với các hốc chỉ nằm trong thân tường. Phòng Boss có cạnh thẳng dài, mở ra một đại sảnh vát góc với trụ cửa dày hơn về hình ảnh.
- Mặt bằng thăm dò dùng phòng chính 18D vát 4D, phòng phụ 18D vát 5D, sảnh vào 6D vát 1D và phòng Boss 22D vát 4D. Bề rộng và chiều dài được tính theo envelope ngoài cùng. Vát được đo dọc cạnh vuông tại mỗi góc. Cửa, hành lang 6D, tâm phòng và nhánh/loop giữ vị trí baseline trong phép so này. [Sơ đồ C00](../../dungeon-redesign/evidence/DR-P1-PLAYTEST-FEEDBACK-01/room-shapes.svg).
- Artwork theo Art Bible và ENV PACK V1. Mảng tường obsidian dài, cột ốp nằm trong footprint tường, đường ron chỉ hướng lối vào. Dùng cùng camera C2 và actor Q7C để so ở đúng tỷ lệ. Chi tiết tường và sàn cần concept riêng sau khi chốt mặt bằng.

## Tác động và tiêu chí khóa lại

Mask candidate mở thêm vùng đi được trong các góc dù envelope danh nghĩa giữ nguyên. Audit thăm dò trên C00–C08 mở thêm khoảng 17–18% số ô trong toàn map, giữ mọi ô rev1 và đủ clearance cho 8.714 member. Cửa đóng chặn path hai chiều với bán kính Player 16px, cửa mở nối được phòng Boss. Đây là audit trên overlay của dữ liệu rev1. [Kết quả thăm dò](../../dungeon-redesign/evidence/DR-P1-PLAYTEST-FEEDBACK-01/room-mask-audit.json).

Candidate thay phần **room footprint** của S1/G2, vùng hiển thị ENV và vùng reveal/minimap tương ứng. Phải ghi delta và đánh dấu bằng chứng liên quan cần kiểm lại trước khóa mới. Kiểm tám phép D4, graph/nhánh/loop, hai ngân sách, clearance và gap, đường qua cửa, LOS/fog, minimap, cutaway và chỗ né. Concept phải đặt cạnh ảnh runtime ở 320/390 portrait, 844 landscape và desktop, có cảnh đông quái. Chờ duyệt spec và visual đúng revision trước tích hợp production.

Suggested prompt — “Duyệt hướng phòng vát góc DR-P1-ROOM-SHAPES để lên concept theo tỷ lệ chơi”.
