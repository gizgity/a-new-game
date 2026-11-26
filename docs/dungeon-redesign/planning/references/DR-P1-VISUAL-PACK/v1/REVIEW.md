# Review gói hình P1 — ENV + MINIMAP

Revision1 · 2026-11-17 · **READY FOR USER DESIGN/VISUAL REVIEW**. Chỉ concept/target proposal; chưa P1lock/production hoặc world playtest. User đã duyệt hướng ENV V1 để gen; hình mới trong package này cần review như user đã hẹn sau khi bật máy.

Mở [gallery](index.html), dùng **PNG1:1** và click ảnh native. Không cần xem hết matrix; ưu tiên:

1. **Ba kiến trúc:** V1/C01 seed200, V2/C08 seed904, V3/C00 seed808 ở390/1440. Chốt long slab / radial broken arcs / offset trapezoids trong cùngbiome. Player/threat nổi hơnfloor/wall; mảng khắc là flatdecor, không đọc nhầm platform/hazard.
2. **Wall/corner/gate:** xem3sheets vàguide overlays,16gateviews; xem locked/open/engaged/cleared trên G2gate. Open/cleared phải nhìn thông lối, locked/engaged khác shape. Foreground opaque→cut và4corners: Player/cue rõ, wall face/cap có chiều sâu, không đổi camera/actor scale.
3. **Crowd150 và actual M01rosters:** color→gray M320/M390/D1440. Quan sát Player/cue, nền có quá sáng/ồn hay wallche khuất khó chịu; không yêu cầu mọi enemy luônvisible xuyênwall.
4. **Minimap:** unknown/partial/eligible-undiscovered không lộ Boss; locked/open/engaged/cleared khác shape. Xem native112px và320/844/desktop vi/en: đường/player/gate đọc được, legend không đè canvas. Pause/reload ở đây là stateconcept, không phải chức năng đã chạy.

Gallery có baseline renderer thật + wall overlay giữ floor/actors/HUD cũ; bộ fullENV/C2 là static G2composite riêng. Không gameplay link hoặc runtime A/B. Technical/static checks, user visual approval và runtime/playtest là3kết quả riêng. Không yêu cầu bạn kiểm FPS/input/device trong lượt design review này.

**Phạm vi có thể duyệt:** `DR-ENV-T01-PACK-V1` cùng ENV_CONTRACTrev1 và `DR-MINIMAP-T01-PACK-V1` cùng MINIMAP_CONTRACTrev1. Giữ CAMERA-T01 V7 approval; không cần duyệt lại camera. Approval này không tự khóa P1 hoặc cho integration.

Gợi ý phản hồi sau review: **“Duyệt ENV + MINIMAP PACK V1 — chỉ design/visual”**; hoặc **“Sửa [ENV/Minimap] — [variant/case/state/layout] — [điểm muốn đổi]”**. Đây là mẫu phản hồi, không approval thật.
