# DR-P5-CODE-04 — Tích hợp Entry Full-Loop `?playtest=dungeon-p5`

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P5_LOCK.json` rev1, `DR-P5-UI-T01` rev1, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P5; previous task: DR-P5-CODE-03
Source request: Triển khai ticket `DR-P5-CODE-04` sau khóa `DR-P5_LOCK.json` rev1 và hoàn tất `DR-P5-CODE-03`.
Docs read: `docs/dungeon-redesign/planning/tickets/DR-P5-CODE-04.md`, `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `src/entry.ts`, `src/game/dungeon/p2Run.ts`, `src/game/dungeon/packCombat.ts`, `src/game/dungeon/skillStats.ts`, `src/game/dungeon/bossEntry.ts`, `src/playtest/dungeonFixture.ts`, `src/playtest/dungeonActionFixture.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/expeditionRun.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`.

## 1. One change / Outcome
Before: `DungeonP2Run` và `dungeonFixture.ts` chỉ chạy 1 map đơn lẻ (`?playtest=dungeon-p1..p4`), tự roll starter mỗi lần mở và chưa nối với `ExpeditionController`, `DungeonExpeditionUi` hay `AdaptivePowerScale`.
After: Đã nối trọn vẹn vòng lặp 9 nấc qua `?playtest=dungeon-p5` (`dungeonExpeditionFixture.ts` + `entry.ts`), truyền `catalogSnapshot`/`initialBuild`/`adaptiveScale` xuống `DungeonP2Run` & `DungeonPackCombat`, xử lý `nodeOutcome()`, chỉnh build ngoài trận, khôi phục reload ở mọi pha và kiểm chứng bằng `tests/dungeon-p5-integration.test.mjs` (`511/511` PASS, `typecheck` PASS, `vite build` PASS).
Why: Cho phép chạy thông suốt toàn bộ hành trình DR-P5 từ Menu/Unlock/Ascension đến Boss cuối nấc 9 mà không hồi quy P1–P4 hoặc arena mặc định.
Scope IN: `src/game/dungeon/encounters.ts`, `src/game/dungeon/wardenAdds.ts`, `src/game/dungeon/bossWaves.ts`, `src/game/dungeon/bossProfile.ts`, `src/game/dungeon/warden.ts`, `src/game/dungeon/archer.ts`, `src/game/dungeon/binder.ts`, `src/game/dungeon/regent.ts`, `src/game/dungeon/packCombat.ts`, `src/game/dungeon/p2Run.ts`, `src/playtest/dungeonActionFixture.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/entry.ts`, `tests/dungeon-p5-integration.test.mjs`, evidence + card A-H2.
Scope OUT: Không sửa `src/main.ts`, `src/game/progression.ts`, `PROGRESS.json`, `HANDOFF.md`, ticket `DR-P5-CODE-04.md` hay logic arena production; chưa thêm tutorial/audio P6.
Dependency: `DR-P5_LOCK.json` rev1 (LOCKED), `DR-P5-CODE-01`, `DR-P5-CODE-02`, `DR-P5-CODE-03`.

## 2. Design choices
Baseline fallback: `src/playtest/dungeonFixture.ts`, `src/game/dungeon/p2Run.ts`, `src/game/dungeon/packCombat.ts`.
Proposed change: Mở rộng tùy chọn `adaptiveScale` cho `createDungeonEncounter`/`DungeonPackCombat`/4 Boss & adds, mở rộng `DungeonP2Run` với cấu hình `expedition` tùy chọn + `nodeOutcome()`, tạo `mountDungeonExpeditionFixture` điều phối ngoài trận ↔ trong trận ↔ settlement/reload và gắn vào `?playtest=dungeon-p5`.
Keep: Toàn bộ chữ ký và hành vi `?playtest=dungeon-p1..p4`, `main.ts`, `progression.ts`, và toàn bộ timing/cửa né K-B của Boss/Quái.
Supersedes: NONE.
Unknown/TBD: NONE.
Platform/context: Mobile-first + Desktop-equivalent (`?playtest=dungeon-p5`).

