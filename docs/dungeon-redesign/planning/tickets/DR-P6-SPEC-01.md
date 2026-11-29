# DR-P6-SPEC-01 — Đặc tả Adaptive Audio, Tutorial 3 Nhóm, Settings & Blur Lifecycle

Parent milestone: DR-P6
Kind: SPEC
Status: DONE
Revision: 2
dependsOn: DR-P6-PLAN-01
Session assignment: `/feature-planning next` · 2026-11-28
Source: [R10](../../REVIEW_V1.md#r10), [K-X rev4 §4–5](../specs/DR-P5_EXPEDITION.md), [K-U rev2 §2–3](../specs/DR-P6_EXPERIENCE.md), [DR-P6 Plan](../DR-P6_PLAN.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P6-SPEC-01.md)

## Intent và scope

- **Vấn đề / before:** `AdaptiveMusic.ts` đang dùng `elapsed >= 60` và `anomaly` của Arena 5 phút; `DungeonP2Audio` chưa nhận `masterVolume * sfxVolume` và `muted`; `DungeonSettings` có 7 trường default R10 nhưng chưa có cờ `tutorialDismissed`, chưa có module `dungeonTutorial.ts` cho 3 nhóm hint R10, và `dungeonExpeditionFixture.ts` chưa tự động pause + xóa held input + buộc nhấn Continue (fresh-press) khi mất focus (`blur` / `visibilitychange`).
- **Outcome / after:** `K-U §2–3` hoàn chỉnh không còn TBD (đóng `G-P6-01` và `G-P6-02`), kèm 16 vector kiểm chứng tĩnh `U-01..U-16` chứng minh deterministic mapping nhạc, duck `-3 dB`, volume/mute mix, tutorial 3 nhóm + Skip, backward-compatible `DungeonSettings`, blur/visibility fresh-press và bộ i18n keys `vi`/`en`.
- **IN:** hợp đồng `dungeonMusicState`, ngưỡng clear progress / số quái aggro / Boss phase, duck `-3 dB` giữ transport, lifecycle freeze khi pause/blur và không restart khi hitstop/transform freeze; API `setVolume`/`setMuted` của `DungeonP2Audio`; state machine `dungeonTutorial.ts` (3 nhóm + Skip + `tutorialDismissed`); hành vi `reduceCameraShake`; lifecycle blur/visibility/fresh-press/resize; danh sách key `vi`/`en` mới.
- **OUT:** chưa viết code production (`src/`), chưa vẽ mockup UI (`DR-P6-CONCEPT-01`), chưa lập protocol đo thiết bị/FPS (`DR-P6-SPEC-02`), không tạo resource/timer gameplay giả ngoài simulation.

## Dependencies và thứ tự

- **Spec dependencies:** K-W rev2, K-A rev1, K-E rev1, K-B rev7, K-X rev4.
- **Artifact/task dependencies:** `DR-P6-PLAN-01`.
- **Input artifacts:** `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md` (rev1), `src/game/AdaptiveMusic.ts`, `src/game/dungeon/p2Audio.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/actionInput.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/i18n.ts`.
- **Output artifacts dự kiến:** cập nhật `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md` (§2–3), báo cáo 16 vector tĩnh `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-01/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P6-SPEC-01.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P6-CONCEPT-01`, `DR-P6-CODE-01`, `DR-P6-CODE-02`.

## Việc cần làm cụ thể

1. Audit `AdaptiveMusic.ts` (`MusicState`, `MUSIC`, `update`, `setVolume`, `duckBus`) và `p2Audio.ts` (`DungeonP2Audio`, `sound.input`), chốt công thức `dungeonMusicState` dựa trên clear progress, số quái đang aggro (có hysteresis chống nhấp nháy), Boss phase (`warden`/`archer`/`binder`/`regent` pha 1/pha 2 `enraged`) và trạng thái terminal (`victory`/`defeat`).
2. Chốt quy tắc mix & lifecycle audio: duck `-3 dB` (`10^(-3/20)`) khi mở Draft/Build không restart transport; pause/blur đóng băng (`freeze`); hitstop/transform freeze `1.4s` giữ nguyên transport; truyền `muted ? 0 : masterVolume * musicVolume` vào `AdaptiveMusic` và `masterVolume * sfxVolume` + `muted` vào `DungeonP2Audio`.
3. Thiết kế state machine `dungeonTutorial.ts` cho 3 nhóm hint tại chỗ vào an toàn (Nhóm 1: di chuyển + Dash; Nhóm 2: main auto/override + 2 skill phụ; Nhóm 3: bình máu charge + Draft/Tree), điều kiện trigger/advance/Skip và cờ optional `tutorialDismissed?: boolean` tương thích ngược `DungeonProfileV1 schemaVersion: 1`.
4. Chốt hợp đồng Settings live (`locale`, `autoMain`, `masterVolume`, `musicVolume`, `sfxVolume`, `muted`, `reduceCameraShake`, nút xem lại hướng dẫn), hành vi `reduceCameraShake` trong dungeon và ma trận sự kiện `blur` / `visibilitychange` / `resize` bảo đảm `flushInput()` + dừng auto-fire + buộc nhấn Continue (fresh-press, không click-through).
5. Liệt kê đầy đủ i18n keys `vi`/`en` mới cho Settings, Pause và 3 nhóm Tutorial; xây dựng và kiểm chứng 16 vector tĩnh `U-01..U-16` tại `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-01/README.md`.

## Visual/audio/UI bindings

- **Audio baseline:** 7 track đã duyệt trong `public/assets/music/` (`arena-base`, `tension`, `anomaly`, `boss-core`, `enraged`, `victory`, `defeat`) và SFX pack `combat-rev2.wav` + `combat-rev2.json`.
- **Must not infer:** không coi mapping mới đã được User Audio Listening Acceptance; chỉ khóa đặc tả logic mapping để bước `CODE-01` và user audition/playtest kiểm chứng thực tế.
- **UI vi/en:** mọi chuỗi hiển thị Settings/Tutorial/Pause phải định nghĩa key cho cả `vi` và `en`, không hardcode vào UI.

## Acceptance và evidence

- [x] AC1: `K-U §2` hoàn chỉnh, đóng `G-P6-01`: mọi trạng thái dungeon (ngoài trận, khám phá ít/đông quái, Boss thường, Final pha 1/pha 2, Draft/Build duck `-3 dB`, Pause/blur, hitstop/transform freeze, Victory/Defeat) có transition deterministic (`dungeonMusicState`), không phụ thuộc `elapsed >= 60` hay Arena `anomaly`.
- [x] AC2: `K-U §3` hoàn chỉnh, đóng `G-P6-02`: 3 nhóm hint Tutorial + Skip + `tutorialDismissed` tương thích ngược `schemaVersion: 1`, không tạo reward/NPC/arena phụ; lifecycle blur/visibility/fresh-press và `reduceCameraShake` không còn TBD.
- [x] AC3: Có đủ 16 vector tĩnh `U-01..U-16` trong [evidence/DR-P6-SPEC-01/README.md](../evidence/DR-P6-SPEC-01/README.md) kèm danh sách key `vi`/`en` đầy đủ.
- [x] AC4: Không thay đổi số liệu balance R01–R09 hay can thiệp save Arena cũ.
- **Verify plan:** rà soát tĩnh chéo K-U §2–3 với `AdaptiveMusic.ts`, `p2Audio.ts`, `expeditionProfile.ts`, `actionInput.ts` và chạy kiểm 16 vector tĩnh.
- **Evidence cần có:** [DR-P6_EXPERIENCE.md](../specs/DR-P6_EXPERIENCE.md), [evidence/DR-P6-SPEC-01/README.md](../evidence/DR-P6-SPEC-01/README.md), [docs/combat-v2/tasks/DR-P6-SPEC-01.md](../../../combat-v2/tasks/DR-P6-SPEC-01.md).
- **Coverage chưa kiểm / giới hạn:** cảm nhận nghe thực tế (listening test) và visual mockup chưa thuộc ticket này.

## Readiness và approval

- **Blocking TBD:** `G-P6-01`, `G-P6-02` đã đóng ở `K-U rev2`.
- **Spec ready audit:** CHƯA CHẠY (chờ hoàn tất `DR-P6-SPEC-02` và `DR-P6-CONCEPT-01`).
- **Milestone lock status:** NOT_LOCKED (design-only trước lock).
- **Execution authorized:** `/feature-planning next` · 2026-11-28.
- **STOP nếu:** thiếu nguồn baseline `AdaptiveMusic` hoặc phát hiện xung đột với `K-A`/`K-E`/`K-B`/`K-X` đã khóa.

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence: [K-U rev2](../specs/DR-P6_EXPERIENCE.md), [Bộ vector U-01..U-16](../evidence/DR-P6-SPEC-01/README.md), [Card A-H2](../../../combat-v2/tasks/DR-P6-SPEC-01.md). Chưa commit.
- Technical / visual / user playtest: Technical (design spec) PASS · Visual/Playtest N/A.
- NEXT ACTION: Chờ điều phối viên kiểm tra QA và chuyển bước kế (`DR-P6-SPEC-02` / `DR-P6-CONCEPT-01`).
