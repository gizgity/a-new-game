---
name: dungeon-planning
description: Planning, khóa specs và triển khai dungeon rework theo từng milestone (bản Claude Code của .agents/skills/dungeon-planning). Dùng khi user gọi /dungeon-planning next|status hoặc giao resume dungeon/skill rework; script kiểm tiến độ, agent sửa gap hoặc làm đúng một bước hợp lệ kế tiếp; giữ user approval cho spec, visual và playtest.
argument-hint: "next | status | <ticket-ID/scope>"
---

# Dungeon planning — next (Claude Code)

Bản port 1:1 của `.agents/skills/dungeon-planning/SKILL.md` (Codex). Quy tắc nghiệp vụ giữ nguyên; chỉ đổi cú pháp gọi và công cụ. Nếu hai bản lệch nhau về quy tắc, bản `.agents` + `docs/dungeon-redesign/planning/WORKFLOW.md` là nguồn; báo lệch và sửa bản này. Bảng chuyển đổi công cụ nằm ở [CLAUDE.md](../../../CLAUDE.md).

Tham số user truyền: `$ARGUMENTS` (mặc định `status` nếu rỗng).

## Lệnh

- **/dungeon-planning next**: user giao agent tự xác định và thực hiện **một bước** hợp lệ kế tiếp, gồm mở planning milestone hiện tại hoặc thực hiện ticket khi gates đủ. Không yêu cầu user nhớ ID hay xin lại assignment routine.
- **/dungeon-planning status**: chỉ kiểm và báo tiến độ/prompt đề xuất, không thực hiện task.
- User giao ID/scope cụ thể: ưu tiên phạm vi đó, vẫn kiểm gates. Task sửa flow/skill không tự chạy action do script trả khi chỉ test CLI.
- Prompt cũ/tài liệu ghi `$dungeon-planning …` (cú pháp Codex) tương đương `/dungeon-planning …`.

## Đọc tiến độ và chọn bước

1. Đọc CURRENT [HANDOFF](../../../HANDOFF.md), [WORKFLOW hiện hành](../../../docs/dungeon-redesign/planning/WORKFLOW.md) và [SPEC_LOCK index](../../../docs/dungeon-redesign/planning/SPEC_LOCK.md). R01–R12 đã duyệt; C10 đổi thành **plan→lock→implement→accept từng milestone**, không đợi plan toàn rework. P0 điều phối không chặn P1 bằng closure toàn release.
2. Chạy tại repo root (Bash hoặc PowerShell):
   `node .claude/skills/dungeon-planning/next.mjs next --json` (hoặc `status`).
   Wrapper này gọi đúng selector gốc [next.mjs](../../../docs/dungeon-redesign/planning/next.mjs) (đọc [PROGRESS.json](../../../docs/dungeon-redesign/planning/PROGRESS.json), metadata ticket và proofs; không tự ghi/approve/execute) và chỉ đổi `suggestedPrompt` sang cú pháp `/skill`. Không sửa logic trong wrapper; logic chỉ sửa ở bản gốc kèm `next.test.mjs`. Thứ tự lấy từ P0 §6, đối chiếu contracts §5 qua orderSource đúng revision/hash/approval: hiện P1→P3→P2→P4→P5→P6. Không đọc thứ tự theo số ID hay array; nguồn thiếu/sai/stale phải sửa, không fallback. Chỉ lấy order/contracts, không phục hồi global lock lịch sử. Agent mới là bên thực hiện bước trả về.
3. Đối chiếu nội dung thật theo paths/reasons; đọc Harness/Design Bible/Reference Protocol/A-H2 và đúng ticket/spec/refs khi cần. Ảnh/board/mockup: mở bằng **Read** (xem trực tiếp PNG/JPG/WebP), không chỉ đọc filename/manifest. Giải thích ngắn đang ở milestone/task nào và sẽ làm một việc gì, ghi plan vào task list (`update_plan` trong desktop app, TodoWrite trong CLI), rồi làm trong scope user next đã giao. Không chỉ in prompt rồi dừng khi action có thể thực hiện.

## Khi thiếu hoặc sai

4. Mọi gap phải có vấn đề→file/ticket→việc sửa→điều kiện đạt→**suggestedPrompt**. Nếu script chưa biết gap mà agent đọc thấy, cập nhật issues và chọn repair trước, không gửi hồ sơ biết là chưa đủ để review.
5. repair_planning/repair_task/repair_lock/repair_progress: làm một bước sửa có thể hoàn tất an toàn, kiểm lại và bàn giao. Nếu cần quyết định/tool/input ngoài khả năng hiện tại, nêu chính xác phần thiếu và prompt tiếp tục; không chỉ nói “chờ review”. Không bịa footage, ảnh, benchmark hoặc approval để hết blocker.
6. request_* chỉ khi artifact cụ thể đủ điều kiện review và thật sự thiếu user approval. Next không tự duyệt spec/visual/playtest. Nếu package chưa đủ, chuyển về repair và đưa prompt sửa, không hỏi user duyệt bản thiếu. Khi xin duyệt, trình artifact/revision/path cụ thể trong tin nhắn cuối (có thể kèm nút trả lời qua wrap_up); câu trả lời của user trong chat mới là approval, ghi quote/ngày/nguồn đúng format.

