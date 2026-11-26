# DR-P2-CODE-01 — Bàn giao roster sống

2026-11-23 · Nhánh `codex/dungeon-skill-rework`, nền `dc16744` · [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-01.md) · [S2 Encounters rev3](../../planning/specs/DR-P2_ENCOUNTERS.md#1-roster-và-danh-tính) · [Lock P2 rev1](../../planning/locks/DR-P2_LOCK.json).

## Đối chiếu K-W và E01

Đã chạy factory K-E trên `WorldDefinition` do generator v3 tạo. [Trace runtime](trace.json) ghi đầy đủ digest và đối chiếu [vector SPEC-01](../../planning/evidence/DR-P2-SPEC-01/vectors.json).

| Seed · nấc/Ascension | Bầy | Actor | ID kế | Kill / elite tổng | Draw encounters / anchors |
| --- | ---: | ---: | ---: | ---: | ---: |
| 808 · 1/A0 | 45 | 644 | 645 | 661 / 80 | 823 / 19 |
| 1 · 9/A4 | 66 | 985 | 986 | 1082 / 334 | 1252 / 25 |

- So từng member với điểm spawn, offset, home, collider, vai trò, rarity, kill-weight và elite units của `packAnchors`. Digest world, hash roster, cả hai mẫu số và hai draw count K-W khớp vector. Sửa vị trí và HP actor rồi tạo session mới khôi phục đúng trạng thái đầu. World cũ giữ digest.
- Hash affix khớp toàn bộ bầy. Ca 808 có p001 `swift` và p036 `spines` + `swift`. Ca seed 1 có p014 `rally` + `snareLine`, với `escortSpeed` cho nhóm hộ tống lam. Các draw nằm ở stream riêng theo identity và pack ID.
- Projection và phép đổi ngược trên camera K-W ở 320×720, 390×844, 844×390 và 1440×1000 trả cùng điểm world với sai số dưới `1e-9` world px. Actor digest bằng nhau khi tạo lại ở từng viewport và khi đảo thứ tự input pack/member.
- Seed 1 với D01–D03 hợp lệ tích lũy qua chín nấc kiểm các cap +75% HP, +40% damage và +25% speed. White Grunt `p000/m001` đạt xấp xỉ 352,8 HP và 13,23 damage, cùng 125 px/s trước affix/slow. Đã sửa ba giá trị cấu hình theo R09 được pin trong lock, HP nấc 3 `1.18 → 1.16` và damage nấc 7/8 `1.24 → 1.25`, `1.29 → 1.30`.
- Từ chối token cũ, phiên đã thoát, identity khác, trùng ID bầy/member, thiếu offset, sai mẫu số, tường, collider chồng và spawn phía Boss. Không trả roster khi khởi tạo lỗi.

## Bàn giao CODE-02

`createDungeonEncounter(session, { identity, token })` trả roster theo phiên, `actors` khóa theo spawn ID và `packs` khóa theo pack ID. Mỗi bầy có danh sách spawn ID, home/cluster và kết quả affix đã rút. Actor giữ HP sống, vị trí hiện tại và điểm spawn. `moveSpeed` là tốc độ sau D03. CODE-02 có thể đọc affix theo bầy để tính bước, giữ HP khi về spawn và quản lý tỉnh/ngủ riêng khỏi điều kiện nhận đòn tay. Dùng `nextSpawnId` khi cấp ID tiếp trong session.

**Technical PASS.** `npm test` đạt 385/385 với 5 ca mới. `npm run typecheck`, `npm run build` và kiểm diff PASS. Vite báo cảnh báo kích thước chunk Phaser. Kiểm trên Node và camera K-W. Nhánh AI/lan aggro của E01 thuộc CODE-02, entry P2 thuộc CODE-07, renderer và playtest thiết bị thuộc CODE-08/VERIFY-01.
