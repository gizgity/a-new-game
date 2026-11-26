# DUNGEON-PLAN-FLOW-03 — Next bám planning order/dependencies đã duyệt của P0

Kind: IMPLEMENT — repository tooling, không gameplay
Revision: 1 · 2026-11-16
Status: COMPLETE — tooling correction, không milestone acceptance
Source: user hỏi “p0 đã có thứ tự planning đề xuất, chỉ gọi next thì có follow thứ tự đó k”, sau giải thích sai lệch user giao “làm đi”. Hội thoại hiện tại không permalink; C11 trong DESIGN_CHECKLIST.
Docs read: HANDOFF/handoff skill, dungeon-planning, WORKFLOW/lock/index/format, P0 §5–6/P1, Harness/Master Plan/Design Bible/Reference Protocol/A-H2.

## 1. Outcome / scope
Before: next lặp milestones array nên chọn P2 sau P1; P0 đã duyệt thứ tự P1→P3→P2→P4→P5→P6.
After: script đọc order trực tiếp từ P0 §6, kiểm contracts §5 và exact source revision/hash/approval, rồi chọn record theo ID. JSON chỉ giữ progress, không quyết định order.
IN: source binding/registry reorder, selector/tests, workflow/skill/instructions và handoff.
OUT: sửa bản P0/P1/S1 đã duyệt, tạo lock/approval/milestone execution mới, game code/art/balance/DDR/Bible/Pages; không tự push hoặc shutdown từ lệnh một lần của session trước. Package-lock diff cũ giữ nguyên.
Keep: C10 plan→lock→implement→accept từng milestone và một bước/next; task deps/repair/approval guards giữ nguyên.
Supersedes: tuyến số do FLOW-02 tự gán, không supersede phần global-lock đã bị C10 loại bỏ.

## 2. Binding / acceptance
Approved source: DR-P0_PLAN.md rev1 §5–6, approval user “y”2026-11-15 đã có; file không sửa. orderSource giữ normalized-LF SHA256 và approval trace. User “làm đi” chỉ giao correction tooling, không tự là lock/visual acceptance.
Visual refs: N/A — không artwork.
- [x] AC1 Actual next/status hiển thị order P1/P3/P2/P4/P5/P6 và nguồn P0; không dùng array position làm authority.
- [x] AC2 Sau P1 accepted chọn P3, kể cả JSON order đảo; acceptance gate trước đó vẫn giữ.
- [x] AC3 Missing/stale nguồn, duplicate/omitted IDs hoặc dependency trái order trả repair_progress với prompt cụ thể, không silent fallback.
- [x] AC4 Focused tests + diff/links/protected artifacts cuối PASS; không game build/test hoặc milestone execution từ task này.

## 3. Implementation / evidence
Changed: next.mjs/next.test.mjs, PROGRESS.json orderSource + reorder records, WORKFLOW/PROGRESS_FORMAT/skill/AGENTS, C11/RESUME/HANDOFF/card.
Tests: PASS35cases gồm27regression và8case nguồn P0/order/deps/CRLF. Command: node --test docs/dungeon-redesign/planning/next.test.mjs.
Real dry-run: planningOrder đúng P0, orderSource đúng path. Lượt đầu P1/repair_planning; sau session C10-P1-FLOW sửa hồ sơ đồng thời, actual status chọn DR-P1-SPEC-01/execute_task. Correction tooling không thực hiện task đó; không reset/gộp edits P1 của session khác.
Game build/typecheck/tests: NOT RUN — không code game; Node tests kiểm tool.
Final checks PASS:123local links của9Markdown liên quan không thiếu;61question blocks/goals/lịch sử HANDOFF/P0 approved bytes/package-lock/DDR/Bible/Harness/Review giữ nguyên. Progress records theo ID không bị order correction ghi lại; P1/S1/ledger thay đổi đồng thời thuộc session C10-P1-FLOW, giữ nguyên và dry-run tương thích. Diff whitespace trong scope correction PASS; không stage/commit/push các edits chia sẻ hoặc tắt máy từ authorization cũ.
Technical:35focused tests + consistency/dry-run PASS; không user visual/playtest mới. Không sửa source P0 để hợp script, không fallback khi approved source stale.
NEXT ACTION: user gọi dungeon-planning next ở session mới để làm đúng một bước được selector chọn theo P0.
