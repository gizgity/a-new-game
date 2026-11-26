# DR-P1-CONCEPT-02 — Target camera và vùng world hai nền tảng

Parent milestone: DR-P1
Kind: CONCEPT
Status: ACCEPTED
Revision: 13 · 2026-11-16 — CAMERA-T01 V7/C2rev1/Addendumrev1 ACCEPTED — USER DESIGN/VISUAL APPROVAL ONLY.
Session assignment: user `$dungeon-planning next`, selector execute_task CONCEPT-02; trong lượt user chọn “Đề xuất góc nghiêng kiểu Diablo/ARPG, có cảm giác chiều sâu”. Câu chọn proposal không approve ảnh/spec/engine hoặc mở production.
Source: R06/R11/R12 V1 tại cc6f54c, approval C09; chi tiết mới [S1 rev4](../specs/DR-P1_WORLD.md) **CANDIDATE — PLANNING ONLY**; S1 §7/9–11.
G2 binding (dependency update SPEC-03, không execution): [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md)§2 có precedence; dùng DR-WORLD-808-G2/generatorVersion2, không template G1/transform2 cũ. 3targets/lock/acceptance vẫn NONE.
Lock binding: DR-P1 / locks/DR-P1_LOCK.json — **NOT_LOCKED**, chưa manifest; không global gate.
Execution card: [A-H2 rev7](../../../combat-v2/tasks/DR-P1-CONCEPT-02.md) — DESIGN/NEEDS_REVIEW, không APPROVED FOR IMPLEMENTATION; [rev1 history](../../../combat-v2/tasks/DR-P1-CONCEPT-02_R1_HISTORY.md) nguyên bytes.

## Approval hiện hành — chỉ design/visual

User ngày2026-11-16: **“Duyệt CAMERA-T01 V7 cùng C2rev1/Addendumrev1 — chỉ design/visual”**. Nguồn: hội thoại task hiện tại, không permalink. [Approval record rev1](../references/DR-P1-CONCEPT-02/v7/APPROVAL_V7.json) ràng buộc exact hashes C2rev1/Addendumrev1/manifestV7/review/audit; DR-CAMERA-T01 version V7 trở thành TARGET đã duyệt đúng camera/layout/occlusion/cue priority. Đây là acceptance của CONCEPT-02 design, không nghiệm thu runtime hoặc milestone P1.

Delta có hiệu lực **về design**: C2§1 thay S1§7 uniform projection/zoom/transform và W-I05 lane đúng scope; Addendum chốt cue trên enemy bodies/environment, dưới Player. Không sửa bytes S1/C2/Addendum/package/cardrev7 hoặc lịch sử approval. CONCEPT-01/03 dùng target khi được giao; CODE/VERIFY vẫn cần lock P1. ENV/MINIMAP chưa approved; không production/integration, Bible/DDR hoặc playtest acceptance.

Các đoạn mô tả PROPOSED/approval NONE/NEEDS_REVIEW và checkbox bên dưới là **snapshot evidence trước approval (ticketrev12)**, được record này supersede chỉ về trạng thái camera design. Cardrev7/manifestV7 nguyên bytes để giữ proof; không dùng nhãn pending lịch sử để hỏi duyệt lại V7.

## Intent và scope

Before: Camera arena fit bounds và lanes lịch sử chưa target world follow mới.
Outcome full ticket giữ nguyên: CAMERA-T01 có playRect/scale/aim/bounds storyboard và vị trí dành minimap, đọc được ở mọi viewport. V1 direction study giữ nguyên; V2repair thêm numeric projection/lanes/G2static scale. V7 đã có artwork-backed occlusion/readability package và full matrix để trình camera candidate; approval vẫn NONE.
IN: Full viewport camera/layout mockup + storyboard entry/turn/edge, slot envelope; bổ sung proposal god-view nghiêng/2.5D theo steering user, không chốt projection/engine hoặc làm UI toàn game.
OUT: Production CSS/camera code, input/AI redesign, thay actor scale hoặc thêm minimap overlay.
Giữ nguyên: baseline approved ngoài đúng scope S1; không sửa Bible/DDR/approval lịch sử. Supersedes: NONE lúc planning; proposal không tự thay baseline.

## Dependencies và thứ tự

