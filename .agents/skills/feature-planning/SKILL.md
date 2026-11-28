---
name: feature-planning
description: Workflow tổng quát từ khám phá ý tưởng đến triển khai theo milestone: Spike/Brainstorm (trước P0, tương tác 1-1, cho phép thử nghiệm tự do kể cả prototype/code spike) → P0 (chia milestone, contracts, thứ tự) → Auto-orchestrate từng milestone (spec-plan hoặc spec-implement) qua Orchestrator → Coder → Reviewer/QA, tách nhánh chờ human (waitingHuman) và giữ user approval cho baseline, spec-lock, visual và playtest.
---

# Feature Planning — Spike → P0 → Orchestrated Milestones

Workflow chuẩn cho mọi feature/rework lớn trong repo (đang áp dụng cho `dungeon-redesign` và tái sử dụng cho các đợt ý tưởng/rework mới sau này).

```text
[0. Spike / Brainstorm] ──(user chốt Baseline)──▶ [1. P0: Coverage, Contracts, Thứ tự P1..Pn] ──(user duyệt P0)──▶ [2. Từng Milestone: spec-plan → lock → spec-implement → accept]
        │
        └──(PARK / DROP)──▶ dừng sạch, dọn prototype tạm (nếu có)
```

## 1. Lệnh

- **`$feature-planning spike <topic-slug>`**: mở mới hoặc tiếp tục phiên **Spike / Brainstorm** tại `docs/spikes/<topic-slug>/SPIKE.md` (trước P0). Chạy **tương tác 1-1** với user, không auto-loop.
- **`$feature-planning p0 <initiative-slug>`**: khởi tạo **P0** (`P0_PLAN.md`, `MILESTONE_DRAFTS.md`, `SPEC_LOCK.md`, `PROGRESS.json`) từ `BASELINE.md` đã được user duyệt ở bước Spike (hoặc từ baseline có sẵn), rồi dừng xin user duyệt P0.
- **`$feature-planning next`** (hoặc **`$feature-planning run`**): chạy **auto-orchestrate toàn bộ pha hiện tại** của milestone đang mở (`spec-plan` → `request_lock_approval`, hoặc sau khi human khóa lock thì `spec-implement` → `request_milestone_acceptance`). Tự động qua từng mục/ticket kèm Reviewer/QA độc lập cho tới khi xong pha hoặc chạm human gate không còn việc độc lập để chạy tiếp.
- **`$feature-planning step`**: chỉ thực hiện **đúng một bước** đơn lẻ rồi dừng (chế độ thủ công).
- **`$feature-planning status`**: chỉ kiểm và báo tiến độ của initiative hiện hành (mặc định `dungeon-redesign`), pha hiện tại, nhánh chờ human (`waitingHuman`) và danh sách Spike đang `OPEN` trong `docs/spikes/` (nếu có); không thực hiện task.
- **User giao ID/scope cụ thể**: ưu tiên phạm vi đó, vẫn kiểm gates và chạy Reviewer/QA trước khi đánh dấu xong. Task sửa flow/skill không tự chạy action do script trả khi chỉ test CLI.

---

## 2. Pha 0: `spike` — Khám phá & Thử nghiệm ý tưởng (trước P0)

Mục tiêu: tạo "vùng đệm" tự do trước P0 để user ném mọi ý tưởng muốn thử, cùng agent đào sâu/phản biện/thử nghiệm thực tế **trước khi quyết định có đáng làm hay không**.

