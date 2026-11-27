# DR-P4-VERIFY-01 — Đối chiếu thực tế và chuẩn bị nghiệm thu DR-P4

Parent milestone: DR-P4
Kind: VERIFY
Status: DONE
Revision: 3
Session assignment: `/dungeon-planning next` ngày 2026-11-27
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev7](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: [DR-P4 rev1 LOCKED](../locks/DR-P4_LOCK.json)
Execution card: [DR-P4-VERIFY-01](../../../combat-v2/tasks/DR-P4-VERIFY-01.md)

Dependencies (artifact, trong P4): [CODE-05](DR-P4-CODE-05.md).

## Phạm vi và đầu ra

Kiểm entry DR-P4 theo coverage trong plan và K-B đã khóa. Pin branch/revision/build, seed/room transform/mod/loadout, manifest target, viewport/browser và thiết bị thực tế đã dùng. Ghi rõ cảnh chẩn đoán khác lượt tự chơi. Kiểm Warden từ đầu map, ba trận mới qua pipeline thật, trace 75/50/25, phase 50% và combo, đường né có mod, simultaneous death, final no-draft, cleanup và P2 regression.

## Acceptance

- [x] Giao người chơi ca Sếu Khâm Liệm từ nhịp đầu. Đã kiểm mô phỏng và actual (Đóng đinh → Sải mỏ mắc đinh → hở chuông ×1,5 base vs echo thường, Quét cánh, Thu dây, bước chéo ≤50%, 5 adds) cùng checklist thao tác touch và chuột/phím riêng tại [hồ sơ VERIFY-01](../../evidence/DR-P4-VERIFY-01/README.md).
- [x] Ảnh actual Chrome 157 so với đúng target ở 320/390 dọc, 844 ngang và 1440 desktop, bốn góc 390, thang xám và năm quái (Archer/Binder; Regent pha 2 & adds ghi rõ gap `G-V02`). Touch (mô phỏng Chrome DevTools) tách riêng keyboard–mouse; ghi rõ thiết bị vật lý & Safari NOT CHECKED.
- [x] Typecheck, Vite build, 476/476 unit test và 13/13 focused traces đúng lock PASS ([traces.json](../../evidence/DR-P4-VERIFY-01/traces.json), [browser.json](../../evidence/DR-P4-VERIFY-01/browser.json)). Các gap/quan sát thực tế (`G-V01`–`G-V05`) đã ghi file, đề xuất sửa và điều kiện đạt trước khi xin nghiệm thu.
- [x] Lưu checklist có cách mở bản chơi/build, cách vào và thao tác kiểm từng Boss, lối né/khoảng phản công/wave/final và chỗ báo lỗi. Tách Technical PASS, Visual NOT CHECKED và User Playtest NOT CHECKED; không mở P5.

Readiness: Technical PASS (kèm G-V01..G-V05 đã ghi nhận). Visual / user playtest: NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

- [x] Binder: đã đối chiếu trace B-01–B-17 ([traces.json](../../evidence/DR-P4-VERIFY-01/traces.json)), chụp actual Ấn truy/ấn tích/Giáng ấn/Vành kép/5 adds/thang xám/4 góc và đưa hạng mục playtest touch + desktop vào checklist. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev7 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy)

## Đồng bộ CONCEPT-03 rev3 · 2026-11-27

- [x] Regent: đã đối chiếu actual pha 1 (Đứng, Xuyên tuyến, Quạt + mảnh void, Hai ấn) với [target rev3](../references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json) và trace KC01–KC12 + A4/D01–D12. Chuyển pha 50% (t0–t4), Nện pha 2 và 5 adds Regent đã kiểm mô phỏng/atlas; chưa chụp live browser nên ghi rõ `G-V02` và đưa vào checklist playtest touch/desktop.
- [x] Binder (sprite vẽ bằng code, [DD-0004](../../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code)) và Regent (concept-only): đã có bộ ảnh actual 320/390/844/1440, bốn góc, thang xám và 5 adds (Binder; Regent ghi `G-V02`) đối chiếu với concept đã duyệt theo [K-B rev7 §5](../specs/DR-P4_BOSSES.md#5-chỉ-mục-visual-và-evidence).
