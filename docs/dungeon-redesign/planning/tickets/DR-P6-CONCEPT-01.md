# DR-P6-CONCEPT-01 — Concept & Mockup UI Settings, Pause, Tutorial & Sửa Badge 320px

Parent milestone: DR-P6
Kind: CONCEPT
Status: ACCEPTED
Revision: 1
dependsOn: DR-P6-SPEC-01
Session assignment: NONE
Source: [R10](../../REVIEW_V1.md#r10), [R11](../../REVIEW_V1.md#r11), [R12](../../REVIEW_V1.md#r12), [AGENTS.md §Artwork và visual gate](../../../../AGENTS.md), [K-U §4](../specs/DR-P6_EXPERIENCE.md), [DR-P5-VERIFY-01](../../evidence/DR-P5-VERIFY-01/README.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P6-CONCEPT-01](../../../combat-v2/tasks/DR-P6-CONCEPT-01.md)

## Intent và scope

- **Vấn đề / before:** Menu & Pause của dungeon rework hiện chưa có giao diện chỉnh âm lượng (`Master/Music/SFX`), `Mute All`, `Reduce Camera Shake` và nút xem lại/bỏ qua hướng dẫn; chưa có bố cục Pause Overlay hoàn chỉnh cho luồng quay lại tab (`Continue` fresh-press); chưa có banner Tutorial 3 nhóm hint không che Player/telegraph; và tại độ rộng `320px` trên cây 9 nấc (hàng 3 node), badge góc `MỞ` đang chạm sát chữ đầu tên Boss ([DR-P5-VERIFY-01](../../evidence/DR-P5-VERIFY-01/README.md)).
- **Outcome / after:** Có gói target `DR-P6-UI-T01` đầy đủ nghiên cứu ≥3 game tương tự, mockup HTML/PNG thực tế trên 5 kích thước (`320×640`, `390×844`, `844×390`, `768×1024`, `1440×1000`) cho cả `vi`/`en` và thang xám, nút chạm `≥ 44 CSS px`, không che Player/4 góc/telegraph, khắc phục dứt điểm badge `MỞ` ở `320px`, và trình người dùng duyệt trước khi khóa `DR-P6_LOCK.json`.
- **IN:** nghiên cứu ≥3 game tương tự về Settings/Pause overlay và non-intrusive Tutorial banner trên mobile/desktop ARPG; mockup cho Settings Panel (Menu & Pause), Pause Overlay (kèm trạng thái resume sau blur), Tutorial 3-nhóm Hint Banner + Skip, và bản sửa layout node 3 cột `320px` trên Tree; kiểm `vi`/`en`, thang xám và touch target `≥ 44 CSS px`.
- **OUT:** chưa viết CSS/DOM production (`DR-P6-CODE-02`), không thiết kế lại Tree 9 nấc / Unlock / Summary vốn đã được duyệt ở `DR-P5-UI-T01` (chỉ sửa phần badge `MỞ` 320px), không thêm 22 icon mod trang trí hay cosmetic.

## Dependencies và thứ tự

- **Spec dependencies:** `DR-P6-SPEC-01` (danh sách control Settings, nội dung 3 nhóm hint Tutorial, flow Pause/Continue).
- **Artifact/task dependencies:** `DR-P6-SPEC-01`.
- **Input artifacts:** `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md` (đồng bộ ngôn ngữ thiết kế), `src/ui/dungeonP3.css`, `src/ui/dungeonP5.css`, `docs/dungeon-redesign/evidence/DR-P5-VERIFY-01/p5-tree-preview-320.png`.
- **Output artifacts dự kiến:** `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md`, `mockup.html`, bộ ảnh PNG trong `images/`, `manifest.json`, `APPROVAL_R1.json` (khi user duyệt `DR-P6-UI-T01`), card A-H2 `docs/combat-v2/tasks/DR-P6-CONCEPT-01.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P6_LOCK.json`, `DR-P6-CODE-02`, `DR-P6-VERIFY-01`.

## Việc cần làm cụ thể

1. Nghiên cứu ít nhất **3 game tương tự** (ví dụ: *Hades / Hades II*, *Path of Exile / Path of Exile 2*, *Vampire Survivors / Brotato* trên mobile & desktop) về cách bố trí Settings audio/shake trong Pause, Tutorial hint ngắn không che nhân vật ở 2 ngữ cảnh touch & keyboard–mouse; lưu rõ nguồn, phiên bản/mốc quan sát, điểm vận dụng và giới hạn áp dụng.
2. Dựng `mockup.html` và chụp PNG thực tế ở `320×640`, `390×844`, `844×390`, `768×1024`, `1440×1000` (cả `vi`, `en` và lọc thang xám) cho:
   - Settings Panel (trên nền Menu và trong Pause Overlay);
   - Pause Overlay (Continue fresh-press, Settings, trạng thái build/map hiện tại);
   - Tutorial 3-nhóm Hint Banner + nút Skip ở lane an toàn không che Player/4 góc HUD/cues;
   - Hàng 3 node của Tree ở `320px` đã sửa badge `MỞ` tách rõ khỏi tên Boss (`Void`/`Seal`).
3. Kiểm tra tự động toàn bộ nút/slider chạm `≥ 44 CSS px`, `overflowX === false`, độ tương phản ở thang xám và độ dài chuỗi `vi`/`en`.
4. Dừng trình gói review để người dùng duyệt target `DR-P6-UI-T01` (không tự cấp visual approval).

## Visual/audio/UI bindings

- **Baseline / Target ID:** kế thừa palette/typography `DR-P5-UI-T01` (`APPROVAL_R1.json`) và `src/ui/dungeonP3.css`; xuất target mới `DR-P6-UI-T01`.
- **Must match / flexible:** giữ đồng bộ bảng màu Fractured Geometry (nền đá tối, viền jade/amber, chữ ngà rõ nét); vị trí Tutorial banner phải bảo đảm vùng trung tâm Player và 4 góc HUD thông thoáng trên cả portrait và landscape.
- **UI vi/en:** text dùng đúng thuật ngữ đã chuẩn hóa ở `src/i18n.ts`, chừa biên cho chuỗi tiếng Anh/Việt dài hơn.

## Acceptance và evidence

- [x] AC1: Có đối chiếu ≥3 game tương tự ghi rõ nguồn, quan sát, điểm vận dụng và giới hạn áp dụng.
- [x] AC2: Có ảnh mockup chụp thật đủ 5 kích thước (`320/390/844/768×1024/1440`), đủ cả `vi`/`en` và thang xám cho Settings, Pause, Tutorial Banner và fix badge `MỞ` `320px`.
- [x] AC3: 100% phần tử tương tác đạt `≥ 44 CSS px`, không tràn ngang, không che Player/4 góc/telegraph.
- [x] AC4: Đạt **USER VISUAL APPROVAL** cho `DR-P6-UI-T01` (`"ok duyệt 01"`, 2026-11-28, [APPROVAL_R1.json](../references/DR-P6-CONCEPT-01/rev1/APPROVAL_R1.json)) trước khi khóa `DR-P6_LOCK.json` rev1.
- **Verify plan:** render `mockup.html` qua HeadlessChrome kiểm bounding box `≥ 44 CSS px`, `overflowX`, grayscale contrast và trình user review ảnh.
- **Evidence cần có:** [README.md](../references/DR-P6-CONCEPT-01/rev1/README.md), [mockup.html](../references/DR-P6-CONCEPT-01/rev1/mockup.html), 11 ảnh PNG trong `rev1/`, [manifest.json](../references/DR-P6-CONCEPT-01/rev1/manifest.json), `APPROVAL_R1.json` (sau user approval).
- **Coverage chưa kiểm / giới hạn:** runtime interaction thật trên thiết bị vật lý chỉ kiểm sau `DR-P6-CODE-02` và user playtest.

## Readiness và approval

- **Blocking TBD:** `G-P6-03` (cần user visual approval cho `DR-P6-UI-T01` rev1).
- **Spec ready audit:** `K-U §2–3` ĐÃ CHỐT (`DR-P6-SPEC-01`); `§4` trình duyệt qua `DR-P6-UI-T01` rev1.
- **Milestone lock status:** NOT_LOCKED.
- **Execution authorized:** CONCEPT DONE · AWAITING USER VISUAL APPROVAL (chưa mở `DR-P6-CODE-02`).
- **STOP nếu:** chưa có user visual approval cho `DR-P6-UI-T01` rev1.

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence: [README.md](../references/DR-P6-CONCEPT-01/rev1/README.md), [manifest.json](../references/DR-P6-CONCEPT-01/rev1/manifest.json), [mockup.html](../references/DR-P6-CONCEPT-01/rev1/mockup.html), 11 PNG trong `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/`, card A-H2 [DR-P6-CONCEPT-01](../../../combat-v2/tasks/DR-P6-CONCEPT-01.md) (commit: NONE).
- Technical / visual / user playtest: **Technical PASS** (`11/11` PNG chụp qua Chrome headless, `0` `overflowX`, `0` control `< 44×44 CSS px`, `0` giao cắt HUD/Player/CUE trên Tutorial, khoảng hở badge `MỞ` = `8.1 px` tại `320 px`, SHA-256 `manifest.json` khớp 100%); **Visual: AWAITING USER VISUAL APPROVAL**; **User playtest: NOT APPLICABLE**.
- NEXT ACTION: Trình gói `DR-P6-UI-T01` rev1 để người dùng xem và duyệt visual trước khi chốt `APPROVAL_R1.json` và khóa `DR-P6_LOCK.json`.
