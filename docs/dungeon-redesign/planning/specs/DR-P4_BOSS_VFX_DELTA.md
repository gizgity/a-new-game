# DR-P4 · Đặc tả hệ VFX đòn Boss (P4-PT-02)

Revision: 1 · 2026-11-28 · **APPROVED FOR IMPLEMENTATION (user: “next, thiết kế vs neon, r dùng subagent hydrogen để code”)** · Issue `P4-PT-02`.  
Phạm vi: Lớp trình bày VFX cho **toàn bộ 4 Boss** (Chain Warden, Void Archer, Seal Binder, Abyss Regent). **Không đổi gameplay, hitbox, timing, balance hay kết quả mô phỏng.**

## 1. Kiến trúc (KISS & hot-path sạch)

1. **`src/game/dungeon/p4BossVfx.ts` (`BossVfxPresentation`, thuần TypeScript không phụ thuộc Phaser):**
   - Chạy `advance(tick, boss, batch)` đồng bộ với `DungeonP2View.advance`: phát hiện chuyển pha `windup → active`, deadline nổ từng strike, phóng đạn/mảnh, mắc đinh (`hollow`), kẹt (`stuck`), Void Blink (`blink`), chuyển pha Regent (`transform`), và va chạm/kết thúc đạn (`batch.endings` / `batch.hits`).
   - Giữ danh sách hiệu ứng có thời lượng ngắn (`maxEffects = 96`, hết hạn tự dọn), reset sạch khi `entry` hoặc `reset()`.
   - Tách logic hoàn toàn khỏi Phaser để test được bằng `node --test` (`tests/dungeon-boss-vfx.test.mjs`).
2. **`src/game/dungeon/p4BossVfxView.ts` (`DungeonBossVfxView`, Phaser Graphics tái dùng):**
   - Tái dùng đúng 2 đối tượng `Phaser.GameObjects.Graphics`: `ground` (depth `226`, ngay trên cue sàn `225`) cho sóng xung kích, vết nứt, vòng tụ lực, dấu dịch chuyển, tàn ảnh mặt sàn; và `air` (depth `298`, trên thân actor) cho cung chém, luồng tia năng lượng, cột sáng giáng xuống, tia lửa va chạm, mảnh void tinh thể và sóng nổ chuyển pha.
   - Không cấp phát sprite/GameObject mới trong vòng lặp `render`.
3. **Nối vào `p2View.ts` & `p2ThreatView.ts`:**
   - `DungeonP2View` sở hữu `BossVfxPresentation` + `DungeonBossVfxView`, gọi `advance` mỗi tick combat (và reset khi `frame.entry`), gọi `render(boss, tick, queries, camera)` mỗi frame (kể cả khi `live.frozen` để animation chuyển pha 1.400 ms chạy mượt!).
   - `DungeonP2ThreatView`: nâng cấp vẽ đạn `archer.volley` (mũi lông ngạnh ngà-đồng có đuôi sáng) và `regent.fan` / `regent.storm` (tinh thể thoi lõi trắng + viền tím + đuôi sao chổi) + giữ rõ windup progress.

## 2. Bảng màu & VFX chi tiết cho 4 Boss

Mọi đòn đều có đủ 3 pha: **Tụ lực (progress ring/glow) → Phát đòn (VFX đa lớp lõi trắng + màu bản sắc) → Dư chấn (vết nứt/tàn lửa mờ dần)**. Tách biệt hoàn toàn với màu Player mint (`#5ef2c0`).

