# DR-P3-CODE-05 — Giao dịch túi, socket và nâng ô

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-20
Source request: `$dungeon-planning next`, selector chọn DR-P3-CODE-05.

## 1. Một thay đổi

Trước lượt này P3 có bộ resolve stat và ma trận tương thích. Triển khai trạng thái build có revision và phép kiểm/lập delta nguyên tử cho equip active, chuyển bản support, nâng ô và phân giải. CODE-06 nhận payload build cho starter/claim. CODE-07 nối vào session và clock. CODE-09 nối panel theo [target desktop/panel rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1.json). Roll thưởng, giao diện, checkpoint đĩa, combat tuning và meta nằm ngoài phạm vi lượt này.

## 2. Nguồn và approval

[Rewards rev1 §1–2](../../dungeon-redesign/planning/specs/DR-P3_REWARDS.md) định nghĩa payload, cửa sổ, lỗi và ledger. [Resolution rev1](../../dungeon-redesign/planning/specs/DR-P3_RESOLUTION.md) cấp ma trận tương thích. [Manifest](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [approval](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json) ghi “Duyệt khóa DR-P3 rev1” ngày 2026-11-20. Đây là ticket logic, hình của panel thuộc CODE-09. Dừng nếu cần đổi luật đã khóa.

## 3. Tiêu chí kỹ thuật

- Kiểm session/run/node, cửa sổ thật, revision và mọi điều kiện vị trí/sở hữu/tương thích trước khi trả kết quả. Reject/no-op giữ snapshot và revision. Chủ sở hữu build có thể publish đúng một lần, hoặc giữ snapshot cũ nếu checkpoint thất bại.
- Equip hai phụ đang mang hoán đổi cùng lúc. Cấp, CD và socket hợp ở theo ô vật lý. Copy không hợp về túi, bản support đang phát effect giữ stat và deadline đã chụp.
- Chấp nhận hai copy cùng loại ở hai active khác nhau. Sai vị trí, sai loại, trùng loại và socket đã chiếm giữ state. Salvage chỉ áp cho support trong túi, một lần nhận 2 mảnh. Nâng đủ Lv1→5, kiểm ô trống, thiếu mảnh và chạm trần.
- Typecheck/build, các trace qua ba cửa sổ chỉnh và từ chối trong combat tại `docs/dungeon-redesign/evidence/DR-P3-CODE-05/`.

## 4. Kiểm chứng và bàn giao

`src/game/dungeon/build.ts` triển khai giao dịch thuần trên build và context hiện hành. `dungeonResolution.ts` đặt giới hạn/cost theo spec và `skillStats.ts` dùng chung giới hạn socket. `tests/dungeon-build.test.mjs` kiểm lệnh qua model, clock/resolver và checkpoint trong bộ nhớ.

Technical PASS. Typecheck/build và 364 test, gồm 7 ca tập trung. Worktree local trên `dc16744`. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P3-CODE-05/README.md). Build panel và entry P3 thuộc CODE-07/09. Checkpoint đĩa thuộc P5, playtest P3 thuộc VERIFY-01.

NEXT ACTION: Thực hiện DR-P3-CODE-06 ở lượt `$dungeon-planning next` sau.
