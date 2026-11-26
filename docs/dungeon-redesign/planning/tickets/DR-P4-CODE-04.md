# DR-P4-CODE-04 — Triển khai Abyss Regent hai pha

Parent milestone: DR-P4
Kind: CODE
Status: PLANNED
Revision: 1
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: NOT_LOCKED
Execution card: NONE

Dependencies (artifact, trong P4): [CODE-02](DR-P4-CODE-02.md), [CODE-03](DR-P4-CODE-03.md).

## Phạm vi và đầu ra

Dùng primitives đã có cho quạt/ấn và thêm profile Regent với hai bộ pattern, combo gap và nện final theo lock. Chuyển phase chỉ sau batch hợp lệ và đúng ưu tiên SPEC-02. Dây clock trình bày freeze simulation 1,4s, hủy input theo gate, giữ CD/HoT, player state, đạn/hazard, add schedule và ownership như spec. Phân biệt outcome final với normal sau batch, settlement thuộc CODE-06/P5.

## Acceptance

- [ ] Trace >50→≤50 và burst qua cả ba mốc, đã commit/cue đang hoạt động, không lặp freeze hoặc wave, behavior pause/blur đúng đồng hồ.
- [ ] Combo còn gap 36 tick sau recovery rồi cue quạt đủ 48 tick. Hai phía chết cùng batch ở final dẫn đến defeat. Không có invulnerability mới.
- [ ] Typecheck/build và focused clock/phase/scale/cleanup tests sau lock, ghi trace engine cho CODE-05/06.

Readiness: Chờ spec-lock P4, dependency và A-H2. Technical / visual / user playtest: NOT CHECKED.
