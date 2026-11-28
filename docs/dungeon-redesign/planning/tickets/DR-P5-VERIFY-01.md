# DR-P5-VERIFY-01 — Kiểm chứng Full-Loop 9 Node, Reload/Corruption & Bàn giao Playtest

Parent milestone: DR-P5
Kind: VERIFY
Status: DONE
Revision: 1
Session assignment: 2026-11-28 (Orchestrator → Verifier → Reviewer/QA)
Source: [K-X](../specs/DR-P5_EXPEDITION.md), [R04/R05/R10/R12](../../REVIEW_V1.md#r12), [DR-P5 Plan](../DR-P5_PLAN.md).
Lock binding: DR-P5_LOCK.json rev1 (LOCKED 2026-11-28)
Execution card: docs/combat-v2/tasks/DR-P5-VERIFY-01.md

## Intent và scope
- **Vấn đề / before:** Cần bằng chứng kiểm chứng độc lập cho toàn bộ DR-P5 (từ logic 9 node, reload/storage-fail/corrupt, cách ly save legacy, tới đối chiếu actual UI trên browser) trước khi mời người dùng playtest và nghiệm thu DR-P5.
- **Outcome / after:** Có hồ sơ kiểm chứng đầy đủ (`README.md`, `traces.json`, `browser.json`, ảnh actual 320/390/844/1440 đối chiếu `DR-P5-UI-T01`) và checklist playtest ngắn gọn, rõ ràng để người dùng chơi thử và nghiệm thu DR-P5.
- **IN:** typecheck, build, toàn bộ unit tests, focused full-loop 9-node trace (A0→A1), reload tại mọi checkpoint, storage fail retry, corrupt backup/reset, kiểm save production bất biến, Chrome live capture đa viewport (desktop + touch mô phỏng) 0 lỗi console/JS, hồi quy `dungeon-p2`/`dungeon-p4`/arena mặc định.
- **OUT:** không thay thế user visual approval hoặc user playtest acceptance; thiết bị di động thật/iOS Safari ghi rõ `NOT CHECKED` cho tới khi người dùng thử thực tế.

## Dependencies và thứ tự
- **Spec dependencies:** `K-X`, `DR-P5-UI-T01` (khóa tại `DR-P5_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P5-CODE-04` + lock DR-P5 rev1.
- **Output artifacts dự kiến:** `docs/dungeon-redesign/evidence/DR-P5-VERIFY-01/README.md`, `traces.json`, `browser.json`, ảnh actual đa viewport, card A-H2 `docs/combat-v2/tasks/DR-P5-VERIFY-01.md`.
- **Task bị ảnh hưởng phía sau:** `prepare_milestone_review` → `request_milestone_acceptance` DR-P5.

## Việc cần làm cụ thể
1. Chạy `npm run typecheck`, `npm test`, `npm run build` trên bản sạch.
2. Chạy focused simulation traces (`traces.json`): (a) hành trình full 9 node A0 → Victory → bank đủ 108 điểm → mở A1 → mua unlock áp cho lượt sau; (b) kiểm `computeCombatPower` & `computeAdaptivePowerScale` trên các ca early/mid/late full-unlock (`P-01..P-14`) và xác nhận chốt cố định qua `entrySnapshot`/reload; (c) reload tại `inNode`, `postBossPending`, `postBossTree`, `finalVictory`, `defeat`; (d) simultaneous death ở Boss không bank Boss đó; (e) storage write fail retry thành công không mất reward; (f) corrupt JSON lưu backup 1 lần và reset sạch profile rework mà không đụng `cursebreak.save.v1`.
3. Chạy Chrome live trên `?playtest=dungeon-p5`: 0 lỗi console/JS, 0 lỗi 404; chụp actual 320/390/844/1440 cho Menu/Unlock, Tree + Node Preview (`+0`), Result Summary, kiểm cả `vi`/`en`, desktop và touch mô phỏng; đối chiếu trực tiếp với `DR-P5-UI-T01`.
4. Kiểm hồi quy `?playtest=dungeon-p2`, `?playtest=dungeon-p4&profile=regent` và arena mặc định.
5. Soạn hồ sơ `docs/dungeon-redesign/evidence/DR-P5-VERIFY-01/README.md` kèm checklist playtest ngắn gọn và ghi rõ các giới hạn chưa kiểm (thiết bị thật, Safari/iOS, cân bằng dài hạn theo ghi nhận DR-P4).

## Visual/audio/UI bindings
- Đối chiếu actual browser với `DR-P5-UI-T01` ở 320/390/844/1440; tách rõ Technical PASS, Visual Approval và User Playtest Acceptance.

## Acceptance và evidence
- [ ] AC1: `npm run typecheck`, `npm test`, `npm run build` PASS 100%.
- [ ] AC2: Toàn bộ traces 9-node, reload, simultaneous death, storage fail, corrupt reset và legacy save isolation PASS.
- [ ] AC3: Chrome live 0 lỗi console/JS/404; ảnh actual 320/390/844/1440 khớp `DR-P5-UI-T01`; hồi quy P2/P4/arena PASS.
- [ ] AC4: Checklist bàn giao playtest rõ cách vào, thao tác mobile/desktop, kết quả mong đợi và phần `NOT CHECKED`.

## Readiness và approval
- **Milestone lock status:** NOT_LOCKED (chờ `DR-P5_LOCK.json` rev1).
- **Execution authorized:** NO.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: `docs/dungeon-redesign/evidence/DR-P5-VERIFY-01/README.md`, `traces.json`, `browser.json`, 9 ảnh PNG actual (`320/390/844/1440`, combat, summary), `docs/combat-v2/tasks/DR-P5-VERIFY-01.md`.
- Technical / visual / user playtest: Technical PASS (typecheck, build, 511/511 tests, 6/6 focused traces, Chrome 157 0 lỗi console/JS/404, 3/3 hồi quy P2/P4/Arena, Reviewer/QA độc lập PASS); Visual Approval bản tích hợp & User Playtest / thiết bị thật: **NOT CHECKED** (chờ người dùng nghiệm thu DR-P5).
- NEXT ACTION: Chờ người dùng playtest và nghiệm thu DR-P5 (`request_milestone_acceptance`).
