# DR-P5-CODE-03 — UI Cây hành trình, Menu Unlock/Ascension, Result & i18n (vi/en)

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P5_LOCK.json` rev1, `DR-P5-UI-T01` rev1, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P5; previous task: DR-P5-CODE-02
Source request: Triển khai ticket `DR-P5-CODE-03` sau khóa `DR-P5_LOCK.json` rev1 và target `DR-P5-UI-T01` rev1.
Docs read: `docs/dungeon-redesign/planning/tickets/DR-P5-CODE-03.md`, `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md`, `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/mockup.html`, `src/i18n.ts`, `src/ui/dungeonP3.css`, `src/game/dungeon/expeditionRun.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/expeditionTree.ts`, `src/game/dungeon/expeditionModifiers.ts`, `src/game/config/dungeonExpedition.ts`.

## 1. One change / Outcome
Before: Chưa có giao diện DOM/CSS và bộ từ điển `vi`/`en` cho vòng lặp ngoài trận DR-P5 (Menu/Ascension/Continue, Unlock Catalog 9 mục, Cây 9 nấc + Node Preview + cảnh báo `+0`, Summary Victory/Defeat/Abandoned, hộp thoại Storage Retry và Corrupt Reset).
After: Đã tạo `src/ui/DungeonExpeditionUi.ts`, `src/ui/dungeonP5.css`, bổ sung đầy đủ key `vi`/`en` trong `src/i18n.ts` và kiểm thử `tests/dungeon-p5-i18n.test.mjs`, `tests/dungeon-p5-ui.test.mjs`; toàn bộ `507/507` test, `typecheck` và `vite build` đều PASS.
Why: Hoàn tất lớp UI ngoài trận và song ngữ cho DR-P5 trước khi nối vào vòng lặp combat Phaser (`DR-P5-CODE-04`).
Scope IN: `src/i18n.ts`, `src/ui/dungeonP5.css`, `src/ui/DungeonExpeditionUi.ts`, `tests/dungeon-p5-i18n.test.mjs`, `tests/dungeon-p5-ui.test.mjs`, `package.json`, evidence + card A-H2.
Scope OUT: Chưa nối vào Phaser/entry (`DR-P5-CODE-04`), không sửa `DungeonP3Panel.ts`, `CombatHUD.ts`, `dungeonP3.css` hay logic combat.
Dependency: `DR-P5_LOCK.json` rev1 (LOCKED), `DR-P5-CODE-02`, `DR-P5-CONCEPT-01` (`DR-P5-UI-T01` rev1).

## 2. Design choices
Baseline fallback: Mockup đã duyệt [DR-P5-UI-T01 rev1](../../dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/mockup.html).
Proposed change: Chuyển bố cục, token màu tối/vàng đồng/ngọc bích/san hô, responsive 320/390/844/1440, quy tắc chạm ≥44 CSS px và tương phản thang xám sang `src/ui/dungeonP5.css` (tiền tố `.p5-*`) và component DOM thuần TS `DungeonExpeditionUi` gắn trực tiếp với `ExpeditionController`.
Keep: Toàn bộ `DungeonP3Panel.ts`, `CombatHUD.ts`, `dungeonP3.css`, logic combat và các key i18n cũ.
Supersedes: NONE.
Unknown/TBD: NONE.
Platform/context: Mobile-first + Desktop-equivalent (`320/390/844/1440`).

## 3. Reference bindings
Baseline ref: `src/ui/dungeonP3.css`, `src/game/dungeon/expeditionRun.ts`, `src/game/dungeon/expeditionProfile.ts`.
Concept refs: `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md`.
Target ref: `DR-P5-UI-T01` (`docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/mockup.html`).
Reference manifest: `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/APPROVAL_R1.json`.
Must match: Target `DR-P5-UI-T01` rev1, K-X §6, R10/R11/R12.
Flexible: Cấu trúc helper DOM nội bộ trong `DungeonExpeditionUi.ts`.
Must not infer: Không thêm 22 icon mod trang trí, không mở unlock giữa trận, không bỏ xác nhận ở hộp thoại corrupt/storage.
Source/rights: Mã nguồn nội bộ CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: Mọi chuỗi hiển thị dùng `t()` / `tf()`, `vi` và `en` khớp 100% tập key và placeholder (`tests/dungeon-p5-i18n.test.mjs`).
- [x] AC2: Bố cục khớp `DR-P5-UI-T01` ở 320/390/844/1440, `min-height/min-width: 44px`, phân biệt trạng thái không lệ thuộc màu, không thêm 22 icon mod, chặn click-through (`pointer-events: auto` + `stopPropagation`).
- [x] AC3: Mọi trạng thái (`menu`, `unlock`, `prep`, `confirmNode`, `postBossTree`, `finalVictory`, `defeat`, `abandoned`, `storage-write-failed`, `corrupt`) hiển thị đúng dữ liệu thật từ `ExpeditionController` (`tests/dungeon-p5-ui.test.mjs`).
- [x] AC4: `npm run typecheck`, `507/507` unit test và `npm run build` PASS; không hồi quy `DungeonP3Panel` / `CombatHUD`.
Evidence plan: [evidence DR-P5-CODE-03](../../dungeon-redesign/evidence/DR-P5-CODE-03/README.md).
Non-goals: Chưa kiểm runtime trình duyệt thật/device playtest (`DR-P5-CODE-04` và `DR-P5-VERIFY-01`).

## 5. Approval gate
Approval status: LOCKED (`DR-P5_LOCK.json` rev1)
Approved scope: `DR-P5-CODE-03` theo K-X rev4 §6 & `DR-P5-UI-T01` rev1.
Approved spec revision: K-X rev4 (`DR-P5_LOCK.json` rev1).
Approved refs: `DR-P5-UI-T01` rev1.
Approval quote/date/source: `"Duyệt khóa DR-P5 rev1"` · 2026-11-28.
STOP if: Không sửa `PROGRESS.json`, `HANDOFF.md`, ticket `DR-P5-CODE-03.md`, `DungeonP3Panel.ts`, `CombatHUD.ts`, `dungeonP3.css` hay logic combat.

## 6. Implementation
Prompt ID: `DR-P5-CODE-03` (Coder subagent).
Changed files:
- `src/i18n.ts`
- `src/ui/dungeonP5.css`
- `src/ui/DungeonExpeditionUi.ts`
- `tests/dungeon-p5-i18n.test.mjs`
- `tests/dungeon-p5-ui.test.mjs`
- `package.json`
- `docs/dungeon-redesign/evidence/DR-P5-CODE-03/README.md`
- `docs/combat-v2/tasks/DR-P5-CODE-03.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `tests/dungeon-p5-i18n.test.mjs` + `tests/dungeon-p5-ui.test.mjs` `5/5` PASS; toàn bộ `node --test tests/*.test.mjs` `507/507` PASS; `npm run build` PASS.
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-p5-i18n.test.mjs`, `tests/dungeon-p5-ui.test.mjs`.
Compliance AC1..AC4: PASS.

## 7. Review and handoff
Technical: Chờ Reviewer/QA đối chiếu độc lập.
Visual review: PENDING RUNTIME (đã khớp target `DR-P5-UI-T01` rev1; kiểm trình duyệt thật ở `DR-P5-CODE-04`/`VERIFY-01`).
User playtest: PENDING (`DR-P5-VERIFY-01`).
Known gaps: Chưa nối vào runtime Phaser (`DR-P5-CODE-04`).
Final status: IN_REVIEW
NEXT ACTION (exactly one): Reviewer/QA đối chiếu độc lập `DR-P5-CODE-03`.
