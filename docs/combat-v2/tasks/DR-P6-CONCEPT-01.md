# DR-P6-CONCEPT-01 — Concept & Mockup UI Settings, Pause, Tutorial & Sửa Badge 320px (`DR-P6-UI-T01` rev1)

Status: ACCEPTED
Kind: DESIGN
Revision: 1
Owner approval: ACCEPTED — USER VISUAL APPROVAL ("ok duyệt 01", 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P6; previous task: DR-P6-SPEC-01
Source request: Ticket [DR-P6-CONCEPT-01](../../dungeon-redesign/planning/tickets/DR-P6-CONCEPT-01.md) thuộc pha `DR-P6` (`spec-plan` trước lock).
Docs read: `docs/dungeon-redesign/planning/tickets/DR-P6-CONCEPT-01.md`, `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md`, `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/manifest.json`, `src/ui/dungeonP5.css`, `src/ui/dungeonP3.css`.

## 1. One change / Outcome
Before: Chưa có bản thiết kế trực quan và mockup đa kích thước cho Settings Panel (Menu & Pause, 8 điều khiển R10), Pause Overlay (kèm notice blur-pause & chặn click-through), Tutorial 3-nhóm Hint Banner + Skip (`touch` & `desktop`) và chưa khắc phục lỗi badge `MỞ` chạm chữ đầu tên Boss trên hàng D1 ở độ rộng `320px` từ `DR-P5-VERIFY-01`.
After: Hoàn tất gói target `DR-P6-UI-T01` rev1 gồm đối chiếu 3 game tương tự (*Hades / Hades II*, *Vampire Survivors*, *Brotato*), trang mockup tương tác [mockup.html](../../dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/mockup.html), **11 ảnh PNG** chụp qua Chrome headless trên `320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000` (`vi`/`en` + thang xám), và kiểm tra DOM tự động (`overflowX = false`, 100% nút/slider `≥ 44×44 CSS px`, `0` giao cắt HUD/Player/CUE, badge `MỞ` hở `8.1 px` ở `320 px`).
Why: Trình người dùng duyệt thiết kế trực quan `DR-P6-UI-T01` rev1 để đóng gap `G-P6-03` trước khi khóa `DR-P6_LOCK.json` và triển khai production ở `DR-P6-CODE-02`.
Scope IN: `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/*`, `docs/combat-v2/tasks/DR-P6-CONCEPT-01.md`, cập nhật `docs/dungeon-redesign/planning/tickets/DR-P6-CONCEPT-01.md`.
Scope OUT: Không sửa `DR-P6_EXPERIENCE.md`, `PROGRESS.json`, `HANDOFF.md`, `SPEC_LOCK.md` hay bất kỳ file `src/` nào; không tự gán user visual approval.
Dependency: `DR-P6-SPEC-01` (DONE).

## 2. Design choices — CHƯA tự khóa
Baseline fallback: [dungeonP5.css](../../../src/ui/dungeonP5.css) (sheet tối `#201922`, viền vàng đồng `#937346`/`#d7a663`, nút chính `#81333c`, mint `#9dffe2`, amber `#ffe599`, coral `#ff8578`), [dungeonP3.css](../../../src/ui/dungeonP3.css) (HUD combat 4 góc, joystick & action arc) và [ART_BIBLE.md](../../../ART_BIBLE.md).
Proposed change:
- **Settings Panel** dùng chung cho Menu và Pause (hiển thị badge ngữ cảnh rõ ràng), 8 điều khiển R10 theo lưới 1 cột (`320`/`390`) và 2 cột (`844×390`, `1440`), thêm cặp nút bước `−`/`+` `44×44 CSS px` hai bên slider để chạm chính xác trên `320 px`.
- **Pause Overlay** chặn toàn bộ click-through (`data-input-block`), làm nổi bật banner lý do auto-pause khi mất focus (`p6PauseBlurNotice`), nút `Tiếp tục` chính và cảnh báo giữ tiến độ khi rời về Menu.
- **Tutorial Hint Banner** đặt tại lane trên dưới top-HUD (`top: 112px` portrait hẹp, `top: 64px` thu gọn landscape `844×390`, `top: 66px` tablet/desktop), có thanh tiến độ `1/3 · 2/3 · 3/3` và nút `Bỏ qua / Skip` `≥ 44×44 CSS px`, chừa trống hoàn toàn Player trung tâm, cue telegraph và 4 góc HUD.
- **Tree 320px Fix:** tăng `padding-top: 14px` cho `.p5-tree-node` và đặt `.p5-n-state` tại `top: -8px` để tạo khoảng hở `8.1 px` giữa `MỞ` và chữ đầu tên Boss trên hàng 3 node ở `320 px`.
Keep: Hệ màu, font, kích thước chạm `≥ 44 CSS px`, i18n `vi`/`en` từ `K-U §3.4` và luật audio mix `K-U §2`.
Supersedes: NONE.
Unknown/TBD: Chờ người dùng duyệt visual target `DR-P6-UI-T01` rev1 (`G-P6-03`).
Platform/context: `320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000`; song ngữ `vi`/`en`; thang xám (`grayscale(1)`).

## 3. Reference bindings
Baseline ref: [dungeonP5.css](../../../src/ui/dungeonP5.css) + [dungeonP3.css](../../../src/ui/dungeonP3.css) + [ART_BIBLE.md](../../../ART_BIBLE.md).
Concept refs: `DR-P6-UI-T01` rev1 tại [README.md](../../dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md).
Target ref: NONE (đang chờ user duyệt `DR-P6-UI-T01` rev1).
Reference manifest: [manifest.json](../../dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/manifest.json).
Must match: Đủ 8 điều khiển R10 trong Settings, Pause notice blur-pause + chống click-through, Tutorial lane trên không che Player/HUD/CUE + `Skip ≥ 44 CSS px`, badge `MỞ` hở khỏi tên Boss tại `320 px`, không tràn ngang ở 5 kích thước, mọi control `≥ 44×44 CSS px`.
Flexible: Chi tiết animation mở/đóng sheet và tối ưu CSS production cụ thể khi triển khai `DR-P6-CODE-02`.
Must not infer: Không suy luận logic state machine Tutorial/Audio hay thông số balance từ mockup tĩnh; mọi hành vi runtime theo [K-U rev2 §2–3](../../dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md).
Source/rights: 3 game đối chiếu (*Hades / Hades II*, *Vampire Survivors*, *Brotato*) chỉ dùng phân tích nguyên lý bố cục; mockup HTML/CSS và 11 PNG là tài sản gốc cho CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: Đối chiếu 3 game tương tự (*Hades / Hades II*, *Vampire Survivors*, *Brotato*) ghi rõ nguồn, quan sát, điểm vận dụng và giới hạn áp dụng.
- [x] AC2: Đủ 11 ảnh mockup chụp thật trên `320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000`, đủ `vi`/`en` và thang xám cho Settings, Pause, Tutorial Banner và Tree 320px fix.
- [x] AC3: Kiểm tra DOM tự động qua Chrome headless: `0/11` lỗi tràn ngang (`overflowX = false`), `0/11` control dưới `44×44 CSS px`, `0` giao cắt Player/HUD/CUE trên Tutorial, khoảng hở badge `MỞ` đạt `8.1 px` tại `320 px`.
- [ ] AC4: Đạt `USER VISUAL APPROVAL` cho `DR-P6-UI-T01` rev1 trước khi khóa `DR-P6_LOCK.json`.
Evidence plan: [README.md](../../dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md), [manifest.json](../../dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/manifest.json), [mockup.html](../../dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/mockup.html) và 11 PNG trong cùng thư mục `rev1/`.
Non-goals: Chưa kiểm runtime interaction thật trên thiết bị vật lý (Android/iOS Safari) — kiểm ở `VERIFY-01` & User Playtest sau `CODE-02`.

## 5. Approval gate
Approval status: AWAITING USER VISUAL APPROVAL
Approved scope: NONE
Approved spec revision: `DR-P6_EXPERIENCE.md` rev2 (§2–3 đã chốt ở `DR-P6-SPEC-01`; §4 trình duyệt qua `DR-P6-UI-T01` rev1)
Approved refs: NONE (đang trình `DR-P6-UI-T01` rev1)
Approval quote/date/source: NONE
STOP if: Chưa có user visual approval cho `DR-P6-UI-T01` rev1 → không cập nhật `APPROVAL_R1.json`, không khóa `DR-P6_LOCK.json` và không mở `DR-P6-CODE-02`.

## 6. Implementation (chỉ điền sau approval phù hợp)
Prompt ID: DR-P6-CONCEPT-01
Changed files: `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/mockup.html`, `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md`, `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/manifest.json`, 11 PNG trong `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/`, `docs/combat-v2/tasks/DR-P6-CONCEPT-01.md`, `docs/dungeon-redesign/planning/tickets/DR-P6-CONCEPT-01.md`.
Implementation commit: NONE
Build/typecheck/focused tests: NOT APPLICABLE (chỉ tạo concept artifacts và tài liệu, không sửa `src/` hoặc `tests/`).
Scope audit: PASS
Preview app scenario / baseline SHA / candidate SHA: N/A (mockup tĩnh `mockup.html`).
Runtime evidence: NONE
Compliance AC1..AC4: AC1–AC3 PASS; AC4 AWAITING USER VISUAL APPROVAL.

## 7. Review and handoff
Technical: PASS (11/11 ảnh PNG chụp qua Chrome headless, `overflowX = false`, 100% control `≥ 44×44 CSS px`, `0` giao cắt HUD/Player/CUE, khoảng hở badge `MỞ` = `8.1 px` tại `320 px`, SHA-256 `manifest.json` khớp 100%).
Visual review: AWAITING USER VISUAL APPROVAL
User playtest: NOT APPLICABLE
Known gaps: Chờ người dùng duyệt visual `DR-P6-UI-T01` rev1 (`G-P6-03`) và hoàn tất `DR-P6-SPEC-02` (`G-P6-04`, `G-P6-05`) trước khi khóa `DR-P6_LOCK.json`.
Final status: NEEDS_REVIEW
NEXT ACTION (exactly one): Trình gói `DR-P6-UI-T01` rev1 để người dùng xem và duyệt visual (chưa cấp approval tự động).
