# DR-P6-CODE-02 — Tutorial 3 Nhóm, Settings Panel, Pause/Blur Lifecycle & Sửa Badge 320px

Parent milestone: DR-P6
Kind: CODE
Status: DONE
Revision: 1
dependsOn: DR-P6-SPEC-01, DR-P6-CONCEPT-01
Session assignment: Orchestrator -> Coder (flash) -> Reviewer/QA (inherit)
Source: [K-U §3–4](../specs/DR-P6_EXPERIENCE.md), [DR-P6-SPEC-01](DR-P6-SPEC-01.md), [DR-P6-CONCEPT-01](DR-P6-CONCEPT-01.md), [R10/R11](../../REVIEW_V1.md#r10), [DR-P5-VERIFY-01](../../evidence/DR-P5-VERIFY-01/README.md).
Lock binding: LOCKED (`DR-P6_LOCK.json` rev1)
Execution card: [DR-P6-CODE-02](../../../combat-v2/tasks/DR-P6-CODE-02.md)

## Intent và scope

- **Vấn đề / before:** Người chơi mới vào dungeon chưa có 3 nhóm hint R10 + Skip; `DungeonSettings` thiếu cờ `tutorialDismissed`; Menu và Pause chưa có Settings panel nối live vào Audio/`reduceCameraShake`/AutoMain/Locale; mất focus (`blur`/`visibilitychange`) chưa tự động pause + buộc nhấn Continue (fresh-press); và nhãn góc `MỞ` trên Tree 3 cột `320px` bị chạm chữ tên Boss ([DR-P5-VERIFY-01](../../evidence/DR-P5-VERIFY-01/README.md)).
- **Outcome / after:** Có `src/game/dungeon/dungeonTutorial.ts` thuần TS cho 3 nhóm hint + Skip; `DungeonSettings` hỗ trợ `tutorialDismissed?: boolean` tương thích ngược `schemaVersion: 1`; Menu (`DungeonExpeditionUi`) & Pause (`DungeonP3Panel`) có Settings panel theo đúng target `DR-P6-UI-T01`; Tutorial banner không che Player/cues; `blur`/`visibilitychange` auto-pause + `flushInput()` + nhấn Continue fresh-press; `reduceCameraShake` nối live; nhãn `MỞ` `320px` sạch; đủ key `vi`/`en` trong `src/i18n.ts` và unit tests PASS.
- **IN:** tạo `src/game/dungeon/dungeonTutorial.ts`; cập nhật `src/game/dungeon/expeditionProfile.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`, `src/ui/dungeonP5.css`, `src/playtest/dungeonExpeditionFixture.ts`, `src/i18n.ts`; unit tests trong `tests/dungeon-tutorial-settings.test.mjs`.
- **OUT:** không tái dùng logic `src/game/Tutorial.ts` (Arena cũ), không tối ưu hot path crowd 80–120 quái (`DR-P6-CODE-03`), không sửa save Arena cũ (`cursebreak.save.v1`/`pending.v2`), không tự đổi entry mặc định `src/main.ts`.

## Dependencies và thứ tự

- **Spec dependencies:** `K-U §3–4` và target `DR-P6-UI-T01` (khóa tại `DR-P6_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P6-SPEC-01`, `DR-P6-CONCEPT-01` + lock DR-P6 rev1.
- **Input artifacts:** `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md`, `src/game/dungeon/expeditionProfile.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`, `src/ui/dungeonP5.css`, `src/playtest/dungeonExpeditionFixture.ts`, `src/i18n.ts`.
- **Output artifacts dự kiến:** `src/game/dungeon/dungeonTutorial.ts`, cập nhật các file profile/UI/fixture/i18n trên, `tests/dungeon-tutorial-settings.test.mjs`, báo cáo `docs/dungeon-redesign/evidence/DR-P6-CODE-02/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P6-CODE-02.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P6-CODE-03`, `DR-P6-VERIFY-01`.

## Việc cần làm cụ thể

1. Tạo `src/game/dungeon/dungeonTutorial.ts` thuần TS quản lý 3 nhóm hint R10 (Nhóm 1: di chuyển + Dash; Nhóm 2: main auto/override + 2 phụ; Nhóm 3: bình charge + Draft/Tree), trạng thái Skip và đồng bộ cờ `tutorialDismissed`.
2. Mở rộng `DungeonSettings` trong `src/game/dungeon/expeditionProfile.ts` với `tutorialDismissed?: boolean` (mặc định `false`, parse an toàn dữ liệu cũ `schemaVersion: 1` không chứa trường này) và action cập nhật settings atomic.
3. Triển khai Settings Panel dùng chung/đồng bộ trong Menu (`DungeonExpeditionUi.ts`) và Pause (`DungeonP3Panel.ts`) theo đúng target `DR-P6-UI-T01`: thanh chỉnh `Master`/`Music`/`SFX`, toggle `Mute All`, `Auto Main`, `Reduce Camera Shake`, `Locale` (`vi`/`en`), và nút xem lại/đặt lại hướng dẫn; sửa layout badge `MỞ` trên hàng 3 node ở `320px` trong `dungeonP5.css` / `DungeonExpeditionUi.ts`.
4. Triển khai Tutorial 3-nhóm Hint Banner + Pause Overlay (Continue fresh-press) + lifecycle `window blur` / `document.visibilitychange` + nối `reduceCameraShake` và sync live settings (`AdaptiveMusic`, `DungeonP2Audio`, `actionControls.setAuto`, `locale`) trong `src/playtest/dungeonExpeditionFixture.ts`.
5. Bổ sung đầy đủ i18n keys `vi` và `en` trong `src/i18n.ts` (không hardcode text UI); viết `tests/dungeon-tutorial-settings.test.mjs` kiểm vector `U-09..U-16`, tương thích ngược profile cũ, fresh-press sau blur và parity `vi`/`en`; chạy `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings

- **Target ID:** `DR-P6-UI-T01` (bắt buộc đã đạt User Visual Approval trước lock).
- **Must match:** bố cục Settings/Pause/Tutorial banner, nút `≥ 44 CSS px`, sửa badge `MỞ` `320px`, không che Player/telegraph/4 góc HUD.
- **UI vi/en & lifecycle:** mọi text qua `t(key)` / `tf(key, vars)`; blur/visibility luôn pause + flush input + chờ nhấn Continue mới resume.

## Acceptance và evidence

- [x] AC1: `dungeonTutorial.ts` hoàn chỉnh 3 nhóm hint + Skip + `tutorialDismissed` (tương thích ngược profile P5 `schemaVersion: 1`), không tạo arena/NPC/reward giả.
- [x] AC2: Settings panel trong Menu & Pause chỉnh live được toàn bộ 7 trường R10 + replay tutorial, lưu bền vững vào `cursebreak.dungeon.profile.v1` và áp ngay vào Audio/`reduceCameraShake`/AutoMain/Locale.
- [x] AC3: `blur`/`visibilitychange` tự động pause, xóa held input; quay lại tab vẫn dừng ở Pause cho tới khi nhấn Continue (fresh-press, không click-through hay auto-cast phụ).
- [x] AC4: Khớp `DR-P6-UI-T01`, sửa sạch nhãn `MỞ` 320px, đủ key `vi`/`en`, `npm run typecheck`, `npm test`, `npm run build` PASS.
- **Verify plan:** `npm run typecheck`, `npm test`, `npm run build` và focused unit tests `tests/dungeon-tutorial-settings.test.mjs`.
- **Evidence cần có:** `docs/dungeon-redesign/evidence/DR-P6-CODE-02/README.md`, `docs/combat-v2/tasks/DR-P6-CODE-02.md`.
- **Coverage chưa kiểm / giới hạn:** kiểm render Chrome đa viewport & touch sẽ thực hiện ở `DR-P6-VERIFY-01`.

## Readiness và approval

- **Blocking TBD:** phụ thuộc `DR-P6-SPEC-01`, `DR-P6-CONCEPT-01` và khóa `DR-P6_LOCK.json` rev1.
- **Spec ready audit:** CHƯA CHẠY.
- **Milestone lock status:** NOT_LOCKED.
- **Execution authorized:** NO.
- **STOP nếu:** `DR-P6-UI-T01` chưa đạt User Visual Approval hoặc `DR-P6_LOCK.json` rev1 chưa được khóa.

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence: `src/game/dungeon/dungeonTutorial.ts`, `src/game/dungeon/expeditionProfile.ts`, `src/game/dungeon/actionInput.ts`, `src/i18n.ts`, `src/ui/dungeonP5.css`, `src/ui/DungeonSettingsView.ts`, `src/ui/DungeonExpeditionUi.ts`, `src/ui/DungeonP3Panel.ts`, `src/ui/DungeonP3Hud.ts`, `src/playtest/dungeonActionFixture.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `package.json`, `tests/dungeon-tutorial-settings.test.mjs`, `tests/dungeon-expedition-profile.test.mjs`, [evidence](../../evidence/DR-P6-CODE-02/README.md), [card](../../../combat-v2/tasks/DR-P6-CODE-02.md).
- Technical / visual / user playtest: Technical PASS + QA PASS (`529/529` tests, typecheck & build PASS); visual đa viewport & touch chờ `DR-P6-VERIFY-01` & User Playtest.
- NEXT ACTION: Triển khai `DR-P6-CODE-03`.
