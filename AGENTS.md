# Quy tắc repository

## Source of Truth
- `AGENTS.md`: quy tắc làm việc và coding conventions.
- `GAME_BRIEF.md`: mục tiêu, gameplay specification và giới hạn scope.
- `HANDOFF.md`: active task, progress, context và NEXT ACTION.
- `DESIGN_DECISIONS.md`: registry append-only quyết định mới sau Release; không backfill lịch sử.
- `ART_BIBLE.md`: chuẩn visual **Fractured Geometry / Neon Occult** và các reference/approval trong `docs/dungeon-redesign/`.
- Chỉ dẫn mới nhất của người dùng được ưu tiên khi có xung đột giữa các tài liệu này và yêu cầu của người dùng.
- Không tự ý thay đổi project goal, task goal, scope hoặc quyết định đã khóa; chỉ thay đổi khi người dùng yêu cầu.
- **Không suy diễn, không tự ý quyết định:** Hiểu đúng nghĩa đen chỉ dẫn của người dùng; nếu chưa rõ hoặc còn điểm mơ hồ thì bắt buộc phải hỏi lại. **KHÔNG BAO GIỜ** tự ý quyết định, tự suy diễn ý định, hay tự ý triển khai/cài đặt/sửa đổi khi chưa có sự đồng ý hoặc yêu cầu trực tiếp từ người dùng.

## Design & Verification Harness
- **Một prompt = một thay đổi**, ghi rõ scope/anti-scope, outcome kiểm được, task ID, revision, approval, evidence.
- **Design trước code**: visual implementation cần đúng spec + target reference + scope được user duyệt; thiếu thì STOP, không tự đoán/chọn hướng, không tự coi commit/CI/deploy là nghiệm thu.
- **Harness chỉ điều khiển quy trình/boundaries/verify, KHÔNG khóa thiết kế**. User có thể đổi ý: nêu baseline → candidate → phạm vi supersede → ảnh/approval → tác động; chia task nếu thay đổi độc lập. Không tự đổi `ART_BIBLE.md`/`DESIGN_DECISIONS.md` hoặc xóa lịch sử approval.
- Agent phải đối chiếu actual với approved target ở trạng thái và scale chơi thật; kỹ thuật PASS, user visual approval và user playtest acceptance là ba kết quả khác nhau.

## Feature Planning — Planning trước implementation
- Trước planning/resume scope dùng workflow theo pha, dùng `.agents/skills/feature-planning/SKILL.md`; đọc `docs/dungeon-redesign/planning/WORKFLOW.md`, `SPEC_LOCK.md`, draft/ticket được giao và mục CURRENT của `HANDOFF.md`.
- **Pha 0 (`$feature-planning spike <slug>` — trước P0):** vùng khám phá/brainstorm tương tác 1-1 cho ý tưởng/feature/rework mới trước khi mở P0; cho phép thử nghiệm tự do trong `docs/spikes/<slug>/` và sandbox tạm, không chạm `PROGRESS.json` hay production của initiative đang chạy. Kết thúc bằng quyết định user: `PROMOTE → P0`, `PARK`, hoặc `DROP`.
- **Flow theo milestone:** planning → khóa specs → implement → nghiệm thu từng milestone, xong mốc đó mới chuyển mốc kế. CODE/ART production/integration cần lock của milestone hiện tại còn hiệu lực, spec/target đúng revision và dependencies đủ. Thay spec sau lock phải nêu delta/impact, đánh dấu phần affected STALE và cập nhật theo approval; không tự đổi gameplay/Bible/DDR.
- **`$feature-planning next`** (hoặc `run`) vận hành như **orchestrated workflow theo pha**: tự kiểm tiến độ bằng `node docs/dungeon-redesign/planning/next.mjs next --json`, chạy liên tục từng mục/ticket trong pha hiện tại theo chu trình **Orchestrator (`neon`/`sonnet`/`sol`) → Coder (`hydrogen`/`haiku`/`luna`) → Reviewer/QA (`neon`/`sonnet`/`sol`)**. Nếu 1 mục bị block cần human nhưng không ảnh hưởng mục độc lập khác, đưa vào nhánh chờ (`waitingHuman`) và tiếp tục làm các mục không phụ thuộc. Specs/visual/playtest vẫn cần user approval đúng scope; QA `PASS` không thay user approval.
- Sau mỗi mục đạt QA `PASS`, cập nhật `PROGRESS.json`/ticket rồi tự tiếp mục kế trong cùng pha; cập nhật `HANDOFF.md` khi dừng ở human gate, hoàn tất pha hoặc chạy chế độ `step`. Ghi đúng một next action trong handoff.

