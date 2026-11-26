# DR-P2-CONCEPT-01 — Chốt target bầy và marker rarity trong crowd

Parent milestone: DR-P2
Kind: CONCEPT
Status: NEEDS_REVIEW
Revision: 1
Session assignment: dungeon-planning next · 2026-11-22
Source: [Plan DR-P2](../DR-P2_PLAN.md), [S2 Encounters](../specs/DR-P2_ENCOUNTERS.md), [S2 Slice](../specs/DR-P2_SLICE.md). Phần áp dụng: S2 §1–2, K-W rev2 và Q7C.
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P2-CONCEPT-01.md)

## Intent và scope

Hiện trạng: Atlas Q7C đã duyệt identity. Leader lớn hơn, hai cấp màu và active affix chưa có cue target trong dungeon.
Outcome: DR-P2-PACK-T01 thấy rõ role, leader và cue có thể né ở crowd, kể cả grayscale.
IN: Chốt target bầy và marker rarity trong crowd.
OUT: task anh em, chỉnh baseline đã khóa, tree/save lâu bền và production arena mặc định.

## Dependencies và việc thực hiện

Task inputs: [DR-P2-SPEC-01](DR-P2-SPEC-01.md). Các hợp đồng chung dùng K-W rev2 và K-A rev1 ở đúng phạm vi ghi trong Plan.
Dùng game-art, mở source/approved capture Q7C và arena P1/P3. Đối chiếu tối thiểu 3 game với minh họa đúng cảnh bầy, ghi mốc/quan sát/giới hạn. Làm mockup/clip ở tỷ lệ thật với idle→windup→commit→recovery/hit/death khi state tồn tại; Volatile recovery sống N/A. So trạng thái white/blue/amber, escort blue, 3 active hazard cùng cam kết ưu tiên cue.
Output dự kiến: Manifest, ảnh/clip/metadata tại planning/references/DR-P2-CONCEPT-01; evidence user approval trước ART-01/CODE-08.

## Visual, UI và môi trường

Baseline Q7C và K-W. Source mới chỉ khi reuse/code chưa đạt, có provenance và tách mockup khỏi runtime.

## Acceptance và evidence

- [x] Đã xem cue, leader và ba affix ở 30/45/50/60 quái, ca 80 và 120 riêng, đủ 320/390/844/1440 và bốn góc touch/desktop. Grayscale cho thấy các nét nhận diện còn phân biệt được. Hình ghép theo S2 rev3, với geometry và deadline giải thích theo §2.
- [x] Ghi seed, pose input, revision, tỷ lệ, nguồn ảnh và các giới hạn tại [hồ sơ review](../references/DR-P2-CONCEPT-01/README.md). Đối chiếu ảnh từ ba game. Tách kiểm concept khỏi runtime P2.

## Readiness và bàn giao

Design-only. Mở khi selector chọn ticket và dependencies đạt. Approval đúng scope mới ghi vào progress.
Technical / visual / user playtest: CONCEPT CHECK PASS / AWAITING USER / NOT CHECKED.
NEXT ACTION: Duyệt hoặc phản hồi DR-P2-PACK-T01 rev1 theo [hồ sơ review](../references/DR-P2-CONCEPT-01/README.md).
