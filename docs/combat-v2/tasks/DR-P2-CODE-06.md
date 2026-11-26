# DR-P2-CODE-06 — Chain Warden và tiếp viện trong batch K-A

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: `$dungeon-planning next`, ngày 2026-11-23.
Docs read: AGENTS, HANDOFF, GAME_BRIEF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, DR-P2 plan/lock và R08–R09.

## 1. Phạm vi và đầu ra

K-W và K-E đã nhận qua cửa. Bước này gắn một Chain Warden và white Grunt tiếp viện vào cùng lượt sát thương với Player. Dùng ba pattern, path, cue và queue đã khóa. Giao verdict cuối batch cùng snapshot thô. Entry chơi cả map, checkpoint/thưởng, renderer và HUD thuộc CODE-07/08/09.

## 2. Binding đã duyệt

[Khóa DR-P2 rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json), “Duyệt khóa DR-P2 rev1”, ngày 2026-11-23. [Slice rev3 §2](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md#2-binding-một-chain-warden-trên-room-mask-k-w), Encounters rev3, K-W rev2, K-A rev1. CODE-03/CODE-05 cung cấp batch, clock và tài nguyên. [SPEC-03](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-03/README.md) cung cấp vector. WARDEN-T01 rev1 và CUES-T01 rev1 ràng buộc dữ liệu cue cho CODE-08. Logic lấy damage/timing từ spec đã khóa.

## 3. Acceptance

- [x] Admission dùng mask engaged, giữ HP/tài nguyên, cô lập hai vùng, reject giữ Player bên ngoài.
- [x] Quét/Nện/Móc giữ timing và geometry, một contact mỗi đòn, wall tie và thứ tự phân xử trước/cuối tick.
- [x] Burst 75/50/25 xếp FIFO, cue 36 tick, cap 5, cách wave tối thiểu 240 tick, pad hụt phát cue mới. Add kill cộng charge qua K-E.
- [x] Pause/reset và chết đồng tick, terminal dọn nguồn phát và adds. Typecheck, build và 425 test PASS, gồm chín ca tập trung. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-06/README.md).

## 4. Triển khai và bàn giao

`warden.ts`, `wardenGeometry.ts`, `wardenAdds.ts` sở hữu phase, phòng, đầu móc và lifecycle tiếp viện. `packCombat.ts` đưa actor/emission vào resolver K-A. `encounterProgress.ts` làm giao dịch vào phòng, nạp charge và giữ verdict. Config ở `dungeonEncounters.ts`. Nhánh `codex/dungeon-skill-rework`, nền `dc16744`.

Technical: PASS. Visual: CODE-08. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-07.
