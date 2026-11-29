# DR-P6-CODE-01 — Adaptive Music Dungeon, Duck -3 dB & Volume/Mute Wiring

Parent milestone: DR-P6
Kind: CODE
Status: DONE
Revision: 1
dependsOn: DR-P6-SPEC-01
Session assignment: Orchestrator -> Coder (flash) -> Reviewer/QA (inherit)
Source: [K-U §2](../specs/DR-P6_EXPERIENCE.md), [DR-P6-SPEC-01](DR-P6-SPEC-01.md), [R10/C26](../../REVIEW_V1.md#r10).
Lock binding: LOCKED (`DR-P6_LOCK.json` rev1)
Execution card: [DR-P6-CODE-01](../../../combat-v2/tasks/DR-P6-CODE-01.md)

## Intent và scope

- **Vấn đề / before:** `AdaptiveMusic.ts` hiện chỉ map theo `elapsed >= 60` và `anomaly` của Arena 5 phút; `DungeonP2Audio` chưa có API `setVolume(volume)` / `setMuted(muted)` và `dungeonExpeditionFixture.ts` chưa chạy `AdaptiveMusic` theo tiến độ dungeon hay đồng bộ âm lượng từ `DungeonSettings`.
- **Outcome / after:** Có module thuần TS `src/game/dungeon/dungeonMusic.ts` ánh xạ clear progress / số quái aggro / Boss phase → `MusicState`, duck `-3 dB` khi mở Draft/Build không restart transport, freeze khi Pause/blur, giữ transport qua hitstop & transform freeze `1.4s`; `AdaptiveMusic` và `DungeonP2Audio` nhận `masterVolume * musicVolume`, `masterVolume * sfxVolume` và `muted` từ `DungeonSettings`; unit tests PASS 100%.
- **IN:** tạo `src/game/dungeon/dungeonMusic.ts`; cập nhật `src/game/AdaptiveMusic.ts` (bổ sung duck/muted nếu cần theo `SPEC-01` mà bảo toàn 100% hành vi Arena cũ); cập nhật `src/game/dungeon/p2Audio.ts` thêm `setVolume(volume)` và `setMuted(muted)`; nối music & audio mix vào host `dungeonExpeditionFixture.ts`; unit tests trong `tests/dungeon-audio.test.mjs`.
- **OUT:** chưa xây UI Settings/Tutorial (`DR-P6-CODE-02`), chưa tối ưu crowd 80–120 quái (`DR-P6-CODE-03`), không sửa asset nhạc `public/assets/music/` hoặc `combat-rev2.wav`, không phá `ArenaScene.ts`.

## Dependencies và thứ tự

- **Spec dependencies:** `K-U §2` (khóa tại `DR-P6_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P6-SPEC-01` + lock DR-P6 rev1.
- **Input artifacts:** `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/playtest/dungeonExpeditionFixture.ts`.
- **Output artifacts dự kiến:** `src/game/dungeon/dungeonMusic.ts`, cập nhật `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `tests/dungeon-audio.test.mjs`, báo cáo `docs/dungeon-redesign/evidence/DR-P6-CODE-01/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P6-CODE-01.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P6-CODE-03`, `DR-P6-VERIFY-01`.

## Việc cần làm cụ thể

1. Tạo `src/game/dungeon/dungeonMusic.ts` thuần TS triển khai `dungeonMusicState` và bộ điều phối duck `-3 dB` / hysteresis aggro / Boss phase theo đúng `K-U §2` và các vector tĩnh `U-01..U-08` (không import Phaser hay DOM).
2. Cập nhật `src/game/AdaptiveMusic.ts` (giữ tương thích ngược 100% cho `ArenaScene.ts` và `musicState()` cũ): hỗ trợ mức duck `-3 dB` khi Draft/Build mở mà không restart transport và mute/unmute mượt qua `GainNode`.
3. Cập nhật `src/game/dungeon/p2Audio.ts` bổ sung `setVolume(volume)` và `setMuted(muted)` nối vào `sound.input.gain` (clamp `0..1`, giữ nguyên `1 / voiceLimit` và duck `attacks` khi `hurt`, không tạo voice mới khi đang muted).
4. Nối `AdaptiveMusic` + `dungeonMusic.ts` + `DungeonP2Audio` vào `src/playtest/dungeonExpeditionFixture.ts` theo `DungeonSettings`, Pause/blur freeze, Draft/Build duck `-3 dB`, hitstop/transform freeze `1.4s` không restart.
5. Viết focused unit tests `tests/dungeon-audio.test.mjs` phủ toàn bộ vector `U-01..U-08`, hysteresis aggro, duck `-3 dB`, mute/volume math và hồi quy `musicState()` Arena; chạy `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings

- **Audio baseline:** 7 track trong `public/assets/music/` và `combat-rev2.wav` + `combat-rev2.json`.
- **Must not infer:** giữ nguyên quy tắc `AdaptiveMusic` là output-only WebAudio transport (không simulation timers/RNG).

## Acceptance và evidence

- [x] AC1: `dungeonMusic.ts` pass 100% vector `U-01..U-08`, không dùng `elapsed >= 60` hay `anomaly` Arena 5 phút, có hysteresis chống giật lớp khi aggro dao động.
- [x] AC2: Mở Draft/Build duck `-3 dB` giữ nguyên vị trí transport; Pause/blur freeze; hitstop & Regent transform freeze `1.4s` không restart nhạc.
- [x] AC3: `AdaptiveMusic` và `DungeonP2Audio` (`setVolume`, `setMuted`) áp đúng `masterVolume * musicVolume`, `masterVolume * sfxVolume` và `muted` từ `DungeonSettings`.
- [x] AC4: Không hồi quy `ArenaScene` / `musicState()` cũ; `npm run typecheck`, `npm test`, `npm run build` PASS.
- **Verify plan:** `npm run typecheck`, `npm test`, `npm run build` và focused unit tests `tests/dungeon-audio.test.mjs`.
- **Evidence cần có:** `docs/dungeon-redesign/evidence/DR-P6-CODE-01/README.md`, `docs/combat-v2/tasks/DR-P6-CODE-01.md`.
- **Coverage chưa kiểm / giới hạn:** cảm nhận nghe thực tế trên trình duyệt/thiết bị thật cần kiểm tại `DR-P6-VERIFY-01` và User Playtest.

## Readiness và approval

- **Blocking TBD:** phụ thuộc `DR-P6-SPEC-01` và khóa `DR-P6_LOCK.json` rev1.
- **Spec ready audit:** CHƯA CHẠY.
- **Milestone lock status:** NOT_LOCKED.
- **Execution authorized:** NO.
- **STOP nếu:** `DR-P6_LOCK.json` rev1 chưa được khóa hoặc `setVolume`/`duck` làm gãy `AdaptiveMusic` của Arena cũ.

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence: `src/game/dungeon/dungeonMusic.ts`, `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/packAi.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `package.json`, `tests/dungeon-audio.test.mjs`, [evidence](../../evidence/DR-P6-CODE-01/README.md), [card](../../../combat-v2/tasks/DR-P6-CODE-01.md).
- Technical / visual / user playtest: Technical PASS + QA PASS (`522/522` tests, typecheck & build PASS); cảm nhận nghe thực tế chờ `VERIFY-01` & User Playtest.
- NEXT ACTION: Triển khai `DR-P6-CODE-02`.
