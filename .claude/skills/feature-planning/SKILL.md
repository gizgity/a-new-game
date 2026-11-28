---
name: feature-planning
description: Workflow tổng quát từ khám phá ý tưởng đến triển khai theo milestone (bản Claude Code của .agents/skills/feature-planning): Spike/Brainstorm (trước P0, tương tác 1-1, cho phép thử nghiệm tự do kể cả prototype/code spike) → P0 (chia milestone, contracts, thứ tự) → Auto-orchestrate từng milestone qua Orchestrator (sonnet) → Coder (haiku) → Reviewer/QA (sonnet), tách nhánh chờ human (waitingHuman) và giữ user approval cho baseline, spec-lock, visual và playtest.
argument-hint: "spike <slug> | p0 <slug> | next | run | step | status | <ticket-ID/scope>"
---

# Feature Planning — Spike → P0 → Orchestrated Milestones (Claude Code)

Bản port 1:1 của `.agents/skills/feature-planning/SKILL.md`. Quy tắc nghiệp vụ giữ nguyên; chỉ đổi cú pháp gọi và công cụ. Nếu hai bản lệch nhau về quy tắc, bản `.agents` + `docs/dungeon-redesign/planning/WORKFLOW.md` là nguồn; báo lệch và sửa bản này. Bảng chuyển đổi công cụ nằm ở [CLAUDE.md](../../../CLAUDE.md).

Tham số user truyền: `$ARGUMENTS` (mặc định `status` nếu rỗng).

## 1. Lệnh

- **`/feature-planning spike <topic-slug>`**: mở mới hoặc tiếp tục phiên **Spike / Brainstorm** tại `docs/spikes/<topic-slug>/SPIKE.md` (trước P0). Chạy **tương tác 1-1** với user, không auto-loop.
- **`/feature-planning p0 <initiative-slug>`**: khởi tạo **P0** (`P0_PLAN.md`, `MILESTONE_DRAFTS.md`, `SPEC_LOCK.md`, `PROGRESS.json`) từ `BASELINE.md` đã được user duyệt ở bước Spike (hoặc từ baseline có sẵn), rồi dừng xin user duyệt P0.
- **`/feature-planning next`** (hoặc **`/feature-planning run`**): chạy **auto-orchestrate toàn bộ pha hiện tại** của milestone đang mở (`spec-plan` → `request_lock_approval`, hoặc sau khi human khóa lock thì `spec-implement` → `request_milestone_acceptance`). Tự động qua từng mục/ticket kèm Reviewer/QA độc lập cho tới khi xong pha hoặc chạm human gate không còn việc độc lập để chạy tiếp.
- **`/feature-planning step`**: chỉ thực hiện **đúng một bước** đơn lẻ rồi dừng (chế độ thủ công).
- **`/feature-planning status`**: chỉ kiểm và báo tiến độ, pha hiện tại, nhánh chờ human (`waitingHuman`) và danh sách Spike đang `OPEN` trong `docs/spikes/` (nếu có); không thực hiện task.
- **User giao ID/scope cụ thể**: ưu tiên phạm vi đó, vẫn kiểm gates và chạy Reviewer/QA trước khi đánh dấu xong. Task sửa flow/skill không tự chạy action do script trả khi chỉ test CLI.
- Prompt cũ/tài liệu ghi `$feature-planning …` hoặc `$dungeon-planning …` tương đương `/feature-planning …`.

## 2. Pha 0 (`spike`) & Pha 1 (`p0`)

### Pha 0: `spike` (trước P0)
- **Tương tác 1-1** (không auto-loop `Orchestrator → Coder → QA`). Agent gợi mở, hỏi xoáy, phản biện, đối chiếu game tham khảo, ghi nhận ý chốt/loại.
- **Không giới hạn hình thức thử nghiệm:** brainstorm, bảng trade-off, 3-game study, mockup nháp, script mô phỏng, hoặc **code spike / playable prototype vứt đi được** (sandbox ở `?playtest=spike-<slug>`, `.tmp/` hoặc nhánh riêng).
- **Cách ly tuyệt đối:** lưu tại `docs/spikes/<topic-slug>/SPIKE.md` (theo [SPIKE_TEMPLATE.md](../../../docs/spikes/SPIKE_TEMPLATE.md)); không chạm `PROGRESS.json`, lock hay production code của initiative đang chạy (`dungeon-redesign` DR-P5/P6).
- **3 lối ra do user quyết định:**
  1. `PROMOTE → P0`: chốt `docs/spikes/<topic-slug>/BASELINE.md` → user duyệt → đủ điều kiện mở P0.
  2. `PARK`: tạm cất (`Status: PARKED`).
  3. `DROP`: hủy (`Status: DROPPED`, ghi lý do loại và dọn prototype tạm nếu có).

### Pha 1: `p0` (Điều phối)
- Từ `BASELINE.md` đã user duyệt, audit source liên quan và lập `docs/<initiative>/planning/` (`P0_PLAN.md`, `MILESTONE_DRAFTS.md`, `SPEC_LOCK.md`, `PROGRESS.json`) → dừng chờ user duyệt P0 trước khi mở vòng lặp milestone.

