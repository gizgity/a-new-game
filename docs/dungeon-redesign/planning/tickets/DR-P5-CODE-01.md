# DR-P5-CODE-01 — Generator cây 9 nấc, 22 Modifier và kiểm hợp lệ K-B

Parent milestone: DR-P5
Kind: CODE
Status: DONE
Revision: 1
Session assignment: 2026-11-28 (Orchestrator → Coder → Reviewer/QA)
Source: [K-X §2–3 & §4.3](../specs/DR-P5_EXPEDITION.md), [DR-P5-SPEC-01](DR-P5-SPEC-01.md), [DR-P5-SPEC-03](DR-P5-SPEC-03.md), [R05/R08/R10](../../REVIEW_V1.md#r05).
Lock binding: DR-P5_LOCK.json rev1 (LOCKED 2026-11-28)
Execution card: docs/combat-v2/tasks/DR-P5-CODE-01.md

## Intent và scope
- **Vấn đề / before:** Chưa có mã nguồn sinh cây 9 nấc, roll/lọc 22 modifier và gán Boss; `bossEntry.ts` đang chặn mọi `modifiers.length > 0` và `mapSeed !== 808`.
- **Outcome / after:** Có module thuần TS sinh DAG 9 nấc deterministic, gán Boss không lặp cạnh kề, roll/preview 22 modifier đúng cap/tỷ lệ/lọc `+0`, và `checkBossEntry` hoạt động cho multi-seed + resolved modifiers theo K-X/K-B; tất cả unit test PASS.
- **IN:** `src/game/config/dungeonExpedition.ts`, `src/game/dungeon/expeditionTree.ts`, `src/game/dungeon/expeditionModifiers.ts`, cập nhật `src/game/dungeon/bossEntry.ts` theo hợp đồng `SPEC-01`, unit tests mới trong `tests/dungeon-expedition-tree.test.mjs`.
- **OUT:** chưa triển khai profile/save (`CODE-02`), chưa triển khai UI (`CODE-03`), chưa sửa entry fixture (`CODE-04`), không đổi balance combat.

## Dependencies và thứ tự
- **Spec dependencies:** `K-X §2–3` (khóa tại `DR-P5_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P5-SPEC-01`, `DR-P5-SPEC-03` + lock DR-P5 rev1.
- **Output artifacts dự kiến:** các file `src/` & `tests/` trên, báo cáo `docs/dungeon-redesign/evidence/DR-P5-CODE-01/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-CODE-01.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5-CODE-02`, `DR-P5-CODE-04`.

## Việc cần làm cụ thể
1. Tạo `src/game/config/dungeonExpedition.ts` chứa bảng cấu hình R04/R05 (9 unlock, bảng điểm A0–A4, 22 mod, tỷ lệ chặng, xác suất buff).
2. Tạo `src/game/dungeon/expeditionModifiers.ts` (roll mod theo chặng, phân số tương thích `roster.ts`, lọc mod `+0` trên mọi đường, cấm `D04+D05+D12` cùng node, tính tổng tích lũy và preview delta `+0`).
3. Tạo `src/game/dungeon/expeditionTree.ts` (sinh DAG 9 nấc deterministic, gán Boss 3 màu tầng 1..8 + `regent` tầng 9, duyệt chọn node & khóa siblings).
4. Cập nhật `src/game/dungeon/bossEntry.ts` theo `SPEC-01` để chấp nhận multi-seed K-W v3 và tập modifier hợp lệ (vẫn từ chối `PROFILE_DEPTH`, `ADJACENT_REPEAT`, `INVALID_MODS`, `INVALID_IDENTITY` và tổ hợp cấm).
5. Bổ sung `computeCombatPower` và `computeAdaptivePowerScale` (`K-X rev4 §4.3`, `DR-P5-SPEC-03`) cùng tham số tùy chọn thứ 6 `adaptive` trong `scaleDungeonEnemy` (tương thích ngược P1–P4), phủ đủ 14 kịch bản `P-01..P-14`.
6. Viết focused tests trong `tests/dungeon-expedition-tree.test.mjs` và chạy `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings
N/A — logic thuần TS không phụ thuộc Phaser/DOM.

## Acceptance và evidence
- [ ] AC1: Sinh ≥200 seed deterministic 100% hợp lệ (9 nấc, liên thông, không lặp Boss kề, `regent` nấc 9).
- [ ] AC2: 100% mod qua `validModifiers`, đúng cap/tỷ lệ/lọc `+0`, nấc 1 có ≥1 node buff, 0 node có `D04+D05+D12`, preview báo `+0` chính xác.
- [ ] AC3: `checkBossEntry` trả `LEGAL` cho các node hợp lệ từ generator và `REJECTED` đúng lý do cho các ca vi phạm.
- [ ] AC4: Toàn bộ test cũ (`dungeon-boss-entry`, P1–P4) không hồi quy; typecheck/build PASS.

## Readiness và approval
- **Milestone lock status:** NOT_LOCKED (bắt buộc có `DR-P5_LOCK.json` rev1 trước khi chạy).
- **Execution authorized:** NO.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: `src/game/config/dungeonExpedition.ts`, `src/game/dungeon/expeditionModifiers.ts`, `src/game/dungeon/expeditionTree.ts`, `src/game/dungeon/expeditionPower.ts`, `src/game/dungeon/skillStats.ts`, `src/game/dungeon/bossEntry.ts`, `tests/dungeon-expedition-tree.test.mjs`, `tests/dungeon-boss-entry.test.mjs`, `package.json`, `docs/dungeon-redesign/evidence/DR-P5-CODE-01/README.md`, `docs/combat-v2/tasks/DR-P5-CODE-01.md`.
- Technical / visual / user playtest: Technical PASS (typecheck, build, 487/487 tests, Reviewer/QA độc lập PASS); Visual N/A; User playtest chờ VERIFY-01.
- NEXT ACTION: Chuyển sang `DR-P5-CODE-02`.
