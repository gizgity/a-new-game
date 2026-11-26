# DR-P3-CODE-04 — Nối bốn kỹ năng phụ vào world rev2

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-20
Source request: `$dungeon-planning next`, selector chọn DR-P3-CODE-04.

## 1. Một thay đổi

Nối commit A5–A8 với batch damage và state hiệu ứng trong fixture P3. Trước lượt này clock đã kiểm điểm và cấp deadline theo ô, resolver đã xử lý đạn, echo và Ward. Lượt này đưa lên đúng đường chạy fixture. AI/Boss, reward, giao dịch build, pose/VFX và HUD production thuộc các ticket riêng.

## 2. Thiết kế và tham chiếu

[Actions rev1 §1–5](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md) và [Resolution rev1 §2–4](../../dungeon-redesign/planning/specs/DR-P3_RESOLUTION.md) khóa deadline, snapshot, vùng hit, slow và định danh nguồn. K-W rev2 cấp mask, zone và LOS. [SKILL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/README.md) ràng buộc tâm A5/A6, thời điểm Ward bật/tắt và vị trí, hướng, đường đạn của A8. So dữ liệu world và nhịp phát với target. CODE-08 đối chiếu khung hình khi renderer tích hợp.

## 3. Tiêu chí kỹ thuật

- A5 clamp/revalidate và phát disk tại commit. Dash trước hoặc cùng tick hủy cast và CD. Dash sau commit giữ hit/CD và hủy echo còn chờ.
- A6 slow theo vùng và LOS, Boss chịu hệ số đã khóa trên tốc độ di chuyển. Pulse đúng nhịp, kể cả pulse cuối. Thay field gỡ slow và ngăn pulse nguồn cũ. Pause và thay stat giữ snapshot.
- A7 kích hoạt ngay khi press hợp lệ, hấp thụ damage, refresh capacity, hết hạn/cạn thì gỡ. Hai ô giữ CD độc lập.
- A8 đặt tay, tối đa một trụ, chọn lại đích hợp lệ mỗi kỳ. Thay nguồn giữ đạn đang bay và owner Player. Pause/reset dọn đúng state. Chuột và touch dùng cùng commit.

## 4. Approval

[DR-P3 lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [approval record](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json), “Duyệt khóa DR-P3 rev1”, ngày 2026-11-20. [Manifest SKILL-T01](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json), “Duyệt visual DR-P3-SKILL-T01 rev1”, ngày 2026-11-19. Dừng nếu phát hiện cần đổi hợp đồng hoặc target đã khóa.

## 5. Kiểm chứng và bàn giao

`auxSkills.ts` chuyển commit thành emission và sở hữu lịch field/trụ. `actions.ts` chia sẻ bộ lọc đích. `damageResolver.ts` gỡ Ward khi cạn. `dungeonActionFixture.ts` gộp emission vào cùng batch và xuất state để kiểm. `tests/dungeon-aux-skills.test.mjs` nối clock, world queries và resolver qua các ca nghiệm thu.

Technical PASS. Typecheck/build, 8 ca tập trung trong tổng 357 test, Chrome ở ba viewport và kiểm phạm vi PASS. Worktree local trên `dc16744`. [Trace và kết quả](../../dungeon-redesign/evidence/DR-P3-CODE-04/README.md). Fixture dùng mục tiêu tĩnh. Visual runtime thuộc CODE-08, user playtest P3 thuộc VERIFY-01.

NEXT ACTION: Thực hiện DR-P3-CODE-05 ở lượt `$dungeon-planning next` sau.