Spec dependencies: S1§7, R01 cast range và R12 matrix; S1§10 W-I05 và CONCEPT-02/03 chốt lane P1 trước lock; P6 revalidation sau.
Artifact/task dependencies: Baseline screenshot thật/actual CSS geometry; không phụ thuộc CODE/ART hoặc P6 runtime.
Input binding: DR-BL-M390/D1440/G390; src/style.css/ArenaScene.resize đã audit; baseline shots khác viewport cần capture chỉ quan sát runtime hiện hành.
Output: DỰ KIẾN references/DR-P1-CONCEPT-02/manifest+annotated mockups+storyboard+rect table; DR-CAMERA-T01 khi user duyệt.
Downstream: [plan§5–6](../DR-P1_PLAN.md#5-task-inventory-và-dependencies); chỉ consumer đúng hợp đồng/target được review, không tự kích hoạt.

## Việc cần làm cụ thể

1. Đo baseline playRect/lanes đúng viewport/version; phân biệt lịch sử284 với current override216; giữ before thật.
2. Mockup camera candidate theo S1 zoom/follow/offset guard, background ngoài bounds và7D ring; không sửa source để chụp after giả runtime.
3. Làm full viewport R12 + center/wall/gate/4góc, touch/keyboard mouse cùng world units; dành slot minimap ngoài playRect cho CONCEPT-03.
4. Chốt ngay world lane/safe-area P1 theo S1§10 W-I05, bảng full viewport/playRect/slot/44CSSpx và labels vi/en; P6 đối chiếu lại shell cuối, trình delta nếu ảnh hưởng camera; trình user đúng revision.

Audit source thực tế: ArenaScene camera/resize/getWorldPoint/shake restore; style.css actual lanes, TouchControls reset.
Data/state/input-output/lifecycle: S1 formula là baseline candidate; [C2rev1](../specs/DR-P1_CAMERA_PROPOSAL.md) đề xuất explicit delta uniform→q.75plane/billboard/inverse/lane, chưa supersede/approval. Giữ7D range/guard/world coords/real-scale/no HUD cover; must not infer input latency/FPS/smoothing feel từ still image.
Thông số: dẫn S1 §7/9–11; gameplay số nguồn R01/R05–R09 tại Review V1, không tự tạo bảng balance thứ hai.
Implementation choices: có thể chọn tổ chức module/caching/packing tối giản khi giữ contract/target và không dependency mới; thay thiết kế/geometry/input phải trình delta, không tự quyết để tiện code.
Playable boundary: chỉ entry rework/fixture được giao sau lock; production/default accepted và save cũ ngoài scope.

## Visual/audio/UI bindings

DR-CAMERA-T01 NONE. Game-art mockup trên baseline thật; full matrix R12, grayscale/crowd/corners và annotation phần simulated; không cần generate bitmap nếu layout/annotation hiện có đủ.
Audio: N/A — P1 không đổi audio; event consumers future thuộc P6.
Baseline source/provenance/approved scope và hashes: [plan§2](../DR-P1_PLAN.md#2-audit-sourceassets). Ref version mới/target approval: **NONE** hiện tại.
Concept/task có visual dùng game-art; concept không runtime asset. UI text qua t(key) cả vi/en; action hold-release/cancel/fresh-press theo K-A/K-U, không suy từ hình.

## Acceptance và evidence

- [ ] AC1: Mỗi viewport có CSS playRect/safe inset/zoom/world span, 7D+margin và Player không bị che.
- [ ] AC2: Entry/turn/bounds storyboard không crop actor/cue để làm đẹp; backdrop không giả walkable exit.
- [ ] AC3: Touch lane/touch target R12 và desktop precision có riêng expected checks, không infer desktop từ mobile.
- [ ] AC4: Mockup version và world lane P1 closure theo S1§10 W-I05 rõ; dừng visual review, không implementation.

Verify plan: Docs/mockup consistency + arithmetic; motion/actual-vs-target sau CODE/VERIFY.
Evidence cần có: Rect table/mocks/storyboard/baseline hashes/approval khi có.
Coverage chưa kiểm: runtime dungeon/real-device/iOS/Safari/latency/FPS/human feel NOT CHECKED cho tới evidence thật; báo cáo docs không tự đóng các coverage này.

## Readiness và approval

Design closure / pending review: **CAM-ARPG-02 resolved in proposed design** — [V7 report](../references/DR-P1-CONCEPT-02/v7/README.md) có south source/plane overlay,6fixed anchors,126exports/8layouts,9pose matrix và crowd150 under/top color-gray.66V3comparisons0drift;460protected files PASS. C2rev1/Addendumrev1 PROPOSED; proposed cue order giữ100%local samples so65.2–72.9%cũ. [Review packet](../references/DR-P1-CONCEPT-02/v7/REVIEW.md) đủ artifact, review.ready=true; user chốt density/gray/priority. Không tự target approved hoặc coi body exposure là ngưỡng nghiệm thu. Runtime follow/input/device/ENV production thuộc owner sau, không gate vòng trước concept.
Spec ready audit: **NOT SPEC_READY**; xem plan§7 và SPEC_LOCK, chỉ trình lock P1 sau design closure đủ, không chờ P2–P6 planning.
Approved spec/ref revisions: R01–R12/C09 baseline, P0 plan rev1 và P1 plan/S1 rev2 approved planning qua “y”,2026-11-15. Snapshot/binding rev2 tại plan history và readiness C10; S1 rev4/placement rev2/generation rev1 candidate mới approval NONE;3targets NONE. Migration không tự duyệt spec/target/lock.
Milestone lock: DR-P1 NOT_LOCKED; chưa tạo manifest.
Execution authorized: YES cho đúng design-only CONCEPT-02 từ next và user steering; không sibling/production/runtime, lock P1 vẫn NOT_LOCKED. Ảnh direction V1 PROPOSED, chưa approval.
STOP nếu: thiếu quyền/task/dependency/target revision, ref không mở được, lock STALE/NOT_LOCKED khi CODE/ART, hoặc phải thay scope để PASS. Vẫn có thể bàn giao planning độc lập đã được giao.

## Kết quả V2 — giữ lịch sử numeric repair

Changed files/evidence current: [C2spec](../specs/DR-P1_CAMERA_PROPOSAL.md), [V2report](../references/DR-P1-CONCEPT-02/v2/README.md), [manifest](../references/DR-P1-CONCEPT-02/v2/manifest-v2.json), [gallery](../references/DR-P1-CONCEPT-02/v2/index.html).400camera cases/32,400roundtrips/8layouts/50static exports, Player bbox full; source coords/atlas giữ nguyên. V1 artifacts nguyên bytes, không trộn pixel audit V1 với layout V2. Không commit/push/deploy.
Technical numeric/layout repair PASS, **full ticket PARTIAL**. AC1 có candidate rect/zoom/span/7D/scale numeric, artwork-backed che khuất còn thiếu. AC2 static G2 storyboard có thật nhưng chưa wall-art/cutaway proof; AC3 target44/inverse/labels có proposal, actual input/device chưa kiểm; AC4 target chưa đủ review-ready. Technical runtime / visual approval / user playtest: **NOT CHECKED / NONE / NONE**. Không build/game tests vì không đổi implementation.
NEXT ACTION V2 đã thực hiện một local repair ở V3 bên dưới; không dùng lịch sử làm assignment mới.

## Kết quả V3 — giữ lịch sử local experiment

[V3report](../references/DR-P1-CONCEPT-02/v3/README.md), [gallery](../references/DR-P1-CONCEPT-02/v3/index.html), [manifest](../references/DR-P1-CONCEPT-02/v3/manifest-v3.json), [audit](../references/DR-P1-CONCEPT-02/v3/audit-v3.json). Một illustration wall fragment riêng qua ImageGen built-in/actual refs, sourceA rejected/sourceB local PROPOSED, không ENV kit hoặc production. Thêm foreground pose(1560,816) hợp lệ thay vì giả pose east-wall kiểm foreground; C2/G2/coords/atlas/lane cũ không đổi.58full-size canvas PNG/8layouts;3,038root+frame checks0error;97protected proofs PASS. Opaque raster che100%opaque Player pixels, cut18%+priority re-composite0mismatch Player/cue ở8layouts. Static experiment, không runtime input/camera/device proof.

CAM-ARPG-02 vẫn mở: source contour uniform registration thiếu8.588worldpx; local fragment không artwork continuity tại entry/turn/gate/4corners; crowd150/gray có silhouette overlap mạnh. Source B không full target; full review.ready=false, DR-CAMERA-T01 NONE. AC1/2 partial artwork, AC3/4 chưa full hierarchy/review-ready. Không giảm count, dịch actor, đổi q/scale/world hoặc tự approval để hết gap. Build/typecheck/game tests không chạy vì không implementation.

NEXT ACTION V3: local coverage đã được sửa một bước ở V4 bên dưới; lịch sử không là assignment mới.

## Kết quả V4 — giữ lịch sử local coverage

[V4report](../references/DR-P1-CONCEPT-02/v4/README.md), [gallery](../references/DR-P1-CONCEPT-02/v4/index.html), [audit](../references/DR-P1-CONCEPT-02/v4/audit-v4.json), [manifest](../references/DR-P1-CONCEPT-02/v4/manifest-v4.json). Một opaque raster material plate mới ImageGen/actual refs, cùng G2 clip và uniform source scale; không sourceB edit/mask/world/C2 change.18local exports/8layouts, before255…3912low-alpha interior pixels→0, leak0/alpha contour mismatch0, Player/cue priority0mismatch.18root/camera/rect/z/atlas/slot comparisons khớp V3,187historical proofs PASS. SourceB8.588worldpx FAIL giữ nguyên lịch sử.

Full ticket PARTIAL: alpha PASS không chứng nhận painted bevel/plane geometry; artwork-backed storyboard/crowd hierarchy còn thiếu. Chưa target/lock/approval/runtime hoặc sibling. Không game build/typecheck/tests vì design-only.

NEXT ACTION V4: đã làm một bước entry/NE ở V5 bên dưới; không lấy lịch sử làm assignment mới.

## Kết quả V5 — giữ lịch sử shared entry/NE

[V5report](../references/DR-P1-CONCEPT-02/v5/README.md), [gallery](../references/DR-P1-CONCEPT-02/v5/index.html), [audit](../references/DR-P1-CONCEPT-02/v5/audit-v5.json), [manifest](../references/DR-P1-CONCEPT-02/v5/manifest-v5.json). Một source ImageGen mới theo north G2 guide/actual refs, dùng chung anchor(1312,48) cho entry/NE.36full-size canvas PNG/8layouts;36worksheet/12V3comparisons0root-camera-rect-z-q-atlas-slot drift;0holes/leak/alpha mismatch. NEopaque14…215Player pixels overlap; cut8layouts Player/cue0priority mismatch.267protected files nguyên bytes. North planes local consistent qualitative/overlay có thin seam residuals; không exact pixel target hoặc chứng nhận V4south đã sửa.

Full ticket PARTIAL: turn/gate/NW/SW/SE artwork và150crowd/gray hierarchy còn thiếu. V4local alpha/C2numeric/V1–V4 giữ nguyên; cardrev4 snapshot giữ proof. Không target/lock/approval/runtime/sibling; không game build/typecheck/tests vì design-only.

NEXT ACTION V5: đã bổ sung missing contexts ở V6 bên dưới; lịch sử không là assignment mới.

## Kết quả V6 — giữ lịch sử missing contexts

[V6report](../references/DR-P1-CONCEPT-02/v6/README.md), [gallery](../references/DR-P1-CONCEPT-02/v6/index.html), [audit](../references/DR-P1-CONCEPT-02/v6/audit-v6.json), [manifest](../references/DR-P1-CONCEPT-02/v6/manifest-v6.json). Bốnfixed camera illustrations cho turn/gate/NW/SW/SE; SW/SE chung source/anchor.111G2edges đúng mask;90full-size PNG/8layouts,90worksheet+30V3comparisons0root-camera-rect-z-q-atlas-slot drift;0holes/leak/alpha mismatch,cut Player/cue0priority mismatch.324protected files nguyên bytes. NW/gateA cap drift rejected, B regenerated bằng exact guide edit target/actual Q7C palette; chỉ36affected exports chạy lại,54khác giữ nguyên. Selected planes local consistent qualitative, không exact pixel/user art approval.

Full ticket PARTIAL: southV4painted planes,crowd150gray hierarchy vàcontinuity giữa local contexts còn thiếu. Không full-world illustration hoặc continuous traversal/follow proof. Không target/lock/approval/runtime/sibling; không game build/typecheck/tests vì design-only. V1–V5/C2/G2/proofs giữ nguyên; cardrev5 snapshot.

NEXT ACTION V6: đã hoàn thiện design review package ở V7 bên dưới; lịch sử không là assignment mới.

## Kết quả hiện tại V7

[V7 report](../references/DR-P1-CONCEPT-02/v7/README.md), [review packet](../references/DR-P1-CONCEPT-02/v7/REVIEW.md), [gallery](../references/DR-P1-CONCEPT-02/v7/index.html), [manifest](../references/DR-P1-CONCEPT-02/v7/manifest-v7.json). South source mới qua ImageGen exact guide edit/Q7C;6fixed C00illustrations cùng anchors ở mọi pose.126PNG/8layouts gồm9pose matrix,foreground/crowd150color-gray vàanalytic offsets;66V3comparisons0drift,0alpha/local priority mismatch,460protected files nguyên bytes. C2rev1 giữ nguyên; Addendumrev1 proposal cue trênenemy/environment,dướiPlayer,body order/coords/scale không đổi. Cue samples65.2–72.9%→100%; body ownership diagnostic không approval threshold hoặc proof mọi role đọc rõ.

CAM-ARPG-02 design artifacts đủ review; NEEDS_REVIEW/AWAITING USER DESIGN-VISUAL APPROVAL, chưa DONE/ACCEPTED/target/lock. User chốt C2rev1+Addendumrev1+CAMERA-T01candidateV7 đúng scope; không ENV/MINIMAP/Bible/DDR/runtime/production hoặc user playtest acceptance. Không game build/typecheck/tests vì design-only. Cardrev6 snapshot/V1–V6/proofs giữ nguyên.

NEXT ACTION: Chỉ khi user gọi `$dungeon-planning next`, selector chọn một bước design hợp lệ kế tiếp trong P1 theo dependencies; chưa thực hiện sibling trong lượt ghi nhận approval này. Không khóa P1 hoặc triển khai runtime.
