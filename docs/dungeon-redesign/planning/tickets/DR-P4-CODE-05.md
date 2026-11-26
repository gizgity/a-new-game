# DR-P4-CODE-05 — Hiển thị roster mới từ snapshot combat

Parent milestone: DR-P4
Kind: CODE
Status: PLANNED
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CODE-06](DR-P4-CODE-06.md), [ART-01](DR-P4-ART-01.md), [ART-02](DR-P4-ART-02.md), [ART-03](DR-P4-ART-03.md).

## Phạm vi và đầu ra

Nối atlas mới và cue của ba Boss vào renderer qua snapshot thật trong `p2View.ts`/`p2ThreatView.ts` hoặc module trực tiếp liên quan. Binding A-H2 dùng đúng ba target đã duyệt. Warden giữ atlas/tỷ lệ/pose hiện có. Cùng shape, mask, origin và tick dùng cho cue/impact. Đạn, dấu tiếp viện và clip chuyển pha theo state thật. Dùng i18n vi/en cho tên mới nếu cần hiển thị. Không dựng HUD mới, tự đoán timer hoặc lấy mockup làm runtime sprite.

## Acceptance

- [ ] Archer rev2 cho thấy vòng răng cưa, đinh còn trên sàn, cánh báo bên quét, dây giữa hai đầu, pose gập và dấu chuông. Cắt dải trúng ở đúng điểm dừng. Dùng pose và deadline từ snapshot.

- [ ] Capture cue→commit→recovery, hit/death, freeze và wave ở actual renderer. Kiểm 320/390 dọc, 844 ngang, 1440 desktop, bốn góc, grayscale và tối đa năm adds.
- [ ] Hình bị cắt tại tường như gameplay, không tracking sau snapshot, nền/HUD không che mép cần đọc. Ghi khác biệt target/actual và typecheck/build cùng focused runtime smoke sau lock.
- [ ] Dùng entry CODE-06 để chụp actual, bàn giao cách mở ca và capture cho VERIFY-01.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

- [ ] Binder rev2 cho thấy dấu đuổi theo thứ tự, ấn tích trên sàn, hai lớp Vành kép, chữ thập tại ấn tích, bóng đuổi rồi khóa của Giáng ấn, trạng thái kẹt và nổ Kích ấn theo thứ tự. Đọc pose, tập ấn tích và deadline từ snapshot. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)
