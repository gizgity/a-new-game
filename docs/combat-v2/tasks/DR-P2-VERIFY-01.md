# DR-P2-VERIFY-01 — Đối chiếu bản tích hợp và bàn giao một map P2

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: REVIEW
Revision: 1
Owner approval: Spec DR-P2 rev1 LOCKED
Last updated: 2026-11-23
Related phase: DR-P2 · CODE-08 và CODE-09
Source request: Người dùng nhắn `next` sau khi nhận bàn giao CODE-09, ngày 2026-11-23.
Docs read: AGENTS, CURRENT HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, P0 §5–6, P2 Plan §4, S2, R12 và A-H2.

## 1. Một thay đổi và kết quả

Kiểm bản tích hợp end-to-end, đối chiếu trực tiếp target, gom hồ sơ và bàn giao link chơi thử. Phạm vi gồm evidence, card, ticket, ledger và handoff. Sửa runtime, tuning, art và milestone sau nằm ngoài lượt VERIFY.

## 2. Bản chơi và môi trường

Hầm Ấn Vỡ nấc 1/A0, generator v3, seed world 808/reward 42, entry `?playtest=dungeon-p2`. Đối chiếu desktop và touch Chrome ở tỷ lệ thật của renderer. Ghi riêng thao tác browser, phát lại lệnh, ca đặt tình huống và kết quả nhóm thiết bị thật.

## 3. Reference bindings

[DR-P2 rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) pin S2 Encounters/Slice rev3, K-W rev2, K-A rev1 cùng PACK-T01 rev2, WARDEN-T01 rev1, FLASK-T01 rev2 và CUES-T01 rev1. Kiểm [bản renderer](../../dungeon-redesign/evidence/DR-P2-CODE-08/README.md) và [HUD](../../dungeon-redesign/evidence/DR-P2-CODE-09/README.md) với bốn target, cùng tượng hình, nhịp và không gian đúng kịch bản. Spec khóa qua “Duyệt khóa DR-P2 rev1” ngày 2026-11-23. Quyết định nghiệm thu visual tích hợp và playtest vẫn thuộc người dùng.

## 4. Acceptance

- [x] Lượt lệnh gameplay từ starter thật, bầy/cue/né, bình, một draft, vào cửa thật, Boss/15 adds và claim Ward một lần trên Chrome desktop và touch mô phỏng.
- [x] Đối chiếu tạo hình, tỷ lệ 80/40/40, hình học cue và HUD vi/en. Kiểm 320/390/844/768/1440/1920, crowd/grayscale, góc, resize và input. Ghi trường hợp giảm độ phân biệt cấp và cue dưới HUD.
- [x] Typecheck/build/428 test, frame-time 60 giây headless, 12 lần F và 12 tap, đối chiếu Atlas theo coverage hiện có, link và checklist chơi thử.

## 5. Kiểm chứng và bàn giao

Technical PASS trên các ca đã chạy. Hồ sơ lưu ảnh live, trace lệnh, đối chứng A2/A7 và D05, số đo headless và hash của bản build. Preview local port 4173 đã mở qua localhost và địa chỉ Wi-Fi. [Báo cáo](../../dungeon-redesign/evidence/DR-P2-VERIFY-01/README.md).

User visual và user playtest P2 đang chờ phản hồi. Thiết bị thật và Safari/iOS thuộc lượt chơi thử. Theo dõi riêng giáp tay Grunt lam ở 320 px, độ đọc cấp trong stress 120 và cue ở góc dưới touch.

NEXT ACTION: Nhận phản hồi nghiệm thu P2 từ lượt chơi thử của người dùng.
