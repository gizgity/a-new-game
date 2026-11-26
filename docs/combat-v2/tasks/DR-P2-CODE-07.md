# DR-P2-CODE-07 — Một lượt P2 từ entry tới thưởng Boss

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 spec lock rev1
Last updated: 2026-11-23
Source request: `$dungeon-planning next`, ngày 2026-11-23.
Docs read: AGENTS, HANDOFF, GAME_BRIEF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, P0, DR-P2 plan và Slice rev3.

## 1. Outcome

Entry kỹ thuật P2 nhận seed đã khóa, starter, roster, input và batch thật. Thắng an toàn qua checkpoint bộ nhớ rồi nhận thưởng và chỉnh build. Giữ entry arena/P1/P3. Renderer production và HUD final lần lượt thuộc CODE-08 và CODE-09. K-X P5 sở hữu lưu dài hạn.

## 2. Binding

Người dùng “Duyệt khóa DR-P2 rev1” ngày 2026-11-23. [Lock và target](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) · [Slice rev3 §3](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md#3-bàn-giao-an-toàn-trong-một-map) · [E03–E06](../../dungeon-redesign/planning/evidence/DR-P2-SPEC-02.md) · [K-A Rewards](../../dungeon-redesign/planning/specs/DR-P3_REWARDS.md) · [Bàn giao CODE-06](../../dungeon-redesign/evidence/DR-P2-CODE-06/README.md). Dùng lại panel/input kỹ thuật P3 và sprite hiện có trong bộ kiểm thử. Timing và contact dùng trực tiếp K-W/K-A/K-E, cue production theo target của CODE-08.

## 3. Acceptance

- [x] Entry 808/42 qua starter, bầy, draft, cửa và Boss bằng lệnh gameplay và panel thật. Playtest P2 giữ profile riêng.
- [x] Lỗi chuẩn bị hoặc gate reject giữ HP, charge, pending staged và đóng băng combat. Retry đúng token và clearId công bố một lần.
- [x] Claim/edit nguyên tử, duplicate trả receipt, pause không chạy clock và reset loại token cũ.
- [x] Typecheck/build, 428 test, chuột/phím và touch mô phỏng, lượt phát lại lệnh xuyên map trong Chrome và regression entry P1/P3/default. [Báo cáo và trace](../../dungeon-redesign/evidence/DR-P2-CODE-07/README.md).

## 4. Bàn giao

`p2Run.ts` sở hữu lượt, actor Player, starter, transaction settlement và checkpoint. `entry.ts`, `dungeonFixture.ts` và action controls chọn profile P2 ở link riêng. Panel P3 được tái dùng để vận hành draft/build/reward; view đọc actor và cue thật để kiểm kỹ thuật. Thao tác xuyên map được phát lại trên Chrome; thiết bị thật chưa chạy ở bước này.

Technical: PASS. Visual: CODE-08/09. User playtest: VERIFY-01.

NEXT ACTION: Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P2-CODE-08.
