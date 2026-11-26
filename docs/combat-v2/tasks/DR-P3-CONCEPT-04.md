# DR-P3-CONCEPT-04 — Duyệt bố cục desktop và panel DR-P3

Status: ACCEPTED — USER VISUAL APPROVAL
Kind: DESIGN
Revision: 1
Owner approval: “duyệt” · 2026-11-20 · DR-P3-DESKTOP-PANEL-T01 rev1, phản hồi trực tiếp trong hội thoại hiện tại.
Last updated: 2026-11-20
Related phase: DR-P3 · CONCEPT-03 rev4
Source request: Bước repair DR-P3 theo `$dungeon-planning next` ngày 2026-11-20, findings P3-AUDIT-01/02.

## Phạm vi duyệt

Ảnh ghép rev3 đặt HUD trên renderer world P1 rev2, seed 808. Hồ sơ này gom đúng ảnh bố cục desktop và phần foreground của panel dùng cho CODE-09. Vùng combat mobile lấy rev4, kể cả phía sau lớp mờ trong ảnh panel rev3. Dấu ngắm minh họa, số HP/tiến độ/offer trên ảnh là dữ liệu mẫu. Hình học đòn, công thức, transaction và input đi theo Actions, Rewards và delta HUD riêng. [Bối cảnh rev3](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/README.md) · [Mobile rev4 đã duyệt](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/manifest-v4.json) · [Delta HUD](../../dungeon-redesign/planning/specs/DR-P3_HUD_INPUT_DELTA.md).

| Phần | Điểm cần đối chiếu | Ảnh đề xuất rev1 |
| --- | --- | --- |
| Desktop playing và pending | HP ở góc trái đọc được trong một cái liếc. Độ sâu/cửa Boss và tiện ích đủ thấy. Ở dưới có chỉ dẫn WASD và LMB/Space/Q/E/F; đích Hủy chỉ hiện khi ngắm. Nút thưởng hiện theo pending | [HUD 1440 vi](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-hud-v3.png) · [Ngắm/hủy 1440 en](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-aim-en-v3.png) · [Cửa mở](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-gate-v3.png) |
| Draft | Header tranh, hai tab, lựa chọn và nút nhận riêng. Thấy ngay lợi ích/tradeoff. Ở 320 đọc từng lựa chọn theo hàng, ngang có inset dùng hàng ngang | [320 vi](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/M320-draft-v3.png) · [844 en](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/L844safe-draft-en-v3.png) |
| Build | Ô Chính/Phụ 1/Phụ 2 với 3/2/2 socket, túi đếm copy, cuộn được, lỗi/thiếu mảnh gần hành động tương ứng. Dòng mô tả, số dư và giá trị lấy từ state | [320 en đang cuộn](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/M320-build-scroll-en-v3.png) · [844 en đang cuộn](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/L844safe-build-scroll-en-v3.png) · [Từ chối 1440 en](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-reject-en-v3.png) · [Phân giải 390 vi](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/M390-salvage-v3.png) |
| Pause và bản đồ | Pause có Tiếp tục và vi/en. Bản đồ có vùng đã khám phá, độ sâu và trạng thái cửa/thưởng | [Pause 320 vi](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/M320-pause-v3.png) · [Bản đồ 390 vi](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/M390-map-v3.png) |

Giữ thứ bậc HP, nút tiện ích/phím tắt, khả năng đọc lựa chọn và cấu trúc panel trong các ảnh trên. Kích thước chính xác của HTML, wrap chữ theo locale, scroll/focus và padding theo inset có thể thích ứng trong CODE-09 theo delta HUD. Các trường hợp pool 1/2, click-through, slot thiếu tài nguyên và state thật có tiêu chí riêng trong Rewards và VERIFY-01.

Ảnh đối chiếu gồm [P1 dọc với pending](../../dungeon-redesign/evidence/DR-P1-REV2-REVIEW/M320-pending-en.png), [P1 desktop](../../dungeon-redesign/evidence/DR-P1-REV2-REVIEW/D1440-engaged.png), [cặp cùng frame P1/ghép desktop](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-compare-v3.png), [crowd](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/L844-crowd-v3.png), [grayscale desktop](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/D1440-gray-v3.png) và [12 ảnh góc](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/images/corners-v3.png). Ba game và giới hạn áp dụng đã ghi trong tài liệu rev3. [Trace ảnh ghép rev3](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/capture-v3.json).

## Nguồn bàn giao cho CODE-09

| Thành phần | Owner và nguồn |
| --- | --- |
| Icon skill/support và Dash, Bình, Auto | ART-02 xuất theo DR-P3-GLYPH-T01 rev1. Reuse glyph Q7B đúng các mục đã chỉ định. [Glyph](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json) |
| Chân dung cạnh HP, tranh header và mặt ấn vỡ trên HUD | ART-03 giao nguồn production riêng, bản export và manifest. Hai nguồn ImageGen rev3 là ảnh tham chiếu của concept. Vệt Auto/màu vai trò được CODE-09 thể hiện bằng state, không bake vào mặt ấn. [Prompt và provenance rev3](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev3/art/PROMPTS.md) · [ART-03](../../dungeon-redesign/planning/tickets/DR-P3-ART-03.md) |
| Frame, typography, vị trí, hitbox và trạng thái | CODE-09 dùng HTML/CSS, khung/inset Q7B ở chỗ phù hợp và icon gốc có provenance. Bản đồ, gate, HP, CD/charge, offers và giá ghi từ state P1/K-A của fixture theo hợp đồng. [Nguồn UI Q7B](../../q7b/runtime-assets.json) · [CODE-09](../../dungeon-redesign/planning/tickets/DR-P3-CODE-09.md) |

## Quyết định visual

Người dùng xác nhận **“duyệt”** ngày 2026-11-20 cho **DR-P3-DESKTOP-PANEL-T01 rev1**. Phạm vi gồm bố cục HUD desktop và foreground của panel draft, build, pause, bản đồ trong bộ 11 ảnh, cùng hình thức header, chân dung HP và mặt ấn. Phạm vi mobile rev4 lấy từ approval riêng. [Target và approval](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1.json) · [Manifest lúc trình](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1-review.json).

Kỹ thuật lượt này kiểm ảnh nguồn, phạm vi và hashes. Bản render P3 chạy thật, tương tác combat/panel, device và playtest sẽ dùng kết quả CODE-09/VERIFY-01 sau lock.

**NEXT ACTION:** Chuẩn bị hồ sơ khóa spec DR-P3 ở lượt `$dungeon-planning next` sau.
