# Quy tắc repository

## Source of Truth
- `AGENTS.md`: quy tắc làm việc và coding conventions.
- `GAME_BRIEF.md`: mục tiêu, gameplay specification và giới hạn scope.
- `HANDOFF.md`: active task, progress, context và NEXT ACTION.
- `DESIGN_DECISIONS.md`: registry append-only quyết định mới sau Release; không backfill lịch sử.
- `ART_BIBLE.md`: chuẩn visual từ artwork accepted, cùng reference board `docs/art-reference/README.md`.
- Chỉ dẫn mới nhất của người dùng được ưu tiên khi có xung đột giữa các tài liệu này và yêu cầu của người dùng.
- Không tự ý thay đổi project goal, task goal, scope hoặc quyết định đã khóa; chỉ thay đổi khi người dùng yêu cầu.

## Combat Experience V2 — Design Harness bắt buộc

**Chỉ áp dụng cho task thuộc Combat Experience V2.** Trước khi lập spec, tạo artwork hoặc sửa code V2, agent phải đọc `HANDOFF.md` (mục CURRENT mới nhất), `docs/combat-v2/MASTER_PLAN.md`, `docs/combat-v2/HARNESS.md`, `docs/combat-v2/DESIGN_BIBLE.md` và `docs/combat-v2/REFERENCE_PROTOCOL.md` khi liên quan; sau đó đọc đúng task card/reference đã được duyệt. Dùng `docs/combat-v2/TASK_CARD_TEMPLATE.md` khi task template được duyệt; chưa chốt template không được tự suy quyền production.

- **Một prompt = một thay đổi**, ghi rõ scope/anti-scope, outcome kiểm được, task ID, revision, approval, evidence.
- **Design trước code**: visual implementation cần đúng spec + target reference + scope được user duyệt; thiếu thì STOP, không tự đoán/chọn hướng, không tự coi commit/CI/deploy là nghiệm thu.
- **Harness chỉ điều khiển quy trình/boundaries/verify, KHÔNG khóa thiết kế**. Góc nhìn top-down ¾, 4 hướng, palette, silhouette, HUD, VFX, HP, nhịp Boss và các mục trong Art Bible/Game Brief là baseline/historical fallback khi chưa có quyết định thay thế được user duyệt cho scope đó; không biến thành luật không thể sửa.
- User có thể đổi ý: nêu baseline → candidate → phạm vi supersede → ảnh/approval → tác động; chia task nếu thay đổi độc lập. Không tự đổi ART_BIBLE/DDR hoặc xóa lịch sử approval.
- Codex phải đối chiếu actual với approved target ở trạng thái và scale chơi thật; kỹ thuật PASS, user visual approval và user playtest acceptance là ba kết quả khác nhau. Preview app chỉ để quan sát, không phải Design Harness.
- **Gate A chưa hoàn tất thì không tự implement redesign V2**. Các bước tiếp theo chỉ đọc `MASTER_PLAN.md` và mục CURRENT của `HANDOFF.md`; **không lấy lịch sử NEXT ACTION cũ làm lệnh**.

## Dungeon/Skill Rework — Planning trước implementation

- Áp dụng cho dungeon rework trên nhánh riêng. User ngày2026-11-14 đã duyệt R01–R12 V1, bổ sung flow R12: draft intent milestone → detailed planning/task tickets → khóa specs → implementation. Không hỏi lại baseline đã duyệt.
- Trước planning/resume scope này, dùng `.agents/skills/feature-planning/SKILL.md` (tổng quát hóa từ `dungeon-planning`); đọc `docs/dungeon-redesign/planning/WORKFLOW.md`, `SPEC_LOCK.md`, draft/ticket được giao và CURRENT của HANDOFF. Giữ các bước đọc Harness/spec/ref phía trên.
- **Pha 0 (`$feature-planning spike <slug>` — trước P0):** vùng khám phá/brainstorm tương tác 1-1 cho ý tưởng/feature/rework mới trước khi mở P0; cho phép mọi hình thức thử nghiệm (brainstorm, đối chiếu game, mockup nháp, prototype/code spike vứt đi được) trong `docs/spikes/<slug>/` và sandbox tạm, tuyệt đối không chạm `PROGRESS.json` hay production của initiative đang chạy (`dungeon-redesign` DR-P5/P6). Kết thúc bằng quyết định user: `PROMOTE → P0` (chốt `BASELINE.md`), `PARK`, hoặc `DROP`.
- Draft milestone phải có intent/outcome/scope/dependency/acceptance; khi mở planning milestone, tạo task tickets đủ việc code/art/concept/verify thực sự cần, có contracts/refs/evidence và coverage. Không dùng một dòng milestone làm đặc tả implementation.
- User ngày2026-11-15 sửa flow C10: **planning → khóa specs → implement → nghiệm thu từng milestone**, xong mốc đó mới chuyển mốc kế; không cần plan toàn rework trước implementation đầu tiên. P0 là điều phối, không global lock gate. Approval V1 không tự là lock milestone hoặc artwork approval; design-only/concept vẫn theo Harness/game-art.
- CODE/ART production/integration cần lock của milestone hiện tại còn hiệu lực, spec/target đúng revision và dependencies đủ. Thay spec sau lock phải nêu delta/impact, đánh dấu phần affected STALE và cập nhật theo approval; không tự đổi gameplay/Bible/DDR.
- **$feature-planning next** (hoặc `run`) vận hành như **orchestrated workflow theo pha**: tự kiểm tiến độ bằng `node docs/dungeon-redesign/planning/next.mjs next --json`, chạy liên tục từng mục/ticket trong pha hiện tại (`spec-plan` → `request_lock_approval`, hoặc sau khi human khóa lock thì `spec-implement` → `request_milestone_acceptance`) theo chu trình **Orchestrator (`neon`/`sonnet`/`sol`) → Coder (`hydrogen`/`haiku`/`luna`) → Reviewer/QA (`neon`/`sonnet`/`sol`)**. Nếu 1 mục bị block cần human nhưng không ảnh hưởng mục độc lập khác, đưa vào nhánh chờ (`waitingHuman`) và tiếp tục làm các mục không phụ thuộc; chỉ dừng khi xong pha hoặc hết mục `runnable` để báo human unblock/duyệt một lượt. Dùng `step` để chạy đúng 1 bước đơn lẻ; `status` chỉ kiểm, không thực hiện. Specs/visual/playtest vẫn cần user approval đúng scope; QA `PASS` không thay user approval.
- Thứ tự next theo P0 đã duyệt: đọc `DR-P0_PLAN.md` §6 và contracts §5 qua `PROGRESS.orderSource` đúng revision/hash/approval (hiện P1→P3→P2→P4→P5→P6). Không gán cứng thứ tự số/array JSON; nguồn thiếu/sai/stale phải có prompt sửa, không fallback hoặc tự đổi thứ tự. Lock từng milestone C10 giữ nguyên, không phục hồi global gate từ P0 lịch sử.
- Nếu phát hiện thiếu/sai, chỉ rõ file/ticket, việc sửa, điều kiện đạt và suggestedPrompt; next ưu tiên thực hiện bước sửa được trong scope. Không dừng “chờ review” khi biết package chưa đủ để review. Agent đối chiếu nội dung thật, không suy readiness chỉ từ file/hash.
- Sau mỗi mục đạt QA `PASS`, cập nhật `PROGRESS.json`/ticket rồi tự tiếp mục kế trong cùng pha; cập nhật `HANDOFF.md` khi dừng ở human gate, hoàn tất pha hoặc chạy chế độ `step`. Không tự nhảy qua human gate hoặc milestone kế khi chưa có user approval/acceptance thật. Ghi đúng một next action trong handoff.
- Hướng dẫn này bổ sung workflow, không thay Harness hoặc cấp quyền merge/main/deploy. Chỉ thị mới rõ ràng của user tiếp tục ưu tiên.

