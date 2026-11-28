# DR-P5-CODE-04 — Tích hợp Entry Full-Loop ?playtest=dungeon-p5

Parent milestone: DR-P5
Kind: CODE
Status: DONE
Revision: 1
Session assignment: 2026-11-28 (Orchestrator → Coder → Reviewer/QA)
Source: [K-X §1–6](../specs/DR-P5_EXPEDITION.md), [K-B rev7 §3.4 & §4.3](../specs/DR-P4_BOSSES.md), [R10/R12](../../REVIEW_V1.md#r10).
Lock binding: DR-P5_LOCK.json rev1 (LOCKED 2026-11-28)
Execution card: docs/combat-v2/tasks/DR-P5-CODE-04.md

## Intent và scope
- **Vấn đề / before:** `DungeonP2Run` và `dungeonFixture.ts` hiện chỉ chạy 1 map đơn lẻ (`?playtest=dungeon-p2` hoặc `dungeon-p4`), tự roll starter mỗi lần mở và không nối với `ExpeditionRun` hay `DungeonExpeditionUi`.
- **Outcome / after:** Có entry `?playtest=dungeon-p5` chơi trọn vẹn hành trình 9 node (Menu/Unlock/Ascension → Prep/Tree → Confirm Node → Map & Boss thật → Boss Settlement/Pending/Claim → Tree → Final Victory / Defeat / Reload) trong khi giữ nguyên 100% hành vi của `dungeon-p1..p4` và arena production (`main.ts`).
- **IN:** mở rộng `DungeonP2Run` nhận build/catalog/modifiers/ascension/profile từ `ExpeditionRun` (tương thích ngược constructor cũ), nối `src/playtest/dungeonExpeditionFixture.ts` và tuyến `?playtest=dungeon-p5` trong `src/entry.ts`, smoke tests tích hợp.
- **OUT:** chưa đổi entry mặc định (`main.ts` vẫn giữ nguyên arena production cho tới khi có scope chuyển đổi riêng), chưa thêm tutorial/audio P6.

## Dependencies và thứ tự
- **Spec dependencies:** `K-X` hoàn chỉnh (khóa tại `DR-P5_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P5-CODE-03`, `DR-P5-SPEC-03` + lock DR-P5 rev1.
- **Output artifacts dự kiến:** `src/playtest/dungeonExpeditionFixture.ts`, cập nhật `src/game/dungeon/p2Run.ts`, `src/entry.ts`, tests tích hợp, báo cáo `docs/dungeon-redesign/evidence/DR-P5-CODE-04/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-CODE-04.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5-VERIFY-01`.

## Việc cần làm cụ thể
1. Mở rộng `DungeonP2Run` (tương thích ngược hoàn toàn với P2/P4) để nhận `catalogSnapshot`, `initialBuild`, `runId`, `rewardSeed`, `profileId`, `modifiers`, `ascension`, và callback kết quả `normal-clear` / `final-clear` / `defeat` đúng envelope K-B §3.4.
2. Tạo `src/playtest/dungeonExpeditionFixture.ts` điều phối `ExpeditionRun` + `DungeonExpeditionUi` + vòng đời Phaser `DungeonFixture` cho từng node:
   - Khởi tạo/tải profile rework; xử lý corrupt/storage error trước khi mở combat.
   - Khi confirm node: kiểm `checkBossEntry`, dựng `WorldSession` với đúng `mapSeed`/`depth`/`ascension`/`modifiers` và truyền `entrySnapshot.adaptiveScale` vào `scaleDungeonEnemy` (`monsterHp`/`bossHp`/`damage`, giữ nguyên cửa né K-B), vào combat thật.
   - Khi Boss hạ (`normal-clear`): bank meta 1 lần, lưu pending reward cố định, hiện panel thưởng P3; claim xong chuyển sang `postBossTree` cho chỉnh build / chọn node tiếp / chủ động kết thúc.
   - Khi hạ Regent nấc 9 (`final-clear`): bank final + bonus, mở Ascension, hiện Victory Summary.
   - Khi `defeat` (kể cả đồng tick Boss chết): terminal ngay, không bank Boss hiện tại, hiện Defeat Summary.
   - Khi reload trang ở bất kỳ lúc nào: khôi phục đúng trạng thái đã lưu (entry snapshot giữa map, pending offers cố định sau Boss, hoặc màn hình terminal).
3. Thêm nhánh `?playtest=dungeon-p5` vào `src/entry.ts`.
4. Viết test tích hợp luồng nhiều node và chạy `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings
- Dùng `DR-P5-UI-T01` cho phần ngoài trận và HUD/VFX/Boss art đã nghiệm thu ở P1–P4 cho phần trong trận.

## Acceptance và evidence
- [ ] AC1: Chạy được chuỗi nhiều node liên tiếp từ nấc 1 tới nấc 9 trên `?playtest=dungeon-p5`, mang đúng build/mảnh/modifiers/Ascension qua từng node.
- [ ] AC2: Reload giữa map quay về đúng entry snapshot; reload khi đang chờ thưởng Boss giữ nguyên offers/claimId và không bank lại; reload sau Defeat/Victory không undo.
- [ ] AC3: `?playtest=dungeon-p1`, `dungeon-p2`, `dungeon-p3`, `dungeon-p4` và arena mặc định không hồi quy.
- [ ] AC4: Typecheck, toàn bộ unit tests và build PASS.

## Readiness và approval
- **Milestone lock status:** NOT_LOCKED (bắt buộc có `DR-P5_LOCK.json` rev1).
- **Execution authorized:** NO.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: `src/entry.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/playtest/dungeonActionFixture.ts`, `src/game/dungeon/p2Run.ts`, `src/game/dungeon/packCombat.ts`, `src/game/dungeon/encounters.ts`, `src/game/dungeon/bossProfile.ts`, `src/game/dungeon/warden.ts`, `src/game/dungeon/archer.ts`, `src/game/dungeon/binder.ts`, `src/game/dungeon/regent.ts`, `src/game/dungeon/wardenAdds.ts`, `src/game/dungeon/bossWaves.ts`, `src/ui/DungeonExpeditionUi.ts`, `tests/dungeon-p5-integration.test.mjs`, `tests/dungeon-p5-ui.test.mjs`, `docs/dungeon-redesign/evidence/DR-P5-CODE-04/README.md`, `docs/combat-v2/tasks/DR-P5-CODE-04.md`.
- Technical / visual / user playtest: Technical PASS (typecheck, build, 511/511 tests trên `.test-build/` sạch, Reviewer/QA độc lập PASS sau vòng fix 1); Visual & User playtest chờ VERIFY-01.
- NEXT ACTION: Chuyển sang `DR-P5-VERIFY-01`.
