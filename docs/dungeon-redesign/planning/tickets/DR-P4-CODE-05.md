# DR-P4-CODE-05 — Hiển thị roster mới từ snapshot combat

Parent milestone: DR-P4
Kind: CODE
Status: DONE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: DR-P4 lock rev1 (LOCKED, 2026-11-27)
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CODE-05.md)

Dependencies (artifact, trong P4): [CODE-06](DR-P4-CODE-06.md), [ART-01](DR-P4-ART-01.md), [ART-02](DR-P4-ART-02.md), [ART-03](DR-P4-ART-03.md).

## Phạm vi và đầu ra

Nối atlas mới và cue của ba Boss vào renderer qua snapshot thật trong `p2View.ts`/`p2ThreatView.ts` hoặc module trực tiếp liên quan. Binding A-H2 dùng đúng ba target đã duyệt. Warden giữ atlas/tỷ lệ/pose hiện có. Cùng shape, mask, origin và tick dùng cho cue/impact. Đạn, dấu tiếp viện và clip chuyển pha theo state thật. Dùng i18n vi/en cho tên mới nếu cần hiển thị. Không dựng HUD mới, tự đoán timer hoặc lấy mockup làm runtime sprite.

## Acceptance

- [ ] Archer rev2 cho thấy vòng răng cưa, đinh còn trên sàn, cánh báo bên quét, dây giữa hai đầu, pose gập và dấu chuông. Cắt dải trúng ở đúng điểm dừng. Dùng pose và deadline từ snapshot.

- [~] Capture cue→commit→recovery, hit/death, freeze và wave ở actual renderer. Kiểm 320/390 dọc, 844 ngang, 1440 desktop, bốn góc, grayscale và tối đa năm adds.
- [~] Hình bị cắt tại tường như gameplay, không tracking sau snapshot, nền/HUD không che mép cần đọc. Ghi khác biệt target/actual và typecheck/build cùng focused runtime smoke sau lock.
- [ ] Dùng entry CODE-06 để chụp actual, bàn giao cách mở ca và capture cho VERIFY-01.

Readiness: Technical PASS (476 test, typecheck, build; test chạy run thật ba profile). Actual một phần: Archer 4 viewport, Regent/Binder một góc ([hồ sơ](../../evidence/DR-P4-CODE-05/README.md)). Các mục [~] chuyển VERIFY-01: cue→commit→recovery Binder/Regent, freeze Regent, wave, bốn góc, thang xám, năm adds, đối chiếu target/actual, Archer wing/cord/hở chuông. Entry: `?playtest=dungeon-p4&profile=<id>&case=gate`. Visual approval và user playtest: NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

- [ ] Binder rev2 cho thấy dấu đuổi theo thứ tự, ấn tích trên sàn, hai lớp Vành kép, chữ thập tại ấn tích, bóng đuổi rồi khóa của Giáng ấn, trạng thái kẹt và nổ Kích ấn theo thứ tự. Đọc pose, tập ấn tích và deadline từ snapshot. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)

## Đồng bộ CONCEPT-03 rev3 · 2026-11-27

- [ ] Regent rev3: Xuyên tuyến dùng pose giáo ngang theo hướng F đã chụp. Quạt phóng năm mảnh void từ tay đẩy, mỗi viên đi theo hướng snapshot. Hai ấn hiện ấn son nhỏ ở tay, vùng trúng là disk trên sàn. Nện đọc pose chùy. Chuyển pha chạy animation mão nổ/mặt nạ nứt trong freeze 1,4s, đổi sang bộ pose pha 2 khi công bố pha 2. Death chạy chuỗi sụp cùng cleanup. Đọc pose và deadline từ snapshot. [Target rev3](../references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json) · [K-B §2.3/§3.2](../specs/DR-P4_BOSSES.md#23-bảng-pattern)
- [ ] Binder: renderer dùng sprite vẽ bằng code theo [DD-0004](../../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code) và metadata từ ART-02.
