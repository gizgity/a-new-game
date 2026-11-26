# DR-P4-CODE-02 — Triển khai trận Sếu Khâm Liệm

Parent milestone: DR-P4
Kind: CODE
Status: PLANNED
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev5 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CODE-01](DR-P4-CODE-01.md).

## Phạm vi và đầu ra

Nối profile Void Archer rev2 theo K-B §2.5 và vector SPEC-04. Dùng K-A resolver cho pulse Đóng đinh, Quét cánh, Thu dây và contact Sải mỏ. Sweep mỏ theo mask K-W với thứ tự tường/cổng, đinh, Player. Một đinh thuộc cast/token. Hở chuông giữ target thân và hệ số ×1,5 cho hit gốc trong đúng cửa, kiểm echo/hop/DoT. Snapshot công bố pose, wing side, đinh, dây, hướng lao, điểm dừng và clock cho CODE-05.

## Acceptance

- [ ] Fixture qua admission thật xác minh gài và trượt, tie tường/đinh/Player, hướng khóa, cận/xa, ưu tiên sau hai cú trượt, bước chéo sau nửa máu và cửa phản công.
- [ ] Chạy vector SPEC-04 ở A0 và mod hợp lệ, hit trước/sau khi mắc cùng tick, xếp wave 75/50/25, terminal/reset và token cũ. Typecheck/build và focused geometry/batch tests sau lock.
- [ ] Không vẽ cue trong ticket logic. Bàn giao trace và mapping emission cho CODE-05.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.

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

- [ ] Chạy vector B-01–B-17 ở A0 và mod hợp lệ. [SPEC-05](DR-P4-SPEC-05.md) · [K-B rev6 §2.6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector B-01–B-17](../evidence/DR-P4-SPEC-05/README.md#vector-cho-code)
