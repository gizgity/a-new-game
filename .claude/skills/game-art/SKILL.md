---
name: game-art
description: Bản Claude Code của .agents/skills/game-art. Dùng khi user gọi /game-art hoặc giao tạo/sửa/review artwork game (kể cả CONCEPT/ART ticket của dungeon-planning); bắt buộc Art Bible, approved image references, runtime mockup và visual gate. ImageGen chạy qua Codex CLI.
argument-hint: "<asset/scope/phase>"
---

# Game art (Claude Code)

Port 1:1 của `.agents/skills/game-art/SKILL.md`; quy tắc giữ nguyên, chỉ thay công cụ. Prompt cũ ghi `$game-art` tương đương `/game-art`. Tham số: `$ARGUMENTS`.

## Công cụ thay thế cho Codex

| Codex | Claude Code |
| --- | --- |
| ImageGen built-in | **Codex CLI headless** (Claude Code không có ImageGen). Không có/không chạy được → **BLOCKED**, không fallback procedural Graphics/placeholder. |
| Truyền ảnh reference vào ImageGen | Cờ `-i <file>` (lặp lại cho từng ảnh) của `codex exec` — bắt buộc truyền ảnh thật, không chỉ ghi filename trong prompt. |
| Xem ảnh | Tool **Read** trên PNG/JPG/WebP (output, ref, mockup, grayscale). |
| Capture runtime/mockup | Script headless chrome có sẵn trong `docs/dungeon-redesign/planning/references/**` (export/chrome-file.mjs) hoặc built-in browser (`preview_start` + screenshot). Ghi version/viewport/fixture. |

Lệnh ImageGen (PowerShell, chạy nền `run_in_background`):

```powershell
$codex = (Get-AppxPackage OpenAI.Codex).InstallLocation + '\app\resources\codex.exe'
Get-Content <brief.txt> -Raw | & $codex exec -m gpt-6-luna -C E:\XYZ\a-new-game -s workspace-write --enable image_generation -i <ref1.png> -i <ref2.png> -o <last-message.txt> -
```

- Brief cho Codex **chỉ** gồm: ảnh cần sinh, ảnh reference (qua `-i`), nơi lưu, yêu cầu in exact prompt + traceName/generationId cuối output. Không kèm `$dungeon-planning`, không yêu cầu Codex đọc HANDOFF/ticket hay viết ticket/PROGRESS/README/provenance — Claude tự làm từ output.
- Resume: `& $codex exec resume <session-id> -m gpt-6-luna -c 'sandbox_mode="workspace-write"' ...` (resume không có `-s`).
- Ảnh sinh ở `~/.codex/generated_images/<session-id>/exec-*.png`; copy vào thư mục reference/source của ticket, ghi sha256. Log `~/.codex/sessions/**` chỉ đọc khi user cho phép. Chỉ dừng PID tiến trình `exec`, không dừng `app-server` của app desktop.
- Model/seed thật không biết → ghi “không được cung cấp”; ghi `generator: Codex CLI ImageGen (gpt-6-luna)` cùng lệnh đã chạy.

## Quy trình (giữ nguyên bản gốc)

1. Đọc `AGENTS.md`, `ART_BIBLE.md`, `docs/art-reference/README.md`, `DESIGN_DECISIONS.md` và handoff. Xác định asset type, scope, phase và evidence approval; không tự yêu cầu duyệt lại baseline đã accepted.
2. Mở/xem (Read) ảnh approved đúng loại từ reference index: actor tương ứng + arena/HUD runtime + crowd/grayscale; dùng **ảnh reference thực sự làm input ImageGen** (`-i`), không chỉ nhắc filename trong prompt. Ghi paths/version/hash/provenance và phạm vi approval. Không lấy Q8C pending hoặc concept cũ làm chuẩn. Reference thiếu/không đọc được hoặc Codex CLI ImageGen không khả dụng: báo **BLOCKED** nêu ảnh/tool còn thiếu; không thay bằng procedural Graphics, placeholder art hoặc style khác.
3. Dùng master prompt + template đúng loại trong Art Bible, điền thông số có nguồn. Ghi exact prompt, negative constraints, inputs, output version, quyền dùng/giới hạn; seed/model không biết ghi không được cung cấp. Source concept và production tách riêng, không crop concept board thành sprite.
4. Gate bắt buộc: **concept → consistency check → user approval → production asset → integration**. Concept phải có mockup ghép ảnh mới ở đúng world scale lên **screenshot arena/HUD runtime thật** từ index hoặc capture current runtime (ghi version/viewport/fixture). Cạnh đó đặt baseline approved cùng tình huống; không chỉ review ảnh standalone. Nhãn rõ “composite concept”, không giả là renderer/live. Không sửa production để làm mockup. Kiểm desktop, phone nhỏ, portrait/landscape, crowd và grayscale cùng scene; chưa có ảnh phải báo thiếu, không đánh PASS.
5. Checklist consistency ghi PASS/FAIL/UNKNOWN + evidence: HEX palette/semantic colors; silhouette từng role và Player P0; top-down¾/four facings/handedness; obsidian/metal/plates, ánh sáng tiết chế; scale/pivot/alpha; state/animation theo simulation; HUD/VFX hierarchy P0–P3; mobile/crowd/grayscale readability; arena edges/4 góc và HUD không che actor/cue. Output lệch phải sửa/regenerate ảnh, không sửa Art Bible cho hợp ảnh. Claude tự xem ảnh bằng Read để chấm checklist, không lấy lời tự đánh giá của Codex làm evidence.
6. Dừng **AWAITING VISUAL APPROVAL** với links concept, baseline, mockup, checklist và scope cần duyệt (có thể đưa ảnh cho user qua SendUserFile). Approval chỉ user xác nhận rõ trên đúng version/scope; không suy từ “tiếp tục”, tools PASS hay deploy. Approval bị thiếu/mơ hồ phải báo. Production source sau duyệt phải giữ identity, kiểm lại palette/camera/scale/alpha trong runtime mockup; lệch đáng kể quay lại gate, không tích hợp. Integration chỉ khi được giao, rồi ảnh renderer thật + chờ playtest riêng; không tự accepted.
7. Nếu user đổi art direction: cần user gọi `/design-decision` với nội dung đã chốt và bằng chứng, append decision Approved mới trước khi đổi Art Bible. Direction approval không thay artwork approval. Cập nhật Bible/index chỉ bằng accepted artwork, giữ nguồn và chỉ rõ cái superseded.
8. Handoff ghi phase, refs, prompt/version, checklist, user approval quote/ngày, production/integration/acceptance riêng, blocker và một next action. Không sửa gameplay/camera/collider/roadmap để khớp hình.

## Ví dụ gọi

```text
/game-art Tạo concept pose mới cho Grunt, giữ art direction ART_BIBLE.md.
Dùng source Grunt Q7C + ảnh crowd390/arena/HUD accepted trong reference index làm image inputs.
Chỉ concept và mockup runtime thật ở320/390/844/1440, có crowd/grayscale và checklist.
Dừng AWAITING VISUAL APPROVAL; chưa sửa production assets hoặc gameplay.
```
