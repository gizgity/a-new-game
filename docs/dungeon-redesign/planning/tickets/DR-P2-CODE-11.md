# DR-P2-CODE-11 — Nối VFX rev2 vào trận P2

Parent milestone: DR-P2
Kind: CODE
Status: ACCEPTED
Revision: 4
Session assignment: Khi người dùng gọi `$dungeon-planning next`
Lock binding: [DR-P2 rev1](../locks/DR-P2_LOCK.json) · [Delta VFX rev1 LOCKED](../locks/DR-P2_COMBAT_VFX_DELTA_R1.json)
Execution card: [A-H2 DR-P2-CODE-11](../../../combat-v2/tasks/DR-P2-CODE-11.md)

## Phạm vi

Đưa chuyển động và chất liệu A1–A8 rev2 vào entry `?playtest=dungeon-p2`. Nối [atlas production của ART-04](../../art/DR-P2-ART-04/manifest-v1.json) qua pipeline presentation và view P2 hiện hành. [Delta đã khóa](../specs/DR-P2_COMBAT_VFX_DELTA.md) quy định cách gắn pha, ưu tiên hình, vòng đời và ca đối chứng. Pose, thân trụ, âm thanh, HUD, phản ứng trúng đòn và mô phỏng lấy theo baseline đã duyệt. P3 và arena mặc định thuộc phạm vi kiểm hồi quy.

## Contract và nghiệm thu

- Nạp đúng atlas P2, dùng pivot cùng `worldSize` theo chiếu camera. K-A quyết định hình học, tầm, clip, contact và trạng thái. Dùng batch thật cho cast/family/projectile, giữ Player và dấu báo dễ đọc lúc chồng lớp. [Đối chiếu nguồn ở tỷ lệ chơi](../../evidence/DR-P2-ART-04/README.md).
- Kiểm seed 808/42 trên entry thật cho A1/A5 và loadout đối chứng cho A2/A7 cùng A3/A4/A6/A8. Ghi trace cho wall stop, pulse cuối, Ward cạn, phát cuối của trụ, pause/catch-up, reset và chuyển phòng Warden. So parity trên dữ liệu gameplay hiện có.
- Giao actual-vs-target ở 1×, Chrome 320/390 dọc, 844 ngang, 1440 desktop, cảnh bầy, bốn góc, thang xám và thứ tự lớp khi chồng telegraph/HUD. Kiểm A2/A4 trong cảnh nhỏ, WebGL/Canvas, frame time cùng thiết lập trước/sau, typecheck/build/test và smoke các entry cũ. Hồ sơ thực tế ghi riêng giới hạn thiết bị và scope playtest.

## Kết quả 2026-11-24

Technical PASS. Atlas production đã nối vào trận P2. Parity giữ cùng hash qua 6.043 tick seed 808/42 đến Victory. Typecheck/build và 432 test đạt. [Ảnh, trace và cách thử rev2](../../evidence/DR-P2-CODE-11/README.md). Đang chờ visual/playtest của người dùng cho bản tích hợp. Ở 320, vết cắt A2 và nhánh A4 mảnh. HUD góc dưới có thể che một phần cảnh chồng lớp trên touch.

## Cập nhật nghiệm thu rev2 · 2026-11-24

Theo yêu cầu trực tiếp, bản `review=vfx` cho gắn đủ A1–A8 qua menu Tạm dừng. P2 bỏ khung nón của A1 và nét quỹ đạo đạn, giữ chỉ hướng ngắn và bổ sung đuôi chém theo renderer arena. Typecheck/build, 434 test, parity 6.043 tick và Chrome qua Wi-Fi đạt. [Bản mới, bằng chứng và cách thử](../../evidence/DR-P2-CODE-11-R2/README.md) · [Card bộ kỹ năng nghiệm thu](../../../combat-v2/tasks/DR-P2-CODE-11-REVIEW-LOADOUT.md). Chờ visual/playtest rev2.

## Bàn giao nghiệm thu rev3 · 2026-11-25

Cập nhật hồ sơ theo bản đã tích hợp Đạn xuyên mới và Trang bị/Túi đồ. Kiểm lại tám chiêu qua thao tác chọn trực tiếp từ ô và thi triển trong P2. Hình và chuyển động Đạn xuyên có approval riêng. Chờ người dùng nghiệm thu gói VFX cả tám chiêu trên bản hiện hành. [Link chơi, checklist và ảnh](../../evidence/DR-P2-CODE-11-R3/README.md).

Người dùng báo A2 có Xuyên + Chain khó đọc hướng nảy và panel thiếu số chiêu, tên hỗ trợ hiện tại. Mẫu sửa theo K-A đang chờ phản hồi trên Wi-Fi. [Bản thử, phạm vi và bằng chứng](../../../combat-v2/tasks/DR-P2-SUPPORT-REVIEW.md).

Ngày 2026-11-25 user bác mẫu Chain/menu rev1 và đổi quy tắc A2 cơ bản. [Mẫu Đạn tinh thạch rev2, bốn cấu hình và menu co giãn](../../evidence/DR-P2-SUPPORT-REVIEW/R2/README.md) dùng cho review delta K-A trước khi tích hợp.

## Revision 4 · Tích hợp bản thử đã nghiệm thu

Đã nhập Đạn tinh thạch và menu rev2 đã duyệt vào bản P2 cổng 4189. Build/typecheck, 437 test, replay đối chứng 6.043 tick và Chrome qua Wi-Fi đạt. Người dùng xác nhận “duyệt” ngày 2026-11-25 cho VFX tám chiêu trên bản tích hợp cổng 4189, `v=p2-vfx-r4`. Thiết bị và trình duyệt của lượt duyệt chưa được nêu. [Checklist và bằng chứng](../../evidence/DR-P2-CODE-11-R4/README.md).
