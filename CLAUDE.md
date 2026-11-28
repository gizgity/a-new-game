@AGENTS.md

# Claude Code — lớp chuyển đổi từ Codex

`AGENTS.md` (import ở trên) vẫn là nguồn quy tắc duy nhất. Phần này chỉ ánh xạ công cụ/cú pháp Codex sang Claude Code; không thay đổi gate, scope, approval hay quyết định đã khóa.

## Vai trò
- Mọi chỗ “Codex” trong `AGENTS.md`, `docs/combat-v2/*` (MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, TASK_CARD_TEMPLATE), `TASK_TICKET_TEMPLATE.md` và tickets nghĩa là **agent thực thi**, áp dụng nguyên vẹn cho Claude Code (ví dụ “Điều Codex được tự quyết” = điều agent được tự quyết).
- Tên branch `codex/dungeon-skill-rework` và provenance lịch sử ghi “Codex/ImageGen” giữ nguyên; không viết lại lịch sử/manifest/hash.

## Skills (`.agents/skills/*` → `.claude/skills/*`)
| Codex | Claude Code | Ghi chú |
| --- | --- | --- |
| `$feature-planning spike\|p0\|next\|status` | `/feature-planning spike\|p0\|next\|status` | [.claude/skills/feature-planning](.claude/skills/feature-planning/SKILL.md) |
| `$game-art` | `/game-art` | [.claude/skills/game-art](.claude/skills/game-art/SKILL.md) |
| `$design-decision` | `/design-decision` | chỉ user gọi (`disable-model-invocation`) |
| skill handoff | `/handoff` | [.claude/skills/handoff](.claude/skills/handoff/SKILL.md) |

Prompt/suggestedPrompt/tài liệu cũ ghi `$skill …` được hiểu là `/skill …`. Bản `.agents/skills/*` giữ nguyên cho Codex; khi đổi quy tắc ở một bên, cập nhật bên còn lại cùng lượt.

## Công cụ
| Codex | Claude Code |
| --- | --- |
| `node docs/dungeon-redesign/planning/next.mjs …` | `node .claude/skills/feature-planning/next.mjs next\|status [--json]` (wrapper gọi selector gốc, đổi prompt sang `/skill`; logic chỉ sửa ở bản gốc + `next.test.mjs`) |
| ImageGen | Codex CLI headless `codex exec … --enable image_generation -i <ref>` — chi tiết ở skill game-art. Không khả dụng → BLOCKED. |
| view image | tool Read trên file ảnh |
| update_plan / plan | `update_plan` (desktop app) hoặc TodoWrite (CLI) |
| apply_patch | Edit / Write |
| shell | Bash (POSIX) hoặc PowerShell |
| browser/screenshot runtime | built-in browser (`preview_start`, dev server `npm run dev`) hoặc script headless chrome trong `docs/dungeon-redesign/planning/references/**` |
| GitHub/Pages | `gh` CLI; deploy theo mục Deployment của AGENTS.md |
| sub-agent | Agent tool (`haiku` cho Coder, `sonnet` cho Reviewer/QA độc lập theo `AGENTS.md`; `Explore` chỉ đọc khi audit rộng) |

## Khác biệt hành vi cần giữ
- **Subagent trong Claude Code:** `sonnet` làm Orchestrator (model chính) và Reviewer/QA subagent; `haiku` làm Coder subagent theo mục `Sử dụng subagent` của `AGENTS.md`. Orchestrator giữ điều phối vòng lặp pha, đánh giá nhánh chờ `waitingHuman`, verify cuối và cập nhật `PROGRESS.json`/`HANDOFF.md`.
- Commit/push chỉ khi user yêu cầu hoặc AGENTS.md đã cấp quyền đúng scope (Deployment); `/feature-planning next` không tự push/main/Pages.
- Concept/source artwork sinh qua Codex ImageGen, không tự vẽ SVG thay. Ngày 2026-11-27 đã thử Claude tự vẽ SVG cho Regent và user kết luận: “m k có khả năng vẽ concept, svg là k đủ để thể hiện”, rồi chọn khôi phục Codex ImageGen.
- Khi giao Codex sinh ảnh: brief chỉ gồm ảnh cần sinh, refs, nơi lưu, yêu cầu in exact prompt + traceName/generationId. Ticket, PROGRESS.json, HANDOFF, README/provenance, hash và checks là việc của Claude.
