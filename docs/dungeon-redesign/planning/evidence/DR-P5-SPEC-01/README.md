# Bằng chứng Probe tĩnh — DR-P5-SPEC-01

Ngày chạy: 2026-11-28 · Spec: [K-X rev2 §2–3](../../specs/DR-P5_EXPEDITION.md) · Ticket: [DR-P5-SPEC-01](../../tickets/DR-P5-SPEC-01.md)

## 1. Kết quả Probe 1.000 seed (Ascension 0–4)

Chạy mô phỏng thuật toán sinh cây 9 nấc và roll 22 modifier theo đúng K-X rev2 §2–3 trên **1.000 seed** (200 seed/Ascension cho `A0..A4`, `seed = asc * 10000 + i * 137 + 808`):

| Chỉ số kiểm tra | Kết quả | Kỳ vọng | Trạng thái |
| --- | --- | --- | --- |
| Tổng số cây (`totalTrees`) | `1.000` | `1.000` | PASS |
| Tổng số node (`totalNodes`) / TB mỗi cây | `21.512` (`21,51` node/cây) | 15–25 | PASS |
| Tổng số cạnh (`totalEdges`) | `26.768` | Liên thông | PASS |
| Tổng số modifier sinh ra (`totalMods`) | `38.114` (`1,77` mod/node) | 1..4 theo chặng | PASS |
| Node cụt đường (`deadEnds`) | `0` | `0` | PASS |
| Node cô lập (`orphans`) | `0` | `0` | PASS |
| Cạnh cắt chéo (`crossingEdges`) | `0` | `0` | PASS |
| Bậc vào lớn nhất tầng 2..8 (`maxInDegNormal`) | `2` | `≤ 2` | PASS |
| Cạnh kề lặp Boss thường (`adjacentBossRepeats`) | `0` | `0` | PASS |
| Node tầng 9 sai Boss (`badFinalBoss`) | `0` | `0` | PASS |
| Mod không qua `validModifiers` (`invalidModCount`) | `0` | `0` | PASS |
| Cây thiếu buff ở nấc 1 (`depth1NoBuff`) | `0` | `0` | PASS |
| Node chứa đồng thời `D04+D05+D12` (`forbiddenTriples`) | `0` | `0` | PASS |
| Số lần lọc chủ động mod chắc chắn `+0` (`totalFilteredZero`) | `109` | `> 0` (có tác dụng thật) | PASS |
| Số lần chặn chủ động bộ ba `D04+D05+D12` (`totalTripleAvoided`) | `31` | `> 0` (có tác dụng thật) | PASS |
| Số ca preview `+0` do đường đi chạm cap (`cappedOutPreviewExamples`) | `27` | `> 0` (không reroll) | PASS |

### Ghi nhận sửa lỗi thiết kế trong quá trình probe
- Ở lần chạy probe đầu tiên (250 seed), khi hai tầng kề nhau đều có 3 node (`3 → 3`), cặp `(0,1)` có thể nối `0 → 1` và cặp `(1,2)` đồng thời nối `2 → 1`, làm `nxt[1]` đạt `inDegree = 3`. Nếu 3 cha có đủ 3 Boss khác nhau, bài toán gán 3 Boss sẽ không còn ứng viên.
- Đã thêm điều kiện khóa `inDegree(nxt[i]) < 2` trước khi cho phép cạnh chéo `i+1 → i` vào K-X rev2 §2.1. Chạy lại trên 1.000 seed xác nhận `maxInDegNormal = 2` và `0` lỗi gán Boss.

## 2. Worked examples kiểm chứng logic

1. **Biểu diễn phân số & làm tròn hiển thị:**
   - `B01` (range `[5, 15]`) ở nấc 1 (`scale = 35`), roll `raw = 5` → `num = 175`, `gcd(175, 100) = 25` → `{ id: 'B01', depth: 1, numerator: 7, denominator: 4 }` (`1,75%`). Kiểm `validModifiers`: `7n * 100n = 700n >= 5n * 4n * 35n = 700n` (PASS). Hiển thị UI: `1,8%` (làm tròn 1 chữ số thập phân).
   - `D04` (integer) ở nấc 3: `{ id: 'D04', depth: 3, numerator: 1, denominator: 1 }`. Ở nấc 1–2 bị chặn do `minDepth = 3`.
2. **Lọc mod `+0` trên mọi đường vs Preview delta `+0`:**
   - Nếu mọi đường từ tầng 1 tới cha của node `v` đều đã cộng đủ `D04 = 2` (cap 2), `minIncoming(v, 'D04') = 2 >= 2` → `D04` bị loại ngay khi sinh node `v`.
   - Nếu đường A đã cộng `D04 = 2` nhưng đường B chỉ có `D04 = 1`, thì `minIncoming(v, 'D04') = 1 < 2` → `D04` vẫn được phép xuất hiện ở `v`. Khi người chơi đi theo đường A và xem trước `v`, `beforeCapped = 2`, `afterCapped = 2`, `effectiveDelta = 0` → preview hiển thị `+0` (`cappedOut: true`), không reroll.
3. **Hợp đồng `checkBossEntry` v2 (K-X → K-B):**
   - `generatorVersion: 3`, `mapSeed: 123456`, `depth: 5`, `profile: 'archer'`, `previousProfile: 'warden'`, `modifiers: [D04@3, D05@4, D12@5]` → `LEGAL` (ba mod ở 3 node khác nhau, đúng K-B §4.1).
   - Cùng payload nhưng `D04@5, D05@5, D12@5` (cùng `depth = 5`) → `REJECTED ('INVALID_MODS')`.
   - `generatorVersion: 2` → `UNVERIFIED ('DATUM')`.

## 3. Giới hạn
- Đây là bằng chứng tĩnh (design-only probe). Triển khai TypeScript, unit test tích hợp với `roster.ts`/`bossEntry.ts` thuộc `DR-P5-CODE-01` sau khi khóa `DR-P5_LOCK.json` rev1.
