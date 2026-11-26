# DR-P3-CODE-06 — Roll starter và thưởng theo checkpoint

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 spec lock rev1
Last updated: 2026-11-20
Source request: `$dungeon-planning next`, selector chọn DR-P3-CODE-06.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, WORKFLOW và SPEC_LOCK.

## 1. Một thay đổi

P3 đã có snapshot build và giao dịch chỉnh build. Ticket này thêm starter theo seed, pending có thứ tự offer cố định, và giao dịch claim tạo đúng một receipt và một thay đổi build. CODE-07 nhận các payload để nối fixture. Giao diện, clock/pause, nguồn sự kiện tiến độ/Boss, commit đĩa và settlement thuộc các ticket hoặc milestone sau.

## 2. Nguồn và approval

[Rewards rev1 §1, §3–4](../../dungeon-redesign/planning/specs/DR-P3_REWARDS.md), [S3 rev1 §3–4](../../dungeon-redesign/planning/specs/DR-P3_BUILD.md), [Plan rev2](../../dungeon-redesign/planning/DR-P3_PLAN_R2.md) và [CODE-05](DR-P3-CODE-05.md). [Lock](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) và [approval](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json) ghi “Duyệt khóa DR-P3 rev1” ngày 2026-11-20. Đối chiếu logic với vector và bảng replay đã khóa. Hình ảnh và visual review không áp dụng cho giao dịch. Dừng nếu cần đổi quy tắc thưởng hoặc binding của spec.

## 3. Tiêu chí kỹ thuật

- Starter và thứ tự mid/Boss khớp cả hai vector seed 42, giữ nguyên khi thứ tự catalog đầu vào đổi hoặc world gọi RNG riêng.
- Pool nhỏ hiện số offer thật. Support có thể hợp với active dự phòng. Boss đầu ưu tiên phụ mới cho sub2, hoặc build giữ phụ đã sở hữu trong túi nếu pool phụ cạn. Boss cuối và Boss/Player chết cùng batch không tạo draft Boss.
- Lặp trigger giữ offers hoặc receipt. Claim kiểm identity/token/cửa sổ/revision/chọn đúng ID, phát sinh đúng một copy hoặc active. Retry sau đóng panel đọc receipt, callback từ session hay node cũ bị từ chối.
- Mô phỏng reload entry, round-trip checkpoint Boss và lỗi ghi bằng fixture bộ nhớ. Ghi kết quả focused tests, typecheck/build và trace tại `docs/dungeon-redesign/evidence/DR-P3-CODE-06/`.

## 4. Kiểm chứng và bàn giao

`src/game/dungeon/rewards.ts` dùng stream RNG riêng và trả snapshot trước/sau theo revision. `dungeonResolution.ts` khai báo catalog mở sẵn và độ sâu final. `tests/dungeon-rewards.test.mjs` đối chiếu vector và mô phỏng checkpoint qua bộ nhớ. `package.json` đưa module vào compile của suite.

Technical PASS. Typecheck/build và 372 test, gồm 8 ca tập trung, chạy trên worktree local `dc16744`. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P3-CODE-06/README.md). Trigger tiến độ và Boss đến từ fixture. CODE-07 tích hợp vào entry P3, P5 sở hữu lưu đĩa và VERIFY-01 bàn giao playtest. Scope audit PASS.

NEXT ACTION: Thực hiện DR-P3-CODE-07 ở lượt `$dungeon-planning next` sau.
