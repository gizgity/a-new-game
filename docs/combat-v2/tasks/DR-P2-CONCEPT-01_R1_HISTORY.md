# DR-P2-CONCEPT-01 — Đọc leader, cấp hiếm và đòn trong bầy

Status: AWAITING USER VISUAL APPROVAL
Kind: DESIGN
Revision: 1
Owner approval: NONE
Last updated: 2026-11-22
Related phase: DR-P2 planning
Source request: “$dungeon-planning next” · 2026-11-22. Selector chọn đúng ticket sau SPEC-01.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, ART_BIBLE, Q7C, K-W rev2, Stage S2.

## 1. Thay đổi và kết quả

Ảnh P3 đặt bầy bằng atlas Q7C. Cần dấu cấp hiếm ít nhiễu và cách đọc bốn role, ba active affix khi nhiều actor đứng chồng. Bộ DR-P2-PACK-T01 rev1 đề xuất size/marker và cue ở tỷ lệ chơi. Phạm vi gồm concept, ảnh ghép, storyboard và đối chiếu. Gameplay, camera, HUD, sprite tích hợp, Boss, P3 VFX và các ticket anh em thuộc phạm vi khác.

## 2. Thiết kế và ràng buộc

Giữ silhouette, các hướng, tay vũ khí và màu vai trò Q7C. Thêm marker gắn chân và phóng leader có kiểm soát. Cue P0 dùng biên cao tương phản, marker cấp hiếm P2 thấp hơn. Ground shape và deadline lấy từ S2 §2.1–2.2. Phần mềm có thể điều chỉnh nét/alpha trong phạm vi cue còn phân biệt rõ. Collider, hit, admission và lịch phát do spec quyết định. [Spec S2](../../dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) · [Ticket](../../dungeon-redesign/planning/tickets/DR-P2-CONCEPT-01.md).

## 3. Reference và quyền sử dụng

Baseline Q7C accepted, ảnh P1/P3 accepted, candidate DR-P2-PACK-T01 rev1. ImageGen nhận bốn source role Q7C và capture HUD 390. Khung pose dùng atlas Q7C. Quyền, prompt, so sánh ba game, các ảnh/phép chiếu và hashes nằm trong hồ sơ. [Reference](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-01/README.md) · [Manifest](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-01/manifest-v1.json).

## 4. Acceptance

- [x] Mẫu bốn role có idle/windup/commit/recovery/hit/death theo state có thật, kèm N/A hồi sống Volatile.
- [x] Mẫu leader trắng/lam/hổ phách và escort lam có hình riêng khi bỏ màu. Kiểm 30/45/50/60 quái ở 320/390/844/1440, 80 và 120 riêng.
- [x] Mẫu có cue ba active affix, bao phủ overlap và bốn góc touch/desktop trên ảnh ghép. Độ tương phản tại joystick được ghi trong checklist.
- [x] Ảnh ghi đúng seed, camera, provenance và giới hạn mô phỏng. Ready cho duyệt concept.

## 5. Approval

Visual approval đang chờ user trên DR-P2-PACK-T01 rev1. Mọi phần S2 đang trong DRAFT. Cần khóa spec P2 và có approval visual trước khi làm ART-01/CODE-08.

## 6. Kiểm tra

Technical PASS ở phạm vi kiểm file, tham chiếu và tỷ lệ ghép. Runtime/thiết bị thật chưa kiểm. Build/test game không chạy vì lượt này là design-only. Dùng Chrome qua Vite nội bộ để chụp nền và HUD, sau đó ghép pose và cue offline. Không có implementation commit.

## 7. Bàn giao

Visual: AWAITING USER. Playtest: NOT CHECKED. Đoạn cue qua joystick ở SW có tương phản thấp hơn, cần xem khi giữ thao tác trong phiên tích hợp. Thứ tự đọc các lớp và nhịp đòn thật cần so lại trên CODE-08/VERIFY-01.

**NEXT ACTION:** Duyệt hoặc phản hồi DR-P2-PACK-T01 rev1.