## Ngôn ngữ
- Ngôn ngữ mặc định của repository là tiếng Việt. Trao đổi, tài liệu, báo cáo, task notes và handoff dùng tiếng Việt.
- Code identifiers (variables, functions, classes, filenames) dùng tiếng Anh theo chuẩn lập trình.
- Mọi text hiển thị cho người chơi phải qua i18n `t(key)` / `tf(key, vars)`; tuyệt đối không hardcode trực tiếp vào UI. Mỗi key phải có trong cả dictionary `vi` và `en`.
- Game mặc định `vi`, có dictionary `en` và hàm dịch đơn giản; không cần thư viện i18n ngoài.
- Tên riêng như Boss, Skill, Modifier có thể giữ nguyên khi phù hợp.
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
- Kiểm riêng responsiveness, camera/HUD, telegraphs, target selection, VFX/readability và input precision trên mỗi nền tảng; không suy desktop đạt từ game boot hoặc mobile PASS.

## Tổ chức source code
Cấu trúc thực tế (cập nhật 2026-11-29). Thêm file vào đúng thư mục dưới đây; không tạo thư mục/file mới nếu chưa có nhu cầu thật.

```text
src/
├── main.ts             # điểm vào duy nhất của index.html: bootstrap game Dungeon Expedition
├── i18n.ts             # dictionary vi/en + t(key) + tf(key, vars) cho {name}/{0}
├── game/               # module dùng chung: AdaptiveMusic.ts, ActorArt.ts, ActorPose.ts, movement.ts
│   ├── config/         # thông số balance/VFX/audio/expedition (dungeon*.ts)
│   └── dungeon/        # logic, renderer & app: expeditionApp.ts, world.ts, session.ts, p2*/p4*/skill*, packAi, queries
└── ui/                 # HUD/panel DOM + css (DungeonExpeditionUi, DungeonP3*, DungeonActionControls, DungeonMinimap, DungeonSettingsView)
public/assets/          # runtime assets (actors, dungeon, music, ui)
tests/                  # node --test tests/*.test.mjs, import từ .test-build (do `npm test` biên dịch)
tools/                  # script build asset (python)
docs/dungeon-redesign/  # hồ sơ planning, specs, locks, references và evidence
```

- `main.ts` chỉ bootstrap. Không dồn gameplay logic vào một Scene/file lớn; tách theo trách nhiệm thực tế, không barrel file/framework giả định.
- Hàm dùng chung: `clamp`/`distance` ở `game/dungeon/geometry.ts`; format text có tham số dùng `tf` ở `i18n.ts` (không `.replace('{n}', …)`). Kiểm tra helper sẵn có trước khi viết mới.
- Hot path (mô phỏng mỗi tick, render mỗi frame): không cấp phát mảng/object trong vòng lặp nếu tránh được, chỉ ghi DOM khi giá trị đổi, tái dùng Graphics/sprite pool. Tối ưu phải giữ kết quả mô phỏng bit-identical (so digest trước/sau), không đổi balance.
- Code không còn import từ entry nào thì xóa (kể cả export thừa).
- **File tạm/scratch/profile/screenshot/script kiểm một lần chỉ đặt trong `.tmp/` (đã gitignore) và xóa khi xong**; không tạo `.tmp-*` hay thư mục tạm mới ở gốc. Không commit `.test-build/`, `dist/`.
- Chạy kiểm: `npm run typecheck`, `npm test`, `npm run build`. Không tạo tài liệu kiến trúc mới; cập nhật mục này khi cấu trúc đổi.

## Artwork và visual gate
- Asset-first, illustration-first: tạo concept, mockup gần tỷ lệ chơi, palette/contrast cùng cảnh đông quái trước khi thay artwork mới. Dừng **AWAITING VISUAL APPROVAL**; chỉ user duyệt mới cho triển khai concept. Ảnh sinh thành công không là ART APPROVED.
- Artwork môi trường/actor chính dùng PNG/WebP hoặc SVG có chủ đích, render bằng Phaser Image/TileSprite/layers tĩnh. Không thay artwork bằng vòng lặp Graphics hoặc procedural art engine; Graphics dành cho dynamic combat shapes/telegraphs/VFX/debug (ngoại lệ duy nhất: Seal Binder theo [DD-0004](DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code)).
- Lưu source artwork, prompt, nguồn/quyền sử dụng, version và giới hạn riêng với runtime assets. Concept/mockup và screenshot renderer thật phải ghi nhãn khác nhau.
- Giữ player/threats nổi hơn floor qua luminance, outline, shape, size và animation; kiểm mobile/desktop/crowd/grayscale phù hợp.
- HUD không được che canvas tại biên/góc: kiểm player 4 góc trên mobile/desktop, không chỉ chụp center.
- **Nghiên cứu game tương tự trước khi trình duyệt thiết kế.** Với thiết kế mới hoặc redesign gameplay, layout, HUD/UI hay visual, đối chiếu ít nhất **ba game** gần vấn đề cần giải về thể loại, tương tác hoặc nền tảng.

