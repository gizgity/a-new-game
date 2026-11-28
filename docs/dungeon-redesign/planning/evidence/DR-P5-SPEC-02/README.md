# Bằng chứng Vector tĩnh — DR-P5-SPEC-02

Ngày lập: 2026-11-28 · Spec: [K-X rev3 §4–5](../../specs/DR-P5_EXPEDITION.md) · Ticket: [DR-P5-SPEC-02](../../tickets/DR-P5-SPEC-02.md)

## 1. Xác minh bảng điểm R04 & tổng Unlock (số nguyên chính xác)

Công thức `pointsFor(base, asc) = Math.floor((base * ASCENSION_POINT_PERCENT[asc] + 99) / 100)`:

| Cấp | Nấc 1 | Nấc 2 | Nấc 3 | Nấc 4 | Nấc 5 | Nấc 6 | Nấc 7 | Nấc 8 | Nấc 9 | Bonus thắng | Tổng | Khớp R04 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| A0 (100%) | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 15 | 20 | 25 | **108** | PASS |
| A1 (115%) | 4 | 5 | 6 | 7 | 10 | 12 | 14 | 18 | 23 | 29 | **128** | PASS |
| A2 (130%) | 4 | 6 | 7 | 8 | 11 | 13 | 16 | 20 | 26 | 33 | **144** | PASS |
| A3 (145%) | 5 | 6 | 8 | 9 | 12 | 15 | 18 | 22 | 29 | 37 | **161** | PASS |
| A4 (160%) | 5 | 7 | 8 | 10 | 13 | 16 | 20 | 24 | 32 | 40 | **175** | PASS |

Tổng giá 9 mục unlock: `45 (A3) + 60 (A4) + 35 (A6) + 45 (A8) + 45 (P1) + 25 (P2) + 45 (P3) + 40 (P5) + 25 (P6) = 365` (khớp R04).

## 2. Bộ 15 Vector kiểm chứng bàn giao cho `DR-P5-CODE-02` (`X-01..X-15`)

| ID | Tình huống / đầu vào | Kỳ vọng đầu ra & bất biến |
| --- | --- | --- |
| **X-01** | Khởi tạo profile mới trên storage rỗng | `schemaVersion=1`, `metaPoints=0`, `maxUnlockedAscension=0`, `unlocks=[]`, `activeRun=null`, settings mặc định đúng R10 (`vi`, `autoMain=true`, `80/45/80%`, `muted=false`, `reduceCameraShake=false`). |
| **X-02** | Storage đang có `cursebreak.save.v1` và `cursebreak.pending.v2` của arena production | Load, start run, bank, unlock, corrupt reset **tuyệt đối không đọc/ghi/thay đổi** 2 key production cũ (byte-identical trước/sau). |
| **X-03** | Bắt đầu hành trình A0, rồi reload ngay ở trạng thái `prep` | Khôi phục đúng `runId`, `expeditionSeed`, `tree`, `starter build`, `catalogSnapshot`; không roll lại cây hay starter. |
| **X-04** | Mở preview node `d1-1` (`confirmNode`), rồi reload trước khi bấm Xác nhận | Quay về `prep`, `selectedPath=[]`, siblings `d1-0`/`d1-2` chưa bị khóa. |
| **X-05** | Xác nhận `d1-1` → `inNode`, đánh dở map (có kill/mất HP/nhặt mid-draft), rồi reload | Khôi phục đúng `entrySnapshot` của `d1-1`: về đầu map, cùng `mapSeed`/`modifiers`/`build` lúc vào node, không giữ tiến độ giữa map. |
| **X-06** | Hạ Boss nấc 1 (`normal-clear`, `playerAlive=true`) | Bank `+3` điểm (A0), ghi `outcomeId` vào `bankedOutcomeIds`, tạo `pendingBossReward` cố định có `preferAux` cho ô phụ 2, xóa `entrySnapshot`, chuyển `postBossPending`. |
| **X-07** | Reload khi đang ở `postBossPending`, sau đó gửi lại cùng envelope `normal-clear` | Giữ nguyên `offers` và `claimId` cũ; `metaPoints` không cộng lần 2 (idempotent theo `bankedOutcomeIds`). |
| **X-08** | Claim thưởng Boss với `claimId` hợp lệ, rồi gửi lặp lệnh claim cùng `claimId` + `selectedId` | Lần 1 cập nhật `build`, chuyển `postBossTree`, xóa `pendingBossReward`. Lần 2 trả idempotent không lỗi, không nhân đôi item. Gửi `selectedId` khác với cùng `claimId` bị từ chối `already-claimed`. |
| **X-09** | Ở `postBossTree`, chủ động kết thúc (`abandon`) | Chuyển `abandoned` (terminal), giữ 100% `metaPoints` đã bank, reload vẫn ở màn Summary, không thể quay lại cây. Thử gọi `abandon` ở `postBossPending` bị từ chối. |
| **X-10** | Đấu Boss nấc 3, Player và Boss chết **cùng một tick** (`defeat`, `playerAlive=false`) | Chuyển `defeat` (terminal), **không** bank điểm nấc 3, không tạo pending reward, giữ nguyên điểm đã bank ở nấc 1–2; reload không undo defeat. |
| **X-11** | Thắng trọn 9 nấc ở A0 (`final-clear`, `depth=9`) | Nấc 9 bank `20 + 25 = 45` điểm (tổng lượt `108`), nâng `maxUnlockedAscension` từ `0 → 1`, `unlockedAscensionDelta = 1`, chuyển `finalVictory` (terminal). |
| **X-12** | Khi `maxUnlockedAscension = 2`, chơi và thắng trọn 9 nấc ở A1 | Tổng điểm lượt đạt `128`, nhưng `maxUnlockedAscension` giữ nguyên `2` (`unlockedAscensionDelta = null`). |
| **X-13** | Mua unlock `P2 (25)` khi có `26` điểm; sau đó mua `A3 (45)` khi chỉ còn `1` điểm; mua hết 9/9 mục rồi nhận thêm điểm Boss | Lần 1 thành công (`metaPoints=1`, `unlocks=['P2']`), chỉ xuất hiện ở hành trình sau. Lần 2 bị từ chối `insufficient-points`. Khi đủ 9/9 mục vẫn bank điểm dư bình thường. |
| **X-14** | Giả lập `storage.setItem` ném `QuotaExceededError` đúng lúc `normal-clear` | Profile đã commit trong bộ nhớ giữ nguyên trạng thái trước lỗi, trả `{ ok: false, reason: 'storage-write-failed' }`, UI giữ màn chờ retry; gọi `retryCommit()` khi storage hết lỗi thì ghi thành công đủ điểm + pending offers mà không mất thưởng. |
| **X-15** | Ghi chuỗi JSON hỏng vào `cursebreak.dungeon.profile.v1` rồi gọi `loadProfile` | Trả `{ status: 'corrupt', rawBackedUp: true }`, sao lưu nguyên văn chuỗi hỏng vào `cursebreak.dungeon.profile.corrupt.v1` đúng 1 lần, **không** tự xóa key chính. Gọi `resetCorruptProfile()` mới ghi profile sạch mặc định và giữ nguyên bản backup corrupt. |
