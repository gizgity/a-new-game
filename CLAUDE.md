@AGENTS.md

# Claude Code — lớp chuyển đổi từ Codex

`AGENTS.md` (import ở trên) vẫn là nguồn quy tắc duy nhất. Phần này chỉ ánh xạ công cụ/cú pháp Codex sang Claude Code; không thay đổi gate, scope, approval hay quyết định đã khóa.

## Vai trò
- Mọi chỗ “Codex” trong `AGENTS.md` và `docs/dungeon-redesign/*` nghĩa là **agent thực thi**, áp dụng nguyên vẹn cho Claude Code.

## Skills (`.agents/skills/*` → `.claude/skills/*`)
| Codex | Claude Code | Ghi chú |
| --- | --- | --- |
| `$feature-planning spike\|p0\|next\|status` | `/feature-planning spike\|p0\|next\|status` | [.claude/skills/feature-planning](.claude/skills/feature-planning/SKILL.md) |
| `$game-art` | `/game-art` | [.claude/skills/game-art](.claude/skills/game-art/SKILL.md) |
| `$design-decision` | `/design-decision` | chỉ user gọi (`disable-model-invocation`) |
| skill handoff | `/handoff` | [.claude/skills/handoff](.claude/skills/handoff/SKILL.md) |

Prompt/tài liệu cũ ghi `$skill …` được hiểu là `/skill …`. Bản `.agents/skills/*` giữ nguyên cho Codex; khi đổi quy tắc ở một bên, cập nhật bên còn lại cùng lượt.

## Công cụ
| Codex | Claude Code |
| --- | --- |
| `node docs/dungeon-redesign/planning/next.mjs …` | `node .claude/skills/feature-planning/next.mjs next\|status [--json]` |
| ImageGen | Codex CLI headless `codex exec … --enable image_generation -i <ref>` — chi tiết ở skill game-art. Không khả dụng → BLOCKED. |
| view image | tool Read trên file ảnh |
| update_plan / plan | `update_plan` (desktop app) hoặc TodoWrite (CLI) |
| apply_patch | Edit / Write |
| shell | Bash (POSIX) hoặc PowerShell |
| browser/screenshot runtime | built-in browser (`npm run dev` hoặc `npm run preview`) |
| GitHub/Pages | `gh` CLI; deploy theo mục Deployment của `AGENTS.md` |
| sub-agent | Agent tool (`haiku` cho Coder, `sonnet` cho Reviewer/QA độc lập theo `AGENTS.md`; `Explore` chỉ đọc khi audit rộng) |

## Khác biệt hành vi cần giữ
- **Subagent trong Claude Code:** `sonnet` làm Orchestrator (model chính) và Reviewer/QA subagent; `haiku` làm Coder subagent theo mục `Sử dụng subagent` của `AGENTS.md`.
- Commit/push chỉ khi user yêu cầu hoặc `AGENTS.md` đã cấp quyền đúng scope (Deployment); `/feature-planning next` không tự push/main/Pages.
- Concept/source artwork sinh qua Codex ImageGen, không tự vẽ SVG thay.
- Khi giao Codex sinh ảnh: brief chỉ gồm ảnh cần sinh, refs, nơi lưu, yêu cầu in exact prompt + traceName/generationId. Ticket, `PROGRESS.json`, `HANDOFF.md`, README/provenance, hash và checks là việc của agent điều phối.
