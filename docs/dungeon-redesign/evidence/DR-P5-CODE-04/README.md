# DR-P5-CODE-04 — Bằng chứng tích hợp Entry Full-Loop `?playtest=dungeon-p5`

Ngày chạy: 2026-11-28 · Spec: [K-X rev4 §1–6](../../planning/specs/DR-P5_EXPEDITION.md) · Lock: [DR-P5_LOCK.json rev1](../../planning/locks/DR-P5_LOCK.json) · Ticket: [DR-P5-CODE-04](../../planning/tickets/DR-P5-CODE-04.md) · Card A-H2: [DR-P5-CODE-04](../../../combat-v2/tasks/DR-P5-CODE-04.md).

## 1. Các module đã tạo / cập nhật
- `src/game/dungeon/encounters.ts`, `src/game/dungeon/wardenAdds.ts`, `src/game/dungeon/bossWaves.ts`, `src/game/dungeon/bossProfile.ts`, `src/game/dungeon/warden.ts`, `src/game/dungeon/archer.ts`, `src/game/dungeon/binder.ts`, `src/game/dungeon/regent.ts`:
  - Hỗ trợ tham số tùy chọn `adaptiveScale` khi `scaleDungeonEnemy(...)` cho quái thường (`kind: 'monster'`, `adaptiveScale.monsterHp`), Boss thường/Regent (`kind: 'boss' | 'final'`, `adaptiveScale.bossHp`), và sát thương (`adaptiveScale.damage`), không làm thay đổi windup, recovery, tốc đạn, bán kính hay bất kỳ cửa né K-B nào.
  - Bổ sung `applyEncounterAdaptiveScale(encounter, adaptiveScale)` scale in-place đúng 1 lần trên chính `encounter.actors` (đánh dấu bằng `WeakSet`) để `DungeonPackCombat`, `DungeonPackAI` và `DungeonDamageResolver` luôn dùng chung reference actor.
- `src/game/dungeon/packCombat.ts`:
  - Mở rộng `DungeonPackCombat` với `adaptiveScale` tùy chọn (mặc định `{ monsterHp: 1, bossHp: 1, damage: 1 }`), gọi `applyEncounterAdaptiveScale(encounter, adaptiveScale)` và truyền `adaptiveScale` xuống `prepareBossProfile(...)`.
- `src/game/dungeon/p2Run.ts`:
  - Mở rộng `DungeonP2Run` bằng tham số tùy chọn cuối `expedition?: DungeonP2ExpeditionConfig` (`{ runId, catalog, initialBuild, adaptiveScale? }`) — khi có `expedition`, bỏ qua `rollDungeonStarter`, dùng nguyên `runId`/`catalog`/`initialBuild` và truyền `adaptiveScale`; giữ nguyên 100% constructor P2/P4 cũ.
  - Bổ sung `nodeOutcome()` trả về `NodeOutcomeEnvelope` (`normal-clear` / `final-clear` / `defeat` kèm `outcomeId`, `depth`, `playerAlive`, `build`) theo K-B §3.4 / K-X §5.3.
- `src/ui/DungeonExpeditionUi.ts`:
  - Cập nhật handler `retry-storage` gọi `this.render(); this.hide(); this.onResumePendingBossReward()` khi `retryCommit()` khôi phục thành công vào pha `postBossPending`.
- `src/playtest/dungeonActionFixture.ts`:
  - Mở rộng `start(...)` nhận thêm tham số tùy chọn `expedition?: DungeonP2ExpeditionConfig` và thêm `setAuto(auto: boolean)` đồng bộ thiết lập `autoMain`; giữ nguyên hành vi P2/P3/P4.
- `src/playtest/dungeonExpeditionFixture.ts`:
  - Điều phối trọn vẹn `ExpeditionController` + `DungeonExpeditionUi` + `DungeonP3Panel` + vòng đời combat Phaser 9 node (`?playtest=dungeon-p5`):
    - Xử lý `corrupt` và `storage-write-failed` (`retryCommit()`), nối `onResumePendingBossReward` để mở ngay panel thưởng Boss sau retry.
    - Hỗ trợ mở `DungeonP3Panel` chỉnh build ngoài trận (`prep` / `postBossTree`) qua `controller.editBuild(...)`.
    - Khôi phục đúng trạng thái khi reload ở `inNode` (vào thẳng combat `entrySnapshot` sau `checkBossEntry`), `postBossPending` (mở lại đúng `offers`/`claimId`), hoặc màn summary terminal (`finalVictory` / `defeat` / `abandoned`).
    - Dọn sạch Phaser `game.destroy(true)`, `view`, `map`, `session`, `actionControls`, `p2Audio` khi chuyển giữa các node.
    - Cung cấp hook chẩn đoán chỉ đọc `window.__DR_P5_DEBUG__`.
- `src/entry.ts`:
  - Bổ sung nhánh `?playtest=dungeon-p5` gọi `mountDungeonExpeditionFixture`, giữ nguyên 100% `dungeon-p1..p4` và `main` mặc định.
- `tests/dungeon-p5-integration.test.mjs` & `tests/dungeon-p5-ui.test.mjs`:
  - Kiểm chứng hành trình 9 nấc liên tiếp, `AdaptivePowerScale` trên quái & Boss giữ nguyên reference actor và không đổi timing/radius/không nhân đôi, reload `inNode` / `postBossPending` / `defeat` (kể cả đồng tử trận), `retry-storage` → `postBossPending` gọi `onResumePendingBossReward` và xóa cờ lỗi, tách biệt save Arena cũ, và tương thích ngược `DungeonP2Run` cũ.

## 2. Kết quả kiểm tra kỹ thuật
- Xóa `.test-build/` và chạy lại toàn bộ 4 lệnh `tsc` trong `package.json`: PASS (`0` lỗi).
- `node --test tests/*.test.mjs`: `511/511` PASS (`0` fail, gồm `4/4` tại `tests/dungeon-p5-integration.test.mjs` và `2/2` tại `tests/dungeon-p5-ui.test.mjs`).
- `npm run typecheck`: PASS (`0` lỗi).
- `npm run build` (`tsc --noEmit && vite build`): PASS.
- Lưu ý môi trường: Kiểm tra trực quan và chơi thử thực tế trên trình duyệt/thiết bị thực cho `?playtest=dungeon-p5` thuộc phạm vi `DR-P5-VERIFY-01`.
