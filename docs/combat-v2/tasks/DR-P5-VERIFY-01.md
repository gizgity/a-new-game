# DR-P5-VERIFY-01 — Kiểm chứng Full-Loop 9 Node, Reload/Corruption & Bàn giao Playtest

Status: DONE (TECHNICAL PASS + QA PASS · AWAITING USER PLAYTEST ACCEPTANCE)
Kind: REVIEW
Revision: 1
Owner approval: Spec DR-P5 rev1 LOCKED (`DR-P5_LOCK.json`)
Last updated: 2026-11-28
Related phase: DR-P5 · CODE-01..04
Source request: Ticket `DR-P5-VERIFY-01`, ngày 2026-11-28.
Docs read: `DR-P5-VERIFY-01` ticket, `DR-P4-VERIFY-01` evidence, `DR-P5-CONCEPT-01` rev1 (`DR-P5-UI-T01`), `DR-P5_LOCK.json` rev1, `expeditionRun.ts`, `expeditionProfile.ts`, `expeditionPower.ts`, `expeditionTree.ts`, `DungeonExpeditionUi.ts`, `dungeonExpeditionFixture.ts`, `dungeon-p5-integration.test.mjs`.

## 1. Một thay đổi và kết quả

Kiểm chứng độc lập bản tích hợp DR-P5 (không sửa source code game `src/`, lock hay ticket), chạy build sạch + toàn bộ unit tests, thực thi 6 nhóm focused simulation traces (`traces.json`), chụp Chrome live đa viewport trên bản `dist/` (`browser.json` + 9 ảnh PNG thực), đối chiếu với target `DR-P5-UI-T01` rev1, kiểm hồi quy P2/P4/Arena mặc định và lập checklist bàn giao playtest cho người dùng.

## 2. Bản chơi và môi trường

- Branch `codex/dungeon-skill-rework`, commit `4141bbc` (`4141bbcf8264c76e31488a1e0d05942b3717865f`).
- Lock `docs/dungeon-redesign/planning/locks/DR-P5_LOCK.json` rev1 (`b28ee758cccd7d08d3072f08bf514f85e4f912fe8f8163a566455e936aa1e8ba`), `dist/index.html` raw SHA-256 `1d19541990d45196dc6de52162e9eb27659858e283bc06d050dfed97e2b7cc55` (LF SHA-256 `0d1da06708a85c577315c5c95c34778ae58d05993d43d1ffc166fb80804387f8`).
- Entry: `?playtest=dungeon-p5` (cùng kiểm hồi quy `?playtest=dungeon-p2&lang=vi`, `?playtest=dungeon-p4&profile=regent&lang=vi`, và Arena mặc định `/a-new-game/`).
- Môi trường tự động: Node `v25.2.1` (`511/511` pass qua `node --test tests/*.test.mjs`) + Headless `Chrome/157.0.8103.81` (Windows x64 + DevTools touch emulation). Thiết bị di động thật và Safari/iOS `NOT CHECKED`.

## 3. Reference bindings

- [DR-P5 rev1 LOCKED](../../dungeon-redesign/planning/locks/DR-P5_LOCK.json): K-X rev4, plan rev2, audit rev1 PASS, bằng chứng SPEC-01..03, target `DR-P5-UI-T01` rev1 (`APPROVAL_R1.json`) và 4 baseline lock P1/P3/P2/P4.

## 4. Acceptance

- [x] Build sạch (xóa `.test-build/`, chạy đủ 4 lệnh `tsc`), `npm run typecheck`, `npm run build` (156 modules) và `511/511` unit tests (`node --test tests/*.test.mjs`) PASS 100%.
- [x] Focused traces (`traces.json`): `6/6` nhóm PASS (`T1_FULL_9_NODE_A0_TO_A1`, `T2_COMBAT_POWER_ADAPTIVE`, `T3_RELOAD_CHECKPOINTS`, `T4_SIMULTANEOUS_DEATH`, `T5_STORAGE_RETRY`, `T6_CORRUPT_AND_LEGACY_ISOLATION`).
- [x] Chrome live trên bản `dist/` (`browser.json`): 0 console/JS error, 0 HTTP 404; ảnh actual `320/390/844/1440` (`overflowX: false`, mọi nút `>= 44 px`), đổi ngôn ngữ `vi`/`en`, vào combat node 1 Phaser sạch, reload terminal Summary (`finalVictory` / `defeat`), đối chiếu khớp `DR-P5-UI-T01` rev1 (ghi chú nhỏ ở 320 px badge `MỞ` sát dòng chữ Boss đầu); hồi quy `dungeon-p2`, `dungeon-p4&profile=regent` và Arena mặc định PASS.
- [x] Checklist bàn giao playtest và danh sách `NOT CHECKED` đầy đủ trong `README.md`; không sửa `src/`, `PROGRESS.json` hay `HANDOFF.md`.

## 5. Kiểm chứng và bàn giao

- Hồ sơ đầy đủ: [docs/dungeon-redesign/evidence/DR-P5-VERIFY-01/README.md](../../dungeon-redesign/evidence/DR-P5-VERIFY-01/README.md) · [traces.json](../../dungeon-redesign/evidence/DR-P5-VERIFY-01/traces.json) · [browser.json](../../dungeon-redesign/evidence/DR-P5-VERIFY-01/browser.json) + 9 ảnh PNG thực.
- Technical: **PASS** (trong phạm vi ca đã chạy).
- Visual (bản tích hợp) và User Playtest: **NOT CHECKED** — thuộc quyền quyết định của người dùng.

NEXT ACTION: Orchestrator review gói bằng chứng `DR-P5-VERIFY-01` để chuẩn bị `prepare_milestone_review` → mời người dùng visual review & playtest nghiệm thu DR-P5.
