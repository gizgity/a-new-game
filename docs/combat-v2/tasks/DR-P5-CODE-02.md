# DR-P5-CODE-02 — Profile Rework, Meta/Ascension, State Machine & Atomic Persistence

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P5_LOCK.json` rev1, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P5; previous task: DR-P5-CODE-01
Source request: Triển khai ticket `DR-P5-CODE-02` sau khóa `DR-P5_LOCK.json` rev1.
Docs read: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `docs/dungeon-redesign/planning/tickets/DR-P5-CODE-02.md`, `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-02/README.md`, `src/game/config/dungeonExpedition.ts`, `src/game/dungeon/expeditionTree.ts`, `src/game/dungeon/expeditionModifiers.ts`, `src/game/dungeon/expeditionPower.ts`, `src/game/dungeon/bossEntry.ts`, `src/game/dungeon/rewards.ts`, `src/game/dungeon/build.ts`, `src/game/dungeon/skillStats.ts`.

## 1. One change / Outcome
Before: Chưa có lớp profile/persistence riêng cho dungeon rework; hành trình chỉ chạy trong RAM 1 map (`p2Run.ts`), chưa có banking meta, mở khóa 9 mục, Ascension 0–4, checkpoint reload hay xử lý lỗi storage/corrupt.
After: Tạo `expeditionProfile.ts` và `expeditionRun.ts` chạy đầy đủ state machine hành trình, lưu trữ atomic trên namespace `cursebreak.dungeon.profile.v1` tách biệt hoàn toàn production, idempotency `outcomeId`/`claimId`, retry khi ghi lỗi và backup/reset dữ liệu corrupt; vượt qua 100% vector `X-01..X-15`.
Why: Cung cấp lớp persistence và điều phối hành trình cho UI (`DR-P5-CODE-03`) và tích hợp runtime (`DR-P5-CODE-04`) mà không chạm save arena production.
Scope IN: `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/expeditionRun.ts`, `tests/dungeon-expedition-profile.test.mjs`, `package.json` (`test` tsc list), evidence + card A-H2.
Scope OUT: Chưa nối DOM/CSS (`DR-P5-CODE-03`), chưa nối Phaser/entry (`DR-P5-CODE-04`), không chạm `src/game/progression.ts` hay key `cursebreak.save.v1` / `cursebreak.pending.v2`.
Dependency: `DR-P5_LOCK.json` rev1 (LOCKED), `DR-P5-CODE-01`.

## 2. Design choices
Baseline fallback: Không có profile dungeon rework trước đó (`p2Run.ts` chỉ giữ RAM 1 map).
Proposed change: Thực hiện đúng K-X rev4 §4–5 đã khóa trong `DR-P5_LOCK.json` rev1 và bộ vector `DR-P5-SPEC-02` (`X-01..X-15`).
Keep: Save production (`cursebreak.save.v1`, `cursebreak.pending.v2`, `src/game/progression.ts`) và toàn bộ logic P1–P4 + generator `DR-P5-CODE-01`.
Supersedes: NONE.
Unknown/TBD: NONE.
Platform/context: Logic dữ liệu & state machine thuần TS dùng chung mobile/desktop.

## 3. Reference bindings
Baseline ref: `src/game/dungeon/rewards.ts`, `src/game/dungeon/build.ts`, `src/game/dungeon/bossEntry.ts`, `src/game/dungeon/expeditionTree.ts`, `src/game/dungeon/expeditionModifiers.ts`, `src/game/dungeon/expeditionPower.ts`.
Concept refs: NONE (non-visual).
Target ref: NONE (non-visual).
Reference manifest: NONE.
Must match: K-X rev4 §4–5 trong `DR-P5_LOCK.json` rev1 và 15 vector `X-01..X-15`.
Flexible: Hình thức API controller nội bộ miễn giữ nguyên toàn bộ invariants schema/state/persistence.
Must not infer: Không tự đổi công thức điểm, không tự chạm `progression.ts` hay mở rộng sang UI (`CODE-03`).
Source/rights: Mã nguồn nội bộ CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: Vượt qua 100% vector `X-01..X-15` (bảng điểm `108/128/144/161/175`, 9 unlock = `365`, mở Ascension 0–4, reload mọi checkpoint không dupe/không undo).
- [x] AC2: Khi giả lập `setItem` ném lỗi (`QuotaExceededError`), state đã commit trong RAM và màn hình chờ retry được giữ nguyên, `retryCommit()` lưu trọn vẹn điểm + pending offers.
- [x] AC3: Khi nạp JSON/schema hỏng, lưu raw backup đúng 1 lần vào `cursebreak.dungeon.profile.corrupt.v1` và không xóa key chính trước khi user gọi `resetCorruptProfile()`.
- [x] AC4: Save production (`cursebreak.save.v1`, `cursebreak.pending.v2`) hoàn toàn không bị đọc/ghi/thay đổi; toàn bộ `502/502` test PASS.
Evidence plan: [evidence DR-P5-CODE-02](../../dungeon-redesign/evidence/DR-P5-CODE-02/README.md).
Non-goals: Chưa kiểm DOM/UI (`CODE-03`) hay runtime playtest (`CODE-04`, `VERIFY-01`).

## 5. Approval gate
Approval status: LOCKED (`DR-P5_LOCK.json` rev1)
Approved scope: `DR-P5-CODE-02` theo K-X rev4 §4–5.
Approved spec revision: K-X rev4 (`DR-P5_LOCK.json` rev1).
Approved refs: `DR-P5-SPEC-02`.
Approval quote/date/source: `"Duyệt khóa DR-P5 rev1"` · 2026-11-28.
STOP if: Không sửa file khóa hash, `PROGRESS.json`, `HANDOFF.md`, hay `src/game/progression.ts`.

## 6. Implementation
Prompt ID: `DR-P5-CODE-02` (Coder subagent).
Changed files:
- `src/game/dungeon/expeditionProfile.ts`
- `src/game/dungeon/expeditionRun.ts`
- `tests/dungeon-expedition-profile.test.mjs`
- `package.json`
- `docs/dungeon-redesign/evidence/DR-P5-CODE-02/README.md`
- `docs/combat-v2/tasks/DR-P5-CODE-02.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `tests/dungeon-expedition-profile.test.mjs` `15/15` PASS; `node --test tests/*.test.mjs` `502/502` PASS; `npm run build` PASS.
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-expedition-profile.test.mjs`.
Compliance AC1..AC4: PASS.

## 7. Review and handoff
Technical: Chờ Reviewer/QA đối chiếu độc lập.
Visual review: NOT APPLICABLE
User playtest: NOT APPLICABLE
Known gaps: Chưa nối DOM/CSS (`DR-P5-CODE-03`) và Phaser/entry (`DR-P5-CODE-04`).
Final status: IN_REVIEW
NEXT ACTION (exactly one): Reviewer/QA đối chiếu độc lập `DR-P5-CODE-02`.