| Boss & Palette | Đòn / Trạng thái | VFX cần dựng |
| --- | --- | --- |
| **Chain Warden**<br>Cam `#ff7b47`, lõi `#fff2d6`, thép `#b3d4e3` | `sweep` | Cung chém lưỡi liềm quét xoay dọc cung 150° (đuôi dải 2 lớp cam + lõi trắng) kèm tia lửa văng ở rìa. |
| | `slam` | Cột sáng giáng ngắn + 2 vòng sóng xung kích nở ra + 8 vết nứt hướng tâm mờ dần. |
| | `hook` | Lóe phóng ở tay + vệt sáng thép sau đầu móc + tia lửa va chạm khi dừng. |
| **Void Archer**<br>Đồng `#ffcf66`, tím `#a86bff`, ngà `#fff5dc` | `nail` | Cột sáng đồng giáng từ trên xuống tại tâm đinh + vòng xung kích mặt sàn + tia văng. |
| | `lunge` | Vệt lao mũi nhọn (spear streak) dọc thân khi lao + luồng gió hai bên; khi **mắc đinh**: bùng sáng đồng + 2 vòng rung đồng tâm quanh thân suốt cửa **hở chuông**. |
| | `wing` | 2 dải cung lông cánh tím-đồng chém quét theo cone + vệt gió bật lùi 2,5D. |
| | `volley` | Lóe bắn ở cánh + mũi lông ngạnh có đầu giáo ngà-đồng & đuôi sáng + lóe chạm tường/Player. |
| | `cord` | Dây rung sáng trắng-vàng kèm tia ma sát chạy dọc dây (cả dây nối 2 đinh) + lóe thu dây. |
| **Seal Binder**<br>Son `#ff3b4e`, hổ phách `#ff9f43`, ngà `#fff0d6` | `seal` | Cột ấn son dựng đứng + khung vuông xoay nở ra tại mỗi dấu nổ. |
| | `descend` | Vòng xoáy tím-son co tụ dưới bóng đuổi; khi Giáng: sóng chấn động + 8 vết nứt son; khi **kẹt**: vòng ấn rạn vàng-son nhấp nháy dưới mũi suốt 120 tick. |
| | `ring` | Lớp 1: vành lửa son-hổ phách dày bùng sáng giữ lõi tối an toàn; Lớp 2: đĩa xung kích lõi `3,5D` tỏa tia. |
| | `cross` | 4 lưỡi tia năng lượng son-trắng phóng dài dọc 4 nhánh + lóe giao điểm ở tâm. |
| | `burst` | Cột sáng son + vòng vỡ mảnh vuông khi từng ấn tích bị tiêu. |
| **Abyss Regent**<br>Tím `#b86bff`, chàm `#6b3fa0`, lõi `#f4e6ff`, vàng `#ffd97d` | `blink` | Vết rách không gian thu lại ở `from` + vòng triệu hồi tím-trắng nở ra ở `to` + dải bóng nối 2 điểm. |
| | `pierce` | Luồng giáo 3 lớp (viền tím, thân chàm, lõi trắng) bắn xuyên lane; vết nứt tím âm ỉ trước khi nổ bùng dư chấn `+24` tick. |
| | `fan` | Lóe quạt tím-vàng ở mỗi nhịp phóng; tinh thể thoi lõi trắng + đuôi sao chổi tím + vỡ tinh thể lúc chạm. |
| | `seals` | Vòng tụ năng lượng co vào tâm rồi bùng cột sáng vàng-tím tuần tự ở 3 đĩa. |
| | `slam` | Cột sáng chùy giáng + 10 vết nứt sàn ở lõi `3D`, tiếp nối vòng sóng xung kích tím sáng rực nở từ `3D → 5,5D`. |
| | `storm` | 6 tinh thể void xoay lơ lửng quanh vòng `3,5D` có tia khóa co sáng dần trước khi đồng loạt lao xé gió. |
| | `transform` | Đọc `elapsedMs / durationMs`: vòng tụ năng lượng (`0–0,4`) → sóng nổ toàn phòng + 12 mảnh mão văng tỏa (`0,4–0,85`) → hào quang tím Pha 2 (`0,85–1,0`). |

## 3. Điều kiện đạt kỹ thuật
- `npm run typecheck`, `npm run build` và toàn bộ unit test (gồm `tests/dungeon-boss-vfx.test.mjs`) PASS.
- Chạy mượt trong `DungeonP2View`, không lỗi JS/console, không làm đổi kết quả mô phỏng của bất kỳ Boss nào.
