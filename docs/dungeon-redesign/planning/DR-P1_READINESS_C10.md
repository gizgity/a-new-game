# DR-P1 — Audit phân rã/dependencies sau C10

Revision: 1 · 2026-11-16 · C10-P1-FLOW · **DOCS COMPLETE, DESIGN NOT SPEC_READY**.
Nguồn assignment: user “$dungeon-planning next”,2026-11-16, hội thoại hiện tại không permalink. Selector lúc bắt đầu: DR-P1 / repair_planning / C10-P1-FLOW. Một bước: migrate planning P1 theo C10; không thực hiện SPEC/CONCEPT/ART/CODE/VERIFY con.

## 1. Outcome và ranh giới

**PASS phân rã planning** nghĩa P1 có owner/output/AC/deps để giải tiếp trong milestone, không là spec lock hoặc nghiệm thu design/runtime. Plan/S1 rev3,14child cũ rev4,2SPEC mới rev1 và PLAN-01 rev3 tạo17tickets P1. P0 vẫn điều phối; không cần detailed planning P2–P6 trước P1.

Delta so rev2: global lock→lock P1; S1§10 W-I01–06 là proposal interface world tối thiểu; SPEC-02 sở hữu dữ liệu member/collider/weights/envelope/rounding, SPEC-03 sở hữu release routes+worked feasibility; CONCEPT-02/03 chốt lane world ngay P1. AI/combat/actions/Boss patterns/persisted transactions/final shell/audio/device combat revalidation chuyển owner đúng P2–P6, giữ evidence cần kiểm. Không thay số baseline R01–R12, fixture geometry/RNG/rounding/retry hoặc art direction.

Không gameplay/code/assets/Bible/DDR/main/Pages/commit/push mới. Không tạo lock rỗng/approval/footage/mockup/benchmark giả. S1 rev3/interface mới **PROPOSED, user approval NONE**.

## 2. Bảo toàn approval và proofs lịch sử

Approved plan/S1/PLAN-01 rev2 ngày2026-11-15 (“y”,hội thoại planning không permalink) được copy nguyên bytes, không ghi đè approval. Source git trước lượt này: dc16744c959d41e146fb1c4b4d1306c8d002520f. Hash dưới chuẩn hóa LF để đối chiếu ledger Windows; kiểm byte snapshot với git baseline riêng.

| Snapshot bất biến | SHA256 LF | Scope approval |
| --- | --- | --- |
| [plan rev2](DR-P1_PLAN_R2_HISTORY.md) | 81ceecb8afae9ec4befda6106315d8aa752da5a635a6aef31a17a8610dde3563 | Planning rev2, không lock/artwork/runtime |
| [S1 rev2](specs/DR-P1_WORLD_R2_HISTORY.md) | 2d58e8e1e0f40520d8877d3eb70e104aad5ae89f5c25b51daaa28285a5569740 | Planning rev2, giữ OPEN/limitations |
| [PLAN-01 rev2](tickets/DR-P1-PLAN-01_R2_HISTORY.md) | 69f8410bdbb67a29f5f33cff5391a193e14bba854e92a2ee34212da5bdfdcba1 | User plan approval lịch sử |

Các link tương đối trong snapshot giữ nguyên context đường dẫn gốc, có thể trỏ current counterpart; binding approval luôn là chính file snapshot/hash trong bảng, không current ref được link. P0 plan/audit/global manifest history, Review V1/log, Harness/Bible/DDR giữ nguyên. PLAN-01 current DONE chỉ kết quả migration docs, không user acceptance rev3; ledger lưu approval rev2 dưới history riêng.

## 3. Đối chiếu nội dung, coverage và DAG

| Kiểm | Kết quả / evidence nội dung |
| --- | --- |
| Plan↔S1↔17tickets↔index | Plan§5 liệt kê đủ IDs/output/spec/deps; S1§10 interface proposal hữu hạn; headers revision/kind/status và requiredSpecs/targets khớp |
| Không design chờ runtime | SPEC-01/02 chỉ cần PLAN-01; SPEC-03 cần SPEC-01/02; CONCEPT-02 cần PLAN-01; CONCEPT-01 cần SPEC-03+CONCEPT-02; CONCEPT-03 cần CONCEPT-02+SPEC-03 |
| Không ẩn design ở CODE | CODE-01 phải nhận placement+route/feasibility specs trước lock; CODE-02 nhận radius query contract, không đòi AI/Boss catalog; CONCEPT-01/03 dùng geometry đủ trước target |
| Artifact deps thật | CODE-06 nhận CODE-04 gate state ngay từ DAG; CODE-07 nhận01…06; VERIFY-01 nhận07; VERIFY-02 nhận07/VERIFY-01/ART-01. ART chờ approved CONCEPT-01 và lock P1 |
| Coverage core | Plan§6 giữ11hàng C11/12/13/15/17–19/23–24/28/29/30/31/32; bổ sung SPEC-02/03 ở route/budgets/diversity. Không bỏ annotated feasibility, movement/query, camera/minimap/320/4góc, visual/user world AC |
| P1 gate/entry/shell | W-I03/04/05/06: identity/session/error/retry/rearm/whole-batch/injected labels, memory-only/no production save, phase/cancel/fresh-press, rectangles/slot/vi-en; không full-save giả hoặc Boss combat giả |
| Integration sau P1 | S1§11 và plan§7 G5–G7 ghi P2/P3/P4 actual AI/action/Boss traces, P5 persisted storage/claim/full9node, P6 final shell/audio/device measurements; chưa kiểm ghi NOT CHECKED |
| Baseline approval giữ scope | Snapshot rev2 riêng; R01–R12/C09 không hỏi lại, rev3 interfaces/targets/lock không được tự approved; draft/lock index không gọi global audit là gate |

