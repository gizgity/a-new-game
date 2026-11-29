# DR-P6-CODE-01 — Adaptive Music Dungeon, Duck -3 dB & Volume/Mute Wiring

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: CODE
Revision: 1
Owner approval: LOCKED (`DR-P6_LOCK.json` rev1, 2026-11-28)
Last updated: 2026-11-28
Related phase: DR-P6; previous task: DR-P6-LOCK-01
Source request: Triển khai ticket `DR-P6-CODE-01` sau khóa `DR-P6_LOCK.json` rev1.
Docs read: `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-01/README.md`, `docs/dungeon-redesign/planning/tickets/DR-P6-CODE-01.md`, `docs/combat-v2/tasks/DR-P5-CODE-01.md`, `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/packAi.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/ui/DungeonExpeditionUi.ts`, `package.json`.

## 1. One change / Outcome
Before: `AdaptiveMusic.ts` chỉ map theo đồng hồ 5 phút Arena (`elapsed >= 60`, `anomaly`), chưa có duck liên tục `-3 dB` tách khỏi one-shot `-8 dB`; `DungeonP2Audio` chưa có `setVolume`/`setMuted`; `DungeonPackAI` chưa có `aggroSummary()`; `dungeonExpeditionFixture.ts` chưa nối `AdaptiveMusic` hoặc volume/mute từ `DungeonSettings`.
After: Triển khai `src/game/dungeon/dungeonMusic.ts` (bảng 11 mức K-U §2.2, `DungeonMusicTracker` hysteresis bất đối xứng 3.0s, helper gain), `AdaptiveMusic.setDucked` qua `overlayDuckBus` nối tiếp `duckBus`, `DungeonP2Audio.setVolume`/`setMuted`, `DungeonPackAI.aggroSummary()`, nối host `dungeonExpeditionFixture.ts` + `onStartRun` tại `DungeonExpeditionUi.ts`, và unit tests `tests/dungeon-audio.test.mjs`.
Why: Hoàn thành hạ tầng âm thanh thích ứng và mix âm lượng/mute cho dungeon theo K-U §2 mà không làm hồi quy Arena cũ hay phá `1 / voiceLimit` headroom.
Scope IN: `src/game/dungeon/dungeonMusic.ts`, `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/packAi.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `package.json`, `tests/dungeon-audio.test.mjs`, evidence + card A-H2.
Scope OUT: Chưa làm UI Settings/Tutorial (`DR-P6-CODE-02`), chưa tối ưu crowd (`DR-P6-CODE-03`), không sửa `PROGRESS.json`/`HANDOFF.md`/lock files, không sửa asset âm thanh hay `ArenaScene.ts`.
Dependency: `DR-P6_LOCK.json` rev1 (LOCKED).

## 2. Design choices
Baseline fallback: `AdaptiveMusic.musicState()` (Arena 5 phút) và `DungeonP2Audio` cố định `1 / voiceLimit`.
Proposed change: Thực hiện đúng K-U rev4 §2 và vectors `U-01..U-08` đã khóa trong `DR-P6_LOCK.json` rev1.
Keep: Toàn bộ hành vi `ArenaScene.ts`, `musicState()`, `MUSIC`, `duck()` `-8 dB`, `combat-rev2.wav`/`.json`, `voiceLimit = 8`, `duckAttacks`.
Supersedes: Không dùng `elapsed >= 60` hay `anomaly` 5 phút cho luồng dungeon (`dungeonMusic.ts`).
Unknown/TBD: NONE.
Platform/context: Audio transport & gain wiring dùng chung mobile/desktop (khởi tạo `AudioContext` ở user gesture đầu tiên).

## 3. Reference bindings
Baseline ref: `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/packAi.ts`, `src/playtest/dungeonExpeditionFixture.ts`.
Concept refs: NONE (non-visual audio wiring).
Target ref: NONE (non-visual).
Reference manifest: NONE.
Must match: K-U rev4 §2 và vectors `U-01..U-08` trong `DR-P6_LOCK.json` rev1.
Flexible: Cấu trúc helper nội bộ `syncMusic()` / `readMusicSnapshot()` trong `dungeonExpeditionFixture.ts`.
Must not infer: Không tự dựng Settings UI (`CODE-02`) hay tối ưu hot path crowd (`CODE-03`).
Source/rights: Mã nguồn nội bộ CURSEBREAK và 7 track + `combat-rev2` đã duyệt.

## 4. Acceptance — kiểm chứng được
- [x] AC1: `dungeonMusic.ts` pass 100% vector `U-01..U-08`, không dùng `elapsed >= 60` hay `anomaly` Arena 5 phút, có hysteresis 3.0s chống giật lớp khi aggro dao động.
- [x] AC2: Mở Draft giữa map (`phase === 'draft'`) duck `-3 dB` giữ nguyên vị trí transport; Pause/blur freeze; hitstop, Regent transform freeze `1.4s` & `bossDeathHold` `1.15s` giữ `frozen = false` không restart nhạc.
- [x] AC3: `AdaptiveMusic` và `DungeonP2Audio` (`setVolume`, `setMuted`) áp đúng `masterVolume * musicVolume`, `masterVolume * sfxVolume` và `muted` từ `DungeonSettings`.
- [x] AC4: Không hồi quy `ArenaScene` / `musicState()` cũ; `npm run typecheck`, `npm run build`, `node --test tests/*.test.mjs` PASS (`522/522`).
Evidence plan: [evidence DR-P6-CODE-01](../../dungeon-redesign/evidence/DR-P6-CODE-01/README.md).
Non-goals: Chưa kiểm cảm nhận audio trình duyệt/thiết bị thật (thuộc `DR-P6-VERIFY-01`).

## 5. Approval gate
Approval status: LOCKED (`DR-P6_LOCK.json` rev1)
Approved scope: `DR-P6-CODE-01` theo K-U rev4 §2.
Approved spec revision: K-U rev4 (`DR-P6_LOCK.json` rev1).
Approved refs: `DR-P6-SPEC-01` (`U-01..U-08`).
Approval quote/date/source: `"Duyệt khóa DR-P6 rev1"` · 2026-11-28.
STOP if: Không sửa file khóa hash, `PROGRESS.json`, `HANDOFF.md`, hoặc mở rộng sang `CODE-02`/`CODE-03`.

## 6. Implementation
Prompt ID: `DR-P6-CODE-01` (Coder subagent).
Changed files:
- `src/game/dungeon/dungeonMusic.ts`
- `src/game/AdaptiveMusic.ts`
- `src/game/dungeon/p2Audio.ts`
- `src/game/dungeon/packAi.ts`
- `src/ui/DungeonExpeditionUi.ts`
- `src/playtest/dungeonExpeditionFixture.ts`
- `package.json`
- `tests/dungeon-audio.test.mjs`
- `docs/dungeon-redesign/evidence/DR-P6-CODE-01/README.md`
- `docs/combat-v2/tasks/DR-P6-CODE-01.md`
Implementation commit: Chưa commit (chờ Reviewer/QA & Orchestrator).
Build/typecheck/focused tests: `npm run typecheck` PASS; `npm run build` PASS; `node --test tests/*.test.mjs` 522/522 PASS.
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: `tests/dungeon-audio.test.mjs`, `tests/adaptive-music.test.mjs`.
Compliance AC1..AC4: PASS.

## 7. Review and handoff
Technical: PASS (Reviewer/QA độc lập PASS — 8/8 `dungeon-audio.test.mjs`, 522/522 total tests, typecheck & build PASS).
Visual review: NOT APPLICABLE
User playtest: NOT APPLICABLE
Known gaps: Chưa tích hợp UI Settings/Tutorial (`CODE-02`) và benchmark crowd (`CODE-03`).
Final status: DONE
NEXT ACTION (exactly one): Triển khai `DR-P6-CODE-02`.
