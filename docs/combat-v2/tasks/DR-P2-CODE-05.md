# DR-P2-CODE-05 — Bình hồi máu theo tick K-A

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: “next”, ngày 2026-11-23.

## 1. Phạm vi và đầu ra

Nhận press edge F/touch thật, trừ charge và hồi trên actor Player của resolver trước di chuyển, Ward, Dash và damage. Công bố HP/charge/HoT/deadline từ cùng batch. Entry P2, HUD production, Boss và giao dịch checkpoint có ticket riêng.

## 2. Binding đã duyệt

[DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json), “Duyệt khóa DR-P2 rev1”, ngày 2026-11-23. Encounters rev3 §3, K-A Actions rev1, K-W rev2. Đầu vào [CODE-04](../../dungeon-redesign/planning/tickets/DR-P2-CODE-04.md) và [E04–E06](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-02.md). Target visual nút/HUD thuộc CODE-09.

## 3. Acceptance

- [x] 100→60→20, phí và reuse, full/refresh/hết HoT, pause/reset/defeat và báo lý do reject đúng thứ tự.
- [x] HP trên actor chung, bình độc lập với Ward/Dash/cast, charge từ kill/add dùng ở tick sau và đúng scalar/cap.
- [x] Chrome kiểm keyboard nhả/nhấn mới/pause và touch cancel/hold/tap qua adapter thật.
- [x] Typecheck, build và 416 test PASS. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-05/README.md).

## 4. Implementation và bàn giao

`flask.ts` tính HoT, reuse và kết quả press ở tick. K-E áp lên actor Player trước khi K-A phân xử action, công bố cùng snapshot cuối batch. Nhánh `codex/dungeon-skill-rework`, nền `dc16744`. Technical: PASS. Visual: CODE-09. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-06.
