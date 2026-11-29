# DR-P6 — Trải nghiệm full-run và nghiệm thu

Revision: 1 · 2026-11-28 · PLANNING.  
Nguồn: [draft intent DR-P6](MILESTONE_DRAFTS.md#dr-p6--trải-nghiệm-full-run-và-nghiệm-thu), [P0 §4–6](DR-P0_PLAN.md#4-coverage-matrix-toàn-release), [R10/R11/R12](../REVIEW_V1.md#r10), [C09 “all y”](../DESIGN_CHECKLIST.md#c09--duyệt12mục-và-bổ-sung-planningspec-lock-2026-11-14).

## Mục tiêu và phạm vi

Hoàn thiện trải nghiệm hành trình dungeon 9 nấc trọn vẹn trên cả hai nền tảng touch (mobile/tablet) và keyboard–mouse (desktop) theo chuẩn Mobile-first + Desktop-equivalent: hệ thống Adaptive Music & SFX Mix nối với `DungeonSettings`, Tutorial 3 nhóm hint có nút Skip, Settings Panel trong Menu & Pause nối thật vào âm lượng/tắt tiếng/autoMain/ngôn ngữ/giảm rung camera, Pause/Blur/Visibility lifecycle bảo đảm fresh-press (không tự đánh khi quay lại tab), tối ưu hiệu năng cảnh đông 80–120 quái giữ kết quả mô phỏng bit-identical, tích hợp hoàn chỉnh qua `?playtest=dungeon-p6` và đo đạc đủ 6 viewport, input latency và FPS theo R12.

- **IN (R10–R12):** K-U (`specs/DR-P6_EXPERIENCE.md`), adaptive music dungeon (`dungeonMusic.ts`) + volume/mute SFX (`p2Audio.ts`), tutorial 3 nhóm (`dungeonTutorial.ts`), Settings Menu/Pause & lifecycle blur/visibility/fresh-press, sửa lỗi hiển thị badge `MỞ` sát chữ ở `320px` từ [DR-P5-VERIFY-01](../evidence/DR-P5-VERIFY-01/README.md), tối ưu hot path 80–120 quái, đo đạc Chrome đa viewport/latency/FPS và checklist bàn giao playtest tách rõ `Technical` / `Visual` / `User Playtest (NOT CHECKED)`.
- **OUT:** không mở lại content/cosmetic/archive/cloud save mới, không tự cân bằng lại balance/winrate hoặc ép các build cùng DPS ngoài baseline R01–R09, **không** thay đổi entry mặc định `src/main.ts` (Arena cũ) và **không** đọc/ghi/migrate save Arena cũ (`cursebreak.save.v1`, `cursebreak.pending.v2`). Quyết định chuyển entry mặc định từ Arena sang Dungeon là bước phát hành riêng do user duyệt sau khi DR-P6 đạt nghiệm thu.

## Audit nguồn và call site

| Hợp đồng / vùng | Nguồn thật đã đối chiếu (2026-11-28, nhánh `main`) | Khoảng trống DR-P6 cần giải |
| --- | --- | --- |
| Entry & bảo vệ Arena | [entry.ts](../../../src/entry.ts), [main.ts](../../../src/main.ts), [progression.ts](../../../src/game/progression.ts) | `entry.ts` định tuyến `?playtest=dungeon-p1..p5`, mặc định `main.ts`. DR-P6 giữ nguyên `main.ts` và save Arena (`cursebreak.save.v1`/`pending.v2`), tích hợp full-run qua `?playtest=dungeon-p6` (dùng chung/nâng cấp host `dungeonExpeditionFixture.ts`). |
| Adaptive Music & assets | [AdaptiveMusic.ts](../../../src/game/AdaptiveMusic.ts), `public/assets/music/` (7 track `.flac`/`.wav`: `arena-base`, `tension`, `anomaly`, `boss-core`, `enraged`, `victory`, `defeat`) | `musicState()` hiện dùng `elapsed >= 60` và `anomaly` của Arena 5 phút. Cần viết `src/game/dungeon/dungeonMusic.ts` thuần TS map clear progress / số quái aggro / Boss phase → `MusicState`, duck `-3 dB` khi mở Draft/Build giữ nguyên transport, freeze khi Pause/blur, không restart khi hitstop/transform freeze, nhận `masterVolume * musicVolume` + `muted`. |
| SFX Dungeon | [p2Audio.ts](../../../src/game/dungeon/p2Audio.ts), [p2AudioCues.ts](../../../src/game/dungeon/p2AudioCues.ts) | Dùng `combat-rev2.wav` + `combat-rev2.json`, `voiceLimit = 8`, duck `attacks` khi `hurt`. Hiện chưa nhận `masterVolume * sfxVolume` và `muted` từ `DungeonSettings` → bổ sung API `setVolume(volume)` / `setMuted(muted)` sạch. |
| Profile & Settings | [expeditionProfile.ts](../../../src/game/dungeon/expeditionProfile.ts) (`DungeonSettings`, `DungeonProfileV1`) | Đã có đủ 7 trường default R10 (`locale: 'vi'`, `autoMain: true`, `masterVolume: 0.8`, `musicVolume: 0.45`, `sfxVolume: 0.8`, `muted: false`, `reduceCameraShake: false`), nhưng chưa có UI chỉnh âm lượng/shake/tutorial và chưa có cờ optional `tutorialDismissed?: boolean` (tương thích ngược `schemaVersion: 1`). |
| UI, Host & Camera/Shake | [DungeonExpeditionUi.ts](../../../src/ui/DungeonExpeditionUi.ts), [dungeonExpeditionFixture.ts](../../../src/playtest/dungeonExpeditionFixture.ts), [DungeonP3Panel.ts](../../../src/ui/DungeonP3Panel.ts), [dungeonP5.css](../../../src/ui/dungeonP5.css), [camera.ts](../../../src/game/dungeon/camera.ts), [ArenaScene.ts](../../../src/game/ArenaScene.ts) | Đã chạy full-loop 9 node ở DR-P5. Thiếu: (a) Settings panel trong Menu & Pause nối thật Audio/`reduceCameraShake`/AutoMain/Locale; (b) Tutorial 3 nhóm hint + Skip; (c) blur/visibility auto-pause + nhấn Continue (fresh-press, không tự đánh khi quay lại tab); (d) sửa nhãn `MỞ` chạm chữ tại `320px` ([DR-P5-VERIFY-01](../evidence/DR-P5-VERIFY-01/README.md)); (e) đo đạc 6 viewport/FPS/input latency R12. |
| Legacy Tutorial | [Tutorial.ts](../../../src/game/Tutorial.ts) | Gắn với `CombatWorld` của Arena cũ, không tái dùng logic. DR-P6 tạo mới `src/game/dungeon/dungeonTutorial.ts` thuần TS cho 3 nhóm hint R10. |
| Crowd hot path & i18n | [session.ts](../../../src/game/dungeon/session.ts), [packAi.ts](../../../src/game/dungeon/packAi.ts), [p2View.ts](../../../src/game/dungeon/p2View.ts), [p2HitView.ts](../../../src/game/dungeon/p2HitView.ts), [p4BossVfxView.ts](../../../src/game/dungeon/p4BossVfxView.ts), [i18n.ts](../../../src/i18n.ts) | Chưa có benchmark 60s cho mức `30–60 / 80 / 120` quái và rà soát cấp phát mảng/object/DOM trong tick & frame; chưa có key `vi/en` cho Settings âm lượng/shake, Tutorial 3 nhóm, Pause Continue/blur. |

## Hợp đồng và lộ trình

[K-U nháp rev1](specs/DR-P6_EXPERIENCE.md) gom toàn bộ hợp đồng của DR-P6, hoàn thiện qua hai ticket SPEC và một ticket CONCEPT trước khi khóa `DR-P6_LOCK.json` rev1. Các ticket CODE/VERIFY chỉ chạy sau khi user duyệt khóa DR-P6.

| Giai đoạn | Ticket | Output |
| --- | --- | --- |
| Planning | [PLAN-01](tickets/DR-P6-PLAN-01.md) | Plan, audit source, K-U nháp rev1, DAG 8 ticket và coverage matrix |
| Design cơ chế | [SPEC-01](tickets/DR-P6-SPEC-01.md) | Hoàn thiện K-U §2–3: Adaptive Music mapping/duck `-3 dB`/mix/lifecycle, Tutorial 3 nhóm + Skip, Settings/Blur/Fresh-press, i18n keys `vi/en`, 16 vector tĩnh `U-01..U-16` |
| Design đo đạc & nghiệm thu | [SPEC-02](tickets/DR-P6-SPEC-02.md) | Hoàn thiện K-U §5–6: ma trận 6 viewport R12, protocol đo input `≤ 2 tick` / `p95 ≤ 80 ms`, benchmark crowd 60s (`30–60 / 80 / 120`), quy tắc tối ưu bit-identical, thiết bị đại diện & ranh giới `NOT CHECKED`, kịch bản C21 build yếu/mạnh, chiến lược `?playtest=dungeon-p6` |
| Design hình/UI | [CONCEPT-01](tickets/DR-P6-CONCEPT-01.md) | Đối chiếu ≥3 game tương tự + mockup HTML/PNG thực tế trên 320/390/844/768×1024/1440 (`vi`/`en` & thang xám) cho Settings Panel (Menu/Pause), Pause Overlay, Tutorial 3-nhóm Banner & sửa badge `MỞ` 320px → user duyệt target `DR-P6-UI-T01` |
| Lock P6 | Readiness audit → `DR-P6_LOCK.json` rev1 (dự kiến) | Khóa K-U hoàn thiện (`SPEC-01` + `SPEC-02`) và target `DR-P6-UI-T01` trước mở khóa CODE/VERIFY |
| Runtime | [CODE-01](tickets/DR-P6-CODE-01.md) → [CODE-02](tickets/DR-P6-CODE-02.md) → [CODE-03](tickets/DR-P6-CODE-03.md) | `CODE-01`: `dungeonMusic.ts` + nối `AdaptiveMusic`/`DungeonP2Audio` + tests; `CODE-02`: `dungeonTutorial.ts`, `tutorialDismissed`, Settings Menu/Pause + Tutorial banner + blur/fresh-press + `reduceCameraShake` + sửa `MỞ` 320px + i18n; `CODE-03`: tối ưu hot path 80–120 quái (bit-identical) + `?playtest=dungeon-p6` + tests |
| Kiểm và bàn giao | [VERIFY-01](tickets/DR-P6-VERIFY-01.md) | Typecheck/build/full unit tests, 9-node full-loop + reload/death/abandon/final trace, đo input latency & FPS `30–60/80/120` trên Chrome live, chụp 6 viewport + 4 góc + thang xám đối chiếu `DR-P6-UI-T01`, checklist playtest & mục `NOT CHECKED` |

## Coverage và điều kiện đạt

| Yêu cầu (P0 / Baseline) | Spec | Owner và bằng chứng cần có | Gap chặn lock |
| --- | --- | --- | --- |
| C02 · R01/R10: input parity touch & desktop, hold-release/cancel/fresh-press/blur-resize | K-U §3, §5 | SPEC-01/02 + CODE-02 + VERIFY-01. Blur/visibility auto-pause xóa held input, quay lại nhấn Continue mới đánh; resize không kẹt phím/chạm. | `G-P6-02`, `G-P6-04` |
| C13 · R06/R11: camera/HUD lane envelope, 4 góc/biên, không che Player/cue | K-U §4, §5 | CONCEPT-01 + CODE-02 + VERIFY-01. Chụp 4 góc & 6 viewport xác nhận Tutorial/Settings/Pause/HUD không che Player hoặc telegraph. | `G-P6-03`, `G-P6-04` |
| C21 · R09: power feel build yếu/mạnh, route bất lợi, không ép DPS/winrate | K-U §6 | SPEC-02 + VERIFY-01. Kịch bản quan sát fodder/Boss time build yếu vs mạnh không đặt hard-timer hay phạt build. | `G-P6-05` |
| C24 (settings) · R10: 7 settings default R10 + `tutorialDismissed`, tách save Arena | K-U §3 | SPEC-01 + CODE-01/02 + VERIFY-01. UI chỉnh live 7 trường + replay tutorial, persist trong `cursebreak.dungeon.profile.v1`, không đụng `cursebreak.save.v1`. | `G-P6-02` |
| C25 · R10: screen flow, pause/resume/blur, `vi`/`en`, no click-through | K-U §3, §4 | SPEC-01 + CONCEPT-01 + CODE-02 + VERIFY-01. State matrix, mọi label qua `t(key)`/`tf`, đóng panel/quay lại tab không click-through hay auto-cast phụ. | `G-P6-02`, `G-P6-03` |
| C26 · R10: tutorial 3 nhóm có Skip + adaptive audio không 5-phút/anomaly | K-U §2, §3 | SPEC-01 + CODE-01/02 + VERIFY-01. 3 nhóm hint tại chỗ vào an toàn; music map progress/aggro/Boss phase, duck `-3 dB` khi Draft/Build, freeze khi Pause/blur, giữ qua hitstop. | `G-P6-01`, `G-P6-02` |
| C29 (UI Settings/Tutorial/Pause) · R11: target duyệt + sửa `MỞ` 320px | K-U §4 | CONCEPT-01 + CODE-02 + VERIFY-01. Đối chiếu ≥3 game, mockup đa viewport `vi`/`en`/thang xám, nút ≥44 CSS px, sửa badge `MỞ` sát chữ ở `320px` từ `DR-P5-VERIFY-01`. | `G-P6-03` |
| C30 · R12: input `≤ 2 tick` / `p95 ≤ 80 ms`, 6 viewport, 44 CSS px, 4 góc | K-U §5 | SPEC-02 + CODE-03 + VERIFY-01. Protocol đo + báo cáo số đo Chrome live trên `320/390/844/768×1024/1440×1000/1920×1080`, liệt kê thiết bị đại diện & mục `NOT CHECKED`. | `G-P6-04` |
| C31 · R12: crowd `30–60 / 80 / 120` 60s, grayscale & threat priority, không hạ luật | K-U §5 | SPEC-02 + CODE-03 + VERIFY-01. Tối ưu hot path giữ digest bit-identical; báo cáo avg/p95 FPS và thang xám; không cắt quái hay cue theo thiết bị. | `G-P6-04` |
| C32 · R12 amended: full-run 9 node, entry `?playtest=dungeon-p6`, bảo vệ Arena, nghiệm thu tách lớp | K-U §6 | SPEC-02 + CODE-03 + VERIFY-01. Full trace 9 node + reload/death/abandon/final + hồi quy `dungeon-p1..p5` & Arena `main.ts`; tách `Technical` / `Visual` / `User Playtest`. | `G-P6-05` |

**Bước tiếp theo:** thực hiện [DR-P6-SPEC-01](tickets/DR-P6-SPEC-01.md) và [DR-P6-SPEC-02](tickets/DR-P6-SPEC-02.md) sau khi đăng ký milestone DR-P6 vào ledger theo luồng `/feature-planning next`.
