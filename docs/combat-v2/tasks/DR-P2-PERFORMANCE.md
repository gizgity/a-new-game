# DR-P2-PERFORMANCE — Giảm công việc lặp trong cảnh đông

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 rev1, giữ contract gameplay hiện hành
Last updated: 2026-11-23
Source request: Phản hồi người dùng về giật khi quái đông, kể cả ngoài camera, ngày 2026-11-23.

Giảm lượt dựng danh sách mục tiêu, rà đối tượng đầu đạn và sort sprite của P2. Giữ cả AI, collider tấn công, projectile, spawn, thứ tự tick và luật hoạt động ngoài camera. Body collision của Player là một scope gameplay riêng.

Technical PASS. Typecheck, build, 429 test, Chrome mở bản mới qua Wi-Fi. Đối chiếu trước/sau bốn lần mỗi bản bằng cùng tuyến input seed 808/42. Hash event, state và reward khớp; p95 simulation **3,70 → 1,29 ms**. Renderer tính camera bounds một lần, giữ vùng cull cue và chỉ yêu cầu sort khi depth đổi. Hiệu năng thiết bị thật còn chờ đo. [Chi tiết và benchmark](../../dungeon-redesign/evidence/DR-P2-PERFORMANCE/README.md).