## Thực hiện theo milestone

7. Chưa có plan: đọc [draft intent](../../../docs/dungeon-redesign/planning/MILESTONE_DRAFTS.md), audit source, tạo detailed plan/spec/tickets/coverage theo [mẫu](../../../docs/dungeon-redesign/planning/TASK_TICKET_TEMPLATE.md). Không tự chọn thêm gameplay; source chưa audit ghi UNVERIFIED. Tách contract tối thiểu cần cho milestone hiện tại khỏi phần tích hợp ở mốc sau, không ép P1 chờ toàn planning P2–P6. Audit source rộng có thể giao subagent `Explore` (chỉ đọc), kết luận vẫn do agent chính kiểm.
8. SPEC/CONCEPT có thể chạy trước lock. Artwork dùng skill [game-art](../game-art/SKILL.md) (`/game-art`): actual refs/mockup/scale/rights, concept→user approval→source riêng→integration. ImageGen chạy qua Codex CLI theo game-art; Claude giữ ticket/PROGRESS/handoff/provenance. Không dùng prototype/art production để né lock milestone.
9. CODE/ART production/VERIFY runtime cần lock milestone valid + exact approved spec/target + deps; tạo execution card A-H2. Không có global lock gate. Giữ technical/visual/playtest riêng; đổi spec sau lock cần delta/impact/affected STALE và re-approval đúng scope, không xóa lịch sử/Bible/DDR. Runtime check: `npm run typecheck`, `npm run build`, `npm test` khi liên quan; quan sát runtime qua built-in browser (`preview_start` với dev server `npm run dev`) hoặc script headless chrome có sẵn trong `references/**` — preview chỉ để quan sát, không phải Design Harness/approval.
10. Hoàn tất một bước: cập nhật header status, proof/verification/approval và issues theo [PROGRESS_FORMAT](../../../docs/dungeon-redesign/planning/PROGRESS_FORMAT.md) (hash `sha256` đúng normalization `bytes`/`lf`); chạy wrapper **status** để kiểm consistency, cập nhật handoff theo skill [handoff](../handoff/SKILL.md) và báo suggestedPrompt cho bước/sửa tiếp theo. Không thực hiện action thứ hai trong cùng lượt next.
11. Khi milestone có nghiệm thu user thật, lần next sau chọn planning milestone kế tiếp. Build PASS/all task DONE không tự là milestone acceptance. Gặp dependency vòng, missing/hash sai, approval thiếu thì sửa/báo đúng artifact, không chỉnh status để nhảy bước.

## Sử dụng subagent trong flow
- Áp dụng mục `Sử dụng subagent` trong `AGENTS.md`: **Claude (Claude Code)** dùng `haiku` (ngoài `Explore` chỉ đọc khi audit rộng), **GPT (Codex)** dùng `luna`, **Antigravity** dùng `hydrogen` (`Model: "flash"`).
- Chỉ giao subagent triển khai sau khi model chính chốt spec/contract (và có lock milestone nếu là CODE/ART), khi phiên chính dài (`>300k` context) hoặc cần giữ sạch **và** task rõ ranh giới, viết/sửa khối lượng lớn, ít rủi ro bất biến lõi (VFX, UI/HUD, view/asset binding, bộ test, refactor độc lập, cập nhật nhiều file docs). Brief phải nêu spec/file đọc, deliverables, cấm tự đổi gameplay/balance/file khóa hash, cấm tự sửa `PROGRESS.json`/`HANDOFF.md` (trừ khi được giao), và lưu ý PowerShell 5.1 dùng `;`.
- Không giao task nhỏ/vừa (tránh tốn ~100k–150k token nạp ngữ cảnh), logic simulation/combat lõi nhiều bất biến, bước thiết kế/chốt spec, review visual/playtest hay cập nhật trạng thái/approval. Model chính luôn review diff, chạy verify và tự cập nhật ticket/`PROGRESS.json`/`HANDOFF.md`.

Không tự push/main/Pages/shutdown từ lệnh next; các hành động đó cần scope user riêng. Commit chỉ khi user yêu cầu (theo quy tắc Claude Code), branch làm việc hiện tại `codex/dungeon-skill-rework` giữ nguyên tên. Quy tắc handoff và source/approval lịch sử vẫn giữ; next là cách giao bước tiếp, không lệnh duyệt kết quả.