## 3. Kiến trúc 3 vai trò & phân công model (Pha 2 trở đi)

| Vai trò | Antigravity | Claude Code | Codex (GPT) | Trách nhiệm chính |
| --- | --- | --- | --- | --- |
| **Orchestrator** (model chính) | `neon` | `sonnet` | `sol` | Đọc selector, điều phối vòng lặp pha, đánh giá DAG & nhánh chờ human, chốt spec/contract/brief, chạy verify cuối, cập nhật ticket/`PROGRESS.json`/`HANDOFF.md`, tổng hợp báo human. |
| **Coder** (subagent) | `hydrogen` (`Model: "flash"`) | `haiku` | `luna` | Viết spec chi tiết (theo contract Orchestrator chốt), viết code, tạo test, tài liệu/evidence theo brief. Không tự đổi gameplay/balance/file khóa hash; không tự sửa `PROGRESS.json`/`HANDOFF.md` hay ghi approval. |
| **Reviewer / QA** (subagent) | `neon` (`Model: "inherit"`) | `sonnet` | `sol` | Review độc lập sau mỗi mục/ticket xong: đối chiếu diff/artifact với spec, contract, AC, bất biến, edge cases, test coverage, i18n, mobile+desktop, hash/evidence. Trả verdict `PASS` hoặc `CHANGES_REQUIRED` kèm lỗi cụ thể. |

- Trong Claude Code: gọi **Coder** qua Agent tool với `model: "haiku"`, gọi **Reviewer/QA** qua Agent tool với `model: "sonnet"` (có thể dùng `Explore` chỉ đọc khi cần audit source rộng).
- Tác vụ thuần metadata/hash nhỏ (`prepare_lock`, repair vài dòng) Orchestrator có thể tự xử lý trực tiếp để tránh overhead, nhưng mọi ticket `SPEC`/`CODE`/`ART`/`VERIFY` đều phải đi qua **Reviewer/QA độc lập** trước khi đánh dấu `DONE`.
- **Technical QA `PASS` ≠ User Approval:** Reviewer/QA không thay thế duyệt baseline, spec-lock, visual concept hay user playtest.

## 4. Vòng lặp Orchestrator tự động theo pha (Pha 2: từng Milestone)

1. Đọc CURRENT [HANDOFF](../../../HANDOFF.md), [WORKFLOW hiện hành](../../../docs/dungeon-redesign/planning/WORKFLOW.md) và [SPEC_LOCK index](../../../docs/dungeon-redesign/planning/SPEC_LOCK.md).
2. **Bắt đầu vòng lặp:** chạy tại repo root:
   `node .claude/skills/feature-planning/next.mjs next --json`
   Wrapper gọi đúng selector gốc [next.mjs](../../../docs/dungeon-redesign/planning/next.mjs) (đọc [PROGRESS.json](../../../docs/dungeon-redesign/planning/PROGRESS.json), thứ tự P0 `orderSource`, proofs, phân loại `runnableTasks` vs `waitingHuman`) và chỉ đổi `$skill` → `/skill`.
3. **Kiểm tra điều kiện dừng pha (`canExecute === false`):**
   - Nếu `action` là `request_lock_approval`, `request_milestone_acceptance`, `request_task_review`, `request_human_unblock` hoặc `complete`: **DỪNG vòng lặp**.
   - Cập nhật `HANDOFF.md` theo skill [handoff](../handoff/SKILL.md), chạy wrapper `status`, trình tổng hợp cho human: danh sách mục đã hoàn tất + kết quả QA + toàn bộ nhánh chờ human (`waitingHuman`, nếu có) và exact artifact/câu hỏi cần human duyệt/unblock (câu trả lời của user trong chat mới là approval, ghi quote/ngày/nguồn đúng format).
