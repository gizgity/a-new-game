# DR-P5-CODE-01 — Bằng chứng triển khai Generator cây 9 nấc, 22 Modifier, K-B & Lực chiến ẩn

Ngày chạy: 2026-11-28 · Spec: [K-X rev4 §2–3, §4.3](../../planning/specs/DR-P5_EXPEDITION.md) · Lock: [DR-P5_LOCK.json rev1](../../planning/locks/DR-P5_LOCK.json) · Ticket: [DR-P5-CODE-01](../../planning/tickets/DR-P5-CODE-01.md) · Card A-H2: [DR-P5-CODE-01](../../../combat-v2/tasks/DR-P5-CODE-01.md).

## 1. Các module đã tạo / cập nhật
- `src/game/config/dungeonExpedition.ts`: hằng số cấu hình R04/R05 (`INITIAL_ACTIVE_IDS`, `INITIAL_SUPPORT_IDS`, `UNLOCK_CATALOG`, `BASE_BOSS_POINTS`, `BASE_CLEAR_BONUS`, `ASCENSION_POINT_PERCENT`), bảng 22 modifier `EXPEDITION_MODIFIERS` (`B01–B10`, `D01–D12` kèm `D06: 35`, `D07: 15`, `D08: 6`), `EXPEDITION_TIERS`, `FORBIDDEN_NODE_TRIPLE = ['D04', 'D05', 'D12']`, và hằng số Lực chiến ẩn §4.3 (`COMBAT_POWER_BASE_DPS = 165`, `EXPECTED_POWER_BY_DEPTH`, `EXPECTED_ASCENSION_FACTOR`, `ADAPTIVE_POWER_SCALE`).
- `src/game/dungeon/expeditionModifiers.ts`: `rollNodeModifiers`, `rollTreeModifiers` (phân số rút gọn `gcd`, DP `minIncoming` lọc mod `+0`, cấm trùng ID cùng node, cấm bộ ba `D04+D05+D12` cùng node, dự phòng nhánh, bảo đảm ≥1 node buff ở nấc 1), `computeModifierTotals`, `previewNodeModifiers` (báo `beforeCapped`, `afterCapped`, `effectiveDelta`, `cappedOut`), `formatModifierValue` (1 chữ số thập phân, bỏ `.0`) và `computeModifierSnapshotId`.
- `src/game/dungeon/expeditionTree.ts`: `generateExpeditionTree(expeditionSeed)` dùng streams `p5-v1/tree/shape`, `p5-v1/tree/boss`, `p5-v1/tree/mods`, `p5-v1/map/${nodeId}`, `p5-v1/reward`; sinh DAG phẳng 9 nấc (`inDegree <= 2` tầng 2..8, 0 dead-end, 0 orphan, 0 crossing, gán Boss không lặp cạnh kề + `regent` tầng 9); helpers `getSelectableNodes`, `getReachableNodes`, `getLockedSiblingNodes`, `collectPathModifiers`.
- `src/game/dungeon/expeditionPower.ts` & `src/game/dungeon/skillStats.ts`: `computeCombatPower`, `computeAdaptivePowerScale`, và tham số tùy chọn thứ 6 `adaptive = { hp: 1, damage: 1 }` trong `scaleDungeonEnemy` (tương thích ngược P1–P4).
- `src/game/dungeon/bossEntry.ts`: mở rộng `checkBossEntry` theo K-X §3.3 — bỏ chặn `mapSeed !== 808` (giữ `generatorVersion === 3` cho `DATUM`), bỏ chặn `MODS_UNPROVEN`, thêm kiểm tổ hợp cấm `D04+D05+D12` trên cùng `depth` → `REJECTED: INVALID_MODS`.
- `tests/dungeon-boss-entry.test.mjs` & `tests/dungeon-expedition-tree.test.mjs`: cập nhật 2 ca K-X §3.3 và kiểm toàn diện AC1–AC4.

## 2. Kết quả kiểm tra kỹ thuật
- `npm run typecheck`: PASS (`0` lỗi).
- `npm run build`: PASS (`vite build` + `tsc --noEmit`).
- `tests/dungeon-expedition-tree.test.mjs` + toàn bộ `tests/*.test.mjs`: chạy trên 250 seed (`A0–A4`) xác nhận 100% DAG hợp lệ, 0 lặp Boss kề, 0 mod lỗi `validModifiers`, 0 bộ ba cấm, `previewNodeModifiers` báo `+0` chính xác, `checkBossEntry` trả `LEGAL`/`REJECTED` đúng hợp đồng, và `computeCombatPower` / `computeAdaptivePowerScale` / `scaleDungeonEnemy` PASS.
- Ghi chú môi trường: trên Windows Node `v25.2.1`, script `node --test tests/` trong `package.json` gặp lỗi dấu `/` cuối đường dẫn (`Cannot find module '...\tests'`), nên đã giữ nguyên runner gốc trong `package.json` và chạy kiểm chứng đầy đủ bằng `node --test tests/*.test.mjs` sau bước biên dịch `.test-build` của `npm test`.
