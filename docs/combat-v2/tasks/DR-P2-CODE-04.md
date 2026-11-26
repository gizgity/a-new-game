# DR-P2-CODE-04 — Tiến độ, draft và cửa từ terminal K-A

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: “next”, ngày 2026-11-23.

## 1. Phạm vi và đầu ra

Thay tiến độ tiêm bằng một owner K-E nhận terminal sau batch, tính kill/elite và charge hợp lệ, gọi draft K-A rồi quyết entry K-W cuối tick. Flask use/HoT, Chain Warden, checkpoint, UI và entry chơi có ticket riêng.

## 2. Binding đã duyệt

[DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json), “Duyệt khóa DR-P2 rev1”, ngày 2026-11-23. S2 Encounters rev3 §3–5, Slice rev3 §2.1/§3.1, K-A Rewards rev1, K-W rev2. Đầu vào [CODE-03](../../dungeon-redesign/planning/tickets/DR-P2-CODE-03.md) và [SPEC-02, E03/E05](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-02.md). Các nền tảng dùng cùng batch/token/seed. Ticket logic dùng vector chuẩn, visual target thuộc CODE-09.

## 3. Acceptance

- [x] Hai biên 45%/75% và khi đạt cùng tick. Draft khóa cửa, giữ offers, claim một lần, sync trước move khi resume.
- [x] Replay/tick gap/token cũ, loại terminal sai owner/kind/zone. Volatile và add có nguồn riêng, defeat ưu tiên. Retry trigger giữ seed và build rev gốc.
- [x] K-W thật giữ bước qua cửa phía dungeon đến cuối batch, hủy nếu draft/death/lỗi. Tuyến chính seed 808 đủ điều kiện mở trong vector contact từ roster thật.
- [x] Typecheck, build và 410 test PASS. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-04/README.md).

## 4. Implementation và bàn giao

`encounterProgress.ts` nối terminal K-A, reward transaction và cửa K-W. Kill event kèm zone từ resolver. Nhánh `codex/dungeon-skill-rework`, nền `dc16744`. Technical: PASS. Visual: CODE-09. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-05.
