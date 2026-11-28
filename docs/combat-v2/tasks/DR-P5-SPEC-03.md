# DR-P5-SPEC-03 — Tính Lực chiến ẩn & Cân bằng quy mô Quái/Boss Late-game

Status: DONE
Kind: DESIGN
Revision: 1
Owner approval: DESIGN-ONLY (từ yêu cầu trực tiếp người dùng 2026-11-28; khóa cùng DR-P5_LOCK.json rev1)
Last updated: 2026-11-28
Related phase: DR-P5; previous task: DR-P5-CONCEPT-01
Source request: Yêu cầu trực tiếp người dùng ngày 2026-11-28 + lệnh `next` (`/dungeon-planning next`).
Docs read: `AGENTS.md`, `HANDOFF.md`, `src/game/dungeon/skillStats.ts`, `src/game/dungeon/build.ts`, `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `docs/dungeon-redesign/planning/tickets/DR-P5-SPEC-03.md`.

## 1. One change / Outcome
Before: Hệ số HP/Damage quái & Boss chỉ dựa vào `depth`, `ascension` và `D01/D02`, chưa phản ứng khi nhân vật full-unlock 9/9 ở late-game trở nên quá mạnh.
After: Bổ sung hợp đồng §4.3 vào [K-X rev4](../../dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md) định nghĩa công thức `computeCombatPower` (ẩn, không ép hiển thị UI) và `computeAdaptivePowerScale` (cushion 1.20, giảm chấn 0.45/0.55/0.20, trần cap 1.65/1.85/1.30), chốt 1 lần tại `entrySnapshot`, kèm bảng mô phỏng tĩnh 14 kịch bản `P-01..P-14`.
Why: Giữ thử thách hấp dẫn ở late-game khi đã unlock đủ mà không phạt người chơi mới và không phá cảm giác tăng tiến khi nâng cấp.
Scope IN: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md` (rev4), `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-03/README.md`, `docs/combat-v2/tasks/DR-P5-SPEC-03.md`, cập nhật ticket/PROGRESS/HANDOFF.
Scope OUT: Không sửa `src/` hoặc `tests/` (chuyển sang `CODE-01/02/04` sau khi khóa `DR-P5_LOCK.json`), không sửa target UI `DR-P5-UI-T01` rev1 đã duyệt.
Dependency: `DR-P5-SPEC-02` (DONE).

## 2. Design choices — CHƯA tự khóa
Baseline fallback: `scaleDungeonEnemy` trong `src/game/dungeon/skillStats.ts` (không có adaptive scale).
Proposed change: Công thức `CombatPower` dựa trên DPS hiệu dụng, độ phủ, sinh tồn và số mục unlock (0..9), so với `expectedPower(depth, ascension)` để tính hệ số nhân `monsterHp`/`bossHp`/`damage` có cushion 1.20 và trần cap.
Keep: Toàn bộ bảng `DUNGEON_SCALING`, 22 modifier, cửa né K-B và UI `DR-P5-UI-T01` rev1.
Supersedes: NONE (bổ sung mới §4.3 vào K-X).
Unknown/TBD: Chờ khóa `DR-P5_LOCK.json` rev1 và kiểm cảm nhận thực tế khi playtest `DR-P5-VERIFY-01`.
Platform/context: Áp dụng đồng nhất trên mọi thiết bị (mobile/desktop) theo đúng nguyên tắc chung luật gameplay.

## 3. Reference bindings
Baseline ref: `src/game/dungeon/skillStats.ts`, `src/game/config/dungeonResolution.ts`.
Concept refs: NONE (non-visual).
Target ref: NONE (non-visual).
Reference manifest: NONE.
Must match: Công thức §4.3 K-X rev4, cushion 1.20, trần cap 1.65/1.85/1.30, chốt tại `entrySnapshot`, tương thích ngược `scaleDungeonEnemy`.
Flexible: Cấu trúc helper nội bộ trong `CODE-01`/`CODE-02`.
Must not infer: Không tự đổi timing/windup/tốc đạn Boss hoặc tự thêm số lực chiến lên UI khi chưa được yêu cầu.
Source/rights: Thiết kế nội bộ CURSEBREAK.

## 4. Acceptance — kiểm chứng được
- [x] AC1: Công thức deterministic, chốt 1 lần tại `entrySnapshot`.
- [x] AC2: 14 kịch bản tĩnh `P-01..P-14` PASS (early/avg = `1.00`, late full-unlock kéo mượt trong cap, đơn điệu tăng tiến có lợi cho người chơi).
- [x] AC3: Không vi phạm bất biến K-B và tương thích ngược `scaleDungeonEnemy` cho P1–P4.
Evidence plan: [evidence DR-P5-SPEC-03](../../dungeon-redesign/planning/evidence/DR-P5-SPEC-03/README.md).
Non-goals: Chưa kiểm runtime combat thực tế hay user playtest.

## 5. Approval gate
Approval status: NOT APPLICABLE (non-visual design spec; khóa cùng `DR-P5_LOCK.json` rev1)
Approved scope: Yêu cầu người dùng 2026-11-28.
Approved spec revision: K-X rev4 (DRAFT — chờ `audit_planning` & lock DR-P5).
Approved refs: NONE.
Approval quote/date/source: NONE (chờ lock).
STOP if: Không code cho tới khi `DR-P5_LOCK.json` rev1 được user duyệt khóa.

## 6. Implementation (chỉ điền sau approval phù hợp)
Prompt ID: NONE (DESIGN-only)
Changed files: `docs/dungeon-redesign/planning/specs/DR-P5_EXPEDITION.md`, `docs/dungeon-redesign/planning/evidence/DR-P5-SPEC-03/README.md`, `docs/combat-v2/tasks/DR-P5-SPEC-03.md`, `docs/dungeon-redesign/planning/tickets/DR-P5-SPEC-03.md`, `docs/dungeon-redesign/planning/PROGRESS.json`, `HANDOFF.md`.
Implementation commit: NONE
Build/typecheck/focused tests: NOT APPLICABLE (chỉ cập nhật tài liệu spec/evidence).
Scope audit: PASS.
Preview app scenario / baseline SHA / candidate SHA: N/A.
Runtime evidence: NONE.
Compliance AC1..AC3: PASS.

## 7. Review and handoff
Technical: PASS (14/14 kịch bản tĩnh PASS).
Visual review: NOT APPLICABLE
User playtest: NOT APPLICABLE
Known gaps: Chưa kiểm độ khó thực tế bằng playtest (sẽ đo ở `DR-P5-VERIFY-01`).
Final status: DONE
NEXT ACTION (exactly one): Gọi `/dungeon-planning next` để thực hiện `audit_planning` của DR-P5 trước khi chuẩn bị `DR-P5_LOCK.json` rev1.
