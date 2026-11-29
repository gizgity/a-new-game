# DR-P6-CODE-02 — Tutorial 3 Nhóm, Settings Panel, Pause/Blur Lifecycle & Sửa Badge 320px

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P6_LOCK.json` rev1 + `DR-P6-UI-T01` rev1 ACCEPTED `"ok duyệt 01"`, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P6; previous task: DR-P6-CODE-01
Source request: Triển khai ticket `DR-P6-CODE-02` sau khóa `DR-P6_LOCK.json` rev1.
Docs read: `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-01/README.md`, `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md`, `docs/dungeon-redesign/planning/tickets/DR-P6-CODE-02.md`, `src/game/dungeon/expeditionProfile.ts`, `src/i18n.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`, `src/ui/dungeonP5.css`, `src/playtest/dungeonExpeditionFixture.ts`, `src/game/dungeon/actionInput.ts`, `package.json`.

## 1. One change / Outcome
Before: Chưa có `dungeonTutorial.ts` cho 3 nhóm hint R10 + Skip; `DungeonSettings` thiếu `tutorialDismissed`; Menu chỉ hiện summary tĩnh và Pause thiếu Settings/ngữ cảnh trận/notice blur/Abandon; `blur`/`visibilitychange` chưa gắn cờ `pausedByBlur` + fresh-press `closingOverlayPending`; `320px` Tree node bị badge `MỞ` chạm chữ đầu tên Boss.
After: Hoàn thiện `src/game/dungeon/dungeonTutorial.ts`, mở rộng `DungeonSettings` (`tutorialDismissed?: boolean`) tương thích ngược profile cũ `schemaVersion: 1`, thêm đủ 32 key K-U §3.4 (`vi`/`en`) trong `src/i18n.ts`, dựng `src/ui/DungeonSettingsView.ts` dùng chung cho Menu (`DungeonExpeditionUi.ts`) và Pause (`DungeonP3Panel.ts`) theo đúng target `DR-P6-UI-T01` rev1, sửa khoảng đệm `.p5-tree-node` / `.p5-n-state` tại `320px`, nối Tutorial Banner + `window.blur`/`visibilitychange`/`resize`/fresh-press + live Settings (`shakeScale = reduceCameraShake ? 0 : 1`) + `Rời về Menu` trong `src/playtest/dungeonExpeditionFixture.ts`, và bổ sung unit tests `tests/dungeon-tutorial-settings.test.mjs`.
Why: Hoàn tất toàn bộ luồng trải nghiệm hướng dẫn 3 nhóm, tùy chỉnh Settings tức thì, an toàn mất focus/click-through và sửa lỗi hiển thị Tree `320px` theo K-U §3–4.
Scope IN: `src/game/dungeon/dungeonTutorial.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/actionInput.ts`, `src/i18n.ts`, `src/ui/dungeonP5.css`, `src/ui/DungeonSettingsView.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`, `src/ui/DungeonP3Hud.ts`, `src/playtest/dungeonActionFixture.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `package.json`, `tests/dungeon-expedition-profile.test.mjs`, `tests/dungeon-tutorial-settings.test.mjs`, evidence + card A-H2.
Scope OUT: Không sửa `PROGRESS.json`, `HANDOFF.md`, file lock, `src/game/Tutorial.ts` (Arena cũ), `src/main.ts`, save Arena cũ (`cursebreak.save.v1`/`pending.v2`), và không tối ưu crowd (`DR-P6-CODE-03`).
Dependency: `DR-P6_LOCK.json` rev1 (LOCKED), `DR-P6-UI-T01` rev1 (`USER VISUAL APPROVAL`).

## 2. Design choices
Baseline fallback: `DungeonExpeditionUi` menu tĩnh & `DungeonP3Panel` pause cũ.
Proposed change: Thực hiện đúng K-U rev4 §3–4, `DR-P6-UI-T01` rev1 và vectors `U-09..U-16`.
Keep: Toàn bộ luật gameplay K-W/K-A/K-E/K-B/K-X (không tạo arena tập riêng/NPC/quái giả/reward phụ; giữ quy tắc `abandonRun()` theo K-X và bảo toàn node đang đi khi rời về Menu giữa node).
Supersedes: Thay summary tĩnh trên Menu bằng nút mở Settings Modal đầy đủ 8 điều khiển R10 (giữ `toggle-locale` để không phá hồi quy `DR-P5`); nâng cấp màn Pause khi có `pauseConfig` của expedition.
Unknown/TBD: NONE.
Platform/context: Touch (`320×568`, `390×844`, `844×390`, `768×1024`) và Desktop (`1440×1000`, `1920×1080`), nút chạm `>= 44×44 CSS px`, chừa trống Player trung tâm & 4 góc HUD.