### Quy tắc vận hành Spike
1. **Chế độ tương tác 1-1:** KHÔNG chạy auto-loop `Orchestrator → Coder → QA`. Agent trao đổi trực tiếp với user: hỏi xoáy để làm rõ core feel/giá trị, chỉ ra rủi ro/trade-off, đối chiếu game tham khảo, đề xuất phương án thay thế.
2. **Không giới hạn hình thức thử nghiệm:** Cho phép làm bất kỳ thứ gì giúp kiểm chứng ý tưởng — brainstorm, bảng so sánh, 3-game reference study, concept/mockup nháp, script tính toán/mô phỏng, hoặc **code spike / playable prototype vứt đi được** để user tự bấm thử cảm giác tay.
3. **Không bị trói bởi Spec-Lock / Production Harness:** Trong pha Spike, không cần ticket, không cần hash pin, không cần `PROGRESS.json`, không bị chặn bởi lock milestone.
4. **Kỷ luật cách ly sạch sẽ:**
   - Tài liệu lưu tại `docs/spikes/<topic-slug>/SPIKE.md` (dựa trên [SPIKE_TEMPLATE.md](../../../docs/spikes/SPIKE_TEMPLATE.md)).
   - Tuyệt đối **không chạm `PROGRESS.json`, lock, spec hoặc tiến độ của initiative đang chạy** (như `dungeon-redesign` DR-P5/P6).
   - Nếu dựng prototype/code spike: chỉ đặt ở entry tạm (`?playtest=spike-<slug>`), thư mục `.tmp/` hoặc nhánh riêng; ghi rõ là **throwaway prototype**, không trộn thẳng vào production code/assets.
5. **3 lối ra của Spike (do user quyết định):**
   - **`PROMOTE → P0`:** Khi ý tưởng đủ chín, agent chưng cất thành `docs/spikes/<topic-slug>/BASELINE.md` (Goal, Core Loop/Mechanics đã chốt, Scope IN/OUT, quyết định đã khóa, bài học từ thử nghiệm & giới hạn). User xác nhận duyệt `BASELINE.md` → đủ điều kiện mở **P0** (tạo initiative mới `docs/<initiative>/planning/`, hoặc chèn milestone mới vào initiative hiện có nếu user yêu cầu).
   - **`PARK`:** Tạm cất (`Status: PARKED` trong `SPIKE.md`) để sau quay lại.
   - **`DROP`:** Hủy ý tưởng (`Status: DROPPED`, ghi rõ lý do loại để sau không đi lại vết xe đổ, dọn sạch code prototype tạm nếu có).

---

## 3. Pha 1: `p0` — Điều phối (Coverage, Contracts, Thứ tự Milestone)

Chỉ chạy sau khi có `BASELINE.md` đã được user duyệt từ pha Spike (hoặc baseline đã duyệt sẵn như R01–R12 của `dungeon-redesign`).

1. Audit phần codebase liên quan (source chưa đọc ghi `UNVERIFIED`).
2. Tạo bộ hồ sơ điều phối tại `docs/<initiative>/planning/`:
   - `P0_PLAN.md`: bản đồ coverage từ toàn bộ Baseline, hợp đồng producer/consumer giữa các milestone, thứ tự triển khai `P1..Pn` (không vòng dependency).
   - `MILESTONE_DRAFTS.md`: intent, outcome, IN/OUT, acceptance sơ bộ cho từng milestone.
   - `SPEC_LOCK.md` và `PROGRESS.json` (theo schema của [PROGRESS_FORMAT.md](../../../docs/dungeon-redesign/planning/PROGRESS_FORMAT.md)).
3. **Dừng chờ user duyệt P0.** Chỉ sau khi user duyệt P0 (ghi approval record vào `orderSource`), vòng lặp `next`/`run` cho từng milestone mới bắt đầu.

---

## 4. Kiến trúc 3 vai trò & phân công model (Pha 2 trở đi)

| Vai trò | Antigravity | Claude Code | Codex (GPT) | Trách nhiệm chính |
| --- | --- | --- | --- | --- |
| **Orchestrator** (model chính) | `neon` | `sonnet` | `sol` | Đọc `next.mjs`, điều phối vòng lặp pha, đánh giá DAG & nhánh chờ human, chốt spec/contract/brief, chạy verify cuối, cập nhật ticket/`PROGRESS.json`/`HANDOFF.md`, tổng hợp báo human. |
| **Coder** (subagent) | `hydrogen` (`Model: "flash"`) | `haiku` | `luna` | Viết spec chi tiết (theo contract Orchestrator chốt), viết code, tạo test, tài liệu/evidence theo brief. Không tự đổi gameplay/balance/file khóa hash; không tự sửa `PROGRESS.json`/`HANDOFF.md` hay ghi approval. |
| **Reviewer / QA** (subagent) | `neon` (`Model: "inherit"`) | `sonnet` | `sol` | Review độc lập sau mỗi mục/ticket xong: đối chiếu diff/artifact với spec, contract, AC, bất biến, edge cases, test coverage, i18n, mobile+desktop, hash/evidence. Trả verdict `PASS` hoặc `CHANGES_REQUIRED` kèm lỗi cụ thể. |

