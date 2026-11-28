# DR-P5-CONCEPT-01 — Concept & Mockup UI Cây hành trình, Unlock và Kết quả

Parent milestone: DR-P5
Kind: CONCEPT
Status: ACCEPTED
Revision: 1
Session assignment: /dungeon-planning next (2026-11-28)
Source: [R10](../../REVIEW_V1.md#r10), [R11](../../REVIEW_V1.md#r11), [R12](../../REVIEW_V1.md#r12), [AGENTS.md §Artwork và visual gate](../../../../AGENTS.md), [K-X rev3 §6](../specs/DR-P5_EXPEDITION.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P5-CONCEPT-01](../../../combat-v2/tasks/DR-P5-CONCEPT-01.md)

## Intent và scope
- **Vấn đề / before:** Chưa có thiết kế bố cục được duyệt cho các màn hình ngoài trận của dungeon rework (Menu + Unlock + Ascension, Cây 9 nấc + Node Preview + Tổng mod/delta `+0`, Victory/Defeat Summary và hộp thoại lỗi Storage/Corrupt).
- **Outcome / after:** Gói target `DR-P5-UI-T01` đầy đủ đối chiếu ≥3 game tương tự, mockup bố cục thực tế trên mobile (320/390 dọc, 844 ngang) và desktop (1440), kiểm tương phản/thang xám/touch target ≥44 CSS px, và được người dùng duyệt visual/layout trước khi khóa DR-P5.
- **IN:** nghiên cứu ≥3 game cùng bài toán (ví dụ Slay the Spire map/route, Hades/Brotato meta unlock & ascension, Last Epoch Monolith / PoE map mods); mockup UI cho 5 màn hình chính (Menu/Ascension, Unlock Catalog, Tree 9 nấc + Preview/Confirm, Result Summary, Storage/Corrupt Error); tuân thủ palette Fractured Geometry / P3 HUD hiện hành và luật không thêm 22 icon mod trang trí (R11).
- **OUT:** chưa viết CSS/DOM production (`CODE-03`), không sửa HUD trong trận P2/P3, không thiết kế tutorial/audio (P6).

## Dependencies và thứ tự
- **Spec dependencies:** `DR-P5-SPEC-01` (số node/tầng, nội dung preview mod và delta `+0`).
- **Artifact/task dependencies:** `DR-P5-SPEC-01`.
- **Output artifacts dự kiến:** gói `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md`, mockup PNG đa viewport, `manifest.json`, `APPROVAL_R1.json` (khi user duyệt), card A-H2 `docs/combat-v2/tasks/DR-P5-CONCEPT-01.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5_LOCK.json`, `DR-P5-CODE-03`, `DR-P5-VERIFY-01`.

## Việc cần làm cụ thể
1. Nghiên cứu ≥3 game tương tự về hiển thị cây đường đi, preview modifier tích lũy, bảng unlock/Ascension và bố cục mobile/desktop; ghi rõ nguồn, điểm vận dụng và giới hạn áp dụng.
2. Dựng mockup thực tế (đồng bộ phong cách tối/đá khắc/viền jade–amber của `dungeonP3.css`) cho 320/390 portrait, 844 landscape và 1440 desktop, phủ đủ: (a) Cây 9 nấc cuộn/nhìn tổng thể + trạng thái đã đi / có thể chọn / bị khóa sibling / final; (b) Panel preview node hiện rõ mod mới, tổng mod tích lũy, cảnh báo `+0` khi chạm cap và nút Xác nhận/Hủy; (c) Menu + chọn Ascension 0–4 + Continue; (d) Catalog Unlock 9 mục (365 điểm) + trạng thái full catalog giữ điểm dư; (e) Summary Victory/Defeat + hộp thoại Storage retry & Corrupt reset.
3. Kiểm tra touch target ≥44 CSS px, không tràn chữ `vi`/`en`, tương phản rõ ở thang xám và không dùng 22 icon mod trang trí.
4. Trình gói review để người dùng duyệt `DR-P5-UI-T01` (dừng `NEEDS_REVIEW`, không tự duyệt).

## Visual/audio/UI bindings
- **Target ID:** `DR-P5-UI-T01`.
- **Must match:** hệ màu/typography từ `src/ui/dungeonP3.css` và `ART_BIBLE.md`, độ đọc mobile 320/390 và desktop 1440, không thêm 22 icon mod.
- **UI vi/en:** trình bày bằng tiếng Việt có chỗ cho chuỗi dài hơn ở cả hai ngôn ngữ.

## Acceptance và evidence
- [x] AC1: Có đối chiếu ≥3 game tương tự ghi rõ nguồn, quan sát, vận dụng và giới hạn.
- [x] AC2: Có ảnh mockup đủ 320/390/844/1440 và thang xám cho Tree + Preview, Menu/Unlock và Summary/Error.
- [x] AC3: Mọi nút tương tác chính đạt ≥44 CSS px, không tràn/che chữ, không thêm 22 icon mod.
- [x] AC4: Đạt `USER VISUAL APPROVAL` cho `DR-P5-UI-T01` trước khi khóa DR-P5.

## Readiness và approval
- **Blocking TBD:** Đã đóng `G-P5-04` (`APPROVAL_R1.json`).
- **Milestone lock status:** NOT_LOCKED (đủ điều kiện đưa vào `DR-P5_LOCK.json` rev1).
- **Execution authorized:** YES (design-only theo `/dungeon-planning next`, 2026-11-28).

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: [README rev1](../references/DR-P5-CONCEPT-01/rev1/README.md) · [manifest.json](../references/DR-P5-CONCEPT-01/rev1/manifest.json) · [APPROVAL_R1.json](../references/DR-P5-CONCEPT-01/rev1/APPROVAL_R1.json) · [mockup.html](../references/DR-P5-CONCEPT-01/rev1/mockup.html) · [capture-v1.json](../references/DR-P5-CONCEPT-01/rev1/capture-v1.json) · 17 PNG trong `images/` · [Card A-H2](../../../combat-v2/tasks/DR-P5-CONCEPT-01.md). Chưa commit.
- Technical / visual / user playtest: Technical PASS · Visual: **APPROVED** (`"ok, duyệt"`, 2026-11-28) · Playtest: N/A.
- NEXT ACTION: Chuyển sang `DR-P5-SPEC-03` (tính Lực chiến ẩn & cân bằng quy mô Quái/Boss late-game).
