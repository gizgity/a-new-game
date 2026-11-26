# DR-P2-SPEC-02 — Chốt ledger tiến độ, bình và snapshot một map

Parent milestone: DR-P2
Kind: SPEC
Status: DONE
Revision: 2
Session assignment: `$dungeon-planning next`, 2026-11-22
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §3–5 và Slice §3.
Lock binding: NOT_LOCKED
Design card: [DR-P2-SPEC-02](../../../combat-v2/tasks/DR-P2-SPEC-02.md)

## Intent và scope

Hiện trạng: Fixture hiện dùng số tiến độ tiêm và lệnh bình chưa có tài nguyên thật.
Outcome: Một bảng pre/post-state và lỗi bao quát mọi chuyển trạng thái tiến độ, bình, draft, defeat và settlement bộ nhớ.
IN: Chốt ledger tiến độ, bình và snapshot một map.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-SPEC-01](DR-P2-SPEC-01.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Đọc WorldSession, K-A actions, rewards và resolver. Đặc tả dữ liệu ledger/dedupe, phân biệt clear và kill Player, resource state/HoT, ứng xử trên tick vừa có potion/CD/Dash/ward/hit/kill và lỗi trigger/entry. Đặt rõ quyền ghi HP, kết quả full/empty/reuse, key I18n dự kiến, snapshot/receipt và checkpoint fail/retry. Dùng scalar/cap K-A, đóng output cho P4/P5/P6.
Output dự kiến: Rev S2 Encounters và Slice §3, ca expected E03–E06; output cho SPEC-03, CONCEPT-03 và CODE-04/05.

## Visual, UI và môi trường

Giữ nút F/touch và vòng đời HUD P3 rev4. Không dùng ticket này để duyệt giao diện.

## Acceptance và evidence

- [x] [Vector E03–E06](../evidence/DR-P2-SPEC-02.md) ghi ngưỡng cùng tick, pause giữa HoT, full trước hit, N+29/N+30, 11,52 charge, stale session và defeat cùng batch. Cùng ActionFrame cho F/touch. Đặc tả retry checkpoint và claim không công bố heal/receipt lặp.
- [x] S2 Encounters rev3 và Slice rev2 tham chiếu probe runtime sẵn có của K-W/K-A tại seed 808/42 và expected P2 theo Plan §4. Giữ thiết kế nháp đến gate khóa.

## Readiness và bàn giao

Design-only. SPEC-03 nhận admission/terminal/checkpoint contract để đặt binding Chain Warden.
Technical: PASS cho tài liệu, probe API hiện hành và vector. Implementation, visual và user playtest P2 chưa kiểm.
NEXT ACTION: Thực hiện DR-P2-SPEC-03 ở lượt next kế.