## Ngôn ngữ
- Ngôn ngữ mặc định của repository là tiếng Việt. Trao đổi, tài liệu, báo cáo, task notes và handoff dùng tiếng Việt.
- Code identifiers (variables, functions, classes, filenames) dùng tiếng Anh theo chuẩn lập trình.
- Mọi text hiển thị cho người chơi phải qua i18n `t(key)`; tuyệt đối không hardcode trực tiếp vào UI. Mỗi key phải có trong cả dictionary `vi` và `en`.
- Game mặc định `vi`, có dictionary `en` và hàm dịch đơn giản; không cần thư viện i18n ngoài.
- Tên riêng như Mutation, Curse, Boss có thể giữ nguyên khi phù hợp.
- Không dịch console errors, technical identifiers hoặc nội dung machine-readable không dành cho người chơi.

## Phát triển
- Free/open-source first; KISS, tránh over-engineering.
- Ưu tiên game playable, combat feel và hiệu năng.
- Chỉ thêm dependency/công cụ khi thật sự cần; không tạo abstraction/framework cho nhu cầu giả định.
- Không tự thêm tính năng ngoài scope, không sửa/refactor phần không liên quan.
- Mỗi milestone phải giữ game chạy được.

## Tiêu chuẩn nền tảng chung

- **Mobile-first + Desktop-equivalent**: cùng gameplay depth, combat precision và visual quality; desktop không là nền tảng phụ. Áp dụng [tiêu chuẩn chung/acceptance riêng touch và keyboard–mouse](GAME_BRIEF.md#mobile-first--desktop-equivalent--tiêu-chuẩn-chung).
- Chung damage/RNG/cooldown/i-frame/enemy AI/Boss timing; khác layout/input assistance theo contract đã duyệt, không thay luật/difficulty theo thiết bị. Assistance hỗ trợ thao tác, không tự giải quyết quyết định chiến thuật.
- Kiểm riêng responsiveness, camera/HUD, telegraphs, target selection, VFX/readability và input precision trên mỗi nền tảng; không suy desktop đạt từ game boot hoặc mobile PASS. Giữ approval cũ và ghi rõ phần kỹ thuật/device/user playtest chưa kiểm; yêu cầu chung không tự cấp phép đổi runtime/artwork hoặc mở milestone.

## Tổ chức source code
Cấu trúc thực tế (cập nhật 2026-11-26). Thêm file vào đúng thư mục dưới đây; không tạo thư mục/file mới nếu chưa có nhu cầu thật.

```text
src/
├── entry.ts            # điểm vào duy nhất của index.html: chọn main hoặc playtest fixture
├── main.ts             # bootstrap game chính (arena)
├── i18n.ts             # dictionary vi/en + t(key) + tf(key, vars) cho {name}/{0}
├── style.css
├── game/               # logic + render arena: combat.ts, run.ts, *Visual.ts, *Effects.ts
│   ├── config/         # mọi thông số balance/VFX/audio (không đặt hằng số balance nơi khác)
│   └── dungeon/        # Dungeon/Skill Rework: world, session, p2*/skill*, packAi, queries
├── ui/                 # HUD/panel DOM + css (CombatHUD, DungeonP3*, TouchControls)
├── playtest/           # fixture dungeon (dungeonFixture, dungeonActionFixture) — chỉ ?playtest=
└── harness/            # Design Harness/audition/music playtest — có HTML entry riêng ở gốc repo
public/assets/          # runtime assets (actors, arena, dungeon, ui, vfx, music)
tests/                  # node --test, import từ .test-build (do `npm test` biên dịch)
tools/                  # script build asset (python)
docs/                   # lịch sử approval/evidence theo milestone — append-only
```

- `main.ts` chỉ bootstrap. Không dồn gameplay logic vào một Scene/file lớn; tách theo trách nhiệm thực tế, không barrel file/framework giả định.
- Hàm dùng chung: `clamp`/`distance` ở `game/dungeon/geometry.ts`; format text có tham số dùng `tf` ở `i18n.ts` (không `.replace('{n}', …)`). Kiểm tra helper sẵn có trước khi viết mới.
- Hot path (mô phỏng mỗi tick, render mỗi frame): không cấp phát mảng/object trong vòng lặp nếu tránh được, chỉ ghi DOM khi giá trị đổi, tái dùng Graphics/sprite pool. Tối ưu phải giữ kết quả mô phỏng bit-identical (so digest trước/sau), không đổi balance.
- Code không còn import từ entry nào thì xóa (kể cả export thừa); đường dẫn `src/...` trong `docs/` cũ là lịch sử, không sửa lại — bản đồ cũ→mới: `src/dungeonFixture.ts|dungeonActionFixture.ts`→`src/playtest/`; `src/audioAudition|designHarness(.css)|harnessAutoplay|harnessPreview|musicPlaytest`→`src/harness/`.
- **File tạm/scratch/profile/screenshot/script kiểm một lần chỉ đặt trong `.tmp/` (đã gitignore) và xóa khi xong**; không tạo `.tmp-*` hay thư mục tạm mới ở gốc. Evidence cần giữ lâu thì vào `docs/<milestone>/` theo ticket. Không commit `.test-build/`, `dist/`.
- Chạy kiểm: `npm run typecheck`, `npm test`, `npm run build`. Không tạo tài liệu kiến trúc mới; cập nhật mục này khi cấu trúc đổi.

## Artwork và visual gate
- Checkpoint artwork đã duyệt: **Q7C = Character & Enemy Art Overhaul** (Player, Grunt, Archer, Volatile, Bulwark, Chain Warden); **Q7D = Full Run Experience Polish**, user đã giao ngày2026-10-26; scope3ưu tiên tại GAME_BRIEF/docs/q7d. Q7B đã user accepted trên5ee970e (approval78f07e6). Q7C dùng Q7A Visual Hierarchy / Contrast Study V1 làm reference chính; giữ P0–P3, silhouette và palette.
- **Q7C ACCEPTED — USER PLAYTEST APPROVAL:** user “duyệt q7c đạt” ngày2026-10-26 trên bản deploy2ef6d48/code0041064. Visual đã duyệt trước qua “visual approved q7c”. Giữ top-down¾, floor/camera/gameplay và các approval Q2–Q7B; không yêu cầu duyệt lại Q7C. Q7D chỉ polish presentation/flow; user đã xác nhận “đã đạt q7d” ngày2026-10-26 trên66e0799 — ACCEPTED — USER PLAYTEST APPROVAL. Approval Q7D giữ nguyên. Gate dừng trước Q8 được user supersede ngày2026-10-26: Q8A đã ACCEPTED — USER PLAYTEST APPROVAL qua “q8a đạt yêu cầu” trên394341c ngày2026-10-26; giữ spawn Q8A. Q8B Run Pacing đã ACCEPTED — USER PLAYTEST APPROVAL qua “oki duyệt q8b” ngày2026-10-26 trêneb6fbbe; Victory4:30–5:00 là mục tiêu mềm, cho phép thắng sớm. Dừng tại Q8B; Q8C–D chưa mở.
- Q7C phải tạo sprite source riêng bằng ImageGen, preview đủ idle/move/windup/attack/recovery/hit/death và Boss3đòn; không crop concept board thành runtime sprite hoặc thay bằng procedural Graphics. State không tồn tại trong simulation (như Volatile recovery sống) phải ghi N/A, không thêm timing/gameplay. Dừng **AWAITING VISUAL APPROVAL** trước tích hợp; sau duyệt mới rendering/animation/deploy và **AWAITING PLAYTEST APPROVAL**. Không tự accepted.
- Asset-first, illustration-first: audit rendering/approval và tạo concept, mockup gần tỷ lệ chơi, palette/contrast cùng cảnh đông quái trước khi thay artwork arena. Dừng **AWAITING VISUAL APPROVAL**; chỉ user duyệt mới cho triển khai concept. Ảnh sinh thành công không là ART APPROVED.
- Artwork môi trường chính dùng PNG/WebP hoặc SVG có chủ đích, render bằng Phaser Image/TileSprite/layers tĩnh. Không thay artwork bằng vòng lặp Graphics, procedural art engine, tilemap phức tạp hoặc shader nặng. Graphics dành cho dynamic combat shapes/telegraphs/VFX/debug.
- Lưu source artwork, prompt, nguồn/quyền sử dụng, version và giới hạn riêng với runtime assets. Concept/mockup và screenshot renderer thật phải ghi nhãn khác nhau; không dùng reference bên thứ ba chưa có quyền phù hợp làm asset.
- Giữ player/threats nổi hơn floor qua luminance, outline, shape, size và animation; kiểm mobile/desktop/crowd/grayscale phù hợp. Giữ sprite/VFX đã accepted, gameplay bounds/camera/collider/input và balance trừ khi user giao thay đổi.
- HUD không được che canvas tại biên/góc: ưu tiên lane riêng và kiểm player4góc trên mobile/desktop, không chỉ chụp center. Những thay đổi input/auto aim/draft interaction phải có scope user, kiểm giữ-thả/cancel/fresh-press và ghi rõ ngoại lệ contract.
- HUD/UI visual milestone cũng illustration-first: mockup dựa screenshot/bố cục thật, ghi rõ concept và baseline renderer; user duyệt trước sửa HUD production. CSS dùng cho layout/typography/interaction, asset cho icon/art có chủ đích; không UI drawing engine. Readiness/cooldown chỉ đọc resource state thật, không tạo timer/resource giả; text vi/en và giữ-thả/cancel phải được bảo toàn; thay touch hit areas/aim chỉ khi user giao.
- **Nghiên cứu game tương tự trước khi trình duyệt thiết kế.** Với thiết kế mới hoặc redesign gameplay, layout, HUD/UI hay visual, đối chiếu ít nhất **ba game** gần vấn đề cần giải về thể loại, tương tác hoặc nền tảng. Xem screenshot/clip gameplay, bản chơi hoặc tài liệu có minh họa đúng tình huống và thiết bị. Trong task card hoặc bộ ảnh review, lưu nguồn, phiên bản hoặc mốc clip nếu biết, điều quan sát được, điểm vận dụng và lý do giới hạn áp dụng. Tham khảo cách giải quyết vấn đề để tạo thiết kế riêng cho CURSEBREAK. Asset và bố cục đặc trưng của game khác chỉ dùng làm tài liệu đối chiếu. Khi sửa HUD, kiểm cả cụm di chuyển/combat, mọi nút và thông tin màn chơi/nhân vật trong phạm vi bị ảnh hưởng, ở đúng tỷ lệ và cách cầm máy. Hồ sơ thiếu đối chiếu phải bổ sung trước khi trình user duyệt.

## Kiểm thử
- Chạy typecheck/build sau thay đổi implementation liên quan.
- Focused tests cho gameplay logic rủi ro cao; playtest ngắn sau milestone gameplay.
- Không tự xây comprehensive QA, E2E suite, replay framework hay CI phức tạp.
- Không lặp lại test khi không có lý do.
- Không chạy build/test nếu chỉ sửa Markdown; kiểm tra diff và tính nhất quán của tài liệu.

## Bàn giao playtest
- Khi cần người dùng playtest/duyệt visual, phải nêu rõ scope của lượt thử: tính năng/quái/tình huống cần kiểm, phiên bản hoặc link chơi; không chỉ nói “chờ playtest”.
- Cung cấp checklist ngắn có cách vào tình huống (mốc xuất hiện nếu có), thao tác cụ thể trên mobile/desktop và kết quả mong đợi để người dùng biết thế nào là đạt hoặc lỗi.
- Nói rõ phần đã được kiểm tự động, phần còn cần cảm nhận/thiết bị thật; không coi fixture hoặc build/tests PASS là user acceptance. Ghi scope và cách thử hiện tại trong HANDOFF.md để session sau tiếp tục đúng.
- Hướng dẫn phản hồi ngắn: tình huống/bước gặp vấn đề, điều quan sát được và thiết bị/browser nếu liên quan. Không biến playtest thành comprehensive QA hoặc yêu cầu user kiểm lại mọi milestone.

## Token Efficiency
- Chỉ đọc file cần thiết; không đọc lại toàn repo khi không cần.
- Không xuất logs dài nếu không có lỗi; không viết báo cáo dài hoặc tài liệu ngoài yêu cầu.
- Báo cáo cuối task ngắn gọn: thay đổi, kiểm tra, blocker/next step; khi cần user playtest phải kèm scope/cách thử/kết quả mong đợi đủ thực hiện.

## Sử dụng subagent
- **Phân vai & model mặc định theo công cụ:**
  - **Orchestrator (model chính):** Antigravity `neon` · Claude Code `sonnet` · GPT/Codex `sol`
  - **Coder subagent:** Antigravity `hydrogen` (`Model: "flash"`) · Claude Code `haiku` · GPT/Codex `luna`
  - **Reviewer / QA subagent (độc lập):** Antigravity `neon` (`Model: "inherit"`) · Claude Code `sonnet` · GPT/Codex `sol`
- **Trong luồng `feature-planning` (pha 2 orchestrated workflow, không áp dụng cho pha 0 `spike`):** Orchestrator chốt contract/brief → giao **Coder** triển khai → gọi **Reviewer/QA** đối chiếu độc lập (tối đa 2 vòng fix nếu `CHANGES_REQUIRED`) → Orchestrator chạy verify cuối và cập nhật `PROGRESS.json`/`HANDOFF.md`.
- **Ngoài luồng `feature-planning`:** ưu tiên dùng Coder subagent khi phiên chính dài (`>300k` context) hoặc task rõ ranh giới, khối lượng viết/sửa lớn, ít rủi ro phá bất biến lõi; tránh spawn cho task rất nhỏ vài dòng.
- **Brief giao Coder:** ghi rõ spec/file cần đọc, deliverables, ràng buộc (không tự đổi gameplay/balance/file khóa hash, không tự sửa `PROGRESS.json`/`HANDOFF.md` trừ khi được giao, lưu ý PowerShell 5.1 dùng `;`).
- **Trách nhiệm Orchestrator (model chính):** luôn điều phối, đảm bảo verify thực tế, đánh giá nhánh chờ human và cập nhật `PROGRESS.json`/`HANDOFF.md`; báo cáo xong của Coder hay QA `PASS` không thay thế user approval.

## Deployment
- Người dùng đã cho phép tự deploy sau khi hoàn tất công việc và các kiểm tra phù hợp PASS, không cần chờ xác nhận riêng.
- Dùng GitHub Actions `.github/workflows/pages.yml` để build `dist/` và deploy lên GitHub Pages đã setup; giữ Vite base `/a-new-game/`. Bảo toàn thay đổi remote, push `main` không force và theo dõi workflow tới trạng thái kết thúc.
- Visual approval/device playtest còn thiếu phải ghi rõ trong handoff; việc deploy không đồng nghĩa experience acceptance. Không tự mở rộng checkpoint gameplay chưa được giao.

## Handoff — bắt buộc
- Trước khi bắt đầu/resume task, đọc `HANDOFF.md`.
- Nếu task chưa hoàn thành, tiếp tục theo NEXT ACTION trong phạm vi đã được giao sau compact/session mới mà không cần xin phép lại, trừ khi user giao mục tiêu mới.
- Task mới phải xác định Goal và acceptance criteria trước khi bắt đầu.
- Sử dụng workflow `.agents/skills/handoff/SKILL.md`.
- Chủ động cập nhật handoff ở checkpoint quan trọng, khi có blocker, khi kết thúc session và trước compaction nếu nhận biết được; không cập nhật sau mỗi thay đổi nhỏ.
- Không đánh dấu Goal hoàn thành khi acceptance criteria chưa đạt; không thay đổi Goal đã xác nhận khi user chưa yêu cầu.
- Sau khi hoàn thành milestone được giao, cập nhật progress, validation, context và NEXT ACTION rồi dừng; không tự chuyển sang milestone tiếp theo nếu user chưa yêu cầu, kể cả khi resume.
- Khi cập nhật handoff, giữ nguyên project goal, task goal đã xác nhận và các quyết định quan trọng còn hiệu lực.
- Không dựa duy nhất vào auto-trigger của skill; các quy tắc handoff này luôn có hiệu lực.

## Checkpoint lịch sử — Q8C
- User giao riêng Q8C ngày2026-10-26: triển khai Boss warning/Enraged/combo, test, commit/push/Pages và dừng **AWAITING USER PLAYTEST APPROVAL**. Q8A394341c/Q8Beb6fbbe ACCEPTED; không mở Q8D.
- Scope này cho phép thêm pose Enraged ImageGen đồng bộ Q7C và tích hợp/deploy theo chỉ dẫn trực tiếp của user; không tự gán visual/playtest approval. Quy tắc gate artwork Q7C phía trên là lịch sử của overhaul, không chặn task Q8C đã giao. Spec hiện hành tại GAME_BRIEF.md và docs/q8c/README.md. Giữ1500HP/5:00/Q8A/Q8B/build/input/art đã duyệt ngoài đúng phần Boss được giao.

- Feedback Q8C sau preset: user cho phép transform1.4s (thay0.8s), animation chậm và freeze timer run/toàn combat trong transform; chỉ presentation Boss tiến. Scope này supersede timing/vulnerability ban đầu; giữ AWAITING USER PLAYTEST APPROVAL.

- Arrival ambient V2 và audio sketch đã được user duyệt qua “ok, làm đi” trước tích hợp. Cho phép edge asset production riêng/ImageGen +4nhịp xích/trầm; chỉ warning2s, không thay Boss/Enraged đã ổn. Dừng AWAITING USER PLAYTEST APPROVAL sau test/deploy, không Q8D.

## Q8C approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “q8c đạt” ngày2026-10-26 trên code/deploy `8cbff77` (handoff `8e70df3`), Pages40357489627 SUCCESS. Đây là approval trực tiếp cho Q8C gồm Boss/Enraged và ArrivalV2/âm cảnh báo, không suy ra từ tests/build/deploy. Giữ giới hạn coverage kỹ thuật và lịch sử approval Q2–Q8B. Dừng, không mở Q8D. Các chỉ dẫn dừng chờ playtest Q8C phía trên là gate lịch sử đã hoàn tất; không yêu cầu duyệt lại hoặc tự triển khai Q8D.

## Checkpoint hiện hành — Q8D
- User giao riêng Q8D ngày2026-10-26, supersede các gate lịch sử “không mở Q8D” ở trên; không thay approval Q2–Q8C.
- Baseline main7625fa2/runtime8cbff77. Chỉ validation/tune nhỏ có evidence, không ép build cùng DPS/winrate; bot không thay user acceptance. Không thêm content/framework/hệ thống balance.
- Báo cáo/raw data/regression/cách thử tại [docs/q8d/README.md](docs/q8d/README.md). Hiện không đổi runtime/thông số vì chưa đủ evidence; số cũ đã bị Q8B/Q8C supersede giữ nguyên nhãn lịch sử.
- **ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “q8d đạt” ngày2026-10-26 trên bản deploy `cbdb131` (handoff `4791b27`), Pages40360458461 SUCCESS. Đây là approval trực tiếp của user, không suy ra từ bot/tests/build/deploy. Giữ baseline và lịch sử approval Q2–Q8C, cùng giới hạn coverage kỹ thuật. Dừng, không mở Q9. Các gate chờ duyệt Q8D trước đây đã hoàn tất; không yêu cầu duyệt lại.

## Design memory và art consistency
- Chỉ ghi DDR khi user gọi rõ `$design-decision` kèm nội dung đã chốt; theo `.agents/skills/design-decision/SKILL.md`. Không tự gọi/ghi từ thảo luận, không suy approval, không nhập lại quyết định trước Release v0.1.0. Mỗi thay đổi/status tạo ID mới + Supersedes; implementation và acceptance theo dõi riêng.
- Dùng `$game-art` / `.agents/skills/game-art/SKILL.md` cho tạo/sửa/review artwork. Bắt buộc đọc Art Bible, mở đúng approved image refs và truyền ảnh thật vào ImageGen; mockup trên arena/HUD runtime thật, so mobile/crowd/grayscale/4góc. Thiếu tool/reference thì báo blocker, không fallback procedural Graphics cho artwork.
- Gate: concept → consistency check → user approval → production asset → integration. Không dùng tests/deploy/ảnh sinh thành công thay approval; không đổi style/Bible để hợp thức hóa ảnh lệch.
- User chốt đổi art direction: cần invocation `$design-decision` và bằng chứng, ghi decision Approved mới trước, rồi mới cập nhật Art Bible đúng scope. Direction approval không tự approve từng artwork. Artwork accepted trước Release được audit trong Bible/index, không DDR.
- Task Design Memory chỉ docs/skills/reference index; không sửa gameplay/production assets/roadmap, không build/deploy. Ví dụ invocation nằm trong từng SKILL.md, không phải decision/approval thật.

## Checkpoint hiện hành — Q9A

- User ngày2026-10-27 “duyệt dd-0002. bắt đầu triển khai q9a”: DD-0002 Approved — Design Only, contract revision09267ed; mở lại Q9A, supersede các gate lịch sử không mở Q9/Q9A ở trên. Không hủy approval Q2–Q8D, không tự mở Q9B.
- Contract hiệu lực tại DESIGN_DECISIONS.md DD-0001/DD-0002; implementation/validation và cách thử6Sigil/12Branch tại docs/q9a/README.md, trạng thái tại HANDOFF. Q9A được nghiệm thu với tuning hiện tại; cân bằng sau này theo issue mới của user. Q9A không cấp unlock/reward. Fixture Legacy dùng profile riêng không ghi save thật; không bypass progression production.
- **ACCEPTED — USER PLAYTEST APPROVAL** — user “duyệt 9a, nếu cần cân bằng sẽ mở issue mới” ngày2026-10-27 trên code/deploy1a08448 (handoff49394c0), Pages40428188955 SUCCESS. Đây là approval trực tiếp; không suy full-device coverage từ approval chung hoặc tests/build/Pages. Gate chờ duyệt Q9A đã hoàn tất; không yêu cầu duyệt lại. Nếu cần cân bằng, chờ issue mới; không tự tune/tạo issue/mở Q9B. Không đổi runtime/artwork ở lượt ghi nhận này.

## Checkpoint hiện hành — Q9B
- User giao Q9B ngày2026-10-27: mở scope Victory reward/Legacy permanent progression/ticket lifecycle/reward+collection UI vi-en, test/deploy/commit/push; supersede gate khôngQ9B lịch sử phía trên. Giữ Q9A accepted và toàn bộ tuning; không tự tuning/Q9C/artwork/Anomaly combat/Ascension/Cosmetic/reaction. Chi tiết tại docs/q9b/README.md và HANDOFF.
- **ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “duyệt 9b xong” ngày2026-10-27 trên code/deploy `c0a8247` (bàn giao `e9cc11c`), Pages40444521840 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Đây là approval trực tiếp của user; không suy thêm device/iOS/Safari coverage từ approval chung hoặc tests/build/deploy. Giữ Q9A accepted và toàn bộ tuning. Không tự mở Q9C. Gate chờ duyệt Q9B đã hoàn tất; không yêu cầu duyệt lại. Lượt ghi nhận này chỉ docs, không runtime/deploy.

## Checkpoint hiện hành — Q9C
- User giao Q9C Arena Anomalies ngày2026-10-27; supersede gate lịch sử “không mở Q9C” trong đúng scope này. Giữ Q9A/Q9B accepted, Auto Aim/mobile follow-up và balance/progression/art baseline278f439.
- Run#1 không Anomaly, run#2+ chọn1/2tại~2:15;6mechanics/ticket/queue/UX/tunableconfig và coverage/cách thử tại docs/q9c/README.md. Không tự coi thông số Q9C là approved balance, không artwork mới.
- Test/build/commit/push/Pages theo task, dừng **AWAITING USER PLAYTEST APPROVAL**; không tự Q9D hoặc suy acceptance từ bot/fixtures/deploy.

## Q9C VFX visual approval / implementation
- User “visual ok, làm đi” ngày2026-10-27 duyệt board/common signature6AnomalyV1.1 và giao production/integration; supersede gate chờvisual và scope “không artwork mới” của bản Q9C đầu trong đúng VFX follow-up này. Không cần duyệt lại V1.1.
- Production source sinh riêng quaImageGen, không cropboard, giữ gameplay/balance/progression/input/camera/art baseline ngoài AnomalyVFX. Evidence tại docs/q9c/vfx-production và handoff; visual approval không là user playtest acceptance. Test/build/commit/push/Pages rồi dừng **AWAITING USER PLAYTEST APPROVAL**, không Q9D.

## Q9C approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “đạt r” ngày2026-10-27 trên code/deploy `59b9a61` (bàn giao `3268f15`), Pages40509711771 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Approval cho Q9C Arena Anomalies gồm VFX V1.1; giữ approval Q9A/Q9B và giới hạn coverage kỹ thuật đã ghi, không suy thêm thiết bị/browser hoặc chốt balance config từ approval chung. Không tự mở Q9D. Các gate chờ playtest Q9C phía trên đã hoàn tất; không yêu cầu duyệt lại. Lượt ghi nhận chỉ Markdown, không runtime/DDR/art direction/deploy.

## Q9D VFX visual approval hiện hành
- User “duyệt, làm đi” ngày2026-10-28 duyệt board/mockupsQ9DVFXV1.1 và giao production/integration; không cần duyệt lại concept. Scope giữ gameplay/save/progression/input/balance, artwork dùng production source riêng quaImageGen, không cropboard.
- Spec/provenance/renderer/checklist tại docs/q9d/vfx-production/README.md; test/build/commit/push/Pages rồi dừng **AWAITING USER PLAYTEST APPROVAL Q9D**. Visual approval không là Q9D experience acceptance; không DDR Approved hoặc Q9E.

## Q9D approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “duyệt 9d” ngày2026-10-28 trên code/deploy `ffd39a9` (bàn giao `a985145`), Pages40629442727 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Approval cho Q9D Ascension System V1 gồm VFX V1.1; giữ Q9A–Q9C accepted và giới hạn coverage kỹ thuật đã ghi, không suy thêm thiết bị/browser hoặc chốt balance trong DDR từ approval chung. Không tự mở Q9E hoặc yêu cầu duyệt lại Q9D. Lượt ghi nhận này chỉ tài liệu, không đổi runtime/balance/artwork/progression.
- Gate chờ user playtest Q9D phía trên đã hoàn tất; các note này giữ làm lịch sử. Giữ config hiện tại; thay đổi sau này theo task mới, không tự mở Q9E.


## Checkpoint hiện hành — Q9E
- User giao Q9E Final Design & Implementation2026-10-28, supersede gate lịch sử khôngQ9E trong đúngscope. DD-0003 Approved design append-only; giữ Q9A–D accepted gồmQ9D VFX V1.1/a4ea34b, không tune/combat/progression/Boss mới.
- PhaseA e2c1b92 Codex/6badge/history20/recap schema3 journal đã push q9e-final; PhaseB6trail V1 và exactcomposite6×4viewport/grayscale ở docs/q9e/art/README.md. Dừng AWAITING USER VISUAL APPROVAL trước production/integrationcosmetics. Chưa duyệtV1; conceptcroponlydocs không runtimeassets. Khôngdeploy trướcC; không tựuseracceptance/Q10. Chỉ sau userduyệt visual mớiC, deploy hoàn chỉnh rồi chờ USER PLAYTEST APPROVAL Q9E.


## Q9E visual approval / Phase C
- User “oki duyệt. làm tiếp đi” ngày2026-10-28 duyệt Q9E Trails V1 trên a60f256 và giao tiếpC; supersede gate chờvisual trong đúngscope6trail. Không cần duyệt lạiV1. Giữ DD-0003/design, ArtBible/Q9A–D, khôngbalance/Boss/combat/RNG mới.
- Production source riêngImageGen/alpha, max1trail/None deriveVictoryevidence, menu/persistence/recap; validation/cáchthử tại docs/q9e/production/README.md. Cho phép commit/pushmain/Pages bản hoàn chỉnh sauchecksPASS theo contract; dừng AWAITING USER PLAYTEST APPROVAL Q9E, không tựexperienceaccepted/Q10.


## Q9E delivery gate hiện hành
- Code/deploy2fcdfd2 trênmain/q9e-final; Pages40671706957/job122759836928 completed/SUCCESS. CLIauthunavailable đã giải bằngGitHubconnector; treeSHAverified khớplocaltested92a9146, khôngforce. Source/validation/cáchthử/coverage tại docs/q9e/production/README.md.
- Dừng **AWAITING USER PLAYTEST APPROVAL Q9E**, khôngQ10/tựaccepted. VisualV1 đãuserduyệt; userplaytestchưa có. Không suyfull-device/iOS/Safari/FPS/naturalrun/liveHTTP từfixtures/build/Pages. Bàn giao sauchỉMarkdown khôngredeploy.


## Q9E approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL** — user xác nhận “duyệt 9e” ngày2026-10-28 trên code/deploy `2fcdfd2` (bàn giao `44e202f`), Pages40671706957 SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Approval cho toàn bộ Q9E: Collection Codex, 6 Elemental Trails V1, 6 Challenges, History/Recap và UX/integrity theo DD-0003. Giữ Q9A–Q9D accepted và giới hạn coverage kỹ thuật đã ghi; không suy thêm thiết bị/browser, iOS/Safari, device FPS hoặc live HTTP/hash verification từ approval chung. Không tự mở Q10 hoặc yêu cầu duyệt lại Q9E. Lượt ghi nhận này chỉ tài liệu, không đổi runtime, balance, artwork hay progression.
- Gate chờ user playtest Q9E phía trên đã hoàn tất; các note đó giữ làm lịch sử. Giữ cấu hình hiện tại; thay đổi sau theo task mới, không tự mở Q10.


## Q12A approval hiện hành
- **ACCEPTED — USER AUDIO/PLAYTEST APPROVAL Q12A** — user ngày2026-10-29: “t đổi ý lại r, giữa lại tiếng arrival cũ để dễ phân biệt, làm xong là 12a ok r đó” (hội thoại task hiện tại, không permalink). Điều kiện khôi phục Arrival cũ đã hoàn tất trên code/deploy **c30248a**. Giữ combat giảm treble/tăng bass của591fa0e và Arrival gốc Q8C; thử nghiệm Arrival mềm d3fbc1c đã hủy. Đây là approval trực tiếp có điều kiện đã thực hiện, không suy từ build/tests/deploy. Không DDR, không Q12B–E hoặc tune gameplay/progression/artwork.
- [Pages40882653011](https://github.com/gizgity/a-new-game/actions/runs/40882653011) **completed/SUCCESS**; build/typecheck/upload/Deploy. Chưa liveHTTP/hash verification. Source/runtime khớp591fa0e;28testfiles/build/typecheck chạy lại PASS, giữ coverage browser/input đã kiểm và giới hạn real-device/iOS/Safari. [Event map/validation/lịch sử](docs/q12a/README.md). Dừng, không yêu cầu duyệt lại Q12A; không tự mở Q12B–E. Gate chờ audio Q12A trong notes lịch sử đã hoàn tất.


## Q12B approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL Q12B** — user xác nhận “ok ổn r đó” ngày2026-10-29 trên code/deploy **b2042e8** (bàn giao51faa2a), [Pages40908358381](https://github.com/gizgity/a-new-game/actions/runs/40908358381) SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Approval gồm revision rung chỉ Heavy/Detonate vào Elite/Boss, ngoại lệ giữ hitstop simulation và toàn bộ feedback Q12B; không suy thêm coverage thiết bị/iOS/Safari/FPS/liveHTTP từ acceptance chung. Giữ Q12A/Arrival gốc Q8C và các approval trước. Không DDR hoặc tự mở Q12C–E.
- Các gate chờ playtest Q12B trong snapshot cũ đã hoàn tất; chỉ ghi nhận tài liệu, không runtime/deploy. [Scope và evidence](docs/q12b/README.md).


## Q12C approval hiện hành
- **ACCEPTED — USER AUDIO/PLAYTEST APPROVAL Q12C** — user xác nhận “oki duyệt” ngày2026-10-29 trên code/deploy **3013c9d** (bàn giao **ec1a5dd**), [Pages40911173801](https://github.com/gizgity/a-new-game/actions/runs/40911173801) SUCCESS. Nguồn: hội thoại task hiện tại, không có permalink. Approval cho Elemental Audio & Proc Feedback, 6 Core/12 Branch theo direction Pure Synth / Retro Arcade + Punchy & Controlled. Giữ Arrival gốc Q8C, Q12A/Q12B accepted và giới hạn coverage kỹ thuật; không suy thêm real-device/iOS/Safari/latency/FPS/thermal/liveHTTP từ approval chung. Không DDR hoặc tự mở Q12D–E.
- Gate chờ Q12C trong snapshot cũ đã hoàn tất; không yêu cầu duyệt lại. Lượt ghi nhận chỉ Markdown, không runtime/build/tests/deploy. [Scope/evidence](docs/q12c/README.md).


## Q12D Phase C approval hiện hành
- **ACCEPTED — USER AUDIO/PLAYTEST APPROVAL — Q12D PHASE C**. User xác nhận **“oki r nha”** ngày 2026-10-30 trong hội thoại hiện tại (không có permalink), sau bàn giao bản sửa **7ead766** (handoff **ca4105a**), [Pages41075785933](https://github.com/gizgity/a-new-game/actions/runs/41075785933) completed/SUCCESS. Approval cho Adaptive Music Integration gồm giữ nhạc qua dialog Mutation/Curse và bỏ stop/restart transport theo combat hitstop. Đây là approval trực tiếp của user, không suy từ tests/deploy. Giữ approval Phase A V2/B và Q12A–C; không suy thêm Safari/iOS, thiết bị thật, từng bước nghe nhiều vòng hoặc latency/FPS/thermal từ xác nhận chung. Không tự mở Q12E hoặc thay đổi gate balance651e3bf riêng. Lượt ghi nhận chỉ Markdown, không runtime/assets/DDR/build/tests/deploy. Gate chờ duyệt Phase C đã hoàn tất; không yêu cầu duyệt lại.
- [State map, implementation, evidence và approval](docs/q12d/INTEGRATION.md). Các gate không Q12D/Phase C ở snapshot lịch sử được yêu cầu và approval hiện tại supersede trong đúng scope Q12D; không cấp quyền mở Q12E.


## Q12E approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL — Q12E**. User xác nhận **“oki r”** ngày 2026-10-30 trong hội thoại hiện tại (không có permalink), sau bàn giao code/deploy **0859d08** (handoff **08d7a11**), [Pages41081881459](https://github.com/gizgity/a-new-game/actions/runs/41081881459) completed/SUCCESS. Approval cho Final Audio Mix, Settings & Performance: Master/Music/SFX realtime, Mute All, Reduce Camera Shake, persistence/migration và integration/lifecycle trong scope Q12E. Đây là approval trực tiếp của user, không suy từ tests/deploy; không suy thêm Safari/iOS/thiết bị thật hoặc từng bước nghe/checklist từ xác nhận chung. Giữ Q12A–D accepted và gate balance651e3bf riêng. Không DDR/Q13 hoặc thay runtime/balance/artwork.
- Gate chờ Q12E đã hoàn tất; không yêu cầu duyệt lại. Lượt ghi nhận chỉ Markdown, không runtime/build/tests/deploy. [Scope/approval/evidence](docs/q12e/README.md). Dừng sau checkpoint cuối Q12, chỉ mở Q13 khi user giao.

## Q13 approval hiện hành
- **ACCEPTED — USER PLAYTEST APPROVAL — Q13**. User xác nhận **“q đã đạt”** ngày **2026-10-31** trong hội thoại hiện tại (không có permalink), ngay sau bàn giao Q13 revision **26b9736** (handoff **a94d98d**), [Pages41157677678](https://github.com/gizgity/a-new-game/actions/runs/41157677678) completed/SUCCESS. Scope: Tutorial5bước, HeavyRgiữ-thả/ShiftkhôngHeavy, Skip/Replay/saveisolation, hướng dẫnBoss/PerfectDodge và sửa flowDash/bảng hoàn tất/banner/input lifecycle. Không suy thêm coverage full-run browser/device/iOS/Safari/latency/FPS/liveHTTP từ approval chung; giữ Q12A–E/các approval cũ và gatebalance651e3bf riêng.
- [Scope/evidence/approval](docs/q13/FOLLOWUP.md). Chỉ ghi nhận Markdown, không runtime/build/tests/deploy/DDR. Dừng sau Q13; không tự mở milestone mới hoặc yêu cầu duyệt lại.
