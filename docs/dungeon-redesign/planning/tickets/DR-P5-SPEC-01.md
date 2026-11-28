# DR-P5-SPEC-01 — Cây 9 nấc, 22 Modifier và kiểm hợp lệ K-B

Parent milestone: DR-P5
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: `/dungeon-planning next` · 2026-11-28
Source: [R05](../../REVIEW_V1.md#r05), [R08](../../REVIEW_V1.md#r08), [R10](../../REVIEW_V1.md#r10), [K-B rev7 §4](../specs/DR-P4_BOSSES.md#4-scale-room-và-cửa-né-trước-node), [K-X rev2 §2–3](../specs/DR-P5_EXPEDITION.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P5-SPEC-01.md)

## Intent và scope
- **Vấn đề / before:** `roster.ts` và `skillStats.ts` đã có kiểm tra và resolve 22 modifier, nhưng chưa có thuật toán sinh DAG 9 nấc, gán Boss không lặp cạnh kề, roll/lọc 22 modifier theo chặng và `bossEntry.ts` hiện chặn mọi `modifiers.length > 0` (`MODS_UNPROVEN`) và `mapSeed !== 808`.
- **Outcome / after:** `K-X §2–3` hoàn chỉnh không còn TBD; có probe tĩnh chạy trên tập seed đa dạng chứng minh 100% cây sinh ra hợp lệ (nối thông không cụt, không lặp Boss kề nhau, phân phối 22 mod đúng cap/tỷ lệ/lọc +0, không có `D04+D05+D12` cùng node, và hợp đồng `checkBossEntry` hoạt động cho multi-seed + resolved modifiers).
- **IN:** cấu trúc DAG 9 nấc, RNG streams deterministic, thuật toán gán 3 Boss thường + final Regent, thuật toán roll/làm tròn/lọc 22 modifier, preview delta `+0`, quy tắc mở rộng `checkBossEntry` (K-X → K-B) và báo cáo probe tĩnh.
- **OUT:** chưa viết code production (`src/`), chưa thiết kế UI (`CONCEPT-01`), chưa viết persistence/meta (`SPEC-02`), không thay đổi balance R05/R09.

## Dependencies và thứ tự
- **Spec dependencies:** K-W rev2, K-A rev1, K-B rev7 §4.
- **Artifact/task dependencies:** `DR-P5-PLAN-01`.
- **Output artifacts dự kiến:** cập nhật `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md` (§2–3), bằng chứng probe `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-01/README.md`, card A-H2 `docs/combat-v2/tasks/DR-P5-SPEC-01.md`.
- **Task bị ảnh hưởng phía sau:** `DR-P5-SPEC-02`, `DR-P5-CONCEPT-01`, `DR-P5-CODE-01`.

## Việc cần làm cụ thể
1. Định nghĩa cấu trúc DAG 9 nấc (số node/tầng, quy tắc nối cạnh không cụt/không cô lập, `nodeId`, `mapSeed` con theo `streamSeed`) và thuật toán gán Boss 3 màu cho tầng 1..8 sao cho mọi cạnh `(u → v)` có `boss(u) ≠ boss(v)` và tầng 9 luôn `regent`.
2. Định nghĩa thuật toán roll 22 mod (`B01–B10`, `D01–D12`): count `1..cap`, xác suất buff `75/65/55/50%`, nấc 1 có ≥1 node mang buff, hệ số `0.35/0.55/0.80/1.00`, biểu diễn phân số `numerator/denominator` tương thích `validModifiers` và quy tắc hiển thị 1 chữ số thập phân.
3. Định nghĩa quy tắc lọc mod chắc chắn `+0` trên mọi đường tới node, quy tắc tính preview delta `+0` theo tuyến thực tế đã chọn, và quy tắc cấm `D04+D05+D12` cùng node.
4. Định nghĩa delta/hợp đồng mở rộng `checkBossEntry` (`src/game/dungeon/bossEntry.ts`) để K-X kiểm hợp lệ đa seed (K-W v3) và tập modifier đã resolve mà vẫn giữ nguyên tiêu chí hình học/cap của K-B §4.1–4.3.
5. Chạy script probe tĩnh trên ≥200 seed (Ascension 0–4), lưu kết quả vào `evidence/DR-P5-SPEC-01/README.md`.

## Visual/audio/UI bindings
N/A — ticket đặc tả logic thuần thiết kế; giao diện thuộc `DR-P5-CONCEPT-01`.

## Acceptance và evidence
- [x] AC1: 100% seed probe (1.000 seed, A0–A4) sinh DAG 9 nấc liên thông, không cụt đường, không cô lập, không cắt chéo, `maxInDegNormal = 2`, nấc 9 là `regent`, 0 cạnh kề lặp Boss thường.
- [x] AC2: 100% modifier (38.114 mod) qua `validModifiers`, đúng cap/chặng/nấc mở, nấc 1 luôn có ≥1 node buff, 0 node có đồng thời `D04+D05+D12`, có worked case chứng minh lọc mod `+0` (109 lần) và preview `+0` (27 ca).
- [x] AC3: Hợp đồng `checkBossEntry` v2 với K-B rõ ràng (K-X rev2 §3.3), mở rộng hợp lệ cho K-W v3 multi-seed và resolved modifiers, giữ đủ lý do `LEGAL/REJECTED/UNVERIFIED`.
- [x] AC4: Không thay đổi số liệu baseline R05/R08/R09 ngoài scope.

## Readiness và approval
- **Blocking TBD:** `G-P5-01` và `G-P5-02` đã đóng ở K-X rev2.
- **Milestone lock status:** NOT_LOCKED (design-only trước lock).
- **Execution authorized:** `/dungeon-planning next` · 2026-11-28.

## Kết quả khi execution thực sự diễn ra
- Changed files / commit / evidence: [K-X rev2](../specs/DR-P5_EXPEDITION.md), [Probe 1.000 seed](../evidence/DR-P5-SPEC-01/README.md), [Card A-H2](../../../combat-v2/tasks/DR-P5-SPEC-01.md). Chưa commit.
- Technical / visual / user playtest: Technical (design probe) PASS · Visual/Playtest N/A.
- NEXT ACTION: `DR-P5-SPEC-02` khi người dùng gọi `/dungeon-planning next`.
