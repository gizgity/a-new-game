# DR-P6-CODE-03 — Bằng chứng Tối ưu Crowd 80–120 Quái & Tích hợp Full-Run `?playtest=dungeon-p6`

Ngày chạy: 2026-11-28 · Spec: [K-U rev4 §5–6](../../planning/specs/DR-P6_EXPERIENCE.md) · Audit nguồn: [DR-P6-SPEC-02](../../planning/evidence/DR-P6-SPEC-02/README.md) · Lock: [DR-P6_LOCK.json rev1](../../planning/locks/DR-P6_LOCK.json) · Ticket: [DR-P6-CODE-03](../../planning/tickets/DR-P6-CODE-03.md) · Card A-H2: [DR-P6-CODE-03](../../../combat-v2/tasks/DR-P6-CODE-03.md).

## 1. Bảng đối chiếu Simulation Digest Bit-Identical Trước & Sau Tối ưu (`V-06`)

Mọi kịch bản chạy đủ **3.600 ticks @ 60 Hz** trên `DungeonPackCombat` / `DungeonPackAI` (hỗn hợp `grunt`, `archer`, `volatile`, `bulwark`, leader `blue`/`amber`, affix `spines`, `delayedMarks`, `snareLine`, `swift`, `rally`, `directionalGuard`, `escortSpeed`, `escortGuard`, chướng ngại vật tường và đòn đánh/di chuyển player):

| Kịch bản | Số quái | Ticks | SHA-256 Digest TRƯỚC tối ưu | SHA-256 Digest SAU tối ưu | Kết quả |
| --- | --- | --- | --- | --- | --- |
| `crowd-48` (`30–60`) | 48 | 3.600 | `8b7ff2a038d6836b4e6cc8f468708ab9ab22296361cc8f6ebd9088afa77a0435` | `8b7ff2a038d6836b4e6cc8f468708ab9ab22296361cc8f6ebd9088afa77a0435` | **100% BIT-IDENTICAL** |
| `crowd-80` (Đông) | 80 | 3.600 | `4a7bfb4562f809b0ca087a415f065a2ece2413734292f9adb6632d68dcb51853` | `4a7bfb4562f809b0ca087a415f065a2ece2413734292f9adb6632d68dcb51853` | **100% BIT-IDENTICAL** |
| `crowd-120` (Stress) | 120 | 3.600 | `5333c7704e288ca139327422246817a14156678735b2ae2f805100f6590637db` | `5333c7704e288ca139327422246817a14156678735b2ae2f805100f6590637db` | **100% BIT-IDENTICAL** |

- Bất biến gameplay giữ nguyên 100%: không giảm số quái, giữ nguyên slot AI `6 melee / 4 ranged / 2 special`, không rút ngắn hay ẩn telegraph/đạn nguy hiểm; kịch bản Boss + 5 adds (`p2-boss-adds`) xác nhận deterministic across runs.

## 2. Các tối ưu Hot Path & Tích hợp đã triển khai

- [`src/game/dungeon/packAi.ts`](../../../../src/game/dungeon/packAi.ts):
  - Thay `Map<string, ...>` + template string `${x},${y}` trong `neighbourhood()` bằng spatial hash khóa số nguyên 32-bit `((cx & 0xffff) << 16) | (cy & 0xffff)` cùng `bucketPool` và `neighboursScratch` tái dùng.
  - Tái dùng `movedActors`/`movedStates`/`movedPoints`, `contenderActors`/`contenderStates`, `candidatesScratch` + `candidatePool`, `specialScratch`, `rolesScratch` + `bidPool`, `directScratch`, `sleepingPacksScratch`, `occupiedScratch`, và comparator cấp module `orderBids`/`orderWindups` giữ nguyên thứ tự `since` / `actor.id` / `attackId`.
  - Tối ưu `defenseFor()` tái dùng `escortDefense` / `guardDefense` / guard entries theo từng brain thay cho spread `[...(actor.defense?.guards ?? [])]` mỗi lần tính sát thương.
- [`src/game/dungeon/p2View.ts`](../../../../src/game/dungeon/p2View.ts):
  - Tái dùng `this.seen`, `this.propsSeen` (`clear()` thay cho `new Set()` mỗi frame), `this.adds` Map (`clear()` + điền tại chỗ trong `advance()`), và bảng `P4_PIVOTS` tính sẵn.
  - Bổ sung **sprite pool** (`spritePool`, `MAX_SPRITE_POOL = 160`, cùng `bodyPool`) cho pack/add sprites: ẩn `setVisible(false)` khi ra khỏi `near(viewport, ...)` và tái dùng khi quay lại thay cho `destroy()`/`add.image()` liên tục; dọn sạch khi `destroy()`. Giữ nguyên 100% threat cues và đạn nguy hiểm.
