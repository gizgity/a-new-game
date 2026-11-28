# DR-P5 — Tree, progression và save

Revision: 2 · 2026-11-28 · PLANNING (bổ sung `DR-P5-SPEC-03` theo yêu cầu người dùng về Lực chiến ẩn & cân bằng late-game; `DR-P5-CONCEPT-01` đã đạt USER VISUAL APPROVAL).
Nguồn: [draft intent DR-P5](MILESTONE_DRAFTS.md#dr-p5--treeprogressionsave), [P0 §4–6](DR-P0_PLAN.md#4-coverage-matrix-toàn-release), [R04/R05/R09/R10/R11/R12](../REVIEW_V1.md#r04), [C09 “all y”](../DESIGN_CHECKLIST.md#c09--duyệt12mục-và-bổ-sung-planningspec-lock-2026-11-14).

## Mục tiêu và phạm vi

Xây dựng vòng lặp hành trình (expedition) 9 nấc hoàn chỉnh: cây node có đường nối và full preview, 22 modifier tích lũy có cap và kiểm hợp lệ với K-B, hệ meta unlock (9 mục, tổng 365 điểm) và Ascension 0–4, cùng profile rework độc lập hoàn toàn với save production hiện hành. Người chơi có thể đi xuyên 9 node (dùng world K-W, build/reward K-A, bầy/cửa K-E và 4 Boss K-B đã nghiệm thu), nghỉ giữa chừng và reload mà không dupe reward, không reroll seed/offer và không undo defeat.

Lượt planning đạt khi có audit source thực tế, bản nháp [K-X rev1](specs/DR-P5_EXPEDITION.md), bộ ticket design/code/verify kèm DAG không vòng và coverage đủ các yêu cầu P0 thuộc P5. Mốc DR-P5 đạt khi người dùng chơi thử và nghiệm thu hành trình full-loop 9 node (cùng các ca reload, defeat, abandon, unlock/Ascension) trên entry `?playtest=dungeon-p5`. P6 sở hữu HUD/audio/tutorial toàn lượt và đo hiệu năng thiết bị thật. Không migrate save production cũ, không thêm cosmetic/cloud save/sink điểm mới, và không tự ý cân bằng lại số liệu combat ngoài baseline R04/R05/R09 (yêu cầu cân bằng từ nghiệm thu DR-P4 được ghi nhận để xử lý theo delta riêng sau khi có tuyến progression đầy đủ).

## Audit nguồn và call site

| Hợp đồng / vùng | Nguồn thật đã đối chiếu | Khoảng trống DR-P5 cần giải |
| --- | --- | --- |
| K-W rev2 | [Manifest](locks/DR-P1_LOCK_R2.json), [MapIdentity/Modifier](../../../src/game/dungeon/roster.ts), [WorldSession](../../../src/game/dungeon/session.ts) | `validIdentity` đã hỗ trợ `depth 1..9`, `ascension 0..4`, `mapSeed 1..0xffffffff`. `validModifiers` kiểm phạm vi 22 mod theo `depth` và tỷ lệ `35/55/80/100%`, lưu phân số nguyên `numerator/denominator`. `rollRoster` đã tiêu thụ `D06/D07/D08` và `ascension` (tính toán BigInt chính xác). Chưa có generator sinh tập `Modifier[]` cho 9 nấc của tree. |
| K-A rev1 | [Manifest](locks/DR-P3_LOCK.json), [DUNGEON_REWARDS/CAPS](../../../src/game/config/dungeonResolution.ts), [resolveDungeonNodeStats](../../../src/game/dungeon/skillStats.ts), [rewards.ts](../../../src/game/dungeon/rewards.ts) | `resolveDungeonNodeStats` đã giải đầy đủ `B01–B10`, `D01–D05`, `D09–D12` và `scaleDungeonEnemy` đã áp `depth`, `ascension` và `node` (final không nhân depth). `DungeonRewardRun` nhận `catalog: { actives, supports }`, `rollDungeonStarter` và `triggerDungeonReward` đã hỗ trợ idempotency theo `claimId` và `preferAux` ở Boss nấc 1. Cần P5 cấp snapshot catalog cố định đầu lượt và mang `build` bền vững qua 9 node. |
| K-E rev1 & P2/P4 runtime | [Manifest P2](locks/DR-P2_LOCK.json), [DungeonP2Run](../../../src/game/dungeon/p2Run.ts), [DungeonEncounterProgress](../../../src/game/dungeon/encounterProgress.ts) | `DungeonP2Run` hiện tạo `runId` và `rollDungeonStarter` trong bộ nhớ cho đúng 1 map đơn lẻ, chưa nhận build/catalog mang từ node trước và chưa lưu xuống storage. `encounterProgress` công bố `verdict` (`clearId`), `defeat` và `final-clear` (nấc 9) nhưng chưa có settlement bền vững (bank meta, mở Ascension, chuyển về tree). |
| K-B rev7 & DR-P4 rev2 | [Manifest P4](locks/DR-P4_LOCK.json), [K-B §3.4 & §4.3](specs/DR-P4_BOSSES.md), [bossEntry.ts](../../../src/game/dungeon/bossEntry.ts), [Nghiệm thu P4](../evidence/DR-P4-MILESTONE-REVIEW/ACCEPTANCE.json) | `checkBossEntry` trong `bossEntry.ts` hiện đang ghim cứng `PROVEN_DATUM = { generatorVersion: 3, mapSeed: 808 }` và trả `UNVERIFIED: MODS_UNPROVEN` nếu `modifiers.length > 0`. **Khoảng trống lớn:** P5 phải chốt trong `SPEC-01` cách mở rộng `checkBossEntry` cho multi-seed (K-W v3) và tập modifier đã resolve theo ràng buộc pháp lý §4.1–4.3 của K-B (cấm D04+D05+D12 cùng node, cap D03/D04/D05/D12, không lặp Boss thường kề nhau). |
| Save production cũ | [progression.ts](../../../src/game/progression.ts) (`SAVE_KEY = 'cursebreak.save.v1'`, `PENDING_KEY = 'cursebreak.pending.v2'`) | Production đang dùng Profile v3 cùng `MUTATIONS/CURSES/SIGILS`. Theo R10/C24, DR-P5 **tuyệt đối không đọc, không ghi, không migrate** hai key này; phải dùng namespace riêng (đề xuất `cursebreak.dungeon.profile.v1` và key backup corrupt riêng) và không phụ thuộc `progression.ts`. |
| UI, Entry & i18n | [entry.ts](../../../src/entry.ts), [DungeonP3Panel.ts](../../../src/ui/DungeonP3Panel.ts), [i18n.ts](../../../src/i18n.ts) | `entry.ts` định tuyến `?playtest=dungeon-p1..p4` và mặc định `main.ts`. Chưa có màn hình Menu/Ascension/Unlock, Tree 9 nấc, Node Confirm Preview, Victory/Defeat Summary và Corrupt Reset. Chưa có key `vi/en` cho 22 modifier và luồng hành trình. |

## Hợp đồng và lộ trình

[K-X nháp rev1](specs/DR-P5_EXPEDITION.md) gom toàn bộ hợp đồng của DR-P5, hoàn thiện qua hai ticket SPEC và một ticket CONCEPT trước khi khóa `DR-P5_LOCK.json` rev1. Không phụ thuộc vào P6 trước khi hoàn tất P5.

| Giai đoạn | Ticket | Output |
| --- | --- | --- |
| Planning | [PLAN-01](tickets/DR-P5-PLAN-01.md) | Plan, audit source, K-X nháp rev1, DAG và coverage |
| Design cơ chế | [SPEC-01](tickets/DR-P5-SPEC-01.md) → [SPEC-02](tickets/DR-P5-SPEC-02.md) → [SPEC-03](tickets/DR-P5-SPEC-03.md) | Thuật toán Tree 9 nấc, 22 mod, K-B legality (`bossEntry`) + probe đa seed; Schema profile rework, meta/Ascension, state machine 12 trạng thái, atomic save/retry/corrupt recovery + vector tĩnh; Công thức Lực chiến ẩn & cân bằng quy mô Quái/Boss late-game |
| Design hình/UI | [CONCEPT-01](tickets/DR-P5-CONCEPT-01.md) | Đối chiếu ≥3 game tương tự, mockup bố cục thực tế 320/390/844/1440 cho Tree 9 nấc, Preview mod (+0), Menu Unlock/Ascension, Summary và Corrupt Reset → user duyệt `DR-P5-UI-T01` |
| Lock P5 | Readiness audit → `DR-P5_LOCK.json` rev1 | Khóa K-X hoàn thiện và target `DR-P5-UI-T01`. Các ticket CODE/VERIFY chỉ chạy sau khi user duyệt khóa |
| Runtime | [CODE-01](tickets/DR-P5-CODE-01.md) → [CODE-02](tickets/DR-P5-CODE-02.md) → [CODE-03](tickets/DR-P5-CODE-03.md) → [CODE-04](tickets/DR-P5-CODE-04.md) | Generator tree/mod + cập nhật `bossEntry`; Profile/meta/state machine/persistence; UI DOM/CSS + i18n `vi/en`; Entry full-loop `?playtest=dungeon-p5` |
| Kiểm và bàn giao | [VERIFY-01](tickets/DR-P5-VERIFY-01.md) | Unit tests + full-loop 9-node trace, kiểm reload/storage-fail/corrupt/legacy-isolation, chụp actual 320/390/844/1440 đối chiếu `DR-P5-UI-T01` và checklist playtest |

## Coverage và điều kiện đạt

| Yêu cầu (P0 / Baseline) | Spec | Owner và bằng chứng cần có | Gap chặn lock |
| --- | --- | --- | --- |
| C06 · R03/R10: starter/offer eligibility, pending cố định, Boss đầu lấp phụ 2 | K-X §4–5 | SPEC-02 + CODE-02/04 + VERIFY-01. Giữ nguyên `offers`/`claimId` qua reload, không reroll. | Chưa chốt payload lưu `DungeonRewardState` và thứ tự ghi pending. |
| C07 · R04: 9 unlock/365 điểm, snapshot catalog, meta bank & điểm dư | K-X §4 | SPEC-02 + CODE-02/03 + VERIFY-01. Ledger từng Boss/final/`ceil`, unlock chỉ vào lượt sau, full catalog giữ điểm dư. | Chưa có vector tĩnh kiểm đủ 9 unlock và trường hợp mua giữa các lượt. |
| C08 · R04/R09: Ascension 0–4, điều kiện mở cấp, multiplier điểm/HP/damage | K-X §4 | SPEC-02 + CODE-02/04 + VERIFY-01. Tổng điểm 108/128/144/161/175, mở cấp kế khi thắng trọn tree ở cấp cao nhất hiện mở. | Chưa chốt điều kiện mở cấp khi thắng ở cấp thấp hơn cấp đã mở. |
| C09 · R05: 22 mods, roll/range theo chặng, cap count/value/lifetime, delta +0 | K-X §3 | SPEC-01 + CODE-01/03 + VERIFY-01. Probe nhiều seed xác nhận count `1..cap`, tỷ lệ `0.35/0.55/0.80/1.00`, nấc 1 có ≥1 buff, loại mod chắc chắn +0 và hiển thị `+0` khi đường đã chạm cap. | Chưa chốt thuật toán chọn/lọc mod và biểu diễn phân số chính xác. |
| C10 · R05/R08/R09: legal combinations & cửa né K-B khi mod Boss | K-X §3 | SPEC-01 + CODE-01 + VERIFY-01. Cấm `D04+D05+D12` cùng node, cap Boss D03/D04/D05/D12, mở rộng `bossEntry.ts` vượt `MODS_UNPROVEN`. | `bossEntry.ts` hiện chặn mọi `modifiers.length > 0` và `mapSeed !== 808`. |
| C16/C19 · R07–R10: refill sau Boss, simultaneous death không bank | K-X §5 | SPEC-02 + CODE-02/04 + VERIFY-01. Defeat cùng tick Boss chết không ghi `clearId`, không bank Boss đó, giữ meta Boss trước. | Chưa nối envelope K-E/K-B §3.4 vào transaction bền vững của K-X. |
| C17 · R08: Boss assignment 3 thường + final, không lặp 2 node kề | K-X §2 | SPEC-01 + CODE-01 + VERIFY-01. Mọi cạnh nối từ nấc `d` sang `d+1` (1..7→2..8) khác Boss thường; nấc 9 luôn `regent`. | Chưa chốt thuật toán gán Boss trên DAG khi một node có nhiều cha. |
| C22 · R10: Tree 9 nấc, full preview, nối không cụt, lock siblings khi confirm | K-X §2, §6 | SPEC-01 + CONCEPT-01 + CODE-01/03 + VERIFY-01. Preview không commit, confirm khóa siblings và áp mod cố định. | Chưa chốt cấu trúc DAG (số node/tầng, bậc vào/ra) và UI target. |
| C23 · R10: entry snapshot, pending, terminal, claim-once, storage fail, corrupt | K-X §5 | SPEC-02 + CODE-02 + VERIFY-01. Atomic write 1 payload, lỗi ghi giữ màn thử lại, corrupt giữ backup 1 lần + nút reset profile rework. | Chưa chốt schema v1, cơ chế backup corrupt và matrix reload từng trạng thái. |
| C24 · R10: fresh profile, settings defaults V1, không đụng save legacy | K-X §5 | SPEC-02 + CODE-02 + VERIFY-01. Key tách hẳn `cursebreak.save.v1`/`pending.v2`; defaults vi/auto-main on/80-45-80/mute off/shake off. | Chưa chốt tên key chính thức và bộ test bảo vệ save production. |
| C29 · R11: UI Tree/Unlock/Result theo target duyệt, không thêm 22 icon mod | K-X §6 | CONCEPT-01 + CODE-03 + VERIFY-01. Đối chiếu ≥3 game, mockup 320/390/844/1440, vi/en qua `t(key)`, touch ≥44 CSS px. | Đã đóng — `DR-P5-UI-T01` rev1 ACCEPTED (2026-11-28). |
| Yêu cầu người dùng 2026-11-28: Lực chiến ẩn & cân bằng Quái/Boss late-game | K-X (rev4) | SPEC-03 + CODE-01/02/04 + VERIFY-01. Tính `CombatPower` ẩn từ unlock/build/buffs, kéo HP/Damage quái & Boss có giảm chấn & trần cap khi vượt ngưỡng late-game; không phạt early-game, giữ nguyên cửa né K-B. | Chưa chốt công thức `CombatPower` và `AdaptivePowerScale` (`G-P5-05`). |

**Bước tiếp theo:** thực hiện `DR-P5-SPEC-03` (tính Lực chiến ẩn & cân bằng quy mô Quái/Boss late-game) khi người dùng gọi `/dungeon-planning next`.