## 3. Reference bindings
Baseline ref: `src/ui/dungeonP5.css`, `src/ui/dungeonP3.css`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`, `src/playtest/dungeonExpeditionFixture.ts`.
Concept refs: `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/mockup.html`.
Target ref: `DR-P6-UI-T01` rev1 (`docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md`).
Reference manifest: `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/manifest.json`.
Must match: Bố cục Settings 8 điều khiển, Pause Overlay, Tutorial Banner 3 nhóm + Skip, sửa badge `MỞ` 320px, vector `U-09..U-16`, `vi`/`en` đầy đủ qua `t()`/`tf()`.
Flexible: Cấu trúc helper nội bộ trong `DungeonSettingsView.ts` và `dungeonExpeditionFixture.ts`.
Must not infer: Không tối ưu crowd (`CODE-03`), không sửa `src/main.ts` hay save Arena cũ.
Source/rights: Mã nguồn nội bộ CURSEBREAK và target `DR-P6-UI-T01` rev1 đã duyệt.

## 4. Acceptance — kiểm chứng được
- [x] AC1: `dungeonTutorial.ts` hoàn chỉnh 3 nhóm hint + Skip + `tutorialDismissed` (tương thích ngược profile P5 `schemaVersion: 1`), không tạo arena/NPC/reward giả.
- [x] AC2: Settings panel trong Menu & Pause chỉnh live được toàn bộ 7 trường R10 + replay tutorial, lưu bền vững vào `cursebreak.dungeon.profile.v1` và áp ngay vào Audio/`reduceCameraShake`/AutoMain/Locale.
- [x] AC3: `blur`/`visibilitychange` tự động pause, xóa held input; quay lại tab vẫn dừng ở Pause cho tới khi nhấn Continue (fresh-press, không click-through hay auto-cast phụ).
- [x] AC4: Khớp `DR-P6-UI-T01`, sửa sạch nhãn `MỞ` 320px, đủ key `vi`/`en`, `npm run typecheck`, `npm test`, `npm run build` PASS.
Evidence plan: [evidence DR-P6-CODE-02](../../dungeon-redesign/evidence/DR-P6-CODE-02/README.md).
Non-goals: Kiểm render Chrome đa viewport & thiết bị thật thuộc `DR-P6-VERIFY-01`.

## 5. Approval gate
Approval status: LOCKED (`DR-P6_LOCK.json` rev1) + VISUAL APPROVED (`DR-P6-UI-T01` rev1)
Approved scope: `DR-P6-CODE-02` theo K-U rev4 §3–4.
Approved spec revision: K-U rev4 (`DR-P6_LOCK.json` rev1).
Approved refs: `DR-P6-SPEC-01` (`U-09..U-16`), `DR-P6-UI-T01` rev1.
Approval quote/date/source: `"ok duyệt 01"` & `"Duyệt khóa DR-P6 rev1"` · 2026-11-28.
STOP if: Không sửa file khóa hash, `PROGRESS.json`, `HANDOFF.md`, hoặc mở rộng sang `CODE-03`.

## 6. Implementation
Prompt ID: `DR-P6-CODE-02` (Coder subagent).
Changed files:
- `src/game/dungeon/dungeonTutorial.ts`
- `src/game/dungeon/expeditionProfile.ts`
- `src/game/dungeon/actionInput.ts`
- `src/i18n.ts`
- `src/ui/dungeonP5.css`
- `src/ui/DungeonSettingsView.ts`
- `src/ui/DungeonExpeditionUi.ts`
- `src/ui/DungeonP3Panel.ts`
- `src/ui/DungeonP3Hud.ts`
- `src/playtest/dungeonActionFixture.ts`
- `src/playtest/dungeonExpeditionFixture.ts`
- `package.json`
- `tests/dungeon-expedition-profile.test.mjs`
- `tests/dungeon-tutorial-settings.test.mjs`
- `docs/dungeon-redesign/evidence/DR-P6-CODE-02/README.md`
- `docs/combat-v2/tasks/DR-P6-CODE-02.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `npm run build` PASS; `node --test tests/*.test.mjs` PASS (`529/529`).
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-tutorial-settings.test.mjs`, `tests/dungeon-p5-ui.test.mjs`, `tests/dungeon-p5-i18n.test.mjs`, `tests/dungeon-expedition-profile.test.mjs`.
Compliance AC1..AC4: PASS.

## 7. Review and handoff
Technical: PASS (Reviewer/QA độc lập PASS — 23/23 `dungeon-tutorial-settings.test.mjs` + `dungeon-expedition-profile.test.mjs`, 529/529 total tests, typecheck & build PASS).
Visual review: NOT CHECKED (chờ `DR-P6-VERIFY-01`)
User playtest: NOT CHECKED
Known gaps: Chưa tối ưu hot path crowd 80–120 quái (`CODE-03`) và chưa capture browser đa viewport (`VERIFY-01`).
Final status: DONE
NEXT ACTION (exactly one): Triển khai `DR-P6-CODE-03`.
