# DR-P2-CODE-11 — VFX rev2 trong trận P2

Status: ACCEPTED — USER PLAYTEST APPROVAL
Kind: IMPLEMENT
Revision: 4
Owner approval: Delta VFX DR-P2 rev1 LOCKED, target DR-P3-SKILL-VFX-R2 rev2 APPROVED
Last updated: 2026-11-25
Related phase: Dungeon Rework DR-P2 · previous task DR-P2-ART-04
Source request: `$dungeon-planning next` và phản hồi về khung chém, đường đạn và đuôi kiếm, hội thoại hiện tại ngày 2026-11-24
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, Art Bible, K-A và delta VFX

## Revision 1 · Kết quả và phạm vi ban đầu

Nối 16 frame production vào tám chiêu trong entry P2. Baseline đang dùng nét hình học cho chuyển động và biên. Kết quả cần thấy được các pha atlas tại thời điểm, hình học và điểm neo do trận thật cung cấp. Giữ pose, thân trụ, mô phỏng, camera, input, HUD, âm thanh và phản ứng trúng đòn. P3 và arena mặc định thuộc kiểm hồi quy. Phụ thuộc ART-04, CODE-10, lock DR-P2 và delta đã khóa.

## 2. Đối chiếu thiết kế

[Baseline P2](../../dungeon-redesign/evidence/DR-P2-LIVE-REPAIR/README.md) · [Target rev2](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md) · [Manifest production và nguồn/quyền dùng](../../dungeon-redesign/art/DR-P2-ART-04/manifest-v1.json).

Tám dấu hiệu, các pha và tầng ưu tiên theo target rev2. Kích thước gắn theo pivot/worldSize và camera P2. Hình học, phạm vi, vị trí va chạm và thời điểm tồn tại lấy từ K-A. Có thể tinh chỉnh alpha, giới hạn vệt và phân lớp để Player, báo đòn cùng HUD dễ thấy. Delta supersede phần chuyển động/chất liệu VFX A1–A8 trong P2.

## 3. Điều kiện nghiệm thu kỹ thuật

- [x] A1–A8 đọc batch thật. Pause giữ tick, cue ngắn qua catch-up và dọn theo đổi khu/reset/kết thúc.
- [x] Seed 808/42 và cảnh đối chứng kiểm xuyên, chạm tường, pulse cuối, Ward cạn và phát cuối của trụ.
- [x] So ảnh ở 1:1 CSS px với target và baseline ở 320/390/844/1440, màu/xám, bầy và bốn góc. Kiểm HUD/telegraph, WebGL/Canvas và frame time.
- [x] Typecheck/build/test, parity gameplay, smoke P3/arena và kiểm âm thanh P2.

## 4. Approval

“Duyệt khóa delta VFX DR-P2 rev1” ngày 2026-11-24. Target chuyển động và màu rev2 được duyệt ngày 2026-11-22. Các hash, quote, scope và nguồn nằm trong [manifest khóa](../../dungeon-redesign/planning/locks/DR-P2_COMBAT_VFX_DELTA_R1.json). Giữ gate visual và playtest của bản tích hợp cho người dùng.

## 5. Tích hợp và bàn giao

Thay đổi `dungeonFixture.ts`, `dungeonActionFixture.ts`, `dungeon/{damageResolver,packCombat,skillPresentation,skillView,p2SkillVfx,p2SkillVfxView}.ts` và thêm một ca hồi quy vào `dungeon-main-attacks.test.mjs`. Candidate local `dungeonFixture-CZoB-7ol.js`; baseline `dungeonFixture-DTlmK8WT.js`. Typecheck, build, 432 test, parity 808/42 và Chrome PASS. [Kết quả từng chiêu, trace và cách thử](../../dungeon-redesign/evidence/DR-P2-CODE-11/README.md).

