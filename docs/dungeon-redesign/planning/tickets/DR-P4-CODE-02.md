# DR-P4-CODE-02 — Triển khai trận Sếu Khâm Liệm

Parent milestone: DR-P4
Kind: CODE
Status: DONE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: DR-P4 lock rev1 (LOCKED, 2026-11-27)
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CODE-02.md)

Dependencies (artifact, trong P4): [CODE-01](DR-P4-CODE-01.md).

## Phạm vi và đầu ra

Nối profile Void Archer rev2 theo K-B §2.5 và vector SPEC-04. Dùng K-A resolver cho pulse Đóng đinh, Quét cánh, Thu dây và contact Sải mỏ. Sweep mỏ theo mask K-W với thứ tự tường/cổng, đinh, Player. Một đinh thuộc cast/token. Hở chuông giữ target thân và hệ số ×1,5 cho hit gốc trong đúng cửa, kiểm echo/hop/DoT. Snapshot công bố pose, wing side, đinh, dây, hướng lao, điểm dừng và clock cho CODE-05.

## Acceptance

- [~] Fixture qua admission thật: gài, mắc đúng fraction, hướng khóa, cửa phản công ×1,5 và cận/xa đã có test. Tie tường/đinh/Player, ưu tiên sau hai cú trượt và bước chéo sau nửa máu đã cài logic, chưa có test từng ca (chuyển CODE-06/VERIFY-01).
- [~] Vector SPEC-04: hit trước/sau mắc cùng tick (đến 100/150), terminal/reset, mốc 75% và pose đã chạy; A0 + mod, wave 75/50/25 theo thời gian và token cũ chưa đủ. Typecheck/build, 446/446 PASS.
- [x] Không vẽ cue trong ticket logic. Snapshot `boss.archer` (attack, nail, hollow, shuffle, segment, turn) bàn giao cho CODE-05; emission nguồn `archer.<nail|lunge|wing|cord>`.

Kết quả 2026-11-27: technical PASS (logic/admission), [hồ sơ](../../evidence/DR-P4-CODE-02/README.md). Visual N/A, user playtest NOT CHECKED.

## Đồng bộ SPEC-05 · 2026-11-26

Nối profile Seal Binder rev2 theo K-B §2.6:
- vòng đời ấn tích
- dấu đuổi Ấn truy
- hai lớp Vành kép
- Thập tự ấn với tập 3 ấn tích mới nhất
- Giáng ấn và kẹt ×1,5
- Kích ấn
- rotation hai pha và hai cặp
- D05 không áp Giáng ấn và lõi lớp 2

Binder không dùng ba đòn rev1.

- [~] (chuyển CODE-03, không thuộc code Archer) Chạy vector B-01–B-17 ở A0 và mod hợp lệ. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)
