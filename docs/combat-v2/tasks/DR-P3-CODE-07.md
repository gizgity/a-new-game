# DR-P3-CODE-07 — Nối K-A vào bản thử dungeon P3

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 spec lock rev1
Last updated: 2026-11-20
Source request: `$dungeon-planning next`, selector chọn DR-P3-CODE-07.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, WORKFLOW và SPEC_LOCK.

## 1. Một thay đổi

Đường vào P3 đã chạy movement/action và resolver trên world K-W. Nối starter/build/reward thành một vòng chơi cùng session và clock. Dùng điều khiển chẩn đoán của fixture cho mốc tiến độ, chọn thưởng và Boss clear. Renderer skill và HUD/panel production thuộc CODE-08/09. AI, cân bằng, settlement/tree/meta và ghi đĩa thuộc các scope sau.

## 2. Nguồn và approval

User “Duyệt khóa DR-P3 rev1” ngày 2026-11-20. [Manifest](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) pin Plan rev2, K-W rev2, Actions/Resolution/Rewards rev1 và target. [Ticket](../../dungeon-redesign/planning/tickets/DR-P3-CODE-07.md) cần CODE-03/04/06. Giữ nguyên phần hình của fixture và dùng control chẩn đoán cho vòng thưởng. Hình tích hợp theo target skill rev1, mobile rev4 và desktop/panel rev1 thuộc CODE-08/09. Dừng nếu phải thay spec/target đã khóa.

## 3. Tiêu chí kỹ thuật

- Từ entry P3, kiểm đi → đánh → nhận thông báo mid → mở và dừng clock → claim → tiếp tục. Gate khóa khi pending, mở khi đã claim và đủ tiến độ.
- Cùng seed và ca thử cho cùng build/offer dù token mới. Reward/đổi build phải đi qua giao dịch thật. Boss clear/claim thử qua adapter bộ nhớ, lỗi claim giữ pending và retry chỉ nhận một lần.
- Đọc được tick, hit/kill, node stats, build, pending/receipt và dữ liệu tiêu thụ cho P2/P5/P6. Ghi nhãn dữ liệu fixture.
- Kiểm entry P1 và mặc định cô lập. Typecheck/build/focused tests và trace browser tại `docs/dungeon-redesign/evidence/DR-P3-CODE-07/`.

## 4. Kiểm chứng và bàn giao

`dungeonFixture.ts` mở thông báo/panel chẩn đoán qua phase chung và giữ gate K-W. `dungeonActionFixture.ts` lấy hành động và stat từ build, giữ snapshot windup, xuất hit/kill và cue. `fixtureRun.ts` sở hữu snapshot thưởng/checkpoint trong bộ nhớ. `i18n.ts` và `dungeon.css` thêm nhãn và bố cục tối thiểu cho fixture. `tests/dungeon-fixture-run.test.mjs` kiểm luồng reward/gate và stat. Điểm vào hiện có trong `entry.ts` được dùng lại.

Technical PASS. Typecheck/build, 375 test và sáu ca Chrome headless. [Trace, cách thử và payload bàn giao](../../dungeon-redesign/evidence/DR-P3-CODE-07/README.md). Scope audit PASS. Thiết bị thật, đối chiếu visual tích hợp và nghiệm thu P3 còn ở các ticket sau.

NEXT ACTION: Thực hiện DR-P3-CODE-08 ở lượt `$dungeon-planning next` sau.