Technical: PASS. Visual của bản tích hợp và user playtest: AWAITING USER. Vết tiếp xúc A2 và nhánh A4 mảnh ở 320. Chồng lớp ở góc dưới trên touch và thiết bị Safari/iOS cần xem khi chơi thật.

Bản thử và checklist rev1 lưu ở [hồ sơ ban đầu](../../dungeon-redesign/evidence/DR-P2-CODE-11/README.md#lượt-thử-của-người-dùng).

## Revision 2 · Hiệu ứng chém và bắn gọn hơn

Ngày 2026-11-24, người dùng yêu cầu “đường đạn/chém của nhân vật k cần hiện nón và đường bay, chỉ hiện ngắm là đủ, vfx chém hiện hình kiếm quét, nhưng chưa có vệt đuôi theo sau như trong bản prod”. Đây là chỉ dẫn triển khai trực tiếp cho các lớp chỉ hướng và đuôi kiếm. Bản rev1 và lock gốc giữ làm bằng chứng lịch sử. Revision 2 thay khung nón của A1 và đường kẻ quỹ đạo đạn Player trong P2. Giữ chỉ hướng ngắn, atlas lưỡi/đầu đạn, clip/contact theo batch, dấu báo của quái và phép A3–A8 theo contract. A4 vẫn hiện tia gây sát thương và A5/A6/A8 vẫn hiện ngắm đặt điểm.

Target vệt đuôi là đường cắt thuôn trong [`PlayerVisual.drawSlash`](../../../src/game/PlayerVisual.ts) của arena production đã dùng trong baseline [Q7C](../../q7c/IMPLEMENTATION.md). Đỉnh vệt đi theo lưỡi, thuôn dần phía sau, còn lại một nhịp tắt sau khi lưỡi quét xong. Gắn chuyển động này vào tầm và góc thật của A1, giữ hitbox và tick combat. Kiểm ở 320/390/844/1440, bắn hụt/chạm tường, quét trong vùng trống và trong bầy. Bản xem tám chiêu có card [REVIEW-LOADOUT](DR-P2-CODE-11-REVIEW-LOADOUT.md).

Typecheck, build, 434 test và parity 6.043 tick PASS. Chrome thấy nét ngắm, lưỡi quét, đuôi sau khi lưỡi tắt và viên đạn không kèm đường kẻ ở bốn viewport trên. [Bản, kết quả và checklist rev2](../../dungeon-redesign/evidence/DR-P2-CODE-11-R2/README.md). Visual/playtest vẫn chờ người dùng.

**ONE NEXT ACTION** Người dùng thử `vfx-review-r2` và duyệt hoặc nêu ca cần sửa cho DR-P2-CODE-11 rev2.

## Revision 3 · Bản nghiệm thu hiện hành

Hồ sơ rev3 cập nhật cách chọn chiêu theo Trang bị/Túi đồ và dùng Đạn xuyên mới đã tích hợp. Chrome qua Wi-Fi đã thi triển đủ tám chiêu ở 390 touch và 1440 chuột/phím, kiểm thêm A1/A2 ở 320 Canvas/844 WebGL. Approval Đạn xuyên rev2 có phạm vi riêng. Gói VFX tám chiêu đang chờ nghiệm thu người dùng. [Bản chơi, checklist và ảnh rev3](../../dungeon-redesign/evidence/DR-P2-CODE-11-R3/README.md).

## Revision 4 · Tích hợp bản thử đã nghiệm thu

Đã nhập Đạn tinh thạch và menu rev2 đã duyệt vào bản P2 cổng 4189. Build/typecheck, 437 test, replay đối chứng 6.043 tick và Chrome qua Wi-Fi đạt. Người dùng xác nhận “duyệt” ngày 2026-11-25 cho VFX tám chiêu trên bản tích hợp cổng 4189, `v=p2-vfx-r4`. Thiết bị và trình duyệt của lượt duyệt chưa được nêu. [Checklist và bằng chứng](../../dungeon-redesign/evidence/DR-P2-CODE-11-R4/README.md).