- Tác vụ thuần metadata/hash nhỏ (`prepare_lock`, repair vài dòng) Orchestrator có thể tự xử lý trực tiếp để tránh overhead spawn subagent, nhưng mọi ticket `SPEC`/`CODE`/`ART`/`VERIFY` đều phải đi qua bước **Reviewer/QA độc lập** trước khi đánh dấu `DONE`.
- **Technical QA `PASS` ≠ User Approval:** Reviewer/QA không thay thế duyệt baseline, spec-lock, visual concept hay user playtest.

---

## 5. Vòng lặp Orchestrator tự động theo pha (Pha 2: từng Milestone)

*(Đường dẫn mặc định bên dưới áp dụng cho initiative đang active `dungeon-redesign`; với initiative mới thay bằng `docs/<initiative>/planning/`.)*

1. Đọc CURRENT [HANDOFF](../../../HANDOFF.md), [WORKFLOW hiện hành](../../../docs/dungeon-redesign/planning/WORKFLOW.md) và [SPEC_LOCK index](../../../docs/dungeon-redesign/planning/SPEC_LOCK.md).
2. **Bắt đầu vòng lặp:** chạy `node docs/dungeon-redesign/planning/next.mjs next --json`.
   - Script đọc [PROGRESS.json](../../../docs/dungeon-redesign/planning/PROGRESS.json), thứ tự P0 (`orderSource`, hiện P1→P3→P2→P4→P5→P6), metadata ticket, proofs và phân loại `runnableTasks` vs `waitingHuman`; không tự ghi/approve/execute.
3. **Kiểm tra điều kiện dừng pha (`canExecute === false`):**
   - Nếu `action` là `request_lock_approval`, `request_milestone_acceptance`, `request_task_review`, `request_human_unblock` hoặc `complete`: **DỪNG vòng lặp**.
   - Cập nhật `HANDOFF.md` (1 bản tổng hợp duy nhất), chạy `next.mjs status`, báo human: danh sách mục đã hoàn tất + kết quả QA + toàn bộ nhánh chờ human (`waitingHuman`, nếu có) và exact artifact/câu hỏi cần human duyệt/unblock.
4. **Thực thi 1 mục (`canExecute === true`):**
   - Orchestrator đọc nội dung thật theo paths/reasons (Harness/Design Bible/Reference Protocol/A-H2, ticket, spec, refs).
   - **Nếu phát hiện câu hỏi/quyết định bắt buộc cần human** (thiếu spec ngoài baseline, đổi gameplay/balance, cần human duyệt concept/artwork):
     - Đánh giá DAG: không tự đoán, đưa mục này vào **nhánh chờ human** bằng cách đặt ticket `Status: AWAITING_USER` và ghi `waitingHuman: { reason, question, since: "YYYY-MM-DD" }` vào record task trong `PROGRESS.json` (hoặc `Status: NEEDS_REVIEW` + `review.ready = true` + `review.outputs` hash thật nếu là review package đã đủ).
     - **Quay ngay lại bước 2** (`next.mjs next --json`): nếu còn mục độc lập (`runnableTasks.length > 0`), Orchestrator tiếp tục làm các mục không phụ thuộc; khi hết sạch mục chạy được, bước 3 sẽ tự dừng và gom toàn bộ nhánh chờ báo human một lượt.
   - **Lập brief & giao Coder subagent:**
     - Brief phải ghi rõ: spec/file cần đọc, contract/invariants đã chốt, deliverables, test cần viết, cấm tự đổi gameplay/balance/file khóa hash, cấm tự sửa `PROGRESS.json`/`HANDOFF.md`, lưu ý PowerShell 5.1 dùng `;`.
   - **Gọi Reviewer/QA subagent (độc lập):**
     - Giao Reviewer kiểm tra toàn bộ diff/output của Coder so với spec/contract/AC/bất biến/i18n/mobile+desktop/evidence.
     - Nếu `CHANGES_REQUIRED`: gửi danh sách lỗi cụ thể lại cho Coder sửa rồi QA lại (**tối đa 2 vòng fix**). Nếu sau 2 vòng vẫn không đạt hoặc chạm mâu thuẫn spec → đưa vào nhánh chờ `waitingHuman` (ghi rõ nguyên nhân/câu hỏi) và tiếp mục độc lập khác (hoặc dừng báo human nếu hết việc).
   - **Chốt mục (khi QA `PASS`):**
     - Orchestrator chạy kiểm tra kỹ thuật cuối (`npm run typecheck`, `npm test`, `npm run build` nếu là code/verify; hoặc kiểm link/hash nếu là spec/plan).
     - Cập nhật header ticket (`DONE` / `NEEDS_REVIEW`), proof `sha256` (đúng `bytes`/`lf`), đóng issues/waitingHuman trong `PROGRESS.json` theo [PROGRESS_FORMAT](../../../docs/dungeon-redesign/planning/PROGRESS_FORMAT.md).
     - Chạy `next.mjs status` xác nhận ledger nhất quán.
