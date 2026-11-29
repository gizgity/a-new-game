# DR-P6-UI-T01 rev1 · Concept & Mockup UI Settings, Pause, Tutorial & Sửa Badge 320px

**Trạng thái:** `AWAITING USER VISUAL APPROVAL` (chưa duyệt, chưa sửa code/CSS production).  
**Ngày tạo:** 2026-11-28 · **Ticket:** [DR-P6-CONCEPT-01](../../../tickets/DR-P6-CONCEPT-01.md) · **Card A-H2:** [DR-P6-CONCEPT-01](../../../../../combat-v2/tasks/DR-P6-CONCEPT-01.md) · **Spec nguồn:** [K-U rev2 §2–4](../../../specs/DR-P6_EXPERIENCE.md).

Mở bản tương tác cục bộ để bấm chuyển qua cả 4 màn hình (`settings`, `pause`, `tutorial`, `tree320`), các nhóm hướng dẫn `1–3`, `Menu/Pause` context và đổi `VI / EN` / `Thang xám`: **[mockup.html](mockup.html)**.

---

## 1. Bộ ảnh Mockup đa viewport (`320 / 390 / 844 / 768×1024 / 1440`, `vi`/`en` & Thang xám)

Tất cả **11 ảnh PNG** được chụp bằng Chrome headless (`--remote-debugging-pipe` + `Emulation.setDeviceMetricsOverride`) trực tiếp từ [mockup.html](mockup.html), đồng bộ hệ màu Fractured Geometry đã duyệt ở `DR-P5-UI-T01` ([dungeonP5.css](../../../../../../src/ui/dungeonP5.css)) và HUD combat ([dungeonP3.css](../../../../../../src/ui/dungeonP3.css)).

### 1.1 Settings Panel (Menu & Pause — đủ 8 điều khiển R10)

| `320×568` (VI) | `390×844` (VI) | `844×390` (Ngang VI) | `1440×1000` (EN) | `390×844` (Thang xám · Pause ctx) |
| --- | --- | --- | --- | --- |
| ![Settings 320 VI](settings-320-vi.png) | ![Settings 390 VI](settings-390-vi.png) | ![Settings 844 VI](settings-844-vi.png) | ![Settings 1440 EN](settings-1440-en.png) | ![Grayscale 390](grayscale-390.png) |

- Đủ **8 điều khiển R10** với tác động tức thì: **(1)** Ngôn ngữ (`Tiếng Việt`/`English`), **(2)** Tự đánh kỹ năng chính (`Bật`/`Tắt`), **(3)** Âm lượng tổng (`80%`), **(4)** Nhạc nền (`45%`), **(5)** Hiệu ứng SFX (`80%`), **(6)** Tắt toàn bộ âm thanh (`Tắt`), **(7)** Giảm rung camera (`Tắt`), **(8)** Xem lại hướng dẫn (`Replay tutorial`), kèm nút đóng `✕` và nút `Quay lại` (`≥ 44×44 CSS px`).
- Thanh trượt âm lượng đi kèm cặp nút bước `−` / `+` kích thước `44×44 CSS px` để bảo đảm thao tác chính xác trên màn hình nhỏ `320 px` lẫn desktop.
- Ở mobile ngang `844×390`, 8 điều khiển tự xếp sang lưới 2 cột để giảm chiều cao bảng chọn.

### 1.2 Pause Overlay & Tutorial 3-nhóm Hint Banner

| Pause Overlay (`390×844` VI · Blur-pause) | Tutorial (`390×844` VI · Touch) | Tutorial (`844×390` VI · Touch ngang) | Tutorial (`768×1024` VI · Tablet) | Tutorial (`1440×1000` VI · Desktop) |
| --- | --- | --- | --- | --- |
| ![Pause 390 VI](pause-390-vi.png) | ![Tutorial 390 VI](tutorial-390-vi.png) | ![Tutorial 844 VI](tutorial-844-vi.png) | ![Tutorial 768 VI](tutorial-768-vi.png) | ![Tutorial 1440 VI](tutorial-1440-vi.png) |

