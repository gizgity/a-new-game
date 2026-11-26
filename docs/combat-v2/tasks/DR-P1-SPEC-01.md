# DR-P1-SPEC-01 — Kết luận Atlas tương đối cho planning

Status: DONE — PROVISIONAL PLANNING CONCLUSION
Kind: DESIGN
Revision: 2
Owner approval: User cho phương pháp tương đối; không spec lock/visual/milestone acceptance.
Last updated: 2026-11-16
Related phase: Dungeon DR-P1; previous task: C10-P1-FLOW
Source request: user “cho phép kết luận với con số tương đối, sẽ cập nhật lại vào lúc nghiệm thu”,2026-11-16, hội thoại hiện tại không permalink.

## 1. One change / Outcome

Before: SPEC-01 PARTIAL vì chưa6unique transitions exact; memo có3sources/checkpoints thật.
After: [Memo rev2](../../dungeon-redesign/planning/specs/DR-P1_ATLAS_REFERENCE.md) kết luận tạm dùng số tương đối có provenance/độ chắc chắn; ATLAS-SAMPLE-01 deferred khi nghiệm thu theo user, không blocking planning.
Scope IN: Memo/ticket/plan protocol/progress/handoff và note revalidation VERIFY.
Scope OUT: Gameplay/R06/S1 geometry/Bible/DDR/art/runtime/lock/approval milestone, task sibling/commit/push/deploy.
Dependency: research cũ và user amendment; không cần footage mới để ghi quyết định này.

## 2. Design choices / delta

Baseline R06 giữ nguyên; lấy45–70packs/2–3packs mỗi cụm/gap3–6D làm baseline thử của game, không số PoE đo được. Inference khoảng3–5vùng lớn trong122s source B có độ tin cậy thấp/league contamination; exact pack/rarity/peak counts UNKNOWN.
Supersedes: yêu cầu6unique transitions exact trước hoàn tất SPEC-01, **chỉ planning reference**. Observation gaps vẫn đúng, không giả đã xem/count chính xác. Feasibility/spec/targets/lock/world AC giữ nguyên.

## 3. Reference bindings

3external source URLs/metadata/checkpoints tại memo§2–3, không thay raw observations hoặc copy video/artwork. Memo rev1 và ticket rev5 giữ snapshot nguyên bytes. Không new dungeon TARGET.
Must match: mọi estimate có label/basis/limits; không dùng beast counter/loot/revisit thành pack count, không video pixels→D.
Must not infer: user đã approve toàn P1/spec lock/visual/runtime/playtest, hoặc baseline density là thống kê PoE.

## 4. Acceptance

- [x] AC1 amended: kết luận tương đối có nguồn/ranges/confidence và revalidation lúc nghiệm thu, theo exact quote user ở header.
- [x] AC2: Observation/lower bounds/UNKNOWN giữ nguyên, không đổi thiếu evidence thành fact.
- [x] AC3: R06 giữ baseline thử; memo§5/VERIFY notes định cập nhật actual counts/geometry/cadence/feel đúng mốc.
- [x] AC4: Chỉ docs/ledger, không chạy sibling hoặc bỏ lock/feasibility/targets gate.

## 5. Approval gate

Approved scope: dùng con số tương đối để kết luận Atlas tạm và cập nhật khi nghiệm thu.
Approved refs/artwork/lock: NONE mới. Không production/experience acceptance.
STOP: sau cập nhật đúng scope; next user sau mới chọn task khác.

## 6. Verification

Không footage mới; dùng research thật rev1, thêm inference/ranges có nhãn và phân biệt baseline game. Docs links/proofs/status/diff kiểm cuối; không game build/typecheck/tests vì docs-only.
Runtime evidence: NONE. Exact6transitions chưa có; evidence actual phải cập nhật đúng milestone, không miễn annotated feasibility trước lock.

## 7. Review / handoff

Technical docs: PASS; research DONE — provisional.
Visual approval / user playtest / milestone acceptance: NONE mới.
Deferred: ATLAS-SAMPLE-01 acceptance revalidation theo memo§5, đã user cho phép.
NEXT ACTION: user gọi $dungeon-planning next, thực hiện một task đủ deps được selector chọn.
