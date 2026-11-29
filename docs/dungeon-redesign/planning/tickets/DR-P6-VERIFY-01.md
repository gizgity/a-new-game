# DR-P6-VERIFY-01 — Kiểm chứng Full-Run, Đo Input/FPS/6-Viewport & Bàn giao Nghiệm thu

Parent milestone: DR-P6
Kind: VERIFY
Status: DONE
Revision: 1
dependsOn: DR-P6-CODE-01, DR-P6-CODE-02, DR-P6-CODE-03
Session assignment: Orchestrator -> Verifier (flash) -> Reviewer/QA (inherit)
Source: [K-U §1–6](../specs/DR-P6_EXPERIENCE.md), [R09/R10/R12](../../REVIEW_V1.md#r12), [DR-P6 Plan](../DR-P6_PLAN.md).
Lock binding: LOCKED (`DR-P6_LOCK.json` rev1)
Execution card: [DR-P6-VERIFY-01](../../../combat-v2/tasks/DR-P6-VERIFY-01.md)

## Intent và scope

- **Vấn đề / before:** Cần bằng chứng kiểm chứng độc lập toàn diện cho DR-P6 (typecheck/build/tests, trace full-run 9 node, reload/death/abandon/final, audio/tutorial/settings/blur lifecycle, đo input latency & FPS 60s ở mức `30–60 / 80 / 120` quái, kịch bản C21 build yếu/mạnh, và chụp Chrome 6 viewport + 4 góc + thang xám đối chiếu `DR-P6-UI-T01`) trước khi mời người dùng nghiệm thu DR-P6.
- **Outcome / after:** Có hồ sơ kiểm chứng đầy đủ (`README.md`, `traces.json`, `perf.json`, `browser.json`, bộ ảnh actual 6 viewport + 4 góc + thang xám đối chiếu `DR-P6-UI-T01`), checklist bàn giao playtest rõ thao tác mobile/desktop và danh sách minh bạch các mục `NOT CHECKED` (thiết bị vật lý, Safari/iOS, user listening & playtest acceptance).
- **IN:** chạy sạch `npm run typecheck`, `npm test`, `npm run build`; full-loop 9-node trace + reload/death/abandon/final + kiểm C21 build yếu/mạnh; đo Chrome live `?playtest=dungeon-p6` (0 console/JS/404): input latency (`≤ 2 tick`, `p95 ≤ 80 ms`), benchmark 60s crowd `30–60 / 80 / 120` + Boss/adds, blur/visibility auto-pause + fresh-press Continue, live Audio/Settings/Tutorial Skip, chụp 6 viewport (`320×640`, `390×844`, `844×390`, `768×1024`, `1440×1000`, `1920×1080`) + 4 góc + thang xám + kiểm fix badge `MỞ` `320px`; hồi quy `dungeon-p1..p5` và Arena mặc định `src/main.ts` + save legacy.
- **OUT:** **không** tự thay thế User Visual Approval hoặc User Playtest Acceptance; **không** tự đổi entry mặc định `src/main.ts` hay push/deploy khi chưa tới lượt phát hành được giao.

## Dependencies và thứ tự

- **Spec dependencies:** `K-U` hoàn chỉnh và `DR-P6-UI-T01` (khóa tại `DR-P6_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P6-CODE-01`, `DR-P6-CODE-02`, `DR-P6-CODE-03` + lock DR-P6 rev1.
- **Input artifacts:** `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-02/README.md`, `docs/dungeon-redesign/planning/references/DR-P6-CONCEPT-01/rev1/README.md`, toàn bộ `src/` và `dist/` sau build.
- **Output artifacts dự kiến:** `docs/dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md`, `traces.json`, `perf.json`, `browser.json`, ảnh actual 6 viewport + 4 góc + thang xám, card A-H2 `docs/combat-v2/tasks/DR-P6-VERIFY-01.md`.
- **Task bị ảnh hưởng phía sau:** `prepare_milestone_review` → `request_milestone_acceptance` DR-P6.

## Việc cần làm cụ thể

1. Xóa `.test-build/` và chạy sạch toàn bộ `npm run typecheck`, `npm test`, `npm run build`.
2. Chạy focused simulation traces (`traces.json`): (a) full-loop 9 node + reload/death/abandon/final; (b) kịch bản C21 build yếu vs build mạnh (ghi nhận thời gian fodder/Boss không hard-timer); (c) `cursebreak.save.v1` / `cursebreak.pending.v2` bất biến tuyệt đối; (d) parity logic audio/tutorial/settings (`U-01..U-16`).
3. Chạy Chrome live trên bản build `dist/` qua `?playtest=dungeon-p6`:
   - 0 lỗi console, 0 pageerror, 0 HTTP 404;
   - Kiểm Tutorial 3 nhóm + Skip + lưu `tutorialDismissed`, Settings Menu & Pause nối Audio/Shake/AutoMain/Locale, blur/visibility auto-pause + nhấn Continue fresh-press (không auto-cast khi click ngoài nút Continue);
   - Đo input latency (`≤ 2 tick = 33.3 ms`, `p95 ≤ 80 ms`) trên nhánh touch mô phỏng & keyboard–mouse (`perf.json`);
   - Đo benchmark 60s cho `30–60`, `80`, `120` quái + Boss/adds (`perf.json`);
   - Chụp actual 6 viewport (`320×640`, `390×844`, `844×390`, `768×1024`, `1440×1000`, `1920×1080`), Player 4 góc (NW/NE/SW/SE), resize portrait ↔ landscape, thang xám và ảnh kiểm sửa badge `MỞ` `320px` đối chiếu `DR-P6-UI-T01`.
4. Kiểm hồi quy `?playtest=dungeon-p1..p5` và Arena mặc định (`/` → `src/main.ts`).
5. Lập `docs/dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md` kèm checklist playtest bàn giao cho user (desktop & mobile) và ghi rõ 3 trạng thái tách biệt: `Technical PASS`, `Visual Approval (bản tích hợp)`, `User Playtest / thiết bị vật lý (NOT CHECKED)`.

## Visual/audio/UI bindings

- Đối chiếu actual browser đa viewport + 4 góc + thang xám với `DR-P6-UI-T01`.

## Acceptance và evidence

- [x] AC1: `npm run typecheck`, `npm test`, `npm run build` PASS 100%.
- [x] AC2: Full-loop 9-node trace, reload/death/abandon/final, C21 build yếu/mạnh và cách ly save Arena PASS.
- [x] AC3: Chrome live 0 lỗi console/JS/404; input latency (`≤ 2 tick`, `p95 ≤ 80 ms`) và benchmark 60s (`30–60/80/120`) có số liệu đầy đủ trong `perf.json`; ảnh 6 viewport + 4 góc + thang xám + fix `MỞ` 320px khớp `DR-P6-UI-T01`; hồi quy P1–P5 & Arena PASS.
- [x] AC4: Checklist playtest bàn giao rõ cách vào, thao tác desktop/mobile, kết quả mong đợi và phần `NOT CHECKED` tách biệt rõ ràng.
- **Verify plan:** chạy build/test thật, trace Node.js và Chrome live measurement + screenshot comparison.
- **Evidence cần có:** `docs/dungeon-redesign/evidence/DR-P6-VERIFY-01/README.md`, `traces.json`, `perf.json`, `browser.json`, ảnh actual PNG, `docs/combat-v2/tasks/DR-P6-VERIFY-01.md`.
- **Coverage chưa kiểm / giới hạn:** thiết bị Android/iOS vật lý, Safari/iOS, cảm nhận nghe nhạc thực tế và user playtest nghiệm thu là `NOT CHECKED` cho tới khi người dùng xác nhận.

## Readiness và approval

- **Blocking TBD:** phụ thuộc `DR-P6-CODE-01`, `DR-P6-CODE-02`, `DR-P6-CODE-03` và khóa `DR-P6_LOCK.json` rev1.
- **Spec ready audit:** CHƯA CHẠY.
- **Milestone lock status:** NOT_LOCKED.
- **Execution authorized:** NO.
- **STOP nếu:** phát hiện 0-day crash, fail ngưỡng input latency/6-viewport, lệch simulation digest hoặc hồi quy Arena.

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence: [README](../../evidence/DR-P6-VERIFY-01/README.md), [traces.json](../../evidence/DR-P6-VERIFY-01/traces.json), [perf.json](../../evidence/DR-P6-VERIFY-01/perf.json), [browser.json](../../evidence/DR-P6-VERIFY-01/browser.json), 24 PNGs, [card](../../../combat-v2/tasks/DR-P6-VERIFY-01.md).
- Technical / visual / user playtest: Technical PASS + QA PASS (Tầng A tự động 100% PASS); Visual (bản tích hợp) & User Playtest / thiết bị vật lý: `NOT CHECKED`.
- NEXT ACTION: Chờ người dùng nghiệm thu DR-P6 trên bản release.
