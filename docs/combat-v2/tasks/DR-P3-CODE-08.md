# DR-P3-CODE-08 — Hiển thị pose và VFX theo tick chiến đấu

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: Spec lock DR-P3 rev1 và visual DR-P3-SKILL-T01 rev1
Last updated: 2026-11-20
Source request: `$dungeon-planning next`, selector chọn DR-P3-CODE-08.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, ART_BIBLE, WORKFLOW và SPEC_LOCK.

## 1. Phạm vi

Bản thử CODE-07 giữ pose idle/walk và cue hướng mặc định. Nối pose và cue ART-01 vào pha, tọa độ, hit và vòng đời thật của A1–A8. Giữ camera, luật hit, timing, input và giao dịch đã khóa. HUD production thuộc CODE-09, AI/threat runtime thuộc P2, nghiệm thu bản thử thuộc VERIFY-01.

## 2. Binding

- Nền: [CODE-07](../../dungeon-redesign/evidence/DR-P3-CODE-07/README.md), P1 rev2 và atlas Q7C. Tỷ lệ, khóa hướng và layer từ [ART-01](../../dungeon-redesign/evidence/DR-P3-ART-01/README.md).
- Target: [DR-P3-SKILL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json), người dùng “Duyệt visual DR-P3-SKILL-T01 rev1” ngày 2026-11-19 trong hội thoại hiện tại. Áp dụng silhouette hướng đông, cue A1–A8, tỷ lệ trụ và ưu tiên threat.
- Spec: người dùng “Duyệt khóa DR-P3 rev1” ngày 2026-11-20. [Manifest](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) pin Actions, Resolution và K-W rev2. Pose, atlas và nguồn cue đã có provenance trong ART-01. Hình tham chiếu không định nghĩa damage, hitbox hay duration. Không có spec/target nào bị thay thế.

## 3. Tiêu chí kiểm

- Pose theo windup/commit/recovery và hướng đã resolve. Beam mất khi ngừng channel. Cancel trước commit gỡ pose/cue chờ. Pause giữ pose và effect ở tick hiện tại, reset dọn session.
- Vẽ hình từ cùng geometry đã resolve. Kiểm hit/miss, A3 đúng tâm mới, A4 endpoint tường, A6/A7/A8 tồn tại theo instance và vệt A2/A8 theo path thực.
- Đối chiếu ba phiên bản ở tỷ lệ chơi. Kiểm 320/390 dọc, 844 ngang và 1440 desktop, crowd/grayscale, bốn góc và lớp threat. Cảnh địch tĩnh hoặc fan tiêm dùng nhãn fixture.
- Chạy focused tests, typecheck/build và kiểm P1/default entry. Lưu hình, trace, giới hạn thiết bị và kết quả trong evidence CODE-08.

## 4. Gate

Approved for implementation trong đúng phạm vi ticket. Dừng nếu cần đổi spec hoặc target. Nghiệm thu runtime thuộc lượt VERIFY-01.

## 5. Kết quả

Renderer đọc pose theo cast, vẽ cue và path từ geometry sim, giữ instance A6/A7/A8 theo snapshot. Queue atlas chỉ ở P3 và dọn scene khi reset. Typecheck/build, 378 test và Chrome headless PASS. [Trace, ảnh trước/target/actual và mockup chuyển động A1–A8](../../dungeon-redesign/evidence/DR-P3-CODE-08/README.md).

Technical: PASS. Visual review: Chờ người dùng xem hình đã tích hợp. User playtest: Chờ VERIFY-01. H05 cần kiểm lại SE 390/1440 với HUD production vì đã thấy cụm phím chẩn đoán che Player khi ép camera. Thiết bị thật và FPS chưa kiểm.

NEXT ACTION: Thực hiện DR-P3-CODE-09 ở lượt `$dungeon-planning next` sau.