Design dependency order và output paths được đối chiếu với body từng ticket, không chỉ header/hash. P1 requiredSpecs gồm S1 cùng Atlas/placement/generation-feasibility;3outputs mới **chưa tồn tại**, là yêu cầu trước lock, không lỗi path giả. Target IDs thống nhất **DR-ENV-T01 / DR-CAMERA-T01 / DR-MINIMAP-T01**; cả ba chưa có ảnh/path/revision/hash/approval.

## 4. Gap còn mở và bước thực thi

| Gap | Ticket/file/output | Đóng khi | suggestedPrompt |
| --- | --- | --- | --- |
| Atlas chưa xem/đếm | SPEC-01 → specs/DR-P1_ATLAS_REFERENCE.md | Sample continuous đúng protocol≥90s/6transitions; URL/context/timestamp/observed-inferred-UNKNOWN và comparison thật | $dungeon-planning Thực hiện DR-P1-SPEC-01 design-only, giữ R06 và báo tool/source blocker thật nếu không xem được |
| Roster hình học chưa pin | SPEC-02 → specs/DR-P1_PLACEMENT_INPUT.md | Source radius/role/rarity/member IDs/weights/D06 rounding/order/offset/envelope đủ; không UNVERIFIED core fields | $dungeon-planning Thực hiện DR-P1-SPEC-02 khi selector chọn, không mở P2 |
| Release random-route/fit chưa chứng minh | SPEC-03 → specs/DR-P1_GENERATION_FEASIBILITY.md | Graph khác sau loại đối xứng, worked coordinates/envelopes/clearance/spacing/route budgets45–70/chặng/D06; fail/conflict không bị che | $dungeon-planning Thực hiện DR-P1-SPEC-03 sau SPEC-01/02, không giảm density/nới geometry |
|3targets/lanes chưa có | CONCEPT-01/02/03 → references/ tương ứng | Mockup baseline thật/scale/R12/crowd/grayscale/4góc/registration/rights, user duyệt exact revisions | $dungeon-planning next — làm một concept đủ deps bằng game-art rồi dừng visual gate |
| Lock P1 chưa có | locks/DR-P1_LOCK.json | Design outputs/targets đủ và audit semantic PASS, exact revisions/hashes, user lock riêng | $dungeon-planning next — chỉ prepare_lock khi đủ artifacts, không xin duyệt hồ sơ thiếu |

Gaps design đã có ticket/output/AC, không ghi chúng như lỗi phân rã để lặp repair_planning. Nếu execution gặp blocker thật, ghi issues đúng task/path/fix/doneWhen và đưa prompt sửa; không đổi trạng thái cho qua gate.

## 5. Validation của lượt C10

PASS: 25 Markdown/132local links;17ticket headers/IDs/status và DAG 34edges không vòng, không design→runtime;4requiredSpecs/3target IDs khớp nội dung.3approved snapshots khớp source git trước lượt theo LF/checkout CRLF, copies giữ bytes checkout gốc. Package-lock SHA25642f4579f… giữ nguyên. Không diff game/assets/Bible/DDR/Harness/Review V1/P0 plan từ task này. Thay đổi đồng thời selector/test/WORKFLOW/AGENTS/skill/DESIGN_CHECKLIST(C11) và orderSource được giữ nguyên, không thuộc repair P1. Selector status được kiểm sau cập nhật proofs; kết quả ghi trong CURRENT HANDOFF.

Không chạy game build/typecheck/tests vì chỉ docs/ledger. Không footage viewing/concept production/runtime/browser/device/visual approval/user playtest mới. External selector/next.test.mjs đang có thay đổi đồng thời ngoài task này: giữ nguyên, không stage/reset hoặc tính là implementation của C10-P1-FLOW; final status phải dùng selector thực trong working tree.

**ONE NEXT ACTION: user gọi $dungeon-planning next lần sau để selector giao DR-P1-SPEC-01 design-only nếu gates vẫn hợp lệ; dừng lượt repair hiện tại.**
