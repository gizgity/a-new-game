# DR-P4-CODE-06 — Hồ sơ entry chơi cô lập DR-P4

2026-11-27 · Technical PASS ở mức logic/lifecycle/admission · Visual: N/A · Playtest: NOT CHECKED · [Card A-H2](../../../combat-v2/tasks/DR-P4-CODE-06.md) · [K-B rev7 §4.3](../../planning/specs/DR-P4_BOSSES.md#43-bàn-giao-điều-kiện-hợp-lệ-cho-k-x).

## Thay đổi

- [bossEntry.ts](../../../../src/game/dungeon/bossEntry.ts) (mới): payload K-X `version: 1` (identity, modifiers, profile, previousProfile, `injected`) và `checkBossEntry` trả `LEGAL` / `REJECTED` (`PROFILE_DEPTH`, `ADJACENT_REPEAT`, `INVALID_MODS`, `INVALID_IDENTITY`) / `UNVERIFIED` (`DATUM`, `MODS_UNPROVEN`). Datum có proof chỉ gồm K-W v3 seed 808; modifier đã resolve chưa có witness nên `UNVERIFIED`. Không reroll, không đọc save/tree.
- [p2Run.ts](../../../../src/game/dungeon/p2Run.ts): nhận `profileId` (mặc định `warden`, hành vi cũ giữ nguyên), `injectMainProgress()` chẩn đoán, `inspect().profile`. Final depth không draft: verdict đóng node bằng `finishFinal` (status `victory`, không checkpoint). Retry lặp trả `changed: false`.
- [encounterProgress.ts](../../../../src/game/dungeon/encounterProgress.ts): `injectMainProgress()` đặt counter vùng main = budget; mid reward và gate chạy bằng đường thật ở batch kế.
- Host: [entry.ts](../../../../src/entry.ts) thêm `?playtest=dungeon-p4`; [dungeonFixture.ts](../../../../src/playtest/dungeonFixture.ts) kiểm payload trước khi nhận cảnh, nhãn chẩn đoán `.p4-label`, vòng freeze Regent (chỉ thời gian foreground/không pause, flush input ở hai mép); [dungeonActionFixture.ts](../../../../src/playtest/dungeonActionFixture.ts) truyền profile và `flushInput()`. Text mới qua i18n vi/en (`dungeonP4Label`, `dungeonP4Rejected`).

## Cách vào (chẩn đoán, không đổi `dungeon-p2`)

| URL (`/a-new-game/?playtest=dungeon-p4&…`) | Ca | Nhãn mô phỏng |
| --- | --- | --- |
| `profile=warden` | depth 1 từ đầu map, đi bộ tới cửa như P2 | không |
| `profile=archer` / `binder` | depth 2, previous = warden | `depth, previous` |
| `profile=regent` | depth 9, previous = binder | `depth, previous` |
| thêm `case=gate` | nhảy tới mid reward/cổng mở: counter main = budget | thêm `progress` |
| `profile=<sai>` | `REJECTED INVALID_IDENTITY`, dialog lỗi, không dựng world | — |

Mọi ca dùng seed 808, generator v3, không modifier, reward seed 42, bộ nhớ trong (không ghi profile/save).

## Kiểm

- `npm run typecheck`, `npm run build`: PASS. `npm test`: 466/466 PASS (thêm [tests/dungeon-boss-entry.test.mjs](../../../../tests/dungeon-boss-entry.test.mjs): ma trận payload; bốn profile đi qua gate + batch thật; normal clear claim đúng một lần + replay `changed:false` + stale `wrong-clear`; final clear không draft/checkpoint; defeat không reward và exit sạch).
- Built-in browser (dev server): `profile=binder&case=gate` → phase `playing`, `p4.verdict LEGAL`, `profile binder`, `draftPending true`, nhãn vi đúng; `profile=nope` → phase `error`, `INVALID_IDENTITY`, thông báo i18n, không có canvas.

## Chưa kiểm (chuyển VERIFY-01/CODE-05)

- Ca Archer dụ mỏ mắc đinh / cú lao trượt và reset khi còn đinh/dây; ca Binder dụ Giáng ấn lên ấn tích và pha 2 có cặp: entry đưa vào nhịp đầu, chưa có test trace riêng.
- Vòng freeze/flush Regent trên host chưa chạy thật trong browser (chưa đánh Regent tới 50%); KC03/KC04/KC08/KC09 vẫn mở. Touch và chuột/phím chưa kiểm riêng; chưa chạy `playtest=dungeon-p2` mặc định trên browser (code path giữ `profile=warden`).
- Visual, user playtest và thiết bị thật: NOT CHECKED. Entry này là kiểm logic, visual tích hợp ở CODE-05.
