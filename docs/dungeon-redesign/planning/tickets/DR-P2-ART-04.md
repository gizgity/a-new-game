# DR-P2-ART-04 — Nguồn production VFX A1–A8

Parent milestone: DR-P2
Kind: ART
Status: DONE
Revision: 1
Session assignment: “next” ngày 2026-11-24, sau khi khóa delta VFX rev1
Lock binding: [DR-P2 rev1](../locks/DR-P2_LOCK.json) · [delta VFX rev1 LOCKED](../locks/DR-P2_COMBAT_VFX_DELTA_R1.json)
Execution card: [DR-P2-ART-04](../../../combat-v2/tasks/DR-P2-ART-04.md)

## Mục tiêu và nguồn

Bàn giao bộ chất liệu VFX riêng để dùng trong P2. Phạm vi là nguồn ImageGen, export và đối chiếu ở tỷ lệ chơi. Renderer và kết nối sự kiện thuộc bước tích hợp. [Đặc tả nguồn production](../specs/DR-P2_COMBAT_VFX_DELTA.md#nguồn-production-và-bằng-chứng) · [Target đã duyệt rev2](../references/DR-P3-SKILL-VFX-R2/rev2/README.md) · [Phê duyệt khóa delta](../locks/DR-P2_COMBAT_VFX_DELTA_APPROVAL_R1.json).

Đầu vào gồm study rev2, keyframe SKILL-T01 và ảnh runtime P2 được ghim trong lock hoặc manifest target. Mở và truyền đúng ảnh tham chiếu vào ImageGen theo `game-art`. Tạo nguồn mới cho dải liềm, đầu đạn/điểm chạm, mảnh rạn, nhánh tia, bốn pha lửa/khói và bốn pha lốc, mặt giáp và lớp vụn/nòng trụ. Hình trụ dùng atlas hiện hành theo spec. Study phục vụ tham chiếu, nguồn production có provenance riêng.

## Bàn giao và kiểm

- Giao source, prompt, quyền dùng, manifest hash, export có alpha, frame/pivot và kích thước. Mỗi chất liệu nối được với tên chiêu và pha trong delta.
- Đối chiếu màu, hình và anchor trên ảnh P2 thật ở tỷ lệ 1×, bầy có dấu báo đòn, màu/xám và bốn góc. Dùng 320/390 dọc, 844 ngang và 1440 desktop. Ghi rõ ảnh ghép, viewport và cảnh. Player và biên báo đòn phải đọc được khi lửa và lốc chồng lớp.
- Ghi kết quả consistency và điểm lệch với target. Nếu nguồn lệch đáng kể, sửa nguồn theo `game-art` trước khi bàn giao. Ca combat thật, clipping và hiệu năng thuộc bước tích hợp.

## Kết quả

Technical PASS cho hai nguồn ImageGen, atlas RGBA lossless 16 frame, kiểm alpha/pivot và typecheck/build. Đã đối chiếu tám chiêu ở bốn kích thước, màu/xám và bốn góc trên ảnh P2 thật. Dấu chạm A2 và nhánh A4 còn mảnh ở 320. Thứ tự lớp HUD và cảnh chạy thật thuộc tích hợp. [Manifest](../../art/DR-P2-ART-04/manifest-v1.json) · [Bằng chứng ảnh ghép](../../evidence/DR-P2-ART-04/README.md).

**NEXT ACTION:** Khi người dùng gọi `$dungeon-planning next`, thực hiện [DR-P2-CODE-11](DR-P2-CODE-11.md).
