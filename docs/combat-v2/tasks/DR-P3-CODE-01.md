# DR-P3-CODE-01 — Clock và điều phối hành động dungeon

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 spec lock rev1
Last updated: 2026-11-20
Source request: “$dungeon-planning next”, ngày 2026-11-20. Selector chọn DR-P3-CODE-01.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, P0 §5–6, K-W rev2, S3 Actions, delta HUD/input và ticket CODE-01.

## 1. One change / Outcome

Fixture P1 chỉ nhận di chuyển và hướng. Fixture P3 sẽ trả state theo tick và lệnh commit cho cùng thao tác world trên chuột/bàn phím và touch. Phạm vi gồm clock 60 Hz, routing, priority, windup/CD, Dash và lệnh bình độc lập. Resolver, hit/effect, heal, HUD production, progression và Boss có ticket riêng. Dependency là SPEC-01 cùng K-W rev2.

## 2. Design choices

Actions rev1 và delta HUD/input rev1 áp dụng ở entry P3. K-W rev2 cấp camera, mask và world query. Delta thay cách tính playRect riêng tại P3. Giữ entry game mặc định và fixture P1. Dùng controls chẩn đoán để thử desktop và touch khi renderer HUD P3 chưa có.

## 3. Reference bindings

Baseline world là P1 rev2. Target mobile [DR-P3-BUILD-T01 rev4](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/manifest-v4.json) và [desktop/panel rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1.json) ràng buộc routing, bounds và capture. Đối chiếu hành vi H01–04. Visual production và actual-vs-target H05–06 thuộc CODE-09/VERIFY-01. Timing và hitbox gameplay lấy từ spec.

## 4. Acceptance

- [x] H01–04: đúng vai trò pointer, vùng chặn, điểm world và flush khi mất input.
- [x] T01–08 trong phạm vi action: Dash/aux/main đúng ưu tiên, cooldown tại commit, buffer, cadence và clock freeze.
- [x] Xuất lệnh commit/maskVersion cho CODE-03/04, lệnh bình cho P2 và tín hiệu ngắt echo chưa phát.
- [x] Typecheck, build, focused tests và trace từ fixture P3. Giữ entry P1.

## 5. Approval gate

Approved for implementation theo [lock DR-P3 rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json), Actions rev1, delta HUD/input rev1 và K-W rev2. “Duyệt khóa DR-P3 rev1”, ngày 2026-11-20, ghi tại [approval record](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json). Dừng nếu thiếu binding hoặc phải đổi thiết kế đã khóa.

## 6. Implementation

Clock, state và điều phối trong `src/game/dungeon/actions.ts`, mapping DOM trong `actionInput.ts` cùng thư mục, thông số Lv1 trong `src/game/config/dungeonActions.ts`. Fixture `src/dungeonActionFixture.ts` gắn với world qua `src/dungeonFixture.ts` và entry lazy riêng. Labels vi/en và CSS chỉ phục vụ fixture. Kiểm thử trong `tests/dungeon-actions.test.mjs`.

Implementation commit: Local worktree trên `dc16744`, chưa commit. Build/typecheck/focused tests: PASS. Scope audit: PASS. Runtime evidence: [Chrome headless, seed 808](../../dungeon-redesign/evidence/DR-P3-CODE-01/chrome.json) và [báo cáo AC1–4](../../dungeon-redesign/evidence/DR-P3-CODE-01/README.md).

## 7. Review and handoff

Technical: PASS. Visual review: NOT APPLICABLE cho ticket hành vi. User playtest P3 ở VERIFY-01, với HUD tích hợp từ CODE-09.

NEXT ACTION: Thực hiện DR-P3-CODE-02 ở lượt `$dungeon-planning next` sau.
