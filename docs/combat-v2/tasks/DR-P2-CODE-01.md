# DR-P2-CODE-01 — Dựng roster sống từ world đóng băng

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: `$dungeon-planning next`, ngày 2026-11-23. Selector chọn [DR-P2-CODE-01](../../dungeon-redesign/planning/tickets/DR-P2-CODE-01.md).
Docs read: AGENTS, HANDOFF, GAME_BRIEF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, P0 §5–6, Plan P2, S2, SPEC-01, K-W và K-A.

## 1. One change / Outcome

K-W có roster đóng băng. K-E khởi tạo quái sống ban đầu với ID, điểm spawn, home, collider, cân nặng, stat và affix theo dữ liệu đó. Output là đầu vào CODE-02. Phạm vi sau lượt này gồm AI, đòn, tiến độ, Boss, renderer và entry chơi P2. Dependency trực tiếp là SPEC-01 rev2 đã DONE.

## 2. Design choices

Áp dụng Encounters rev3 §1, profile role §2.1, E01 phần roster, Slice rev3 §1, R05/R07/R09, K-W rev2 và stat cap của K-A rev1. Khởi tạo từ tọa độ world và không đọc viewport. Mọi thống kê riêng phiên sống tách khỏi definition K-W.

## 3. Reference bindings

[K-W rev2](../../dungeon-redesign/planning/locks/DR-P1_LOCK_R2.json) cấp placement, cùng [vector SPEC-01](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-01/vectors.json) làm oracle cho RNG và digest. Không áp dụng target hình mới cho ticket dữ liệu. CODE-08 sở hữu đối chiếu PACK-T01 rev2 trên renderer.

## 4. Acceptance

- [x] Toàn bộ member giữ role, rarity, collider, home, tọa độ, weight và hai mẫu số K-W. ID tăng theo ASCII và thuộc session. Hỏng datum/occupancy hoặc sai phiên bị từ chối trước khi trả roster.
- [x] Seed 808 và seed 1 khớp vector affix/draw, làm lại cho kết quả giống nhau. Camera và kích thước viewport không đổi roster.
- [x] HP/damage/speed đúng role, rarity, độ sâu, Ascension và cap node. Giữ số lẻ. World digest và stream K-W giữ nguyên.
- [x] Typecheck/build, focused test và trace bàn giao CODE-02.

## 5. Approval gate

Approved for implementation theo [DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json), đúng S2 rev3 và [K-A rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json). Người dùng xác nhận “Duyệt khóa DR-P2 rev1” ngày 2026-11-23. [Approval record](../../dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json). Dừng nếu contract hoặc revision có xung đột chưa giải quyết.

## 6. Implementation

`encounters.ts` dựng roster sống. `dungeonEncounters.ts` giữ profile bầy/role và thứ tự pool. Factory dùng validation token/identity của `WorldSession`, `WorldQueries` và stat node K-A. `dungeonResolution.ts` thêm cap D03 và sửa ba giá trị cấu hình lệch bảng R09. `tests/dungeon-encounters.test.mjs` so vector đã pin, gồm hai seed, bốn viewport và dữ liệu lỗi.

Implementation commit: Working tree `codex/dungeon-skill-rework`, nền `dc16744`. Build/typecheck/focused tests: PASS. Scope audit: PASS. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-01/README.md).

## 7. Review and handoff

Technical: PASS. Visual review: NOT APPLICABLE. User playtest milestone: VERIFY-01. Đã kiểm phần roster của E01. Nhánh lan aggro thuộc CODE-02.

NEXT ACTION: Thực hiện DR-P2-CODE-02 ở lượt `$dungeon-planning next` sau.