5. **Tiếp tục hay dừng:**
   - Nếu đang chạy chế độ **`step`**: cập nhật `HANDOFF.md` và dừng.
   - Nếu đang chạy **`next` / `run`**: **quay lại bước 2** để tự động làm mục kế tiếp trong cùng pha cho tới khi hoàn tất `spec-plan` (chạm `request_lock_approval`), hoàn tất `spec-implement` (chạm `request_milestone_acceptance`), hoặc chạm human gate không còn `runnableTasks`.
   - Khi human trả lời unblock các mục trong `waitingHuman`, lần gọi `next` kế tiếp sẽ gỡ `waitingHuman`, hoàn tất các mục đó cùng các ticket phụ thuộc phía sau.

---

## 6. Quy tắc theo từng pha & ranh giới giữ nguyên

- **Pha `spec-plan` (`plan_milestone` → `SPEC`/`CONCEPT` → `audit_planning` → `prepare_lock`):**
  - Chưa có plan: đọc [draft intent](../../../docs/dungeon-redesign/planning/MILESTONE_DRAFTS.md), audit source, tạo detailed plan/spec/tickets/coverage theo [mẫu](../../../docs/dungeon-redesign/planning/TASK_TICKET_TEMPLATE.md). Source chưa audit ghi `UNVERIFIED`.
  - Artwork/concept dùng [game-art](../game-art/SKILL.md): actual refs/mockup/scale/rights, concept→user approval→source riêng→integration. Khi concept xong và chờ user duyệt, đặt `NEEDS_REVIEW` + `review.ready = true` → tự vào `waitingHuman` để các ticket `SPEC` độc lập vẫn chạy tiếp cho đến hết.
  - `audit_planning` + `prepare_lock` chạy tự động sau khi mọi design task xong, rồi dừng tại `request_lock_approval` báo human khóa specs.
- **Pha `spec-implement` (`ART`/`CODE`/`VERIFY` → `prepare_milestone_review`):**
  - Chỉ chạy khi lock milestone hiện tại `LOCKED` valid + exact approved spec/target + deps đủ; tạo execution card A-H2. Đổi spec sau lock cần delta/impact/affected `STALE` và re-approval đúng scope.
  - Tự động chạy lần lượt từng ticket implement + QA cho đến hết `VERIFY`, tự chuẩn bị `prepare_milestone_review` (actual-vs-target, technical checks, checklist playtest), rồi dừng tại `request_milestone_acceptance` báo human nghiệm thu.
- **Repair & gap:** Mọi gap phải có vấn đề→file/ticket→việc sửa→điều kiện đạt→`suggestedPrompt`. Không dừng "chờ review" khi package chưa đủ; không bịa ảnh, số đo hay approval.
- **Ranh giới bất biến:** Không tự duyệt baseline/spec/visual/playtest; không tự chuyển milestone kế khi milestone hiện tại chưa có user acceptance thật; không tự push/main/Pages/shutdown từ lệnh `next`/`run`.
