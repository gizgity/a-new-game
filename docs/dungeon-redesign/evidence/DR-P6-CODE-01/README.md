# DR-P6-CODE-01 — Bằng chứng triển khai Adaptive Music Dungeon, Duck -3 dB & Volume/Mute Wiring

Ngày chạy: 2026-11-28 · Spec: [K-U rev4 §2](../../planning/specs/DR-P6_EXPERIENCE.md) · Lock: [DR-P6_LOCK.json rev1](../../planning/locks/DR-P6_LOCK.json) · Ticket: [DR-P6-CODE-01](../../planning/tickets/DR-P6-CODE-01.md) · Card A-H2: [DR-P6-CODE-01](../../../combat-v2/tasks/DR-P6-CODE-01.md).

## 1. Các module đã tạo / cập nhật
- [`src/game/dungeon/dungeonMusic.ts`](../../../../src/game/dungeon/dungeonMusic.ts): module thuần TS (không import Phaser/DOM) export `DungeonMusicScreen`, `DungeonMusicBossKind`, `DungeonMusicSnapshot`, `dungeonMusicState(snapshot)` (đúng bảng 11 mức K-U §2.2, không dùng `elapsed >= 60` hay `anomaly` 5 phút Arena), `DungeonMusicTracker` (hysteresis bất đối xứng K-U §2.3: nâng tầng & đổi family ngay, hạ tầng ngoài phòng Boss khi vắng mặt liên tục `>= 3.0s`, reset bộ đếm khi xuất hiện lại, `reset()`), `computeEffectiveMusicGain`, `computeEffectiveSfxGain`.
- [`src/game/AdaptiveMusic.ts`](../../../../src/game/AdaptiveMusic.ts): giữ nguyên `musicState()`, `duck()` one-shot `-8 dB` và hành vi Arena cũ; nối tiếp `overlayDuckBus: GainNode` sau `duckBus` (`bus -> duckBus -> overlayDuckBus -> output`) và thêm `setDucked(ducked: boolean)` ramp xuống `10 ** (-3 / 20)` trong `0.12s` / về `1` trong `0.18s`, dọn sạch trong `reset()` và `destroy()`.
- [`src/game/dungeon/p2Audio.ts`](../../../../src/game/dungeon/p2Audio.ts): thêm `setVolume(volume)` (clamp `[0, 1]`, áp `(muted ? 0 : volume) / voiceLimit` lên `sound.input.gain`) và `setMuted(muted)` (ngăn phát voice mới trong `flush()`, đặt `input.gain` về `0` và khôi phục `volume / voiceLimit` khi unmute); áp dụng giá trị lưu trước nếu gọi trước `open()`.
- [`src/game/dungeon/packAi.ts`](../../../../src/game/dungeon/packAi.ts): thêm `aggroSummary()` đọc từ `this.packs` và `this.brains` trả về `{ aggroCount, blueLeaderAggro, amberLeaderAggro }` không cấp phát mảng thừa.
- [`src/ui/DungeonExpeditionUi.ts`](../../../../src/ui/DungeonExpeditionUi.ts): thêm callback tùy chọn `onStartRun?: () => void` khi `startRun` thành công từ Menu hoặc Summary.
- [`src/playtest/dungeonExpeditionFixture.ts`](../../../../src/playtest/dungeonExpeditionFixture.ts): khởi tạo `AudioContext` + `AdaptiveMusic` an toàn ở user gesture đầu tiên, nối `DungeonMusicTracker` + `DungeonP2Audio` (`setVolume`, `setMuted`) theo `DungeonSettings`, duck `-3 dB` (`setDucked(true/false)`) giữ transport khi mở/đóng Draft (`phase === 'draft'`), freeze khi `paused`/`document.hidden`, giữ `frozen = false` qua hitstop, Regent transform freeze `1.4s` và `bossDeathHold` `1.15s`, reset khi `startRun` qua `onStartRun`.
- [`package.json`](../../../../package.json): thêm `src/game/dungeon/dungeonMusic.ts` và `src/game/dungeon/p2Audio.ts` vào danh sách `tsc` của script `test`.
- [`tests/dungeon-audio.test.mjs`](../../../../tests/dungeon-audio.test.mjs): unit tests phủ `U-01..U-08`, hysteresis `3.0s`, `overlayDuckBus` `setDucked`, `DungeonP2Audio` `setVolume`/`setMuted`, `DungeonPackAI.aggroSummary()`, và hồi quy `musicState()` Arena.

## 2. Kết quả kiểm tra kỹ thuật
- `npm run typecheck`: PASS (`0` lỗi).
- `npm run build`: PASS (`tsc --noEmit` + `vite build`, 157 modules).
- `node --test tests/*.test.mjs` (sau bước biên dịch `.test-build` của `npm test`): `522/522` PASS (`0` fail, `0` skipped), gồm toàn bộ các ca mới trong `tests/dungeon-audio.test.mjs` và toàn bộ `tests/adaptive-music.test.mjs`, `tests/dungeon-pack-ai.test.mjs`.
- Lưu ý môi trường: tương tự `DR-P5-CODE-01`, trên Windows Node `v25.2.1` phần cuối `npm test` (`node --test tests/`) báo `Cannot find module '...\tests'`, nên chạy kiểm chứng đầy đủ bằng `node --test tests/*.test.mjs`.

## 3. Phạm vi chưa kiểm / bàn giao kế tiếp
- Chưa dựng UI Settings/Tutorial (`DR-P6-CODE-02`) và chưa tối ưu crowd 80–120 quái (`DR-P6-CODE-03`).
- Trải nghiệm nghe thực tế trên trình duyệt/thiết bị thật giữ trạng thái `NOT CHECKED` cho tới `DR-P6-VERIFY-01` và User Playtest.
