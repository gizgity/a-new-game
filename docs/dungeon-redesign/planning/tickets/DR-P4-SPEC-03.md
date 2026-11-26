# DR-P4-SPEC-03 — Chứng minh lối né và điều kiện Boss/mod

Parent milestone: DR-P4
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: “next tới hết spec đi” · 2026-11-25.
Source: [DR-P4 plan](../DR-P4_PLAN.md) · [K-B rev4 nháp](../specs/DR-P4_BOSSES.md) · [R08](../../REVIEW_V1.md#r08) / [C09](../../DESIGN_CHECKLIST.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-SPEC-03.md)

## Phạm vi

Hiện trạng. Warden có kiểm lối né theo pose, roster R08 và modifier cộng dồn chưa có proof.

Đích. Đưa điều kiện kiểm trước entry có thể dùng lại cho P5 và tiêu chí nhận pose trước cue cho P4. Phạm vi design-only, giữ luật đã duyệt. Source cụ thể ở dưới, output cập nhật K-B cùng evidence theo ca. Dependency nội bộ [DR-P4-SPEC-02](DR-P4-SPEC-02.md).

## Việc và đầu ra

- Dùng [K-W rev2](../locks/DR-P1_LOCK_R2.json), [R05/R08/R09](../../REVIEW_V1.md#r05), [K-B §4](../specs/DR-P4_BOSSES.md#4-scale-room-và-cửa-né-trước-node), [wardenGeometry](../../../../src/game/dungeon/wardenGeometry.ts) và [scalar K-A](../../../../src/game/dungeon/skillStats.ts). Pin generator version, room datum, mask, độ rộng player/thân Boss và camera.
- Đo đường đi bộ trước commit có phản ứng và margin; kiểm tính liên tục của an toàn qua loạt, ấn và combo, wall clipping đúng hit. Tạo ca giữa/cạnh/góc/cửa qua room variants/transform hỗ trợ. Ghi phương pháp, coverage hoặc trường hợp không chứng minh được. Adds đang di chuyển là stress runtime riêng, không dùng proof tĩnh để ghi PASS áp lực.
- Chốt giới hạn D01–D05/D12, pattern áp D04/D05, ca sát cap điển hình và bất khả thi; khai báo result hợp lệ/từ chối/chưa đủ dữ liệu, lỗi và fallback hợp lệ trước preview/entry. Không reroll sau khi người chơi thấy modifier hoặc phát cue. Chốt constraints normal no-repeat và depth9, giữ tree/RNG của P5.

## Acceptance

- [x] [Vector hợp lệ và lỗi](../evidence/DR-P4-SPEC-03/README.md) có no-repeat, depth9, cùng snapshot clip và hit.
- [x] Ca tổng hợp D05 làm mất lối né ghi NO_ESCAPE. Các pose thực thiếu chỗ đặt dấu ghi WAIT, tìm được đường về giữa phòng theo mask.
- [x] Gói K-X ở K-B §4.3. [Probe](../evidence/DR-P4-SPEC-03/probe.mjs) và [JSON gốc](../evidence/DR-P4-SPEC-03/results.json) tách khỏi code tree và runtime.

Technical: PASS ở mức spec và hình học tĩnh. Cả ba ticket SPEC hoàn tất bản nháp. Room readiness chỉ theo sample đã ghi, dynamic adds, đấu góc, device và renderer còn chờ runtime/visual. Đề xuất cần lock P4.

**Bước tiếp theo khi có giao việc mới:** [DR-P4-CONCEPT-01](DR-P4-CONCEPT-01.md) cho target Void Archer.
