# DR-P6-SPEC-02 — Đặc tả Device/Viewport, Input Latency, Crowd Perf & Full-Run Acceptance

Parent milestone: DR-P6
Kind: SPEC
Status: DONE
Revision: 2
dependsOn: DR-P6-PLAN-01
Session assignment: NONE
Source: [R09](../../REVIEW_V1.md#r09), [R12](../../REVIEW_V1.md#r12), [K-U rev3 §5–6](../specs/DR-P6_EXPERIENCE.md), [DR-P6 Plan](../DR-P6_PLAN.md).
Lock binding: NOT_LOCKED
Execution card: [DR-P6-SPEC-02 A-H2](../../../combat-v2/tasks/DR-P6-SPEC-02.md)

## Intent và scope

- **Vấn đề / before:** Chưa có đặc tả chính thức cho phương pháp đo R12: 6 viewport + 4 góc, độ trễ input `≤ 2 tick` / `event → feedback p95 ≤ 80 ms`, benchmark 60s cho crowd `30–60 / 80 / 120` quái, quy tắc tối ưu hot path giữ mô phỏng bit-identical, kịch bản kiểm cảm giác build yếu/mạnh (C21), và chiến lược định tuyến `?playtest=dungeon-p6` bảo vệ Arena `src/main.ts`.
- **Outcome / after:** `K-U §5–6` hoàn chỉnh không còn TBD (đóng `G-P6-04` và `G-P6-05`), có bộ protocol đo đạc khả thi trên Chrome + focused harness, danh sách thiết bị đại diện, ranh giới `NOT CHECKED` minh bạch và hồ sơ chứng minh tĩnh tại `evidence/DR-P6-SPEC-02/README.md`.
- **IN:** ma trận 6 viewport + 4 góc + resize; protocol đo input latency (`≤ 2 tick` = `33.3 ms`, `p95 ≤ 80 ms`); protocol benchmark 60s crowd `30–60 / 80 / 120` + Boss/adds + thang xám; danh sách hot-path targets & quy chuẩn giữ simulation digest bit-identical; danh sách thiết bị mục tiêu & quy tắc tách `Technical` / `Visual` / `User Playtest`; kịch bản C21 build yếu/mạnh (không hard-timer); chiến lược `?playtest=dungeon-p6` bảo vệ `src/main.ts` và save Arena.
- **OUT:** chưa sửa code runtime (`DR-P6-CODE-03`), chưa chạy đo Chrome thực tế (`DR-P6-VERIFY-01`), không thay đổi balance R01–R09, không tự chuyển entry mặc định từ Arena sang Dungeon.

## Dependencies và thứ tự

- **Spec dependencies:** K-W rev2, K-A rev1, K-E rev1, K-B rev7, K-X rev4.
- **Artifact/task dependencies:** `DR-P6-PLAN-01`.
- **Input artifacts:** `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md` (rev1), `src/entry.ts`, `src/playtest/dungeonExpeditionFixture.ts`, `src/game/dungeon/session.ts`, `src/game/dungeon/packAi.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/p2HitView.ts`, `src/game/dungeon/p4BossVfxView.ts`.
- **Output artifacts dự kiến:** cập nhật `docs/dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md` (§5–6), hồ sơ protocol & kịch bản `docs/dungeon-redesign/planning/evidence/DR-P6-SPEC-02/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P6-SPEC-02.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P6-CODE-03`, `DR-P6-VERIFY-01`.

## Việc cần làm cụ thể

1. Audit `session.ts`, `packAi.ts`, `p2View.ts`, `p2HitView.ts`, `p4BossVfxView.ts` và `dungeonExpeditionFixture.ts` để xác định các điểm cấp phát mỗi tick/frame hoặc cập nhật DOM dư thừa khi mật độ đạt `80–120` quái.
2. Chốt ma trận 6 viewport R12 (`320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000`, `1920×1080`), 4 góc playRect (NW/NE/SW/SE), safe area, touch hit area `≥ 44 CSS px` và bài kiểm resize portrait ↔ landscape.
3. Chốt protocol đo input responsiveness: cách gắn timestamp đo từ `pointerdown` / `keydown` tới tick simulation (`≤ 2 tick` = `33.3 ms`) và tới frame render/DOM/audio feedback (`p95 ≤ 80 ms`, loại trừ windup chủ đích của skill/Boss).
4. Chốt protocol benchmark crowd 60 giây trên 3 mức (`30–60`, `80`, `120` quái kèm melee/ranged/leader affix + chain/multishot + Boss/adds), tiêu chí kiểm thang xám (threat priority không mất cue) và quy tắc tối ưu an toàn: bắt buộc đối chiếu simulation digest bit-identical trước/sau, cấm giảm số lượng quái/cue hoặc hạ luật AI theo thiết bị.
5. Chốt danh sách thiết bị/trình duyệt đại diện (Desktop Chrome/Edge, Mobile Touch Android/iOS Safari mô tả rõ phần đo được trong HeadlessChrome vs phần thiết bị vật lý phải giữ `NOT CHECKED`), bộ kịch bản C21 build yếu/mạnh và chiến lược entry `?playtest=dungeon-p6` giữ nguyên `src/main.ts`, `?playtest=dungeon-p1..p5` và save Arena cũ.

## Visual/audio/UI bindings

N/A — ticket đặc tả đo đạc hiệu năng, thiết bị, C21 và boundary phát hành; visual layout thuộc `DR-P6-CONCEPT-01`.

## Acceptance và evidence

- [x] AC1: `K-U §5` hoàn chỉnh (rev3), đóng `G-P6-04`: đủ 6 viewport (`320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000`, `1920×1080`), 4 góc, resize, protocol đo input `≤ 2 tick` / `p95 ≤ 80 ms`, benchmark 60s cho `30–60 / 80 / 120` quái, quy tắc bit-identical và danh sách thiết bị đại diện kèm ranh giới `NOT CHECKED`.
- [x] AC2: `K-U §6` hoàn chỉnh (rev3), đóng `G-P6-05`: có ma trận full-run 9 node (`FR-01..FR-09`), 3 kịch bản C21 build yếu/mạnh (chỉ dấu quan sát mềm, không hard-timer), chiến lược `?playtest=dungeon-p6` bảo vệ `src/main.ts` & save Arena, và tiêu chí tách 3 lớp nghiệm thu C32.
- [x] AC3: Có [evidence/DR-P6-SPEC-02/README.md](../evidence/DR-P6-SPEC-02/README.md) đầy đủ bảng hot-path audit từ source thật và 12 kịch bản kiểm chứng `V-01..V-12`.
- [x] AC4: Không tự đổi số liệu balance R01–R09 hoặc hạ yêu cầu crowd/AI.
- **Verify plan:** đối chiếu chéo K-U §5–6 với R09/R12 và cấu trúc source thực tế (`entry.ts`, `session.ts`, `packAi.ts`, `p2View.ts`, `p2HitView.ts`, `p4BossVfxView.ts`, `camera.ts`) + kiểm tra 0 link nội bộ Markdown gãy.
- **Evidence cần có:** [DR-P6_EXPERIENCE.md](../specs/DR-P6_EXPERIENCE.md) (rev3), [evidence/DR-P6-SPEC-02/README.md](../evidence/DR-P6-SPEC-02/README.md), [DR-P6-SPEC-02 A-H2](../../../combat-v2/tasks/DR-P6-SPEC-02.md).
- **Coverage chưa kiểm / giới hạn:** số đo FPS/latency thực tế chỉ thu được sau khi hoàn thành `DR-P6-CODE-03` tại `DR-P6-VERIFY-01`; thiết bị thật giữ `NOT CHECKED` tới khi user playtest.

## Readiness và approval

- **Blocking TBD:** ĐÃ ĐÓNG (`G-P6-04`, `G-P6-05` đã đóng tại `K-U rev3`).
- **Spec ready audit:** CHỜ CHẠY (sau khi hoàn tất `DR-P6-CONCEPT-01` và đóng `G-P6-03` để khóa `DR-P6_LOCK.json`).
- **Milestone lock status:** NOT_LOCKED (design-only trước lock).
- **Execution authorized:** DONE trong phạm vi SPEC-02 qua `/feature-planning next`.
- **STOP nếu:** phát hiện bất kỳ ràng buộc nào đòi hỏi đổi luật AI hoặc giảm mật độ quái theo thiết bị (trái R12/tiêu chuẩn nền tảng chung).

## Kết quả khi execution thực sự diễn ra

- Changed files / commit / evidence:
  - Updated: [DR-P6_EXPERIENCE.md](../specs/DR-P6_EXPERIENCE.md) (lên `Revision: 3 · 2026-11-28`, chốt §5–6, đóng `G-P6-04` và `G-P6-05`)
  - Created: [DR-P6-SPEC-02 Evidence](../evidence/DR-P6-SPEC-02/README.md) (audit hot path + 12 kịch bản kiểm chứng `V-01..V-12`)
  - Created: [DR-P6-SPEC-02 A-H2](../../../combat-v2/tasks/DR-P6-SPEC-02.md)
  - Updated: [DR-P6-SPEC-02 Ticket](DR-P6-SPEC-02.md) (`Status: DONE`, `Revision: 2`)
- Technical / visual / user playtest: Technical (design spec + audit link) PASS; Visual / User playtest = N/A (design-only).
- NEXT ACTION: Chờ Reviewer/QA đối chiếu `DR-P6-SPEC-02`, sau đó tiếp tục `DR-P6-CONCEPT-01` để đóng `G-P6-03` trước bước lock `DR-P6`.
