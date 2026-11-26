# DR-P1-CODE-01 — Sinh và kiểm bản đồ G2

Kind: IMPLEMENT · Revision: 1 · 2026-11-18
Source request: “next, làm tới hết spec đã chốt”. Selector chọn CODE-01 sau SPEC-03, ART-01 đã xuất kit.
Approval: “Duyệt khóa DR-P1 rev1”, 2026-11-17, [lock](../../dungeon-redesign/planning/locks/DR-P1_LOCK.json). Non-visual. Chưa có nghiệm thu gameplay.

## 1. Outcome và phạm vi

Baseline ARENA trong movement.ts và spawn biên của RunDirector. Tạo definition G2 thuần dữ liệu để consumer truy vấn. Phạm vi gồm identity, roster, mask, partition và placement, kiểm route và trả lỗi trước entry. UI, camera, AI, damage và persistence thuộc ticket khác.

## 2. Thiết kế

Giữ S1 rev4, placement rev2 và generation rev1 theo precedence của lock. Dùng G2 cho identity phiên bản 2. Giữ DraftRandom của draft hiện hành tách riêng. Mobile và desktop dùng chung hàm sinh.

## 3. Bindings

[Tổng hợp revision và precedence](../../dungeon-redesign/planning/locks/DR-P1_LOCK_REVIEW.md). Đối chiếu ledger, CSV và catalog SPEC-03. Ba biến thể là ID. Target hình ảnh thuộc renderer. Có thể chọn cấu trúc module và cách lưu mask.

## 4. Acceptance

AC1 definition canonical tái lập được. AC2 so chín case về route/roster/budgets/slots và kiểm clearance, gap, reachability trên mask. AC3 invalid identity, budget, connectivity và placement có lỗi trước entry. AC4 chạy typecheck/build/tests và kiểm phạm vi diff.

## 5. Gate

Đã đọc Harness, Master Plan, Design Bible, Reference Protocol, A-H2, CURRENT, workflow và ticket. Dừng khi cần đổi artifact đã khóa hoặc dữ liệu mẫu mâu thuẫn với spec.


## 6. Implementation và đối chiếu

Bộ sinh tại `src/game/dungeon/world.ts`, catalog `src/game/config/dungeonSlots.ts`, regression `tests/dungeon-world.test.mjs` chạy qua npm test. Chín ca khớp 8.714 member records và tám graph sau loại đối xứng. C00 sinh tự nhiên từ seed 808 và snapshot geometry rỗng. C01–08 chỉ inject roster tại stage sau roll. Chrome headless 390×844 vi/coarse và 1440×1000 en/fine cùng SHA-256 với Node. Đã kiểm lỗi identity/modifiers, route đứt, zero elite và đủ 16 lần retry khi clearance hỏng. 303/303 tests, typecheck và build PASS. Chưa kiểm combat hoặc thiết bị thật.

## 7. Bàn giao

Technical PASS. Local, chưa commit/deploy. [Bằng chứng](../../dungeon-redesign/planning/evidence/CODE-01/results.json). Nghiệm thu P1 còn mở. NEXT ACTION: DR-P1-CODE-02 — collision, navigation và LOS.
