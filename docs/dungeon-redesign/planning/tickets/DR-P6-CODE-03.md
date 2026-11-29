# DR-P6-CODE-03 — Tối ưu Crowd 80–120 Quái & Tích hợp Full-Run `?playtest=dungeon-p6`

Parent milestone: DR-P6
Kind: CODE
Status: DONE
Revision: 1
dependsOn: DR-P6-SPEC-02, DR-P6-CODE-01, DR-P6-CODE-02
Session assignment: Orchestrator -> Coder (flash) -> Reviewer/QA (inherit)
Source: [K-U §5–6](../specs/DR-P6_EXPERIENCE.md), [DR-P6-SPEC-02](DR-P6-SPEC-02.md), [R12/C30–C32](../../REVIEW_V1.md#r12), [AGENTS.md §Tổ chức source code](../../../../AGENTS.md).
Lock binding: LOCKED (`DR-P6_LOCK.json` rev1)
Execution card: [DR-P6-CODE-03](../../../combat-v2/tasks/DR-P6-CODE-03.md)

## Intent và scope

- **Vấn đề / before:** Ở mật độ crowd `80–120` quái kèm Boss/adds, vòng lặp simulation/render chưa được tối ưu các cấp phát mảng/object và DOM write theo chuẩn hot path; đồng thời tuyến `?playtest=dungeon-p6` trong `src/entry.ts` chưa được nối hoàn chỉnh thành bản tích hợp trải nghiệm full-run DR-P6 mà vẫn bảo vệ tuyệt đối Arena cũ (`src/main.ts`).
- **Outcome / after:** Hot path ở `session.ts`, `packAi.ts`, `p2View.ts`, `p2HitView.ts`, `p4BossVfxView.ts` và `dungeonExpeditionFixture.ts` được tối ưu sạch cấp phát/DOM thừa mà giữ kết quả mô phỏng **bit-identical** (đối chiếu digest trước/sau); `src/entry.ts` hỗ trợ `?playtest=dungeon-p6` trọn vẹn (cùng cơ chế đo telemetry latency/FPS không xâm lấn cho `VERIFY-01`), giữ nguyên 100% `src/main.ts` Arena, `?playtest=dungeon-p1..p5` và save cũ `cursebreak.save.v1`/`pending.v2`.
- **IN:** tối ưu hot path simulation/render/DOM theo danh sách đã audit ở `DR-P6-SPEC-02`; kiểm chứng simulation digest bit-identical trước/sau; nối tuyến `?playtest=dungeon-p6` trong `src/entry.ts` & hoàn thiện `src/playtest/dungeonExpeditionFixture.ts`; viết regression/perf tests trong `tests/dungeon-crowd-perf.test.mjs`.
- **OUT:** **không** thay đổi entry mặc định từ `src/main.ts` sang Dungeon (bước phát hành riêng do user duyệt), **không** giảm mật độ quái/bỏ threat cue/thay đổi luật AI theo thiết bị, **không** thay đổi balance R01–R09.

## Dependencies và thứ tự

- **Spec dependencies:** `K-U §5–6` (khóa tại `DR-P6_LOCK.json` rev1).
- **Artifact/task dependencies:** `DR-P6-SPEC-02`, `DR-P6-CODE-01`, `DR-P6-CODE-02` + lock DR-P6 rev1.
- **Input artifacts:** `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md`, `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-02/README.md`, `src/entry.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/game/dungeon/session.ts`, `src/game/dungeon/packAi.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/p2HitView.ts`, `src/game/dungeon/p4BossVfxView.ts`.
- **Output artifacts dự kiến:** cập nhật các file tối ưu hot path & `src/entry.ts` / `src/playtest/dungeonExpeditionFixture.ts`, `tests/dungeon-crowd-perf.test.mjs`, báo cáo `docs/dungeon-redesign/evidence/DR-P6-CODE-03/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P6-CODE-03.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P6-VERIFY-01`.

## Việc cần làm cụ thể

1. Ghi nhận snapshot simulation digest chuẩn trên các seed/kịch bản `30–60`, `80`, `120` quái + Boss/adds trước khi sửa hot path.
2. Tối ưu các hot path đã chỉ định trong `DR-P6-SPEC-02`: loại bỏ cấp phát mảng/object lặp lại mỗi tick/frame, tái dùng scratch buffers / Graphics / sprite pool, và chỉ ghi DOM HUD khi text/giá trị thực sự đổi (dirty-check).
3. Đối chiếu sau tối ưu: xác nhận 100% simulation digest **bit-identical** với snapshot trước khi tối ưu, không làm mất threat cue hay đổi timing/damage/AI.
4. Nối tuyến `?playtest=dungeon-p6` trong `src/entry.ts` tới host dungeon full-run (giữ nguyên `dungeon-p1..p5` và mặc định `src/main.ts` Arena); bảo đảm hook telemetry phục vụ đo input latency & FPS 60s ở `VERIFY-01` không can thiệp gameplay.
5. Viết focused tests `tests/dungeon-crowd-perf.test.mjs` (digest parity `30–60/80/120`, legacy entry/save isolation, routing `?playtest=dungeon-p6`) và chạy `npm run typecheck`, `npm test`, `npm run build`.

## Visual/audio/UI bindings

N/A — tối ưu hiệu năng nội bộ & tích hợp entry; giữ nguyên 100% visual targets đã khóa.

## Acceptance và evidence

- [x] AC1: Simulation digest trước/sau tối ưu trên kịch bản `30–60`, `80`, `120` quái và Boss+adds khớp **bit-identical** 100%, không đổi số quái hay cue.
- [x] AC2: `?playtest=dungeon-p6` boot sạch toàn bộ vòng đời (Menu → Settings/Tutorial → 9-node Expedition → Audio/Pause/Blur → Victory/Defeat), đồng thời `src/main.ts` Arena và `?playtest=dungeon-p1..p5` không hồi quy.
- [x] AC3: `cursebreak.save.v1` và `cursebreak.pending.v2` hoàn toàn bất biến và không bị chạm trong runtime P6.
- [x] AC4: `npm run typecheck`, `npm test`, `npm run build` PASS 100%.
- **Verify plan:** `npm run typecheck`, `npm test`, `npm run build` và focused tests `tests/dungeon-crowd-perf.test.mjs`.
- **Evidence cần có:** `docs/dungeon-redesign/evidence/DR-P6-CODE-03/README.md` (kèm bảng so sánh digest bit-identical), `docs/combat-v2/tasks/DR-P6-CODE-03.md`.
- **Coverage chưa kiểm / giới hạn:** benchmark Chrome live 60s, input latency p95 và chụp 6 viewport thuộc `DR-P6-VERIFY-01`.

## Readiness và approval

- **Blocking TBD:** phụ thuộc `DR-P6-SPEC-02`, `DR-P6-CODE-01`, `DR-P6-CODE-02` và khóa `DR-P6_LOCK.json` rev1.
- **Spec ready audit:** CHƯA CHẠY.
- **Milestone lock status:** NOT_LOCKED.
- **Execution authorized:** NO.
- **STOP nếu:** phát hiện bất kỳ sai khác nào về simulation digest hoặc hồi quy save/entry Arena cũ.

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence: `src/entry.ts`, `src/game/dungeon/packAi.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/p2HitView.ts`, `src/game/dungeon/session.ts`, `src/ui/DungeonMinimap.ts`, `src/ui/DungeonP3Hud.ts`, `src/game/dungeon/actionInput.ts`, `src/playtest/dungeonActionFixture.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `tests/dungeon-crowd-perf.test.mjs`, [evidence](../../evidence/DR-P6-CODE-03/README.md), [card](../../../combat-v2/tasks/DR-P6-CODE-03.md).
- Technical / visual / user playtest: Technical PASS + QA PASS (`535/535` tests, SHA-256 `48/80/120` bit-identical, typecheck & build PASS); benchmark live 60s & 6 viewport chờ `DR-P6-VERIFY-01`.
- NEXT ACTION: Triển khai `DR-P6-VERIFY-01`.
