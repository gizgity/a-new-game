# DR-P6-CODE-03 — Tối ưu Crowd 80–120 Quái & Tích hợp Full-Run `?playtest=dungeon-p6`

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P6_LOCK.json` rev1, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P6; previous task: DR-P6-CODE-02
Source request: Triển khai ticket `DR-P6-CODE-03` (Tối ưu Crowd 80–120 Quái & Tích hợp Full-Run `?playtest=dungeon-p6`).
Docs read: `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-02/README.md`, `docs/dungeon-redesign/planning/tickets/DR-P6-CODE-03.md`, `src/entry.ts`, `src/game/dungeon/packAi.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/p2HitView.ts`, `src/game/dungeon/session.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/playtest/dungeonActionFixture.ts`, `src/game/dungeon/actionInput.ts`, `src/ui/DungeonMinimap.ts`, `src/ui/DungeonP3Hud.ts`.

## 1. One change / Outcome
Before: Ở mật độ `80–120` quái, `packAi.ts` cấp phát `Map<string, ...>` + key chuỗi `${x},${y}`, scratch arrays và `defenseFor()` spread mỗi tick; `p2View.ts` cấp phát `Set`/`Map` và `destroy()`/`add.image()` sprite khi actor ra/vào viewport; `p2HitView.ts` cấp phát mảng/object `ScreenBox` mỗi frame; `DungeonMinimap.ts` / `DungeonP3Hud.ts` / `dungeonActionFixture.ts` / `dungeonExpeditionFixture.ts` ghi nhiều thuộc tính DOM mỗi tick ở 60 Hz; `src/entry.ts` chưa có nhánh `?playtest=dungeon-p6` và chưa có telemetry đọc-only cho `VERIFY-01`.
After: Tối ưu toàn bộ hot path theo danh sách `DR-P6-SPEC-02` với SHA-256 simulation digest **100% bit-identical** trước/sau trên 3.600 ticks (`48 / 80 / 120` quái) + `Boss + 5 adds`; bổ sung sprite pool ở `p2View.ts`, scratch buffers ở `packAi.ts` & `p2HitView.ts`, `EMPTY_KNOWN` early-out ở `session.ts` & dirty-check đầy đủ trên `DungeonMinimap.ts` / `DungeonP3Hud.ts` / `dungeonActionFixture.ts` / `dungeonExpeditionFixture.ts`; nối tuyến `?playtest=dungeon-p6` trong `src/entry.ts` giữ nguyên `src/main.ts` Arena & `dungeon-p1..p5`; gắn telemetry đọc-only (`simTick`, `enqueueTick`, `inputLatencySamples`, `frameDeltasMs`) trên `__DR_P6_DEBUG__` (giữ `__DR_P5_DEBUG__`); và bổ sung `tests/dungeon-crowd-perf.test.mjs`.
Why: Đảm bảo hiệu năng & ổn định khung hình cho cảnh đông `80–120` quái mà giữ nguyên tuyệt đối simulation, balance, telegraph, số lượng quái và ranh giới Arena/save cũ theo K-U §5–6.
Scope IN: `src/game/dungeon/packAi.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/p2HitView.ts`, `src/game/dungeon/session.ts`, `src/ui/DungeonMinimap.ts`, `src/ui/DungeonP3Hud.ts`, `src/game/dungeon/actionInput.ts`, `src/playtest/dungeonActionFixture.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/entry.ts`, `tests/dungeon-crowd-perf.test.mjs`, `docs/dungeon-redesign/evidence/DR-P6-CODE-03/README.md`, `docs/combat-v2/tasks/DR-P6-CODE-03.md`.
Scope OUT: Không sửa `PROGRESS.json`, `HANDOFF.md`, file lock, không đổi entry mặc định `src/main.ts`, không giảm số quái/hạ slot `6/4/2`/ẩn telegraph hay sửa balance R01–R09, chưa chạy benchmark browser live (`DR-P6-VERIFY-01`).
Dependency: `DR-P6_LOCK.json` rev1 (LOCKED), `DR-P6-SPEC-02`, `DR-P6-CODE-01`, `DR-P6-CODE-02`.

## 2. Design choices
Baseline fallback: `DungeonPackAI` dùng `Map<string, ...>`, `DungeonP2View` destroy/recreate sprite mỗi lần ra/vào viewport, `src/entry.ts` chỉ nối đến `dungeon-p5`.
Proposed change: Thực hiện đúng K-U rev4 §5–6 và audit `DR-P6-SPEC-02` đã khóa trong `DR-P6_LOCK.json` rev1.
Keep: Toàn bộ luật mô phỏng `DungeonPackAI`, thứ tự duyệt `actor.id` / `since` / `attackId`, giới hạn `6/4/2`, `numberLimit = 48`, `maskLimit = 96`, toàn bộ threat cues & đạn nguy hiểm, `src/main.ts` Arena mặc định, `?playtest=dungeon-p1..p5`, `__DR_P5_DEBUG__`, và cách ly tuyệt đối `cursebreak.save.v1` / `cursebreak.pending.v2`.
Supersedes: Không thay đổi hợp đồng gameplay/UI đã khóa; bổ sung nhánh `?playtest=dungeon-p6` và tối ưu nội bộ hot path.
Unknown/TBD: NONE.
Platform/context: Telemetry & tối ưu hot path áp dụng chung cho cả Mobile Touch và Desktop Keyboard–Mouse.

## 3. Reference bindings
Baseline ref: `src/entry.ts`, `src/game/dungeon/packAi.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/p2HitView.ts`, `src/game/dungeon/session.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/playtest/dungeonActionFixture.ts`.
Concept refs: NONE (internal optimization & entry wiring).
Target ref: NONE.
Reference manifest: NONE.
Must match: K-U rev4 §5–6, `DR-P6-SPEC-02` (`V-03`, `V-06`, `V-11`), SHA-256 digest bit-identical 100%.
Flexible: Dung lượng pool (`MAX_SPRITE_POOL = 160`, `MAX_TELEMETRY_SAMPLES = 256`, `MAX_FRAME_SAMPLES = 3600`).
Must not infer: Không đổi `src/main.ts`, không giả lập pass browser live 60s (`VERIFY-01`).
Source/rights: Mã nguồn nội bộ CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: SHA-256 simulation digest trước/sau tối ưu trên kịch bản `48` (`30–60`), `80`, `120` quái (`3.600` ticks) khớp **bit-identical 100%** + `Boss + 5 adds` deterministic, giữ nguyên `6/4/2` slots & toàn bộ cue.
- [x] AC2: `?playtest=dungeon-p6` định tuyến sạch tới `mountDungeonExpeditionFixture(..., { experienceP6: true })` cùng telemetry `__DR_P6_DEBUG__`; `src/main.ts` Arena và `?playtest=dungeon-p1..p5` không hồi quy; `V-03` input admission `<= 2` ticks PASS.
- [x] AC3: `cursebreak.save.v1` và `cursebreak.pending.v2` hoàn toàn không bị đọc/ghi/xóa qua trọn vòng đời `ExpeditionController`.
- [ ] AC4: Chờ Reviewer/QA đối chiếu độc lập trên `npm run typecheck`, `npm run build`, `node --test tests/*.test.mjs`.
Evidence plan: [evidence DR-P6-CODE-03](../../dungeon-redesign/evidence/DR-P6-CODE-03/README.md).
Non-goals: Benchmark Chrome live 60s, input latency `p95 <= 80 ms` và capture 6 viewport thuộc `DR-P6-VERIFY-01`.

## 5. Approval gate
Approval status: LOCKED (`DR-P6_LOCK.json` rev1)
Approved scope: `DR-P6-CODE-03` theo K-U rev4 §5–6.
Approved spec revision: K-U rev4 (`DR-P6_LOCK.json` rev1).
Approved refs: `DR-P6-SPEC-02` (`V-03`, `V-04`, `V-06`, `V-11`).
Approval quote/date/source: `"Duyệt khóa DR-P6 rev1"` · 2026-11-28.
STOP if: Không sửa file khóa hash, `PROGRESS.json`, `HANDOFF.md`, không đổi entry mặc định `src/main.ts`.

## 6. Implementation
Prompt ID: `DR-P6-CODE-03` (Coder subagent).
Changed files:
- `src/game/dungeon/packAi.ts`
- `src/game/dungeon/p2View.ts`
- `src/game/dungeon/p2HitView.ts`
- `src/game/dungeon/session.ts`
- `src/ui/DungeonMinimap.ts`
- `src/ui/DungeonP3Hud.ts`
- `src/game/dungeon/actionInput.ts`
- `src/playtest/dungeonActionFixture.ts`
- `src/playtest/dungeonExpeditionFixture.ts`
- `src/entry.ts`
- `tests/dungeon-crowd-perf.test.mjs`
- `docs/dungeon-redesign/evidence/DR-P6-CODE-03/README.md`
- `docs/combat-v2/tasks/DR-P6-CODE-03.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `npm run build` PASS (159 modules); `node --test tests/*.test.mjs` PASS (`535/535`, gồm `6/6` trong `tests/dungeon-crowd-perf.test.mjs`).
Scope audit: PASS (không chạm `PROGRESS.json`, `HANDOFF.md`, lock files, `src/main.ts`).
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-crowd-perf.test.mjs`, `docs/dungeon-redesign/evidence/DR-P6-CODE-03/README.md`.
Compliance AC1..AC3: PASS (chờ Reviewer/QA chốt AC4).

## 7. Review and handoff
Technical: PASS (Reviewer/QA độc lập PASS — 10/10 `dungeon-crowd-perf` + `dungeon-p2-*`, 535/535 total tests, typecheck & build PASS; SHA-256 48/80/120 bit-identical).
Visual review: NOT APPLICABLE
User playtest: NOT CHECKED
Known gaps: Chưa chạy benchmark browser Chrome live 60s / đo latency `p95` / capture 6 viewport (`DR-P6-VERIFY-01`).
Final status: DONE
NEXT ACTION (exactly one): Triển khai `DR-P6-VERIFY-01`.