## Kiểm thử
- Chạy typecheck/build/test sau thay đổi implementation liên quan.
- Focused tests cho gameplay logic rủi ro cao; playtest ngắn sau milestone gameplay.
- Không tự xây comprehensive QA, E2E suite, replay framework hay CI phức tạp.
- Không chạy build/test nếu chỉ sửa Markdown; kiểm tra diff và tính nhất quán của tài liệu.

## Bàn giao playtest
- Khi cần người dùng playtest/duyệt visual, phải nêu rõ scope của lượt thử: tính năng/quái/tình huống cần kiểm, phiên bản hoặc link chơi; không chỉ nói “chờ playtest”.
- Cung cấp checklist ngắn có cách vào tình huống, thao tác cụ thể trên mobile/desktop và kết quả mong đợi để người dùng biết thế nào là đạt hoặc lỗi.
- Nói rõ phần đã được kiểm tự động, phần còn cần cảm nhận/thiết bị thật; không coi fixture hoặc build/tests PASS là user acceptance. Ghi scope và cách thử hiện tại trong `HANDOFF.md`.

## Token Efficiency
- Chỉ đọc file cần thiết; không đọc lại toàn repo khi không cần.
- Không xuất logs dài nếu không có lỗi; không viết báo cáo dài hoặc tài liệu ngoài yêu cầu.
- Báo cáo cuối task ngắn gọn: thay đổi, kiểm tra, blocker/next step.

## Sử dụng subagent
- **Phân vai & model mặc định theo công cụ:**
  - **Orchestrator (model chính):** Antigravity `neon` · Claude Code `sonnet` · GPT/Codex `sol`
  - **Coder subagent:** Antigravity `hydrogen` (`Model: "flash"`) · Claude Code `haiku` · GPT/Codex `luna`
  - **Reviewer / QA subagent (độc lập):** Antigravity `neon` (`Model: "inherit"`) · Claude Code `sonnet` · GPT/Codex `sol`
- **Trong luồng `feature-planning` (pha 2 orchestrated workflow, không áp dụng cho pha 0 `spike`):** Orchestrator chốt contract/brief → giao **Coder** triển khai → gọi **Reviewer/QA** đối chiếu độc lập (tối đa 2 vòng fix nếu `CHANGES_REQUIRED`) → Orchestrator chạy verify cuối và cập nhật `PROGRESS.json`/`HANDOFF.md`.
- **Ngoài luồng `feature-planning`:** ưu tiên dùng Coder subagent khi phiên chính dài (`>300k` context) hoặc task rõ ranh giới, khối lượng viết/sửa lớn, ít rủi ro phá bất biến lõi; tránh spawn cho task rất nhỏ vài dòng.
- **Brief giao Coder:** ghi rõ spec/file cần đọc, deliverables, ràng buộc (không tự đổi gameplay/balance/file khóa hash, không tự sửa `PROGRESS.json`/`HANDOFF.md` trừ khi được giao, lưu ý PowerShell 5.1 dùng `;`).

## Deployment
- Người dùng đã cho phép tự deploy sau khi hoàn tất công việc và các kiểm tra phù hợp PASS, không cần chờ xác nhận riêng.
- Dùng GitHub Actions `.github/workflows/pages.yml` để build `dist/` và deploy lên GitHub Pages đã setup; giữ Vite base `/a-new-game/`. Bảo toàn thay đổi remote, push `main` không force và theo dõi workflow tới trạng thái kết thúc.

## Handoff — bắt buộc
- Trước khi bắt đầu/resume task, đọc `HANDOFF.md`.
- Nếu task chưa hoàn thành, tiếp tục theo NEXT ACTION trong phạm vi đã được giao sau compact/session mới mà không cần xin phép lại, trừ khi user giao mục tiêu mới.
- Task mới phải xác định Goal và acceptance criteria trước khi bắt đầu.
- Sử dụng workflow `.agents/skills/handoff/SKILL.md`.
- Chủ động cập nhật handoff ở checkpoint quan trọng, khi có blocker, khi kết thúc session và trước compaction nếu nhận biết được.
- Không đánh dấu Goal hoàn thành khi acceptance criteria chưa đạt; không thay đổi Goal đã xác nhận khi user chưa yêu cầu.
- Sau khi hoàn thành milestone được giao, cập nhật progress, validation, context và NEXT ACTION rồi dừng.

## Design memory và art consistency
- Chỉ ghi DDR khi user gọi rõ `$design-decision` kèm nội dung đã chốt; theo `.agents/skills/design-decision/SKILL.md`. Không tự gọi/ghi từ thảo luận, không suy approval. Mỗi thay đổi/status tạo ID mới + `Supersedes`; implementation và acceptance theo dõi riêng.
- Dùng `$game-art` / `.agents/skills/game-art/SKILL.md` cho tạo/sửa/review artwork. Bắt buộc đọc `ART_BIBLE.md`, mở đúng approved image refs và truyền ảnh thật vào ImageGen; mockup trên runtime thật, so mobile/crowd/grayscale/4 góc.
- Gate: concept → consistency check → user approval → production asset → integration.
