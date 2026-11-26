# DR-P3-CODE-03 — Nối bốn đòn chính vào world rev2

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 spec lock rev1
Last updated: 2026-11-20
Source request: “$dungeon-planning next”, ngày 2026-11-20. Selector chọn DR-P3-CODE-03.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, K-W rev2, Actions rev1, Resolution rev1, Plan P3 rev2 và hồ sơ SKILL-T01.

## 1. Một thay đổi

Clock P3 hiện xuất commit/pulse. Nối các mốc đó với batch hit và dữ liệu cue của A1–A4 trong fixture P3. CODE-01 cấp clock/input, CODE-02 cấp stat và batch. CODE-07 nhận dữ liệu tích hợp, CODE-08 sở hữu renderer pose/VFX. Phạm vi lượt này dừng tại dữ liệu cue và kết quả hit. Phụ, AI, thưởng và HUD production thuộc các ticket riêng.

## 2. Ràng buộc thiết kế

Dùng [Actions rev1](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md) §1, §3–5 và [Resolution rev1](../../dungeon-redesign/planning/specs/DR-P3_RESOLUTION.md) §2–4. K-W rev2 cấp mask và LOS tại tick tiếp xúc. Cả chuột và touch đi qua cùng clock, shape, batch và stat. World của P1 rev2 và arena mặc định nằm ngoài thay đổi.

## 3. Binding tham chiếu

[DR-P3-SKILL-T01 rev1 đã duyệt](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/README.md) ràng buộc cung A1, đoạn bay A2, tâm nova A3 và dải phẳng A4 cắt ở tường. Damage, range, timing và hitbox lấy từ spec đã khóa. Lượt này xuất tọa độ world và mốc cue thực để renderer nối sau.

## 4. Tiêu chí kỹ thuật

- [x] A1/A2 giữ hướng lúc windup, lấy tâm commit. Có trace hit/miss ở biên, tường và cổng engaged.
- [x] A3 lấy tâm Player khi phát. A4 có cue suốt channel, hit theo đúng kỳ, tốc độ di chuyển 70% và bỏ nhịp khi nhả.
- [x] Chrome xác nhận chuột và touch giả lập cùng hit và damage. Pause/reset giữ đúng vòng đời clock và resolver.
- [x] Focused test, build/typecheck và trace tại `docs/dungeon-redesign/evidence/DR-P3-CODE-03/`.

## 5. Approval

Approved for implementation từ [lock DR-P3 rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [approval record](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json), “Duyệt khóa DR-P3 rev1”, ngày 2026-11-20. [Visual target manifest](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json) ghi approval “Duyệt visual DR-P3-SKILL-T01 rev1”, ngày 2026-11-19. Dừng nếu cần đổi hình học gameplay, timing hoặc target đã khóa.

## 6. Implementation

`mainAttacks.ts` nối action với emission và cue. `actions.ts` xuất channel theo tick, `hitGeometry.ts` chia sẻ phép cắt dải tia, `damageResolver.ts` ghi vùng đã phát và đường đạn thực đi. `dungeonActionFixture.ts` gọi batch tại tick thật, `dungeonFixture.ts` dọn state khi rời lượt thử. Giá trị nửa góc A1 đặt trong `dungeonResolution.ts`. `tests/dungeon-main-attacks.test.mjs` kiểm chuỗi clock → batch → cue và được biên dịch qua script `npm test`.

Implementation commit: worktree local trên `dc16744`, chưa commit. Typecheck/build PASS, focused PASS 7/7, suite PASS 349/349, scope audit PASS. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P3-CODE-03/README.md).

## 7. Review và bàn giao

Technical PASS. Bộ cue đã đối chiếu tọa độ và trigger với spec. Đối chiếu hình thực tế với target SKILL-T01 thuộc CODE-08 và user playtest trên thiết bị thuộc VERIFY-01.

NEXT ACTION: Thực hiện DR-P3-CODE-04 ở lượt `$dungeon-planning next` sau.