- [`src/game/dungeon/p2HitView.ts`](../../../../src/game/dungeon/p2HitView.ts):
  - Tái dùng `enemyHitsScratch`, `displayedScratch`, `displayedBoxPool`, `pendingPool`, `playerBoxScratch`, `candidateBoxScratch`, `anchorBoxScratch` và `fillNumberBox` thay cho `placementOffsets.map(...)` và `[...hits].filter(...)`; giữ nguyên `numberLimit = 48`, `maskLimit = 96` và toàn bộ flash/số sát thương.
- [`src/game/dungeon/session.ts`](../../../../src/game/dungeon/session.ts) & [`src/ui/DungeonMinimap.ts`](../../../../src/ui/DungeonMinimap.ts):
  - `WorldSession.knownSince(count)` trả về `EMPTY_KNOWN` dùng chung khi `count >= knownCount` (không cấp phát `.slice()` thừa); `exit()` reset `lastCell` / `lastMaskVersion`.
  - `DungeonMinimap.update(...)` dirty-check vị trí/góc player (`> 0.5 px` / `> 0.01 rad`), `token`, `knownCount`, `entryKnown`, `bossDiscovered`, `gate`, `title`, `legend` và `aria-label` để tránh ghi SVG/DOM mỗi frame khi không đổi.
- [`src/ui/DungeonP3Hud.ts`](../../../../src/ui/DungeonP3Hud.ts), [`src/playtest/dungeonActionFixture.ts`](../../../../src/playtest/dungeonActionFixture.ts) & [`src/playtest/dungeonExpeditionFixture.ts`](../../../../src/playtest/dungeonExpeditionFixture.ts):
  - Dirty-check toàn bộ ghi DOM ở 60 Hz (`ring.hidden`, `data-p2-petrified`, `data-recharging`, `--p3-cooldown-remaining`, `data-world-overlap`, `cancel.hidden`, `joystick` `data-held`/tọa độ/CSS vars, `hotMarker.hidden`, `mapHost.dataset.gateLabel`, `openReward.hidden`, `feedback` `data-flask-feedback` & `hidden`, cache `depthLine`/`statusLine`).
- [`src/entry.ts`](../../../../src/entry.ts) & Telemetry đọc-only (`VERIFY-01`):
  - Thêm nhánh `?playtest=dungeon-p6` gọi `mountDungeonExpeditionFixture(..., { experienceP6: true })`, giữ nguyên 100% mặc định `src/main.ts` (Arena) và `?playtest=dungeon-p1..p5`.
  - Bổ sung telemetry đọc-only không can thiệp gameplay/RNG/balance trong `DungeonActionInput` (`enqueueTick`, `simTick`, `tickLag`, `telemetrySnapshot()`), `dungeonActionFixture.ts` (`markSamplesAdmitted`, `telemetry()`), và `dungeonExpeditionFixture.ts` (`simTick`, `frameDeltasMs` ring buffer `3600`, `inputLatencySamples` trên `__DR_P6_DEBUG__` đồng thời giữ `__DR_P5_DEBUG__`).
- [`tests/dungeon-crowd-perf.test.mjs`](../../../../tests/dungeon-crowd-perf.test.mjs): kiểm chứng bit-identical `48/80/120` quái (`3.600` ticks), `Boss + 5 adds`, `V-03` (`simTick - enqueueTick <= 2`), `V-11` routing `?playtest=dungeon-p6` vs `src/main.ts`, cách ly `cursebreak.save.v1` / `cursebreak.pending.v2`, và `WorldSession.knownSince` early-out.

## 3. Kết quả kiểm tra kỹ thuật
- `npm run typecheck`: PASS (`0` lỗi).
- `npm run build`: PASS (`tsc --noEmit` + `vite build`, 159 modules).
- `node --test tests/*.test.mjs`: **535/535 PASS** (`0` fail, `0` skipped), gồm `6/6` test trong `tests/dungeon-crowd-perf.test.mjs`.

## 4. Phạm vi chưa kiểm / bàn giao kế tiếp

- Benchmark 60s Chrome live (`avg FPS >= 55`, `p95 frame time <= 25 ms`), đo `event -> frame p95 <= 80 ms`, chụp 6 viewport (`VP-01..VP-06`), 4 góc, resize và bản grayscale ở `80/120` quái thuộc [`DR-P6-VERIFY-01`](../../planning/tickets/DR-P6-VERIFY-01.md).
- Thiết bị thật (Android Chrome, iOS Safari, Tablet, Desktop chuột–phím thật) giữ trạng thái **`NOT CHECKED`** cho tới khi user playtest thực tế.
