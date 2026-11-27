# DR-P4-CODE-04 — Triển khai Abyss Regent hai pha

Parent milestone: DR-P4
Kind: CODE
Status: DONE
Revision: 2
Session assignment: NONE
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev1 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08).
Lock binding: DR-P4 lock rev1 (LOCKED, 2026-11-27)
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-CODE-04.md)

Dependencies (artifact, trong P4): [CODE-02](DR-P4-CODE-02.md), [CODE-03](DR-P4-CODE-03.md).

## Phạm vi và đầu ra

Dùng primitives đã có cho quạt/ấn và thêm profile Regent với hai bộ pattern, combo gap và nện final theo lock. Chuyển phase chỉ sau batch hợp lệ và đúng ưu tiên SPEC-02. Dây clock trình bày freeze simulation 1,4s, hủy input theo gate, giữ CD/HoT, player state, đạn/hazard, add schedule và ownership như spec. Phân biệt outcome final với normal sau batch, settlement thuộc CODE-06/P5.

## Acceptance

- [x] Trace >50→≤50 và burst qua cả ba mốc, đã commit/cue đang hoạt động, không lặp freeze hoặc wave, behavior pause/blur đúng đồng hồ (test qua tick thật; wave deadline = T/T+4 chưa có test riêng).
- [~] Combo còn gap 36 tick sau recovery rồi cue quạt đủ 48 tick: PASS. Hai phía chết cùng batch ở final dẫn đến defeat: logic có, chưa test riêng (CODE-06/VERIFY-01). Không có invulnerability mới.
- [x] Typecheck/build và focused clock/phase/cleanup tests sau lock (462/462), trace engine ở `boss.regent` cho CODE-05/06. Scale D04/D05/D12 cộng dồn chưa có test riêng.

Kết quả 2026-11-27: technical PASS (logic/admission/clock), [hồ sơ](../../evidence/DR-P4-CODE-04/README.md). Visual N/A, user playtest NOT CHECKED.