4. **Thực thi 1 mục (`canExecute === true`):**
   - Orchestrator đọc nội dung thật theo paths/reasons (Harness/Design Bible/Reference Protocol/A-H2, ticket, spec, refs; ảnh mở bằng **Read**). Ghi kế hoạch vào task list (`update_plan` / `TodoWrite`).
   - **Nếu phát hiện câu hỏi/quyết định bắt buộc cần human** (thiếu spec ngoài baseline, đổi gameplay/balance, cần human duyệt concept/artwork):
     - Đánh giá DAG: không tự đoán, đưa mục này vào **nhánh chờ human** bằng cách đặt ticket `Status: AWAITING_USER` và ghi `waitingHuman: { reason, question, since: "YYYY-MM-DD" }` vào record task trong `PROGRESS.json` (hoặc `Status: NEEDS_REVIEW` + `review.ready = true` + `review.outputs` hash thật nếu là review package đã đủ).
     - **Quay ngay lại bước 2**: nếu còn mục độc lập (`runnableTasks.length > 0`), Orchestrator tiếp tục làm các mục không phụ thuộc; khi hết sạch mục chạy được, bước 3 sẽ tự dừng và gom toàn bộ nhánh chờ báo human một lượt.
   - **Lập brief & giao Coder subagent (`haiku`):**
     - Brief phải ghi rõ: spec/file cần đọc, contract/invariants đã chốt, deliverables, test cần viết, cấm tự đổi gameplay/balance/file khóa hash, cấm tự sửa `PROGRESS.json`/`HANDOFF.md`, lưu ý PowerShell 5.1 dùng `;`.
   - **Gọi Reviewer/QA subagent (`sonnet`, độc lập):**
     - Giao Reviewer kiểm tra toàn bộ diff/output của Coder so với spec/contract/AC/bất biến/i18n/mobile+desktop/evidence.
     - Nếu `CHANGES_REQUIRED`: gửi danh sách lỗi cụ thể lại cho Coder sửa rồi QA lại (**tối đa 2 vòng fix**). Nếu sau 2 vòng vẫn không đạt hoặc chạm mâu thuẫn spec → đưa vào nhánh chờ `waitingHuman` và tiếp mục độc lập khác (hoặc dừng báo human nếu hết việc).
   - **Chốt mục (khi QA `PASS`):**
     - Orchestrator chạy kiểm tra kỹ thuật cuối (`npm run typecheck`, `npm test`, `npm run build` khi liên quan; quan sát runtime qua built-in browser `preview_start` hoặc headless chrome khi là VERIFY).
     - Cập nhật header ticket (`DONE` / `NEEDS_REVIEW`), proof `sha256` (đúng `bytes`/`lf`), đóng issues/waitingHuman trong `PROGRESS.json` theo [PROGRESS_FORMAT](../../../docs/dungeon-redesign/planning/PROGRESS_FORMAT.md).
     - Chạy wrapper `status` xác nhận ledger nhất quán.
5. **Tiếp tục hay dừng:**
   - Nếu đang chạy chế độ **`step`**: cập nhật `HANDOFF.md` và dừng.
   - Nếu đang chạy **`next` / `run`**: **quay lại bước 2** để tự động làm mục kế tiếp trong cùng pha cho tới khi hoàn tất `spec-plan` (chạm `request_lock_approval`), hoàn tất `spec-implement` (chạm `request_milestone_acceptance`), hoặc chạm human gate không còn `runnableTasks`.
   - Khi human trả lời unblock các mục trong `waitingHuman`, lần gọi `next` kế tiếp sẽ gỡ `waitingHuman`, hoàn tất các mục đó cùng các ticket phụ thuộc phía sau.

## 5. Quy tắc theo từng pha & ranh giới giữ nguyên

- **Pha `spec-plan` (`plan_milestone` → `SPEC`/`CONCEPT` → `audit_planning` → `prepare_lock`):**
  - Chưa có plan: đọc [draft intent](../../../docs/dungeon-redesign/planning/MILESTONE_DRAFTS.md), audit source, tạo detailed plan/spec/tickets/coverage theo [mẫu](../../../docs/dungeon-redesign/planning/TASK_TICKET_TEMPLATE.md). Source chưa audit ghi `UNVERIFIED`.
  - Artwork/concept dùng [game-art](../game-art/SKILL.md) (`/game-art`): ImageGen chạy qua Codex CLI theo game-art; Claude giữ ticket/PROGRESS/handoff/provenance. Khi concept xong và chờ user duyệt, đặt `NEEDS_REVIEW` + `review.ready = true` → tự vào `waitingHuman` để các ticket `SPEC` độc lập vẫn chạy tiếp cho đến hết.
  - `audit_planning` + `prepare_lock` chạy tự động sau khi mọi design task xong, rồi dừng tại `request_lock_approval` báo human khóa specs.
- **Pha `spec-implement` (`ART`/`CODE`/`VERIFY` → `prepare_milestone_review`):**
  - Chỉ chạy khi lock milestone hiện tại `LOCKED` valid + exact approved spec/target + deps đủ; tạo execution card A-H2. Đổi spec sau lock cần delta/impact/affected `STALE` và re-approval đúng scope.
  - Tự động chạy lần lượt từng ticket implement + QA cho đến hết `VERIFY`, tự chuẩn bị `prepare_milestone_review` (actual-vs-target, technical checks, checklist playtest), rồi dừng tại `request_milestone_acceptance` báo human nghiệm thu.
- **Repair & gap:** Mọi gap phải có vấn đề→file/ticket→việc sửa→điều kiện đạt→`suggestedPrompt`. Không dừng "chờ review" khi package chưa đủ; không bịa ảnh, số đo hay approval.
- **Ranh giới bất biến:** Không tự duyệt baseline/spec/visual/playtest; không tự chuyển milestone kế khi milestone hiện tại chưa có user acceptance thật; không tự push/main/Pages/shutdown từ lệnh `next`/`run`; commit chỉ khi user yêu cầu, giữ tên branch `codex/dungeon-skill-rework`.
