# DR-P2-CODE-04 — Nối hạ quái với tiến độ, draft và cửa

Parent milestone: DR-P2
Kind: CODE
Status: DONE
Revision: 1
Session assignment: `next` · 2026-11-23
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §3–5 và E03/E05.
Lock binding: [DR-P2 LOCKED rev1](../locks/DR-P2_LOCK.json) · Encounters/Slice rev3, K-W rev2, K-A rev1
Execution card: [DR-P2-CODE-04](../../../combat-v2/tasks/DR-P2-CODE-04.md)

## Intent và scope

Hiện trạng: P3 inject progress; WorldSession chỉ nhận snapshot kiểm type/token/counter.
Outcome: Tiến độ và pending thật đến từ batch; đủ hai ngưỡng cùng tick không lách draft.
IN: Nối hạ quái với tiến độ, draft và cửa.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-CODE-03](DR-P2-CODE-03.md), [DR-P2-SPEC-02](DR-P2-SPEC-02.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Tạo ledger theo session/spawn/kill, tách clear, charge eligibility và add. Dùng K-A trigger/claim, publish pending trước gate progress và giữ snapshot nhất quán khi reject. Dọn old token/retry, ưu tiên terminal. Không giữ đích kiến trúc cũ của fixture trong entry P2.
Output dự kiến: Runtime progress/reward bridge + trace evidence/DR-P2-CODE-04; input CODE-05/07.

## Visual, UI và môi trường

N/A ảnh riêng. Kiểm state pending/gate để CODE-09 hiển thị.

## Acceptance và evidence

- [x] Ngưỡng đúng trên, dưới và tại biên; cùng tick đạt cả hai; dismiss/reopen/claim không reroll; cùng kill replay, Volatile, add và cleanup đúng phân loại. Main route seed 808 đủ mở theo ca đã khóa.
- [x] Typecheck/build và 410 test PASS. [Báo cáo](../../evidence/DR-P2-CODE-04/README.md) ghi phạm vi C11/C12/C16 và [trace](../../evidence/DR-P2-CODE-04/trace.json) ghi seed/input/tick/kết quả. Trải nghiệm tuyến chính, HUD và thiết bị thuộc tích hợp.

## Readiness và bàn giao

Technical: PASS. Visual HUD: CODE-09. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` sau thực hiện DR-P2-CODE-05 để nối charge, bình và HoT theo clock K-A.
