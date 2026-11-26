# DR-P4-SPEC-02 — Đặc tả clock, tiếp viện và verdict

Parent milestone: DR-P4
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: “next” · 2026-11-25, tiếp sau SPEC-01.
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev3 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08) / [C09](../../DESIGN_CHECKLIST.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-SPEC-02.md)

## Phạm vi

Hiện trạng. P2 có scheduler và checkpoint riêng Warden, chưa có chuyển pha hoặc outcome riêng cho final.

Đích. Chốt một timeline duy nhất cho freeze, tiếp viện và terminal sau whole batch. Phạm vi design-only, giữ luật đã duyệt. Source cụ thể ở dưới, output cập nhật K-B cùng evidence theo ca. Dependency nội bộ [DR-P4-SPEC-01](DR-P4-SPEC-01.md).

## Việc và đầu ra

- Đối chiếu [K-B §1/§3](../specs/DR-P4_BOSSES.md#3-clock-tiếp-viện-và-kết-thúc), [R08/R10](../../REVIEW_V1.md#r08), [S2 Slice](../specs/DR-P2_SLICE.md) và call sites [encounterProgress](../../../../src/game/dungeon/encounterProgress.ts), [p2Run](../../../../src/game/dungeon/p2Run.ts), [resolver](../../../../src/game/dungeon/damageResolver.ts).
- Mô tả tick cuối trước freeze, thời điểm kiểm mốc/clear, clock chỉ trình bày, deadline/cue còn tồn tại, ưu tiên pause/blur, flush lệnh và tick đầu sau resume. Khép tình huống cross 75/50/25 trong cùng burst với wave FIFO và threshold chỉ một lần.
- Chốt thứ tự admission, pad/cap/retry, cleanup theo token, defeat ưu tiên khi hai phía chết; payload normal/final và retry idempotent. Tách logic terminal ở P4 khỏi giao dịch durable của K-X. Không thêm invulnerability hoặc reward ngoài R10.

## Acceptance

- [x] Timeline vượt 50% khi một đòn hoặc cue adds đang chạy và khi burst qua cả ba ngưỡng.
- [x] Pause trong freeze, giữ CD/HoT/đạn, resume theo fresh press, hai phía chết ở normal/final không reward/refill.
- [x] Vector normal clear, final không draft, fail/retry và replay identity. Phân quyền K-A/K-E/K-B/K-X.

Technical: PASS ở mức thiết kế. [12 vector SPEC-02](../evidence/DR-P4-SPEC-02.md) đối chiếu source và expected. Runtime P4, visual, device và durable settlement chưa kiểm. Cách giữ đòn/cue qua chuyển pha, ưu tiên combo và envelope kết quả là đề xuất chờ spec-lock.

**Bước tiếp theo:** Khi người dùng gọi `next`, thực hiện [DR-P4-SPEC-03](DR-P4-SPEC-03.md) để chứng minh đường né và điều kiện room/mod.
