# DR-P2-SPEC-03 — Đường né và mốc tiếp viện Chain Warden

2026-11-22 · [S2 Slice rev3 §2](../../specs/DR-P2_SLICE.md#2-binding-một-chain-warden-trên-room-mask-k-w) · [R08](../../../REVIEW_V1.md#r08) · [Card A-H2](../../../../combat-v2/tasks/DR-P2-SPEC-03.md).

## Kiểm hình học bằng K-W và starter bằng K-A

Chạy `node docs/dungeon-redesign/planning/evidence/DR-P2-SPEC-03/check-geometry.mjs` với Node 25.2.1. Probe lấy room trực tiếp từ generator v3, đánh dấu cửa `engaged` trong `WorldQueries`, dùng sweep r16 cho Player, r32 cho đường đến pose của Boss và r14 cho slot. K-W cung cấp mask, LOS, wall fraction và path. `impactContains` của K-A kiểm vùng quạt/đĩa, `rayCircleFraction` kiểm contact đầu móc. Phần chọn pose, vùng an toàn và slot là phép kiểm đặc tả. Không có trận P2 chạy trong probe.

| Nhóm | Input | Kết quả |
| --- | --- | --- |
| Seed chơi thật | `808/42`, `dr-world-808-g3`, nấc 1/A0, modifier rỗng `geometry-isolation-c00`. K-W rev2, K-A rev1. | World digest `ef7949077dfb72700e2f1f2bd462401d49700a17814742c506bf4530ca6b0a1b` khớp P1. K-A roll A1, A5, ô phụ 2 trống và P9 trên Chính. Kịch bản chơi cần giành draft bằng combat. [Probe mid/Boss qua API](../DR-P2-SPEC-02.md). |
| Tám hướng phòng | Transform 0–7 dùng world seed `17, 808, 13, 9, 24, 6, 1, 4`. Mỗi phòng: chính diện, sát gate, hai hốc biên, túi cuối, hai góc trong; ba đòn, bán kính gốc và cận +15%. | **336 tuyến né** có sweep r16 hợp lệ, tránh thân Warden, đến điểm an toàn trước commit. Mỗi phòng có 40 cụm/200 slot nối được từ cửa và có một cụm phù hợp trong từng vị trí mẫu với Boss tại neo. Cả tám mask chặn sweep/LOS hai chiều ở cửa khóa. |
| Modifier hợp lệ tại nấc 1 | Seed 808/42, `p2-warden-d05-035`, D05 `numerator: 7, denominator: 2` điểm %. | World digest `40f3783dc7d84ac393a1ee7e0eebb4370ae3bd0a200042bc5869f0851f3d0deb`. 21 tuyến né dùng bán kính quét 4,14D và nện 2,5875D, Móc giữ lane gốc. +15% trong hàng trên là stress hình học, ngoài roll D05 hợp lệ ở nấc 1. |
| Build đối chứng | Fixture chẩn đoán A1+A5 và A2+A7. | Pin bộ hoàn chỉnh tại entry P2 chẩn đoán sau lock, ghi `injected`, chơi riêng kiểm quét ở góc, phản công tầm xa và Ward. Lượt xuyên tuyến roll bằng catalog khởi đầu. |

### Sơ đồ và một số vector trên seed 808

`u` hướng vào phòng, `v` hướng từ đầu thứ nhất sang đầu thứ hai của gate, tọa độ tính theo D từ tâm gate. Các đường bên dưới là quan hệ vị trí/góc dùng để kiểm geometry.

```text
                     Hốc trên (u=9, v=-14,43)
  Góc gần (1,54,-10,43)                          Góc xa (21,43,10,43)
ngoài | cửa | Player entry (1,0) → (6,0) → neo Warden (9,0)   → túi cuối
                ↑ v dương về phía hốc dưới (8,13,43)

Càn quét      O(tâm Boss) ▷ P₀     lối né cắt qua cạnh quạt hoặc mép bán kính
Nện xích      O → P₀ ◎             điểm P₀ đứng yên, đi ra ngoài đĩa
Phóng móc     O ═════ P₀ ═╡        đầu móc di chuyển, đi ngang khỏi biên
```

Hướng dưới đây là world `E=+X, S=+Y`. Mỗi điểm đích cách hình ít nhất 0,25D. Sau 12 tick phản ứng, Player đi bộ 260 px/s, hoàn thành trước commit tối thiểu một tick. Boss pose được tính từ neo và mask thật cho từng đòn, runner in tọa độ tuyệt đối và có thể đối chiếu với bước `approach` trong CODE-06.

| Player lúc cue | Càn quét | Nện xích | Phóng móc | Cụm adds mẫu |
| --- | --- | --- | --- | --- |
| Chính diện `(6,0)` | N 1,5D | E 3D | E 1,5D | `(12,0)` |
| Sát cửa `(.54,−2.43)` | W 1,5D | SW 3D | W 1,5D | `(6,−4)` |
| Hốc trên `(9,−14.43)` | S 1,5D | S 3D | S 1,5D | `(8,−9)` |
| Góc gần `(1.54,−10.43)` | S 3,5D | S 3D | S 2D | `(7,−9)` |
| Góc xa `(21.43,10.43)` | E 3,5D | E 3D | E 2D | `(16,9)` |

- Đầu móc từ `(4,0)` ngắm thẳng ra cửa, centerline được cắt còn **3,5996875D**, dừng ở bước bay thứ **36**. Player thử ở `(2,0.89)` cho contact fraction **0,2666013** của đoạn đầy đủ 7D, trước wall fraction **0,5142411**. Tại `(2,0.91)` trượt. Tường thắng khi fraction bằng nhau là kết quả cần kiểm trong batch P2. Không nhân rộng cue/đạn ở giao điểm hoặc cho bắn ra ngoài cửa.
- Cụm `(12,0)` hợp lệ từ Player `(6,0)`. Khi Player chạy vào tâm cụm trước deadline, kiểm lại ≥4D trả false. Với cùng trạng thái Boss ở neo, cụm dự phòng từ vị trí mới là `(8,−4)`, phải phát cue mới. Probe kiểm điều kiện không gian, scheduler sau đây là vector expected.

## W01–W05 · Timing và trace expected để CODE-06 đối chiếu

Các số là tick **đang chơi** với đầu vào cưỡng bức để tái lập từng biên. Dùng fixture tách khỏi run chuẩn. Giữ Player và Boss ở pose admissible khi tới lượt, cho Móc bay hết range trong ví dụ queue. Lượt có va chạm sớm phải tính lại gap từ lúc móc thực sự dừng.

| Ca | Input | Kết quả dự kiến |
| --- | --- | --- |
| W01 · Đòn vùng | Tại tick 100 nhận Càn quét, thử đứng trong và ngoài cue gốc. Lặp riêng với Nện, rời tâm P₀ sang đích hoặc quay lại lúc vẫn active. | Quét commit 142, active 142–150, recovery bắt đầu 151, kết thúc 187, đòn kế sớm nhất 211. Nện commit 154, active 154–161, recovery 162–203, đòn kế sớm nhất 228. Tâm ngoài hình/LOS trượt, tâm cắt vào active chạm một lần, kể cả đứng lại nhiều tick. Dash tại contact tiêu cơ hội hit của đòn. Windup tick 121 của quét xuất pose fraction 21/42. |
| W02 · Flight | Hook windup tick 100, thử lane mở, rồi hướng cửa theo probe. Dùng cùng aim đã chụp, Player đổi hướng sau cue. | Commit 151, từ 152 bước 0,1D/tick. Lane mở hết tại 221, recovery đến 263, đòn kế sớm nhất 287. Hướng cửa dừng tại 187 ở fraction khoảng 0,996875 của bước 36, recovery đến 229. Wall tie thắng, contact đúng cuối range trên lane mở vẫn được xét. Không xoay đạn theo Player. |
| W03 · Một burst, đầy cap và retry | HP Warden 2.000/2.400 trước batch 300, nhận 1.580; quét đã bắt đầu 280. Player còn sống, charge20. | Cuối batch 300 HP420, enqueue **[75,50,25]** đúng một lần, không phát cue trong đòn đang chạy. Quét active từ 322 đến trước 331, recovery đến 367, gap đến 391. Cue 391→427, **5 adds** xuất hiện, queue `[50,25]`. Giữ một add sống đến cuối 741. Nện bắt đầu 428, Móc 556, tới 743 mới đủ recovery/gap và 5 chỗ trống. Ở 743 cue mốc 50 nhưng Player bước vào pad ở 779. Spawn 0, queue vẫn `[50,25]`, `lastSpawnTick=427`. Quét kế 780, cue lại 891 ở cụm mới, spawn tick **927**, queue `[25]`. Nếu dọn wave 2 trước 1243, Nện 928 và Móc 1056 kết thúc cả gap ở 1243, cue→spawn **1279**. Khoảng cách spawn 500 và 352 tick, đều ≥240. |
| W03b · Còn một add | Giữ một add alive qua tick 743, giết ở 750. | Tại 743 thiếu 5 chỗ, không cue, giữ queue `[50,25]` và `lastSpawnTick=427`. Quét tiếp theo bắt đầu 743. Sau active, recovery và gap, có thể cue 854 và spawn 890 nếu pad vẫn hợp lệ. |
| W04 · Pause, kill ledger và terminal | Pause trong cue W03 sau 400, resume, nạp lại cùng batch 300. Cue quét kế ở 1280. Ở tick 1322 Player hạ một add và Boss ở fraction 1 trong cùng batch quét commit. | Pause giữ deadline 427 và phần tiến độ 9/36 đến tick chơi kế. Replay không thêm mốc. Hai wave trước phát 40 charge nếu tự giết đủ 10 add. Ở nhánh Player sống, kill add hợp lệ cùng batch thêm 4, charge staging 64 trước refill. Boss kill và dọn bốn add sống đóng góp 0, hai thanh giữ nguyên. Nếu quét giết Player cùng batch thì defeat, vẫn có trace hai phía, dọn queue/nguồn và giữ nguyên tài nguyên đã công bố trước tick. Không clear hoặc roll thưởng. |
| W05 · Commit và checkpoint | Boss chết ở fraction `<1` trong tick đến hạn của một đòn chưa phát, lặp với đòn đã commit và hit cuối bước. Sau clear hợp lệ ở nhánh sống, làm lỗi checkpoint một lần. | Đòn chưa commit bị hủy, emission đã commit còn trong batch. Nhánh Boss chết và Player sống trả một `clearId`, Boss reward staged một lần. Lỗi giữ gate `engaged` và charge/HP trước refill; retry cùng token/pending/clearId mới công bố `postBoss` và refill. Reset làm stale token và dọn mọi projectile/cue cũ. [Vector settlement](../DR-P2-SPEC-02.md). |

Trace tối thiểu cho CODE-06 và K-B của P4 gồm `identity, profileRevision, token, entryTick, maskVersion`, `attackId` với deadlines/origin/aim/fraction và lý do kết thúc, `hpBefore/hpAfter`, `waveId/padId/cueTick/spawnTick/livingAdds/queue`, `outcome/clearId` và checkpoint result. K-E sở hữu ledger/terminal trong hai nhánh sống/chết. Cảnh đông quái, cue chồng VFX, pad khi mọi actor đang di chuyển, control thật và performance còn phải kiểm ở runtime.
