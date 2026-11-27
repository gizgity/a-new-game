# DR-P4-VERIFY-01 — Đối chiếu thực tế và chuẩn bị nghiệm thu DR-P4

Parent milestone: DR-P4
Kind: VERIFY
Status: PLANNED
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CODE-05](DR-P4-CODE-05.md).

## Phạm vi và đầu ra

Kiểm entry DR-P4 theo coverage trong plan và K-B đã khóa. Pin branch/revision/build, seed/room transform/mod/loadout, manifest target, viewport/browser và thiết bị thực tế đã dùng. Ghi rõ cảnh chẩn đoán khác lượt tự chơi. Kiểm Warden từ đầu map, ba trận mới qua pipeline thật, trace 75/50/25, phase 50% và combo, đường né có mod, simultaneous death, final no-draft, cleanup và P2 regression.

## Acceptance

- [ ] Giao người chơi ca Sếu Khâm Liệm từ nhịp đầu. So né thường với đứng sau đinh rồi bước lệch, thử đánh thân lúc lộ chuông, đổi góc sau nửa máu và lối đi bộ trong hốc/mép khi có add. Ghi riêng thao tác touch và chuột/phím.

- [ ] Ảnh/clip actual so với đúng target ở 320/390 dọc, 844 ngang và 1440 desktop. Kiểm mép, thang xám và thêm năm quái. Touch riêng với keyboard–mouse, ghi thiết bị nào chỉ mô phỏng.
- [ ] Typecheck/build và focused traces đúng lock. Thiếu ca hoặc phát hiện gap thì ghi file, đề xuất sửa và điều kiện đạt trước khi xin nghiệm thu.
- [ ] Lưu checklist có link/build, cách vào và thao tác kiểm từng Boss, lối né/khoảng phản công/wave/final và chỗ báo lỗi. Tách Technical, Visual và User Playtest; người dùng mới nghiệm thu mốc. Không mở P5 trong lượt này.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

- [ ] Binder: đối chiếu actual với vector SPEC-05, playtest né dấu đuổi, hai lớp Vành kép, dụ kẹt, cặp pha 2 và ấn tích dày dưới áp lực adds trên touch và desktop. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)

## Đồng bộ CONCEPT-03 rev3 · 2026-11-27

- [ ] Regent: đối chiếu actual với [target rev3](../references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json) ở bảy trạng thái. Playtest ba đòn pha 1, freeze chuyển pha có đòn/wave dang dở, combo Xuyên tuyến → Quạt → Nện, death và cleanup. Kiểm trên touch và desktop.
- [ ] Binder (sprite vẽ bằng code, [DD-0004](../../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code)) và Regent là target concept-only. Actual phải có ảnh ở 320/390 dọc, 844 ngang, 1440 desktop, bốn góc, thang xám và năm adds, so với concept đã duyệt theo [K-B rev7 §5](../specs/DR-P4_BOSSES.md#5-chỉ-mục-visual-và-evidence).
