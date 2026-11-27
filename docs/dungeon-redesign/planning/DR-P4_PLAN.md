# DR-P4 — Boss roster và trận cuối

Revision: 2 · 2026-11-27 · PLANNING · [rev1](DR-P4_PLAN_R1_HISTORY.md) · sửa theo [audit P4-AUDIT-01/02](DR-P4_READINESS_AUDIT.md)  
Nguồn: [draft intent DR-P4](MILESTONE_DRAFTS.md#dr-p4--boss-roster-và-trận-cuối), [P0 §5–6](DR-P0_PLAN.md#5-dependencies-hợp-đồng--tránh-vòng-p2p3p4), [R08–R12](../REVIEW_V1.md#r08), [C09 “all y”](../DESIGN_CHECKLIST.md#c09--duyệt12mục-và-bổ-sung-planningspec-lock-2026-11-14).

## Mục tiêu và phạm vi

Hoàn thành ba Boss thường Chain Warden, Void Archer, Seal Binder và Abyss Regent hai pha theo R08. Mỗi đòn có hình, thời gian báo, vùng trúng và cửa phản công kiểm được. Tái dùng Warden đã nghiệm thu trong lát cắt DR-P2 rev4, mở rộng encounter bằng hợp đồng K-B và bàn giao cho P5 kết quả sau batch cùng điều kiện kiểm tra Boss/mod trước khi vào node.

Lượt planning đạt khi có audit call site, bản nháp K-B, ticket design/art/code/verify với dependency và coverage từng requirement. Mốc P4 đạt khi người dùng chơi thử và nghiệm thu đủ bốn Boss trên entry P4. Entry P4 dùng một node mỗi lượt trong bộ nhớ và công khai ca chẩn đoán nào được tiêm sẵn dữ liệu. P5 sở hữu tree chín nấc, profile, bank/claim lâu bền và mở Ascension. P6 sở hữu HUD/audio/tutorial toàn lượt. Không thêm roster, điều chỉnh balance, tăng kích thước phòng, thiết kế lại entry P2 hoặc mở lại artwork Warden.

## Audit nguồn và call site

| Hợp đồng | Nguồn thật đã đối chiếu | Khoảng trống P4 |
| --- | --- | --- |
| K-W rev2 | [Manifest](locks/DR-P1_LOCK_R2.json), [mask và seed v3](specs/DR-P1_ASYMMETRIC_RUN_DELTA.md), [gate command S1 §7](specs/DR-P1_WORLD.md), [WorldSession](../../../src/game/dungeon/session.ts), [WorldQueries](../../../src/game/dungeon/queries.ts) | Tái dùng mask engaged, neo, sweep/path/LOS và camera C2. Cần chứng minh từng pattern, tổ hợp mod và cửa né trên các room variant/transform được hỗ trợ. |
| K-A rev1 | [Manifest](locks/DR-P3_LOCK.json), [batch và scaling §4–5](specs/DR-P3_RESOLUTION.md#4-batch-damage-kill-và-ranh-giới-consumer), [resolver](../../../src/game/dungeon/damageResolver.ts), [hình học](../../../src/game/dungeon/hitGeometry.ts), [scaleDungeonEnemy](../../../src/game/dungeon/skillStats.ts) | Có cone/disk/beam, projectile wall sweep và profile final không nhân depth. Cần đặc tả shape nhiều phần/annulus, hit group và clock chuyển pha. Dùng delta A2 của P2 khi kiểm tương tác với Boss, xem [index lock](SPEC_LOCK.md). |
| K-E rev1 và tích hợp rev4 | [Manifest](locks/DR-P2_LOCK.json), [entry/verdict](specs/DR-P2_ENCOUNTERS.md#4-cửa-và-hợp-đồng-downstream), [lát cắt Warden §2–3](specs/DR-P2_SLICE.md), [nghiệm thu P2](../evidence/DR-P2-MILESTONE-REVIEW/ACCEPTANCE.json) | [DungeonEncounterProgress](../../../src/game/dungeon/encounterProgress.ts) xử lý entry và công bố verdict cuối batch. [DungeonPackCombat](../../../src/game/dungeon/packCombat.ts) đang gắn cứng Warden tại prepare/enter và gọi begin/deadline/finish trong pipeline thật. [DungeonP2Run](../../../src/game/dungeon/p2Run.ts) xử lý checkpoint/refill/claim trong bộ nhớ. P4 cần phân biệt normal clear và final clear. |
| Encounter Warden | [DungeonWarden](../../../src/game/dungeon/warden.ts), [geometry](../../../src/game/dungeon/wardenGeometry.ts), [adds](../../../src/game/dungeon/wardenAdds.ts), [config](../../../src/game/config/dungeonEncounters.ts), [focused tests](../../../tests/dungeon-warden.test.mjs) | Giữ chain behavior, pose và wave của P2. Đánh giá phần dùng chung từ call site hiện có. Test cũ bao phủ window, wall tie, nhiều threshold, cleanup và đường né trên tám transform của ca Warden. Phạm vi đó chưa chứng minh ba Boss mới hoặc tất cả phòng. |
| Entry và hình ảnh | [entry](../../../src/entry.ts), [fixture](../../../src/playtest/dungeonFixture.ts), [P2View](../../../src/game/dungeon/p2View.ts), [P2ThreatView](../../../src/game/dungeon/p2ThreatView.ts), [atlas Warden](../../../public/assets/dungeon/p2/chain-warden-v1.json), [actual P2](../evidence/DR-P2-CODE-08/README.md) | Entry hiện có P2/P3. Warden và dấu tiếp viện đọc snapshot live. Dùng [P2 Warden T01 rev1](references/DR-P2-CONCEPT-02/README.md) theo đúng approval cũ. Ba target mới đã có approval: Archer rev2, Binder rev2, Regent rev3 (xem dòng “Design hình”). P2 từng ghi nhận cue ở sát điều khiển touch, kiểm lại tại các mép/góc P4. |

## Hợp đồng và lộ trình

[K-B nháp](specs/DR-P4_BOSSES.md) tập trung ba phần, hoàn thiện lần lượt bằng SPEC-01 (pattern), SPEC-02 (encounter) và SPEC-03 (room/mod legality). K-W/K-A/K-E có lock/acceptance trong ledger. K-X là consumer của K-B, P4 cần vector đầu vào giả lập có nhãn cho depth/Asc/mod thay cho tree P5. Không chờ P5/P6 trước khi hoàn thiện P4. Nếu proof cho thấy xung đột với K-W/K-A/K-E, lập delta và impact đúng scope trước khi sửa phần đã khóa.

| Giai đoạn | Ticket | Output |
| --- | --- | --- |
| Planning | [PLAN-01](tickets/DR-P4-PLAN-01.md) | Plan, audit, K-B nháp, DAG và coverage |
| Design cơ chế | [SPEC-01](tickets/DR-P4-SPEC-01.md) → [SPEC-02](tickets/DR-P4-SPEC-02.md) → [SPEC-03](tickets/DR-P4-SPEC-03.md) | Bảng tick/shape và hit group, clock/outcome, vector geometry và hợp đồng K-X |
| Design hình | [CONCEPT-01](tickets/DR-P4-CONCEPT-01.md), [CONCEPT-02](tickets/DR-P4-CONCEPT-02.md), [CONCEPT-03](tickets/DR-P4-CONCEPT-03.md) | Ba gói target riêng có nghiên cứu ba game và visual approval đúng revision. Archer rev2 có mockup tỷ lệ chơi. [Binder rev2](references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json) và [Regent rev3](references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json) là concept-only, phần kiểm tỷ lệ chơi chuyển sang ART-02/03 và VERIFY-01 theo [K-B rev7 §5](specs/DR-P4_BOSSES.md#5-chỉ-mục-visual-và-evidence). Sprite Binder vẽ bằng code theo [DD-0004](../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code). |
| Sửa encounter Void Archer theo phản hồi 25-11 | [CONCEPT-01 rev2](references/DR-P4-CONCEPT-01/rev2/README.md) → [SPEC-04](tickets/DR-P4-SPEC-04.md) | Chọn hướng trận và hình sếu. Đồng bộ riêng Archer vào K-B và thay witness cũ trước audit/lock. |
| Sửa encounter Seal Binder theo phản hồi 26-11 | [CONCEPT-02 rev2](references/DR-P4-CONCEPT-02/rev2/README.md) → [SPEC-05](tickets/DR-P4-SPEC-05.md) | Ấn Truy: năm đòn, ấn tích, cửa kẹt, combo pha 2. Đồng bộ riêng Binder vào K-B §2.6 và probe lối né trước audit/lock. |
| Lock P4 | Readiness audit → lock rev1 riêng | K-B và ba target mới, dẫn đúng target Warden đã duyệt. Các ticket production chỉ chạy sau lock của người dùng. |
| Nguồn production | [ART-01](tickets/DR-P4-ART-01.md), [ART-02](tickets/DR-P4-ART-02.md), [ART-03](tickets/DR-P4-ART-03.md) | Ba source/atlas riêng, frame/pivot/provenance |
| Runtime | [CODE-01](tickets/DR-P4-CODE-01.md) → [CODE-02](tickets/DR-P4-CODE-02.md), [CODE-03](tickets/DR-P4-CODE-03.md) → [CODE-04](tickets/DR-P4-CODE-04.md) → [CODE-06](tickets/DR-P4-CODE-06.md) → [CODE-05](tickets/DR-P4-CODE-05.md) | Admission, ba Boss mới, entry P4 và renderer live. Entry dùng cho kiểm logic trước khi tích hợp visual và tách khỏi default arena. |
| Kiểm và bàn giao | [VERIFY-01](tickets/DR-P4-VERIFY-01.md) | Focused traces, ảnh/clip đối chiếu và checklist tự chơi trước khi trình nghiệm thu |

## Coverage và điều kiện đạt

| Yêu cầu | Spec | Owner và bằng chứng cần có | Điều kiện còn mở |
| --- | --- | --- | --- |
| P0 C17 · Ba Boss thường, snapshot aim và quy tắc không lặp node kề | K-B §2, §4 | SPEC-01/03 + CODE-01/02/03/06. Archer là ngoại lệ rotation ghi tại §2.5, có [proof riêng SPEC-04](evidence/DR-P4-SPEC-04/README.md). | CODE/VERIFY kiểm assignment, timing và lối né dưới áp lực add. |
| P0 C18 · Regent hai pha, ngưỡng 50%, freeze và combo | K-B §2–3 | SPEC-01/02 + CODE-04. [Vector SPEC-02](evidence/DR-P4-SPEC-02.md) ghi freeze khi đòn hoặc wave đang chạy, pause và khoảng nối combo. | Thực thi và đối chiếu snapshot live sau lock, kiểm cue cũ trước tick đầu sau freeze. |
| P0 C16/C19 · Progress/gate, 75/50/25, cap, add kill và terminal | K-B §3 | SPEC-02 + CODE-01/04/06. [Vector SPEC-02](evidence/DR-P4-SPEC-02.md) ghi pad hụt, burst, clear/defeat/reset và retry. | Kiểm runtime, proof pad thuộc SPEC-03, P5 sở hữu commit profile. |
| R05/R09 · Scaling, cả depth/A0–A4, lối né với mod | K-B §4 | SPEC-03 + CODE-01/06 + VERIFY-01. [Probe tĩnh](evidence/DR-P4-SPEC-03/README.md) phủ 24 datum và có ca từ chối cap D05, clip gate, combo, snapshot K-X. | Actual cue, áp lực adds/khả năng trận tiếp tục ở góc và integration K-X vẫn cần kiểm. |
| R11/R12 · Ba silhouette mới, cue, chuyển pha và readability | K-B §5 | Ba CONCEPT/ART + CODE-05 + VERIFY-01. Target/actual 320/390 dọc, 844 ngang, desktop, bốn góc, thang xám và adds. Kiểm touch và chuột/phím riêng. | Đủ bốn target. Chưa có số đo actual P4. Binder/Regent chưa có ảnh tỷ lệ chơi (concept-only), cần ở ART-02/03 và VERIFY-01. Regent cần người dùng xác nhận khi trình lock. |
| R10 · Luồng bản chơi và handoff | K-B §3–4 | CODE-06 + VERIFY-01. Một lượt thật từ bầy đầu tới Warden cho regression, các entry khác đi qua cửa/đòn/batch thật. Normal reward, final terminal, defeat, pause/fresh press và reset tách case. | K-X/P5 giữ save/tree/bank; K-U/P6 giữ shell và kiểm full-run/device. |

**Bước tiếp theo** là chạy lại audit readiness sau khi sửa P4-AUDIT-01/02, rồi chuẩn bị lock P4 rev1. Design SPEC-01–05 và CONCEPT-01–03 đã xong.
