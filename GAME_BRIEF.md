# Game Brief — CURSEBREAK (HTML5 Action Roguelike)

## Mục tiêu và phạm vi
- **Tên dự án:** `cursebreak` (codename nội bộ).
- **Thể loại:** Top-down 2D action roguelike trên browser, **mobile-first + desktop-equivalent** (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality.
- **Nhịp chơi:** Fast-paced khi dọn các pack quái trong phòng dungeon; precision combat rõ telegraph/recovery/counterplay ở các trận Boss.
- **Định hướng kỹ thuật:** Free/open-source first, KISS, 60 Hz fixed-step simulation (`FIXED_STEP = 1/60`), ưu tiên playable, combat feel và hiệu năng.

## QUALITY BAR & EXPERIENCE ACCEPTANCE
- Chức năng chạy được không đồng nghĩa tính năng hoàn thành. Phân biệt **Functional implementation** (logic hoạt động) và **Experience acceptance** (trải nghiệm đạt yêu cầu).
- Combat phải có animation, timing, feedback và interaction có ý nghĩa; người chơi đọc được chuẩn bị (windup), ra đòn (active) và hồi phục (recovery).
- Art thể hiện **Neon Occult / Fractured Geometry**; hình học debug không phải artwork final. Code-generated art (như ngoại lệ DD-0004 cho Seal Binder) vẫn phải có silhouette, phân lớp và chuyển động có chủ đích.
- Enemy và Boss phải có telegraph, pattern và recovery rõ ràng, có thể đọc và phản ứng.
- Build/unit tests chỉ xác nhận phần kỹ thuật. Experience acceptance cần playtest thực tế và bằng chứng hình ảnh phù hợp; visual chưa được người dùng xác nhận phải ghi **AWAITING VISUAL APPROVAL**, không tự accepted.

## Cấu trúc game hiện tại (Dungeon Expedition)

### 1. Expedition Tree & Progression
- **Cây thám hiểm 9 nấc (D1–D9):** tầng 1 cố định 3 node (đủ 3 Boss thường), tầng 2..8 roll 2–3 node với cạnh nối phẳng không cắt chéo, tầng 9 cố định `Abyss Regent`.
- **22 Node Modifiers:** phân theo 4 tier chiều sâu, biểu diễn phân số nguyên, lọc `+0` và cấm bộ 3 `D04+D05+D12`.
- **Ascension (A0–A4):** mở khóa khi thắng trọn 9 nấc ở mức Ascension cao nhất hiện mở.
- **Meta Progression & Save:** lưu tách biệt tại `cursebreak.dungeon.profile.v1` (+ backup corrupt `cursebreak.dungeon.profile.corrupt.v1`), gồm 9 unlock (active/support skills), điểm nâng cấp và 8 thiết lập Settings.
- **Cân bằng late-game (Lực chiến ẩn):** `computeCombatPower` & `computeAdaptivePowerScale` điều chỉnh quy mô HP/damage quái và Boss khi build vượt ngưỡng kỳ vọng mà không đổi windup/tốc đạn/bán kính đòn Boss.

### 2. Combat, Build & Rooms
- **Phòng Dungeon:** nhiều room template nối qua hành lang và cổng (open/engaged/locked/cleared), minimap theo dõi vị trí và trạng thái phòng, camera mượt theo người chơi.
- **Quái thường & Affix:** các pack gồm Grunt, Archer, Volatile, Bulwark cùng các affix (spines, delayedMarks, snareLine...).
- **4 Boss chính:**
  - **Chain Warden (Ngục Xích):** sweep, ring, slam, hook + chuyển pha 50%.
  - **Void Archer (Sếu Khâm Liệm):** đóng đinh + dây nối, sải mỏ, quét cánh, xạ lông ngạnh, bẫy dây giật.
  - **Seal Binder (Ấn Truy):** ấn tích trên sàn, vành kép, thập tự ấn, kích ấn, giáng ấn (tự kẹt khi giáng trúng ấn tích).
  - **Abyss Regent (Nhiếp Chính Hư Không):** Void Blink, xuyên tuyến, quạt mảnh, tam ấn, chuyển pha 1.400 ms freeze, nện chùy + sóng vành, bão mảnh, song chùy cận tử.
- **Build & Kỹ năng:**
  - 1 ô Main skill (Liệt Trảm, Xung Kích, Hồi Phong, Cung Tiễn...), 2 ô Aux/Active skill, các socket Support gắn kèm, và Flask hồi máu nạp bằng sát thương/hạ quái.
  - Dash có i-frame, ghost trail và xuyên thân.
  - Hạ Boss thưởng Mảnh phân giải (`shards`) theo độ sâu và mở bảng Set kỹ năng / chọn thưởng.

### 3. Audio, Tutorial & UI
- **Adaptive Music (`AdaptiveMusic` + `DungeonMusicTracker`):** chuyển trạng thái theo tiến trình combat (hysteresis 3s), duck `-3 dB` khi mở overlay mà không ngắt transport.
- **SFX (`DungeonP2Audio`):** âm thanh tổng hợp web audio theo từng đòn đánh, va chạm, flask, cổng và Boss.
- **Tutorial & Settings:** 3 nhóm hướng dẫn theo ngữ cảnh (có Skip), Pause Overlay auto-pause khi `blur`/`visibilitychange`, 8 điều khiển Settings song ngữ `vi`/`en` (mặc định `vi`).

## Mobile-first + Desktop-equivalent — tiêu chuẩn chung

- **Cùng một bộ luật gameplay:** chung damage, RNG, cooldown, i-frame, enemy AI, Boss timing và scaling trên mọi nền tảng. Không âm thầm dễ hóa mobile hoặc làm khó desktop.
- **Mobile Touch:** joystick thả nổi ở vùng trái, cụm nút combat ở bên phải, hỗ trợ auto-aim quái sống gần nhất và manual override khi kéo nút combat; touch target tối thiểu 44×44 CSS px, tôn trọng safe-area và viewport động, chặn selection/callout/double-tap/pinch khi đang chơi.
- **Desktop Keyboard/Mouse:** WASD di chuyển, Mouse ngắm trực tiếp theo tọa độ world, Left Click (Main), Right Click (Dash), E/R (Aux 1/2), F (Flask), Esc (Pause). Không thêm deadzone/delay của touch lên chuột/phím.
- **Acceptance riêng từng nền tảng:** kiểm tra riêng responsiveness, camera/HUD ở 4 góc, telegraphs, VFX/readability và input precision trên cả mobile touch (portrait 320/390, landscape 844, tablet) và desktop (1440 và cửa sổ resize). Emulation chỉ là evidence kỹ thuật, không thay thế playtest trên thiết bị thật và xác nhận của người dùng.
