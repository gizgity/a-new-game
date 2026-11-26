# DR-P2-CODE-09 — HUD của lượt dungeon P2 đọc trạng thái thật

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Related phase: DR-P2 · Previous task: DR-P2-CODE-08
Source request: `$dungeon-planning next`, ngày 2026-11-23.
Docs read: AGENTS, HANDOFF, WORKFLOW, SPEC_LOCK, P0 §5–6, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, ART_BIBLE, P2 plan và S2.

## 1. Thay đổi và kết quả

HUD đang ghi charge theo phần trăm và chưa có mặt đá, dấu hồi dần hoặc lý do cửa chờ thưởng. Lượt P2 sẽ hiển thị năm nút, HP/bình, tiến độ và reward theo snapshot sau batch. Phạm vi gồm HUD/panel và bản dịch P2, với bố cục, input, quy tắc gameplay và dữ liệu lưu theo baseline hiện hành.

## 2. Bố cục và hành vi kế thừa

HUD P3 rev4 và panel P3 rev1 cung cấp layout, hitbox và luồng chọn/thay trang bị. Hai thanh đầy đủ nằm trong bản đồ. HUD trong trận giữ dòng tiến độ cửa. Kiểm dọc 320/390, ngang 844 và desktop 1440 ở trạng thái chơi, panel và kết quả.

## 3. Binding

[FLASK-T01 rev2](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-03/rev2/README.md) khóa mặt sáng/đá cùng số, phím và vòng hồi. [CUES-T01 rev1](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-04/README.md) khóa phản hồi bình/draft. [ART-03](../../dungeon-redesign/evidence/DR-P2-ART-03/README.md) cung cấp WebP production và provenance. [CODE-07](../../dungeon-redesign/evidence/DR-P2-CODE-07/README.md) cung cấp snapshot và giao dịch reward. Điều kiện sẵn sàng đọc S2/K-A và nguồn tick thật.

## 4. Acceptance

- [x] Kiểm năm mặt nút, 0/1/2 lượt Lướt, slot trống, Auto, reduced motion và giữ Chính A1/A4.
- [x] Kiểm charge, reuse, full HP, HoT, tiến độ/bản đồ, draft pending, retry, defeat và thưởng Boss đã cam kết.
- [x] Đo hitbox, inset, bốn góc, chuột giữ ngắm, F và touch, resize, cancel, blur và fresh press trong Chrome.
- [x] Typecheck, build, 428 test và smoke bốn entry PASS. Lưu ảnh và timeline có seed, kích thước và loại input.

## 5. Approval

APPROVED FOR IMPLEMENTATION. [DR-P2 rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) được khóa qua “Duyệt khóa DR-P2 rev1” ngày 2026-11-23, pin S2 rev3 và đúng FLASK-T01 rev2/CUES-T01 rev1. Người dùng duyệt riêng từng target qua “ok duyệt” ngày 2026-11-23. Scope theo ticket [CODE-09](../../dungeon-redesign/planning/tickets/DR-P2-CODE-09.md).

## 6. Triển khai và kiểm chứng

`DungeonP3Hud` đọc cooldown/action và snapshot bình, thêm lớp đá riêng cho P2. `dungeonActionFixture` lấy HP và HoT từ bản công bố K-E. `dungeonFixture` chiếu trạng thái cửa, draft, retry và phản hồi gameplay lên HUD. `DungeonP3Panel` dùng cùng ngưỡng cấu hình và giữ giao dịch reward P3. Bản dịch và CSS chỉ bổ sung phần hiển thị theo target. Diff HUD/UI, không có thay đổi tới simulation hoặc routing input. [Ảnh thật, phép đo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-09/README.md).

## 7. Review và bàn giao

Technical PASS trên working tree. User visual và user playtest của bản tích hợp thuộc DR-P2-VERIFY-01. Cụm touch còn chồng một phần cue ở góc dưới dù mặt nút đã giảm opacity khi Player đi qua.

NEXT ACTION: Lần `$dungeon-planning next` kế tiếp thực hiện DR-P2-VERIFY-01.
