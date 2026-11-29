# DR-P6-VERIFY-01 — Kiểm chứng Full-Run, Đo Input/FPS/6-Viewport & Bàn giao Nghiệm thu

Status: DONE (TECHNICAL PASS + QA PASS)
Kind: REVIEW
Revision: 3
Owner approval: Spec DR-P6 rev4 LOCKED (`DR-P6_LOCK.json` rev1)
Last updated: 2026-11-28
Related phase: DR-P6 · CODE-01..03
Source request: Ticket `DR-P6-VERIFY-01`, ngày 2026-11-28.
Docs read: `DR-P6_EXPERIENCE.md` (§5–6), `DR-P6-SPEC-02/README.md` (`V-01..V-12`), `DR-P6-VERIFY-01.md`, `DR-P5-VERIFY-01/README.md`, `DR-P6_LOCK.json` rev1, `DR-P6-CONCEPT-01/rev1/README.md`, `src/ui/dungeonP5.css`, `src/ui/dungeon.css`, `src/entry.ts`, `src/playtest/dungeonExpeditionFixture.ts`.

## 1. Một thay đổi và kết quả

Hoàn tất kiểm chứng toàn diện bản `dist/` mới nhất (không sửa `PROGRESS.json` hay `HANDOFF.md`):
- Build & Unit tests: `npm run typecheck` PASS, `npm test` (phần biên dịch `.test-build/`) + `node --test tests/*.test.mjs` (**535/535 PASS**), `npm run build` (**PASS**).
- Node simulation traces ([traces.json](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/traces.json)): **8/8 PASS** (`FR-01..FR-09`, `U-01..U-16`, `V-10` C21-A/B/C, `V-11` cách ly `cursebreak.save.v1` / `cursebreak.pending.v2`).
- Chrome live trên `dist/` mới ([browser.json](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/browser.json), [perf.json](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/perf.json)):
  - **0 console error, 0 pageerror, 0 HTTP 404**.
  - **Route mặc định `/a-new-game/`** tải sạch bản rework DR-P6 (`experienceP6 = true`, `screenState = 'menu'`, **PASS**); **`/a-new-game/?playtest=arena`** tải sạch Arena cũ (`hasCanvas = true`, `p6Debug = false`, **PASS**); hồi quy `?playtest=dungeon-p1..p5` **PASS**.
  - **6 Viewport (`V-01`) PASS 100%:** `overflowX = false` (22/22), mọi control `≥ 44×44 CSS px`, **Tutorial `320×568` & `390×844` PASS** (`overlapsCenter: false`, `overlapsHud: []`), và **`badgeGap320 = +12.1 px`** (`paddingTop: "18px"`, `minHeight: "66px"` trên `d1-0..d1-2` ở `320×568` — hết bị `.dungeon-fixture button` đè).
  - Input latency (`V-03`, `V-04`): Desktop `p95 = 7.5 ms` (`maxTickLag = 1`), Touch `p95 = 7.1 ms` (`maxTickLag = 1`).
  - Crowd benchmarks (`HeadlessChrome/157.0.0.0`, `AMD Ryzen 5 3600`, `NVIDIA GeForce RTX 2060` ANGLE D3D11): **`143.92–143.99 avg FPS`**, `p95 frame time = 6.96 ms`, ảnh grayscale đọc trận rõ ràng.
  - 4 góc (`NW/NE/SW/SE`) & Resize (`390×844 ↔ 844×390`): **PASS**.

## 2. Bản chơi và môi trường

- Branch `codex/dungeon-skill-rework`, commit gốc `2e1ca9d` (kèm cập nhật release `src/entry.ts` & CSS `.p5-shell .p5-tree-node`).
- Lock `docs/dungeon-redesign/planning/locks/DR-P6_LOCK.json` rev1 (`d4f8ebf068b830bff657dd20ba22a842170c54bbb4ccf975a5a2d7447f8723b5`), `dist/index.html` mới raw SHA-256 `0df0c156495011e7ff2d7a94c1f62e5ad794725f8dc02cdf96dba8be56378761` (LF SHA-256 `c0460363df54ec5361af075463c786d49e1562b54e7aff0e151a89eb89af1408`).
- Entry: `/` (DR-P6 rework), `?playtest=dungeon-p6`, `?playtest=arena` (Arena cũ), `?playtest=dungeon-p1..p5`.
- Thiết bị vật lý Android/iOS, Safari/iOS, Tablet và User Playtest Acceptance: **`NOT CHECKED`**.

## 3. Reference bindings

- [DR-P6 rev1 LOCKED](../../dungeon-redesign/planning/locks/DR-P6_LOCK.json): K-U rev4, Plan rev1, Audit rev1 PASS, SPEC-01/02, target `DR-P6-UI-T01` rev1 (`APPROVAL_R1.json`), 5 baseline lock P1–P5.

## 4. Acceptance

- [x] Build sạch, `npm run typecheck`, `npm run build` và `535/535` unit tests PASS.
- [x] Focused traces (`traces.json`): `8/8` nhóm PASS (`FR-01..FR-09`, `U-01..U-16`, `V-10` C21-A/B/C, `V-11`).
- [x] Chrome 6 viewport (`V-01`) PASS 100%: `overflowX: false`, nút `≥ 44×44 px`, Tutorial `320/390` không giao cắt, `badgeGap320 = +12.1 px` trên `320×568`.
- [x] Chrome Input Latency (`V-03`, `V-04`), Crowd 60s (`V-05`), 4 Góc & Resize (`V-02`), Grayscale, route mặc định `/` (DR-P6) & `?playtest=arena` / `dungeon-p1..p5` (`V-11`) PASS.
- [x] Checklist playtest bàn giao và phần `NOT CHECKED` tách biệt đầy đủ trong [README.md](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md).

## 5. Kiểm chứng và bàn giao

- Hồ sơ đầy đủ: [docs/dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md) · [traces.json](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/traces.json) · [browser.json](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/browser.json) · [perf.json](../../dungeon-redesign/evidence/DR-P6-VERIFY-01/perf.json) + 21 ảnh PNG thực.
- Technical: **PASS (Reviewer/QA độc lập PASS — Tầng A tự động PASS 100%)**.
- Visual (bản tích hợp) và User Playtest: **NOT CHECKED** — thuộc quyền quyết định của người dùng.

NEXT ACTION: Đã hoàn tất `DR-P6` (`request_milestone_acceptance`) & phát hành lên `main`/Pages; chờ người dùng nghiệm thu Visual & User Playtest trên bản live.
