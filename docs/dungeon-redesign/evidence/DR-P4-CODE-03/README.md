# DR-P4-CODE-03 — Hồ sơ triển khai Seal Binder (Ấn Truy)

2026-11-27 · Technical PASS trong phạm vi logic/admission · Visual/playtest: NOT APPLICABLE / NOT CHECKED · [Card A-H2](../../../combat-v2/tasks/DR-P4-CODE-03.md) · [K-B rev7 §2.6](../../planning/specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) · [vector SPEC-05](../../planning/evidence/DR-P4-SPEC-05/README.md#vector-cho-code).

## Thay đổi

- [binder.ts](../../../../src/game/dungeon/binder.ts) (mới): `DungeonBinder`, đăng ký profile `binder` qua registry CODE-01. Năm đòn: Ấn truy (dấu i chụp Player live ở S+14i, deadline S+30/44/58, pha 2 cue 28), Vành kép (vành [3D,5D·D05] active 6 từ C, lõi 3,5D active 6 từ C+30, mỗi lớp một hit group), Thập tự ấn (≤3 ấn tích mới nhất, C+10i, bỏ dần khi thiếu witness, tập rỗng → chữ thập qua P, vẫn thiếu → Kích ấn/Ấn truy + lý do), Giáng ấn (bóng đuổi 30 tick, khóa L ở S+30 và tái kiểm mỗi 6 tick đến S+60, quá hạn WAIT; deadline L+28, thân dời về L khi đặt được, ấn tích ≤0,6D → kẹt), Kích ấn (tập theo thứ tự tạo, C+12i, bỏ dần khi thiếu witness, ấn tích nổ thì bị tiêu). Ấn tích token-owned (`BossMarkers`), tối đa 4/5, gộp <1,5D, chỉ trên mặt sàn. Rotation pha 1 Ấn truy → Giáng ấn → Vành kép → Thập tự, chèn Kích ấn khi ≥3 ấn tích (không đếm rotation); pha 2 (HP ≤50% tại admission) hai cặp, đòn sau mở ngay sau đòn trước không hồi/gap; kẹt ×1,5 qua hook `defenseFor`. Tiếp viện qua `BossWaves`, chỉ nhận cue giữa các nhịp (cặp, Giáng ấn → kẹt/hồi → gap là một nhịp).
- [binderGeometry.ts](../../../../src/game/dungeon/binderGeometry.ts) (mới): clearance đến hợp vùng nguy hiểm, witness đi bộ/đứng yên (12 tick phản ứng, lề 0,25D, tám hướng, không xuyên thân), dải vị trí 2–6D có LOS, route tới pose.
- [hitGeometry.ts](../../../../src/game/dungeon/hitGeometry.ts) / [damageResolver.ts](../../../../src/game/dungeon/damageResolver.ts): thêm shape `ring` (annulus, hai biên) và `cross` (hai lane vuông góc, mỗi cánh clip tường riêng, một hit group nên giao điểm chỉ một contact); validate trong resolver.
- [bossProfile.ts](../../../../src/game/dungeon/bossProfile.ts): đăng ký factory `binder`, `BossSnapshot` thêm `binder?: BinderView`. Config `DUNGEON_BINDER` trong `dungeonEncounters.ts`.

## Kiểm

- `npm run typecheck`, `npm run build` PASS. `npm test` 454/454 PASS (446 cũ + 8 mới trong [dungeon-binder.test.mjs](../../../../tests/dungeon-binder.test.mjs); `dungeon-boss-profile` cập nhật binder đã đăng ký, chỉ Regent còn bị từ chối). Warden/Archer không đổi.
- Test mới qua admission thật (seed 808, mask engaged): B-01/B-02 (deadline 30/44/58, emission 0/1/2, tâm = vị trí Player ở S, S+14, S+28; Player đứng yên gộp còn 1 ấn tích, seq tăng), B-05 (Giáng ấn trúng ấn tích ≤0,6D → kẹt: hit 100 tại deadline, 150 trong cửa, 100 tại +120; ấn tích tiêu, không tạo mới; hồi 120 + gap 24), B-12/B-13 (3 ấn tích chèn Kích ấn, rotation không đếm, deadline C+12i, ấn tích nổ bị tiêu), B-14/B-15 (pha 2 chốt, cue 28, đòn sau mở đúng ở deadline cuối), B-16 (discard dọn ấn tích/kẹt/attack/queue), mốc 75%, và hình học annulus (2,9D/3D/5D/5,05D), cross (giao điểm, đầu cánh, clip tường), witness.

## Quyết định giải thích (spec chưa chốt hẳn)

- "Giáng ấn trượt tạo ấn tích": tạo ấn tích tại L mỗi khi không kẹt, không phụ thuộc Player có bị trúng (khớp §2.6 "không có thì tạo ấn tích tại L").
- Kẹt: B-05 ghi lượt mới sớm nhất +144, nên sau kẹt dùng recovery 120 + gap 24 (`stuckGap`); các đòn khác gap 18.
- Admission chung cho mọi đòn: Boss cách Player 2–6D có LOS; Vành kép chỉ dùng witness đứng ngoài 5D·D05 (không dùng nhánh B vào lõi), bảo thủ hơn probe.
- Ấn truy chỉ có witness cho dấu đầu tại P (dấu sau chụp ở vị trí tương lai); Thập tự/Kích ấn dùng một witness cho cả hợp vùng, lead = deadline đầu.

## Giới hạn / bàn giao

- Chưa có test riêng B-03 (dấu 2 ngoài LOS), B-04 (đủ 4 ấn tích), B-06/B-07/B-08 (L xa ấn tích, sát tường, WAIT S+60), B-09 (lõi 2,9D qua tick thật), B-10/B-11 (tập 5 ấn tích, bỏ dần), B-17 (D05 cap) — logic đã có, test từng ca chuyển CODE-06/VERIFY-01.
- Hit Player xét một lần mỗi tick tại vị trí cuối batch (resolver impact), không nội suy fraction.
- Snapshot cho CODE-05 ở `boss.binder` (attack/strikes, marks, stuck, phase2, pair, reason); trường Warden cũ để null nên chưa có cue Binder. Chưa nối route K-X/UI, chưa visual/playtest/device. Sprite Binder vẽ bằng code theo DD-0004 thuộc ART-02, không thuộc ticket này. `profileRevision` Binder = 1. Chưa commit.