- **Pause Overlay (`pause-390-vi.png`):** nền tối chặn pointer (`data-input-block`) chống bấm xuyên xuống canvas combat; hiển thị rõ ngữ cảnh trận (`Nấc 04 / 09`, `Chain Warden`, `Ascension 1 · 48% cửa Boss`), banner lý do khi tự dừng do mất focus (`Đã tự tạm dừng khi rời cửa sổ. Nhấn Tiếp tục để chơi tiếp.`), nút chính `Tiếp tục` (fresh-press), `Cài đặt`, `Kỹ năng & Trang bị`, `Bản đồ`, và `Rời về Menu` kèm ghi chú `Tiến độ giữa bản đồ hiện tại sẽ không được giữ.`.
- **Tutorial Hint Banner (`tutorial-*.png`):** đặt gọn ở **lane trên** ngay dưới HUD đầu màn (`top: 112px` ở portrait hẹp; `top: 64px` thu gọn ở landscape `844×390`; `top: 66px` ở tablet `768×1024` & desktop `1440×1000`), hiển thị thanh tiến độ `1/3 · 2/3 · 3/3` phân biệt cả bằng hình khối lẫn màu sắc, nút `Bỏ qua / Skip` (`70.6 × 44 CSS px`), nội dung tách theo ngữ cảnh `touch` (`390/844/768`) và `desktop` (`1440`). Player ở trung tâm, cue telegraph và 4 góc HUD/cụm nút hoàn toàn thông thoáng.

### 1.3 Sửa tồn đọng P5: Badge `MỞ` trên hàng 3 node ở `320 px`

| Trước (`DR-P5-VERIFY-01`) | Sau sửa (`tree-320-fix.png` · `320×568`) |
| --- | --- |
| Badge `MỞ` ở `top: -7px` chạm sát chữ đầu dòng `Chain` / `Void` / `Seal` trên hàng D1 ([bằng chứng P5](../../../../evidence/DR-P5-VERIFY-01/p5-tree-preview-320.png)) | ![Tree 320 Fix](tree-320-fix.png) |

- Tăng khoảng đệm đỉnh node (`.p5-tree-node` `padding-top: 14px; min-height: 58px`) và nâng badge (`.p5-n-state` `top: -8px`). Kết quả đo thực tế trên Chrome headless cho khoảng hở rõ **`8.1 px`** giữa đáy badge `MỞ` và đỉnh chữ `Chain Warden` / `Void Archer` / `Seal Binder` tại chiều rộng `320 px` (`CUỐI` ở D9 cách `15.0 px`).

---

## 2. Nghiên cứu 3 game tương tự (theo AGENTS.md)

