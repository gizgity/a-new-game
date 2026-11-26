# DR-P1-SPEC-02 — Contract roster hình học cho placement P1

Parent milestone: DR-P1
Kind: SPEC
Status: DONE
Revision: 3 · 2026-11-16
Session assignment: user `$dungeon-planning next`,2026-11-16; selector SPEC-02/execute_task. Chỉ một design step.
Source: R05–R07/R09 V1/C09; input audit [S1 rev3 snapshot](../specs/DR-P1_WORLD_R3_HISTORY.md), current S1rev4/placementrev2/generationrev1 PROPOSED; không approval mới.
Lock binding: DR-P1 NOT_LOCKED; SPEC design-only được trước lock.
Execution card: [DR-P1-SPEC-02 rev1](../../../combat-v2/tasks/DR-P1-SPEC-02.md), DESIGN ONLY, approval contract NONE.

## Intent và scope

Before: CODE-01/feasibility chờ dữ liệu member/collider/envelope chưa có từ P2.
Outcome: Một placement input contract có dữ liệu và nguồn thật để P1 tính fit/budgets trước lock, P2 tiếp nhận cùng revision.
IN: Member identity/role/rarity/radius/weights, integer roster allocation/escort D06 rounding, relative offsets, pack/cluster conservative envelope và draw order.
OUT: AI/aggro/attacks/affix runtime/tuning, chọn combat slice P2, art/production/code/prototype hoặc đổi R05–R09.
Giữ nguyên: Count45–70, role/rarity rules, spacing/budgets R06; không tự giảm density, suy collider từ sprite hoặc chữa fail bằng nới geometry.

## Dependencies và thứ tự

Spec dependencies: R01 units, R05 D06/caps, R06 pack/rarity/weights, R07 role/leader restrictions, R09 radii/scaling, S1§3 retry/order và W-I02.
Artifact/task dependencies: DR-P1-PLAN-01; không P2 plan/code hoặc renderer.
Input audit: combat.ts collision call sites và balance/config liên quan cần đọc thật; audit P1 cũ chỉ point of entry, số runtime chưa audit chi tiết phải ghi UNVERIFIED. Baseline Review V1 tại cc6f54c, approval C09; candidate S1 rev3 chưa lock.
Output: [DR-P1_PLACEMENT_INPUT.md rev2](../specs/DR-P1_PLACEMENT_INPUT.md); source hashes/call sites, roster/weights/encounters giữ nguyên. Dependency reconciliation trong SPEC-03: [generation rev1](../specs/DR-P1_GENERATION_FEASIBILITY.md) thay placement/envelopes G1 bằng G2; rev1/cardrev1 giữ snapshots nguyên bytes. Không execution sibling hoặc tự user approve contract; SPEC-03 sở hữu worksheet G2.
Downstream: SPEC-03→CODE-01/02/07→VERIFY-01; P2 dùng lại/revalidate, không task dependency tới milestone tương lai.

## Việc cần làm cụ thể

1. Audit toàn radius thật theo role/collision/query; tách accepted baseline leader radii và proposal đối với gap; không pin một số bằng screenshot hay chỉ một combat call site.
2. Định cách phân bổ count/rarity/role/blue-escort với tổng integer đúng R06/R07/R09, rounding D06 đúng một lần trước member IDs; kiểm chặng/depth/Asc và caps R05. Mọi choice mới PROPOSED cho lock P1, chưa tự duyệt.
3. Định stable IDs, exact weights và integer eliteUnits member→pack→region→map; leader/escort/Boss/adds phân biệt; fixed roster snapshots không reroll khi placement retry.
4. Định offset construction/collider clearance, bounding envelope sau rotation, cluster union và shortest-gap metric; trình member draw/subseed/order tương thích S1 retry16attempt, không viết implementation generator.
5. Worked extreme roster/envelopes count45/70 và chặng trung gian, trước/sau D06 cap/rarity extremes; ghi input/expected totals và failure rules. Fit vào world do SPEC-03 kiểm, không giả đã fit từ envelope có diện tích nhỏ.

Data/lifecycle: Identity+locked baseline counts/mod snapshot→immutable annotation roster sorted IDs; error input/rounding/invalid composition reject trước placement. Renderer/device/locale không consume RNG; reset/retry giữ ID/radius/weights/denominators. Không state HP/save/reward.
Implementation choices: format bảng/schema tối giản, chưa API runtime/module mới; số/role/geometry delta ngoài baseline phải trình review, không tự chốt.

## Visual/audio/UI bindings

N/A — contract dữ liệu/geometry, không artwork/audio/UI hoặc target mới. Diagram envelope nếu cần là annotation có nhãn, không runtime/visual approval. Không sửa Bible/DDR.

## Acceptance và evidence

- [x] AC1: Memo§2–3 dẫn nguồn body/movement/projectile/melee/area, pin escort radius14/22 PROPOSED và baseline leader20/22/26; schema/weights/rounding có source hoặc proposal, không giấu UNVERIFIED core input.
- [x] AC2: Memo§3–6 có Hamilton/D06 single-floor/role caps/IDs/weights/draw order; hex construction có proof clearance và bounds.11roster rows, tie case/cap extrema được tính lại; không claim whole-map fit.
- [x] AC3: Memo§4–7 đủ offsets/radii/seed/order/denominators để SPEC-03 tính tọa độ/clearance/gap/budgets. PL-FIT-01 chuyển SPEC-03 closure, không chờ P2 hoặc tự chữa ở CODE.
- [x] AC4: Docs/ledger only; số baseline/AI/combat/assets/runtime/device rules giữ nguyên.
Verify plan: Audit source/provenance/arithmetic/schema, docs diff/links; không build/game tests. Không claim placement fit/feel/FPS từ contract.
Evidence cần có: Memo nguồn call sites/hash, worked tables/cases/fail reasons trong output; output PROPOSED tới review lock.

## Readiness và approval

Blocking TBD trong contract: NONE cho design output; lựa chọn mới vẫn PROPOSED, không user approval. PL-FIT-01 giữ failure G1, **RESOLVED_IN_PROPOSED_DESIGN G2** tại generationrev1: radius pocket9D/N/escorts giữ nguyên, catalog và actual-disc-union envelopes có worksheet9cases. Không gọi408hex checks lịch sử là proof cho G2.
Spec ready audit: CONTRACT DESIGN COMPLETE; **milestone NOT SPEC_READY/NOT_LOCKED**; targets N/A ở ticket này,3milestone targets vẫn chưa có approval.
Approved spec/ref revisions: R01–R12/C09 baseline; S1 rev3/placement contract mới approval NONE.
Execution authorized: next có thể giao design-only khi dependency đủ; không production.
STOP nếu: thiếu source không thể audit, arithmetic conflict chưa giải, phải đổi baseline để fit; ghi blocker/path/fix/doneWhen/suggestedPrompt thật.

## Kết quả khi execution thực sự diễn ra

Changed files / evidence: memo rev1/card rev1/ticket rev2; ledger/progress/index và handoff cập nhật. Audit source hashes và arithmetic/hex-pair/envelope/local-links/completion proofs/diff; không game build/tests/docs-only.
Technical / visual / user playtest: PASS cho contract/docs / N/A / NONE. Không actual placement/runtime/FPS/experience acceptance.
NEXT ACTION: xem CURRENT HANDOFF/selector cho task hiện hành; SPEC-03 đã reconcile input dependency, không tự mở task tiếp từ ticket SPEC-02.
