# DR-P5-CONCEPT-01 — Concept & Mockup UI Cây hành trình, Unlock và Kết quả (`DR-P5-UI-T01` rev1)

Status: ACCEPTED
Kind: DESIGN
Revision: 1
Owner approval: USER VISUAL APPROVAL ("ok, duyệt", 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P5; previous task: DR-P5-SPEC-02
Source request: `/dungeon-planning next` (2026-11-28), theo `next.mjs` chọn `execute_task DR-P5-CONCEPT-01`.
Docs read: `AGENTS.md`, `HANDOFF.md`, `ART_BIBLE.md`, `docs/dungeon-redesign/planning/WORKFLOW.md`, `docs/dungeon-redesign/planning/SPEC_LOCK.md`, `docs/dungeon-redesign/planning/DR-P5_PLAN.md`, `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `docs/dungeon-redesign/planning/tickets/DR-P5-CONCEPT-01.md`, `src/ui/dungeonP3.css`.

## 1. One change / Outcome
Before: DR-P5 chưa có target visual/layout cho 5 màn hình ngoài trận (Tree 9 nấc + Preview mod/`+0`, Menu + Ascension 0–4 + Continue, Unlock 9 mục, Victory/Defeat Summary, Storage Retry/Corrupt Reset); gap `G-P5-04` còn mở.
After: Hoàn tất gói concept `DR-P5-UI-T01` rev1 gồm đối chiếu 3 game tương tự, bản mockup HTML/CSS tương tác, 17 ảnh chụp đa viewport (320/390/844/1440, `vi`/`en`, thang xám) và báo cáo đo DOM tự động (0 tràn ngang, 100% nút ≥44 CSS px, không thêm 22 icon mod).
Why: Chốt thiết kế layout rõ ràng trên cả mobile-first và desktop-equivalent trước khi khóa `DR-P5_LOCK.json` và triển khai `DR-P5-CODE-03`.
Scope IN: `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/*`, `docs/combat-v2/tasks/DR-P5-CONCEPT-01.md`, cập nhật ticket/PROGRESS/HANDOFF.
Scope OUT: Không sửa `src/`, không viết CSS/DOM production, không sửa HUD P2/P3, không sửa `DR-P5_EXPEDITION.md` (hash đang pin ở SPEC-01/02), không tự duyệt visual.
Dependency: `DR-P5-SPEC-01` (DONE), `DR-P5-SPEC-02` (DONE).

## 2. Design choices — CHƯA tự khóa
Baseline fallback: [dungeonP3.css](../../../src/ui/dungeonP3.css) (sheet tối `#201922`, viền vàng đồng `#937346`/`#d7a663`, nút chính `#81333c`) và [ART_BIBLE.md](../../../ART_BIBLE.md) (mint `#9dffe2`, coral `#ff8578`, amber `#ffe599`).
Proposed change: Bố cục responsive 1 cột (320/390) và 2 cột Tree+Preview (844/1440), mã hóa trạng thái node bằng hình dạng/viền/nhãn chữ thay vì chỉ màu, nhãn modifier thuần typography (`BUFF`/`DEBUFF`/`CAP +0`) không dùng 22 icon trang trí.
Keep: Toàn bộ hệ màu, tỷ lệ nút ≥44 CSS px, i18n `vi`/`en` và ràng buộc R04/R05/R10/R11.
Supersedes: NONE.
Unknown/TBD: Chờ người dùng duyệt visual/layout cho `DR-P5-UI-T01` rev1 để đóng `G-P5-04`.
Platform/context: Mobile portrait 320×640 & 390×844, mobile landscape 844×390, desktop 1440×900; cả `vi` và `en`; kiểm thang xám.

## 3. Reference bindings
Baseline ref: `src/ui/dungeonP3.css` + `ART_BIBLE.md`.
Concept refs: `DR-P5-UI-T01` rev1 tại [README.md](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md).
Target ref: NONE (chờ user approval cho `DR-P5-UI-T01` rev1).
Reference manifest: [manifest.json](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/manifest.json).
Must match: Thứ bậc 5 màn hình, hiển thị tách biệt mod mới vs tổng tích lũy, cảnh báo `+0`, không 22 icon mod, mọi nút chính ≥44 CSS px, không tràn ngang ở 320/390/844/1440.
Flexible: Animation chuyển màn, chi tiết scroll container và CSS implementation cụ thể ở `CODE-03`.
Must not infer: Không suy công thức balance, RNG seed hay persistence từ mockup tĩnh; logic đọc từ K-X rev3.
Source/rights: 3 game đối chiếu (Slay the Spire, Last Epoch, Hades) chỉ dùng phân tích nguyên lý; mockup HTML/CSS và 17 PNG là tài sản gốc cho CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: Đối chiếu 3 game tương tự (Slay the Spire, Last Epoch Monolith, Hades Mirror/Pact) ghi rõ nguồn, quan sát, vận dụng và giới hạn.
- [x] AC2: Đủ 17 ảnh mockup 320/390/844/1440 và thang xám cho Tree + Preview, Menu/Ascension, Unlock (5/9 & 9/9), Summary Victory/Defeat và Storage/Corrupt dialog.
- [x] AC3: Đo DOM tự động trong Chrome headless: `0/17` lỗi tràn ngang, `0/17` nút dưới 44 CSS px, hỗ trợ `vi`/`en`, không thêm 22 icon mod.
- [x] AC4: Đạt `USER VISUAL APPROVAL` cho `DR-P5-UI-T01` rev1 trước khi khóa DR-P5.
Evidence plan: [README.md](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md), [manifest.json](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/manifest.json), [APPROVAL_R1.json](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/APPROVAL_R1.json), [capture-v1.json](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/capture-v1.json), [mockup.html](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/mockup.html) và 17 PNG trong `images/`.
Non-goals: Chưa kiểm runtime DOM/storage thật hoặc thiết bị Safari/iOS thật.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION (VISUAL TARGET ACCEPTED — chờ khóa DR-P5_LOCK.json)
Approved scope: Target `DR-P5-UI-T01` rev1 (5 màn hình ngoài trận DR-P5 trên 320/390/844/1440 vi/en, không 22 icon mod).
Approved spec revision: K-X rev3 (chờ lock cùng DR-P5-SPEC-03)
Approved refs: `DR-P5-UI-T01` rev1 (`APPROVAL_R1.json`)
Approval quote/date/source: `"ok, duyệt"` · `2026-11-28` · hội thoại duyệt trực tiếp gói `DR-P5-UI-T01` rev1.
STOP if: Chưa có user approval cho `DR-P5-UI-T01` → không mở `DR-P5_LOCK.json` hoặc `DR-P5-CODE-03`.

## 6. Implementation (chỉ điền sau approval phù hợp)
Prompt ID: NONE (DESIGN-only)
Changed files: `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/*`, `docs/combat-v2/tasks/DR-P5-CONCEPT-01.md`, `docs/dungeon-redesign/planning/tickets/DR-P5-CONCEPT-01.md`, `docs/dungeon-redesign/planning/PROGRESS.json`, `HANDOFF.md`.
Implementation commit: NONE
Build/typecheck/focused tests: NOT APPLICABLE (không sửa `src/` hoặc `tests/`).
Scope audit: PASS (chỉ tạo concept artifacts và cập nhật ledger).
Preview app scenario / baseline SHA / candidate SHA: N/A (mockup tĩnh `mockup.html`).
Runtime evidence: NONE (chuyển sang `CODE-03`/`VERIFY-01`).
Compliance AC1..AC4: AC1–AC4 PASS.

## 7. Review and handoff
Technical: PASS (17/17 ảnh chụp Chrome headless, 0 overflowX, 0 nút <44 CSS px, đối chiếu ảnh trực tiếp đã sửa lỗi ribbon đè nội dung và font dấu tiếng Việt).
Visual review: APPROVED (`"ok, duyệt"`, 2026-11-28)
User playtest: NOT APPLICABLE
Known gaps: Chưa đồng bộ bảng §7 K-X (cập nhật cùng `DR-P5-SPEC-03` trước audit/lock).
Final status: ACCEPTED
NEXT ACTION (exactly one): Gọi `/dungeon-planning next` để thực hiện `DR-P5-SPEC-03` (công thức Lực chiến ẩn & cân bằng quy mô Quái/Boss late-game theo yêu cầu người dùng 2026-11-28).
