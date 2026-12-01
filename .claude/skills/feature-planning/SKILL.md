---
name: feature-planning
description: Quy trình tối giản theo milestone cho feature/rework lớn: Spike (tùy chọn, 1-1) → PLAN.md duy nhất + HANDOFF.md → Implement trực tiếp (không subagent viết doc, không subagent QA riêng, chỉ test core logic) → User duyệt plan, visual và playtest.
---

# Feature Planning — Bare-Minimum Milestone Workflow (Claude Code)

Quy trình gọn nhẹ, tốn ít token, đủ context để bất kỳ session mới nào cũng đọc và làm tiếp ngay mà **không mất chi tiết thiết kế đã chốt**.

```text
[0. Spike (tùy chọn, 1-1)] ──▶ [1. Plan trong PLAN.md] ──(User duyệt)──▶ [2. Implement + Verify core logic] ──(User playtest)──▶ [Milestone kế]
```

## 1. Lệnh

- **`/feature-planning spike <slug>`**: mở hoặc tiếp tục brainstorm/thử nghiệm 1-1 tại `docs/spikes/<slug>/SPIKE.md` (cho phép prototype vứt đi được ở `.tmp/` hoặc nhánh riêng). Khi user chốt → chưng cất đầy đủ quyết định vào `docs/<initiative>/PLAN.md`.
- **`/feature-planning next`**: đọc `HANDOFF.md` + `docs/<initiative>/PLAN.md` rồi thực hiện bước kế tiếp của milestone hiện tại (lập/cập nhật plan nếu chưa chốt, hoặc triển khai các mục `- [ ]` trong checklist) cho tới khi hoàn tất milestone hoặc chạm cổng chờ user.
- **`/feature-planning status`**: tóm tắt ngắn tiến độ milestone hiện tại, các mục còn lại và `NEXT ACTION`; không sửa file.

---

## 2. Chỉ dùng 2 file trạng thái (Single Source of Truth)

Mọi session mới chỉ cần đọc tối đa **2 file** để nắm toàn bộ trạng thái và làm tiếp:

1. **`HANDOFF.md`** (ở root, `< 80` dòng):
   - Initiative & milestone hiện tại, trạng thái mới nhất, quyết định/feedback quan trọng vừa phát sinh, blocker (nếu có) và đúng **1 `NEXT ACTION`** cụ thể.
2. **`docs/<initiative>/PLAN.md`** (1 file duy nhất cho toàn initiative):
   - **Mục tiêu & Quyết định đã chốt (Locked Decisions & Contracts):** ghi đủ mọi quyết định từ brainstorm/baseline, Scope IN/OUT, hợp đồng kỹ thuật/nghệ thuật xuyên milestone (và dẫn link tới file tham chiếu sâu như `BASELINE.md`, `SPIKE.md`, `specs/*` nếu có). **Không cắt bỏ chi tiết thiết kế khi tóm gọn.**
   - **Roadmap (`M1..Mn`):** bảng ngắn các milestone (`ID`, phạm vi chính, phụ thuộc, trạng thái `TODO | IN_PROGRESS | DONE`).
   - **Active Milestone:** đặc tả đủ chi tiết để code đúng thiết kế (contracts, kiến trúc, hành vi, ràng buộc), checklist phẳng (`- [ ]` / `- [x]`), dòng xác nhận duyệt (`User approved: YYYY-MM-DD`) và checklist playtest.

**Không tạo / không duy trì:** `PROGRESS.json`, `next.mjs`, `SPEC_LOCK.md`, `locks/*.json`, hash `sha256`, file `tickets/*.md` riêng lẻ, `*_READINESS_AUDIT.md`, `ACCEPTANCE.json`. *(Hồ sơ cũ trong `docs/dungeon-redesign/planning/` giữ nguyên dạng lưu trữ, không cần đụng tới.)*

---

## 3. Vai trò & Subagent (Tối giản token)

- **Planning / Spec / Docs:** Agent chính **tự làm trực tiếp** — **KHÔNG** spawn subagent chỉ để viết tài liệu/plan.
- **Reviewer / QA:** **KHÔNG** spawn subagent QA riêng. Agent chính tự đối chiếu kết quả với `PLAN.md` + chạy `npm run typecheck`, `npm test`, `npm run build`.
- **Coder subagent (tùy chọn, `haiku`):** Chỉ dùng khi có tác vụ **code lớn, ranh giới rõ** (ví dụ refactor nhiều file hoặc 2 module code độc lập làm song song). Với tác vụ nhỏ/vừa hoặc cần bám sát context thiết kế, agent chính làm trực tiếp.

---

## 4. Vòng đời từng Milestone

1. **Plan (khi milestone chưa chốt scope hoặc có feedback đổi thiết kế):**
   - Audit nhanh các file source liên quan; nếu có redesign gameplay/visual/UI thì đối chiếu 3 game tham khảo theo `AGENTS.md`.
   - Cập nhật mục **Active Milestone** trong `docs/<initiative>/PLAN.md`: đủ chi tiết thiết kế, contracts, checklist việc làm, và ghi rõ phần đổi so với bản cũ (nếu là rev2).
   - Cập nhật `HANDOFF.md` và **DỪNG xin User duyệt** trước khi code/art production.
2. **Implement (sau khi User duyệt plan/scope):**
   - Nếu có artwork mới: đi qua `/game-art` (concept/mockup trên runtime thật → **User Visual Approval** → production asset → tích hợp).
   - Làm lần lượt các mục `- [ ]` trong checklist của `PLAN.md`, đánh dấu `- [x]` ngay khi xong.
   - Chạy kiểm tra kỹ thuật: `npm run typecheck`, `npm test`, `npm run build`.
   - Cập nhật `HANDOFF.md` ở các checkpoint quan trọng hoặc khi gặp blocker/câu hỏi cần user chốt (không tự đoán).
3. **Nghiệm thu Milestone:**
   - Khi xong toàn bộ checklist & checks PASS, cập nhật `HANDOFF.md` kèm **hướng dẫn + checklist playtest** ngắn gọn (scope thử, thao tác Mobile/Desktop, kết quả mong đợi) và **DỪNG chờ User playtest**.
   - Chỉ đánh dấu milestone `DONE` trong `PLAN.md` và chuyển sang milestone kế sau khi có xác nhận nghiệm thu thật từ User.

---

## 5. Chính sách Kiểm thử (Core Logic Only)

- Chỉ viết và duy trì automated tests cho **core gameplay & simulation logic** (công thức sát thương, AI, state machine, luật world/session/progression, bất biến mô phỏng).
- **KHÔNG** viết unit/automated test cho **UI, DOM, HUD, layout, styling, visual hay asset/atlas manifests** — các phần này kiểm tra trực tiếp bằng playtest / đối chiếu hình ảnh.

---

## 6. Ranh giới bất biến

- Không tự duyệt plan, visual hay playtest thay User; technical PASS ≠ user acceptance.
- Không tự ý đổi gameplay/balance/scope ngoài quyết định đã chốt trong `PLAN.md`.
- Không tự merge `main` khi đang làm trên nhánh feature/spike trừ khi User yêu cầu.