| Game & nguồn tham khảo | Điều quan sát được | Điểm vận dụng cho CURSEBREAK | Giới hạn áp dụng |
| --- | --- | --- | --- |
| **Hades / Hades II** (Supergiant Games — PC & bản iOS 2024). Nguồn: [Supergiant Hades iOS](https://www.supergiantgames.com/blog/hades-netflix-games-ios-now-available/), [Hades Wiki — Options](https://hades.fandom.com/wiki/Options). | Settings cho phép mở ngay từ Title Menu lẫn giữa trận trong Pause; tách thanh trượt âm lượng *Master / Music / SFX*, có toggle *Screen Shake* và chuyển ngôn ngữ trực tiếp mà không phải thoát run. | Dùng chung một Settings Panel 8 điều khiển R10 cho cả Menu và Pause, cập nhật tức thì xuống `AdaptiveMusic`, `DungeonP2Audio`, `i18n` và `reduceCameraShake`, giữ nút đóng `≥ 44×44 CSS px`. | Không mang bảng keybinding tùy biến hàng chục nút hay chế độ *God Mode* của Hades vào CURSEBREAK để giữ luật điều khiển cố định và công bằng giữa mobile–desktop. |
| **Vampire Survivors** (poncle — PC, Android & iOS). Nguồn: [Vampire Survivors Wiki — Options](https://vampire-survivors.fandom.com/wiki/Options). | Trên mobile portrait/landscape lẫn desktop, game tự dừng khi mất focus / chuyển app (`visibilitychange` / `blur`), giữ trạng thái Pause chờ người chơi bấm xác nhận thay vì tự chạy tiếp ngay khi quay lại tab; có nút tắt rung màn hình và tách riêng Music/SFX. | Áp dụng quy tắc `window.blur` / `document.hidden` tự chuyển sang Pause Overlay, ghi rõ dòng nhắc mất focus, chỉ cho phép resume khi bấm nút `Tiếp tục` (fresh-press) và chặn click-through toàn bộ nền. | Không auto-clear hay giữ phần thưởng kill giữa map nếu người chơi chọn rời trận sớm; tuân thủ luật K-X (`Tiến độ giữa bản đồ hiện tại sẽ không được giữ.`). |
| **Brotato** (Blobfish — PC & Mobile). Nguồn: [Brotato Wiki — Options](https://brotato.wiki.gg/wiki/Options). | Khi giới thiệu thao tác mới không chặn nhịp hành động bằng hộp thoại khóa giữa màn hình hay tách phòng tập riêng; gợi ý đặt ở dải mép trên tránh cụm joystick/nút góc dưới và vùng nhân vật trung tâm, phân biệt gợi ý cảm ứng vs bàn phím. | Thiết kế Tutorial Hint Banner 3 nhóm đặt gọn tại lane trên dưới top-HUD, hiển thị tiến độ `1/3 · 2/3 · 3/3` + nút `Bỏ qua / Skip` `≥ 44×44 px`, chừa hoàn toàn vùng trung tâm Player, cue telegraph và 4 góc HUD. | Không dùng hệ thống pop-up từ điển chỉ số hay spawn đợt quái giả để dạy cơ chế; tuân thủ tuyệt đối R10/C26 tại vùng an toàn `6D` đầu node 1. |

---

## 3. Kiểm tra bố cục đa viewport & tiêu chuẩn `≥ 44×44 CSS px`

Đo DOM tự động qua Chrome headless (`clientWidth`, `scrollWidth`, bounding box mọi `button` và `input[type="range"]`, kiểm tra giao cắt với Player/CUE/HUD trên `tutorial`, kiểm tra khoảng hở badge `MỞ` trên `tree320`):

| Ảnh chụp | Viewport | Ngôn ngữ / Chế độ | `overflowX` | Kích thước chạm nhỏ nhất (`minW × minH`) | Không che Player / HUD / CUE |
| --- | --- | --- | --- | --- | --- |
| [settings-320-vi.png](settings-320-vi.png) | `320×568` (full `900`) | `vi` · Màu | `false` (`320 / 320`) | `44 × 44 px` (`17` controls) | N/A (Modal Settings) |
| [settings-390-vi.png](settings-390-vi.png) | `390×844` | `vi` · Màu | `false` (`390 / 390`) | `44 × 44 px` (`17` controls) | N/A (Modal Settings) |
| [settings-844-vi.png](settings-844-vi.png) | `844×390` (full `437`) | `vi` · Màu | `false` (`844 / 844`) | `44 × 44 px` (`17` controls) | N/A (Modal Settings) |
| [settings-1440-en.png](settings-1440-en.png) | `1440×1000` | `en` · Màu | `false` (`1440 / 1440`) | `44 × 44 px` (`17` controls) | N/A (Modal Settings) |
| [pause-390-vi.png](pause-390-vi.png) | `390×844` | `vi` · Blur-pause | `false` (`390 / 390`) | `168 × 44 px` (`5` controls) | N/A (Pause Overlay chặn nền) |
| [tutorial-390-vi.png](tutorial-390-vi.png) | `390×844` | `vi` · Touch | `false` (`390 / 390`) | `70.6 × 44 px` (`Skip`) | **PASS** (`0` giao cắt HUD/Player/CUE) |
| [tutorial-844-vi.png](tutorial-844-vi.png) | `844×390` | `vi` · Touch ngang | `false` (`844 / 844`) | `70.6 × 44 px` (`Skip`) | **PASS** (`0` giao cắt HUD/Player/CUE) |
| [tutorial-768-vi.png](tutorial-768-vi.png) | `768×1024` | `vi` · Tablet Touch | `false` (`768 / 768`) | `70.6 × 44 px` (`Skip`) | **PASS** (`0` giao cắt HUD/Player/CUE) |
| [tutorial-1440-vi.png](tutorial-1440-vi.png) | `1440×1000` | `vi` · Desktop | `false` (`1440 / 1440`) | `70.6 × 44 px` (`Skip`) | **PASS** (`0` giao cắt HUD/Player/CUE) |
| [grayscale-390.png](grayscale-390.png) | `390×844` (full `883`) | `vi` · Thang xám (`gray=1`) | `false` (`390 / 390`) | `44 × 44 px` (`17` controls) | N/A (Kiểm tương phản Bật/Tắt/Slider) |
| [tree-320-fix.png](tree-320-fix.png) | `320×568` (full `1172`) | `vi` · Sửa badge `MỞ` | `false` (`320 / 320`) | `72.9 × 44 px` (`25` controls) | **PASS** (hở badge `MỞ` = `8.1 px`) |

---

## 4. Tóm tắt bối cảnh Audio Mix K-U §2 (kèm hồ sơ duyệt)

Để người dùng nắm đủ ngữ cảnh trải nghiệm khi duyệt target `DR-P6-UI-T01` (nơi 8 điều khiển Settings sẽ gắn trực tiếp):

- **Giữ nguyên 7 bản nhạc sẵn có** trong `public/assets/music/` (`arena-base`, `tension`, `anomaly`, `boss-core`, `enraged`, `victory`, `defeat`), điều khiển qua hàm thuần `dungeonMusicState(snapshot)` theo `killProgress`, `aggroCount`, thủ lĩnh `blue`/`amber` và pha Boss (`warden`/`archer`/`binder` ≤ 35% HP, `regent` pha 2 sau transform freeze `1,4 s`); giữ hysteresis hạ tầng **`3,0 s`** tránh giật tầng nhạc ngoài phòng Boss.
- **Mix theo `DungeonSettings`:** `effectiveMusicGain = muted ? 0 : masterVolume * musicVolume`, `effectiveSfxGain = muted ? 0 : masterVolume * sfxVolume`. Mặc định R10: `80%` / `45%` / `80%`, `muted = false`, `reduceCameraShake = false`.
- **Duck `-3 dB` khi mở Draft / Build giữa trận:** giữ nguyên transport nhạc (`frozen = false`) và hạ gain thêm `-3 dB` (`~0.708`, ramp `120 ms` vào / `180 ms` ra). Khi **Pause / `window.blur` / ẩn tab**, đóng băng transport nhạc sạch và gọi `p2Audio.silence()`.

---

## 5. Phạm vi trình duyệt và giới hạn

- **Cần người dùng duyệt (`DR-P6-UI-T01` rev1):** bố cục và thứ bậc thông tin cho Settings Panel (Menu & Pause), Pause Overlay (kèm notice blur-pause), Tutorial Hint Banner 3 nhóm + Skip (touch & desktop) và bản sửa khoảng hở badge `MỞ` tại `320 px`.
- **Giới hạn:** đây là bộ mockup HTML/CSS độc lập chụp trên Chrome headless; chưa sửa code runtime `src/` (`CODE-01`/`CODE-02`) và chưa kiểm chạm/cuộn trên thiết bị điện thoại/tablet vật lý (`NOT CHECKED` cho tới bước `VERIFY-01` & User Playtest).
