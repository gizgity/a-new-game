# DR-P3-SKILL-VFX-R2 — Làm lại chuyển động VFX cho tám chiêu

Status: APPROVED — USER VISUAL APPROVAL
Kind: DESIGN
Revision: 2
Owner approval: Người dùng duyệt cả rev1 đã review và rev2 trong hội thoại ngày 2026-11-22. Nguyên văn: “tạm, t chưa thật sự hài lòng nhưng vẫn xem như đã có. chốt duyệt bước này luôn đi, chốt luôn của phiên làm trước mà m review”.
Last updated: 2026-11-22
Related phase: Dungeon P3 · sau DR-P3-SKILL-VFX-01
Source request: “làm lại, hiệu ứng cháy nổ sét giật gió lóc của t đâu” và “3 thui hả, có bao nhiu làm cho đủ”, hội thoại hiện tại.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, ART_BIBLE, R01, K-A Actions/Resolution và SKILL-T01.

## Outcome và phạm vi

Tám chiêu có chuyển động riêng tại đúng điểm phát, đường bay hoặc thời gian sống. Người xem nhận biết được từng chiêu qua chuyển động và hình trước khi cần đọc tên hoặc màu. Ba hình cần thấy rõ là lửa nổ, sét giật và gió lốc. Lượt này dựng một bộ mẫu chuyển động trên cảnh chụp P3 thật. Phần tích hợp tách theo chiêu hoặc nhóm dùng chung cơ chế, sau khi có approval đúng target.

Baseline [SKILL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json) ghi pose, dấu hiệu từng chiêu, ưu tiên threat và tỷ lệ trụ. Rev2 chỉ thay biểu diễn VFX của A1–A8, giữ gameplay/hitbox/support, identity, camera và HUD. Ba nguyên tố là biểu hiện thị giác theo brief. Không gắn thêm DoT cháy, stun sét, hút/đẩy gió hay chain khi chưa có event thật của resolver.

## Target rev2 đã duyệt

Phản hồi sau review rev1 là “chưa có ấn tượng … làm lại”. [Mẫu rev2](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/index.html) có sheet chất liệu riêng, pose đúng pha, lực va chạm A1–A8 và một cảnh Grunt chuyển động chồng lốc, nổ và báo đòn. Chrome đã kiểm ở bốn viewport, có màu/xám, bốn góc và hai clip 1×. [Evidence, nguồn và giới hạn](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md). Mẫu ghép rev2 là target hiện hành cho chuyển động và màu VFX A1–A8. Rev1 được chốt cùng lượt và lưu làm đối chiếu lịch sử. Nghiệm thu bản tích hợp thuộc playtest riêng.

## Reference và acceptance của rev1

Xem clip/đối chiếu game cùng thể loại, ảnh P3, các thông số nhịp, ranh giới kế thừa và checklist tại [hồ sơ mẫu](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/README.md). Bản ghép có tốc độ 1×/¼×, grayscale, telegraph mẫu và chế độ tái hiện cue cũ để so cùng cảnh. Candidate dùng Canvas cho VFX động và ảnh chụp thuộc repo người dùng. Target P3 rev1 vẫn lưu nguyên.

- [x] Chạy đủ A1–A8 trên 320/390 dọc, 844 ngang và 1440 desktop. Có mẫu lửa, sét, lốc ở 1× trong crowd.
- [x] Có ảnh grayscale, telegraph mẫu và ca bốn góc. Đối chiếu hình với giới hạn từ K-A trong hồ sơ. Clipping tường và thiết bị vật lý còn chờ renderer thật.
- [x] Trang review phục vụ qua Wi‑Fi cổng 5173. Runtime P3 giữ ở bundle cũ tại thời điểm kiểm rev1.

NEXT ACTION: Khi được giao tích hợp, lập ticket nối VFX A1–A8 theo target rev2 với sự kiện thật của K-A.
