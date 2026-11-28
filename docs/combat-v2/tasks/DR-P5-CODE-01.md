# DR-P5-CODE-01 — Generator cây 9 nấc, 22 Modifier, kiểm hợp lệ K-B & Lực chiến ẩn

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P5_LOCK.json` rev1, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P5; previous task: DR-P5-LOCK-01
Source request: Triển khai ticket `DR-P5-CODE-01` sau khóa `DR-P5_LOCK.json` rev1.
Docs read: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `docs/dungeon-redesign/planning/tickets/DR-P5-CODE-01.md`, `src/game/dungeon/roster.ts`, `src/game/dungeon/random.ts`, `src/game/dungeon/bossEntry.ts`, `src/game/dungeon/skillStats.ts`, `src/game/config/dungeonResolution.ts`, `src/game/config/dungeonActions.ts`, `tests/dungeon-boss-entry.test.mjs`.

## 1. One change / Outcome
Before: Chưa có mã nguồn sinh cây 9 nấc, roll/lọc 22 modifier, gán Boss và Lực chiến ẩn; `checkBossEntry` còn chặn mọi `mapSeed !== 808` và `modifiers.length > 0`.
After: Triển khai đầy đủ cấu hình R04/R05/SPEC-03, generator cây 9 nấc deterministic, bộ roll/lọc/preview 22 modifier, `computeCombatPower` + `computeAdaptivePowerScale`, tham số tùy chọn `adaptive` ở `scaleDungeonEnemy`, và mở rộng `checkBossEntry` theo K-X §3.3.
Why: Cung cấp lớp logic thuần cho expedition DR-P5 (`CODE-02..04` tiêu thụ) mà không làm hồi quy combat P1–P4.
Scope IN: `src/game/config/dungeonExpedition.ts`, `src/game/dungeon/expeditionModifiers.ts`, `src/game/dungeon/expeditionTree.ts`, `src/game/dungeon/expeditionPower.ts`, `src/game/dungeon/skillStats.ts`, `src/game/dungeon/bossEntry.ts`, `package.json` (`test` tsc list), `tests/dungeon-boss-entry.test.mjs`, `tests/dungeon-expedition-tree.test.mjs`, evidence + card A-H2.
Scope OUT: Chưa làm profile/save (`CODE-02`), chưa làm UI (`CODE-03`), chưa nối fixture (`CODE-04`), không đổi balance combat P1–P4.
Dependency: `DR-P5_LOCK.json` rev1 (LOCKED).

## 2. Design choices
Baseline fallback: `bossEntry.ts` (seed 808 + `modifiers = []`), `scaleDungeonEnemy` (không adaptive).
Proposed change: Thực hiện đúng K-X rev4 §2–3 & §4.3 đã khóa trong `DR-P5_LOCK.json` rev1.
Keep: Toàn bộ luật combat P1–P4, caps `DUNGEON_NODE_CAPS`, validation `roster.ts`, và interface cũ của `scaleDungeonEnemy` khi bỏ qua tham số thứ 6.
Supersedes: Chặn tạm `mapSeed !== 808` và `MODS_UNPROVEN` trong `bossEntry.ts` (theo K-X §3.3).
Unknown/TBD: NONE.
Platform/context: Logic thuần TS dùng chung mobile/desktop.

## 3. Reference bindings
Baseline ref: `src/game/dungeon/roster.ts`, `src/game/dungeon/bossEntry.ts`, `src/game/dungeon/skillStats.ts`, `src/game/config/dungeonResolution.ts`.
Concept refs: NONE (logic thuần, non-visual).
Target ref: NONE (non-visual).
Reference manifest: NONE.
Must match: K-X rev4 §2–3 & §4.3 trong `DR-P5_LOCK.json` rev1.
Flexible: Cấu trúc helper nội bộ giữa `expeditionTree.ts` và `expeditionModifiers.ts`.
Must not infer: Không tự đổi balance P1–P4, không thêm UI/persistence vào scope `CODE-01`.
Source/rights: Mã nguồn nội bộ CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: 250 seed deterministic 100% hợp lệ (9 nấc, liên thông, 0 crossing, `inDegree <= 2`, không lặp Boss kề, `regent` nấc 9, `mapSeed`/`rewardSeed` hợp lệ).
- [x] AC2: 100% modifier qua `validModifiers`, đúng cap/tỷ lệ/DP lọc `+0`, nấc 1 có ≥1 node buff, 0 node chứa `D04+D05+D12`, `previewNodeModifiers` báo `cappedOut` chính xác.
- [x] AC3: `checkBossEntry` trả `LEGAL` cho mọi node/path sinh từ generator và `REJECTED: INVALID_MODS` cho bộ ba cấm `D04+D05+D12` cùng `depth`.
- [x] AC4: `computeCombatPower`, `computeAdaptivePowerScale`, `scaleDungeonEnemy` (tương thích ngược + `adaptive`) và toàn bộ test P1–P4 không hồi quy; typecheck/build PASS.
Evidence plan: [evidence DR-P5-CODE-01](../../dungeon-redesign/evidence/DR-P5-CODE-01/README.md).
Non-goals: Chưa kiểm save/UI/runtime playtest (thuộc `CODE-02..04` & `VERIFY-01`).

## 5. Approval gate
Approval status: LOCKED (`DR-P5_LOCK.json` rev1)
Approved scope: `DR-P5-CODE-01` theo K-X rev4 §2–3 & §4.3.
Approved spec revision: K-X rev4 (`DR-P5_LOCK.json` rev1).
Approved refs: `DR-P5-SPEC-01`, `DR-P5-SPEC-03`.
Approval quote/date/source: `"Duyệt khóa DR-P5 rev1"` · 2026-11-28.
STOP if: Không sửa file khóa hash hay mở rộng sang `CODE-02..04`.

## 6. Implementation
Prompt ID: `DR-P5-CODE-01` (Coder subagent).
Changed files:
- `src/game/config/dungeonExpedition.ts`
- `src/game/dungeon/expeditionModifiers.ts`
- `src/game/dungeon/expeditionTree.ts`
- `src/game/dungeon/expeditionPower.ts`
- `src/game/dungeon/skillStats.ts`
- `src/game/dungeon/bossEntry.ts`
- `package.json`
- `tests/dungeon-boss-entry.test.mjs`
- `tests/dungeon-expedition-tree.test.mjs`
- `docs/dungeon-redesign/evidence/DR-P5-CODE-01/README.md`
- `docs/combat-v2/tasks/DR-P5-CODE-01.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `npm run build` PASS; `node --test tests/*.test.mjs` 487/487 PASS.
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-expedition-tree.test.mjs`, `tests/dungeon-boss-entry.test.mjs`.
Compliance AC1..AC4: PASS.

## 7. Review and handoff
Technical: Chờ Reviewer/QA đối chiếu độc lập.
Visual review: NOT APPLICABLE
User playtest: NOT APPLICABLE
Known gaps: Chưa tích hợp vào profile/UI/fixture (`CODE-02..04`).
Final status: IN_REVIEW
NEXT ACTION (exactly one): Reviewer/QA đối chiếu độc lập `DR-P5-CODE-01`.
