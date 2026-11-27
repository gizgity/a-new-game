# DR-P4-CODE-01 — Mở admission cho profile Boss và giữ Warden tương đương

Parent milestone: DR-P4
Kind: CODE
Status: DONE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: DR-P4 lock rev1 (LOCKED, 2026-11-27)
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CODE-01.md)

Dependencies (artifact, trong P4): [SPEC-03](DR-P4-SPEC-03.md), [SPEC-04](DR-P4-SPEC-04.md), [SPEC-05](DR-P4-SPEC-05.md).

## Phạm vi và đầu ra

Nối một lựa chọn profile đã xác thực vào call sites `DungeonEncounterProgress` và `DungeonPackCombat`. Dùng mặt giao tiếp nhỏ đã có từ `DungeonWarden` cho prepare/enter, actors/snapshot, begin/atDeadline/finish và cleanup. Giữ request/identity/mask version khi prepare; chỉ WorldSession được commit cửa. Tái dùng scheduler adds khi contract thực sự giống. Giữ Warden mặc định tại entry P2 cùng pose, stat, rotation, RNG và verdict cũ. Điểm mở rộng P4 để các Boss khác nối sau, không thêm Boss vào ticket này.

## Acceptance

- [~] Admission/preflight: registry profile + preflight chung + `BossMarkers` token-owned cho dấu đinh đã xong (DONE). Proof hình/đường riêng Archer trước khi khóa chuyển CODE-02 (sở hữu đặt/thu/phân xử mỏ).

- [x] Ca Warden seed 808/42 replay đạt cùng kết quả đã pin ở P2 hoặc nêu rõ sai lệch cần sửa trước bàn giao.
- [x] Reject token/request/mask/neo lỗi trước khi cửa đổi trạng thái, không có hit qua biên, cleanup/retry P2 và same-tick defeat còn chạy.
- [x] Bàn giao call sites cho CODE-02–04 (`bossProfile.ts` factory registry, `BossMarkers`). Typecheck/build, 441/441 test PASS. Không đổi UI.

Kết quả 2026-11-27: seam admission DONE, technical PASS ([hồ sơ](../../evidence/DR-P4-CODE-01/README.md)). Admission hành vi riêng Archer/Binder chuyển CODE-02/03. Technical PASS / visual N/A / user playtest NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

- [~] (chuyển CODE-03) Admission/preflight hỗ trợ Binder Ấn Truy: pose Vành kép 3,5–4,5D, khóa L của Giáng ấn có tái kiểm 6 tick tới S+60, luật bỏ dần ấn tích và thay lượt Thập tự ấn. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)