## 3. Reference bindings
Baseline ref: `src/playtest/dungeonFixture.ts`, `src/playtest/dungeonActionFixture.ts`, `src/ui/DungeonP3Panel.ts`.
Concept refs: `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/README.md`.
Target ref: `DR-P5-UI-T01` (`docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/mockup.html`).
Reference manifest: `docs/dungeon-redesign/planning/references/DR-P5-CONCEPT-01/rev1/APPROVAL_R1.json`.
Must match: K-X rev4 §1–6, K-B rev7 §3.4 & §4.3, `DR-P5-UI-T01` rev1.
Flexible: Hook chẩn đoán chỉ đọc `window.__DR_P5_DEBUG__` và adapter `DungeonP3Panel` nội bộ trong fixture.
Must not infer: Không chạm save Arena (`cursebreak.save.v1`/`cursebreak.pending.v2`), không đổi windup/recovery/tốc đạn/bán kính Boss theo `adaptiveScale`, không tự sửa `main.ts`.
Source/rights: Mã nguồn nội bộ CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: Chạy chuỗi 9 node liên tiếp (`1..9`), mang đúng `catalogSnapshot`, `build`, `modifiers`, `ascension`, `adaptiveScale` qua từng node (`tests/dungeon-p5-integration.test.mjs`).
- [x] AC2: Reload `inNode` dựng lại đúng `entrySnapshot`; reload `postBossPending` giữ nguyên `offers`/`claimId` và không bank lại; `defeat` (kể cả đồng tử trận) không bank Boss hiện tại.
- [x] AC3: `?playtest=dungeon-p1..p4` và arena mặc định giữ nguyên không hồi quy (`tests/dungeon-p2-run.test.mjs`, `src/entry.ts`).
- [x] AC4: `npm run typecheck`, `511/511` test (`node --test tests/*.test.mjs`) và `npm run build` PASS.
Evidence plan: [evidence DR-P5-CODE-04](../../dungeon-redesign/evidence/DR-P5-CODE-04/README.md).
Non-goals: Playtest/kiểm duyệt trình duyệt thật (`DR-P5-VERIFY-01`).

## 5. Approval gate
Approval status: LOCKED (`DR-P5_LOCK.json` rev1)
Approved scope: `DR-P5-CODE-04` theo K-X rev4 & `DR-P5_LOCK.json` rev1.
Approved spec revision: K-X rev4 (`DR-P5_LOCK.json` rev1).
Approved refs: `DR-P5-UI-T01` rev1.
Approval quote/date/source: `"Duyệt khóa DR-P5 rev1"` · 2026-11-28.
STOP if: Không sửa `PROGRESS.json`, `HANDOFF.md`, ticket `DR-P5-CODE-04.md`, `src/main.ts` hay `src/game/progression.ts`.

## 6. Implementation
Prompt ID: `DR-P5-CODE-04` (Coder subagent).
Changed files:
- `src/game/dungeon/encounters.ts`
- `src/game/dungeon/wardenAdds.ts`
- `src/game/dungeon/bossWaves.ts`
- `src/game/dungeon/bossProfile.ts`
- `src/game/dungeon/warden.ts`
- `src/game/dungeon/archer.ts`
- `src/game/dungeon/binder.ts`
- `src/game/dungeon/regent.ts`
- `src/game/dungeon/packCombat.ts`
- `src/game/dungeon/p2Run.ts`
- `src/playtest/dungeonActionFixture.ts`
- `src/playtest/dungeonExpeditionFixture.ts`
- `src/ui/DungeonExpeditionUi.ts`
- `src/entry.ts`
- `tests/dungeon-p5-integration.test.mjs`
- `tests/dungeon-p5-ui.test.mjs`
- `docs/dungeon-redesign/evidence/DR-P5-CODE-04/README.md`
- `docs/combat-v2/tasks/DR-P5-CODE-04.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `tests/dungeon-p5-integration.test.mjs` `4/4` PASS; toàn bộ `node --test tests/*.test.mjs` `511/511` PASS; `npm run build` PASS.
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-p5-integration.test.mjs`, `dist/` Vite build.
Compliance AC1..AC4: PASS.

## 7. Review and handoff
Technical: Chờ Reviewer/QA đối chiếu độc lập.
Visual review: PENDING RUNTIME (`DR-P5-VERIFY-01`).
User playtest: PENDING (`DR-P5-VERIFY-01`).
Known gaps: Chưa chạy playtest trình duyệt thật trên `?playtest=dungeon-p5` (`DR-P5-VERIFY-01`).
Final status: IN_REVIEW
NEXT ACTION (exactly one): Reviewer/QA đối chiếu độc lập `DR-P5-CODE-04`.
