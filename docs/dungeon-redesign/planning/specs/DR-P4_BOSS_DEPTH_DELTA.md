# DR-P4 · Delta thiết kế Movement & Chiều sâu trận Boss (Void Archer & Abyss Regent)

Revision: 1 · 2026-11-28 · **USER APPROVED (“ok, duyệt”) · IMPLEMENTED (Technical PASS, chờ VFX P4-PT-02 & playtest)** · Issue `P4-PT-03`.  
Baseline bị thay thế cục bộ: [K-B rev7](DR-P4_BOSSES.md) §2.1/§2.3/§2.5 (Void Archer) và §2.3 (Abyss Regent), khóa tại [DR-P4_LOCK.json](../locks/DR-P4_LOCK.json) rev1.  
Phạm vi được người dùng chốt ngày 2026-11-28: **Rework movement và bộ đòn cho Void Archer + Abyss Regent**; giữ nguyên bộ đòn Chain Warden (P2) và Seal Binder (Ấn Truy), sau bước này sẽ dựng hệ **VFX đòn Boss cho cả 4 Boss** (`P4-PT-02`).

---

## 1. Đối chiếu game tương tự (≥ 3 game)

| Game & nguồn đối chiếu | Điều quan sát được | Điểm vận dụng cho CURSEBREAK | Giới hạn áp dụng |
| --- | --- | --- | --- |
| **Hades II · Eris & Headmistress Hecate** (Supergiant Games, bản Early Access/1.0; tài liệu wiki/guide Mobalytics, RogueRanker, Shacknews) | *Eris* giữ cơ động tầm trung–xa bằng cú lướt bay tạo hình V, nón cận chiến khi áp sát và ép Player chạy ngang sau lưng. *Hecate* dịch chuyển đổi góc và dùng vòng phép nở ra rồi thu lại (`Crossed Flames`) tạo nhịp né 2 bước. | Cho **Void Archer** khả năng bật lùi kèm quét cánh và bắn loạt lông ngạnh giữa các nhịp đinh. Cho **Abyss Regent** bước dịch chuyển Void Blink và đòn Nện pha 2 tạo sóng vành nở ra (`[3D→5,5D]`) sau cú đập lõi `3D`. | Không copy clone/biến cừu của Hecate hay cơ chế tăng +100% sát thương cộng dồn của Eris; mọi đòn CURSEBREAK vẫn phải né được bằng đi bộ 60 Hz theo K-B §4.2. |
| **Curse of the Dead Gods · Dark Avatar / Champions** (Passtech Games; phân tích cơ chế Steam/guide) | Boss cơ động/dịch chuyển luôn có dấu báo điểm đến ngắn trước khi hiện ra và tung ngay đòn xiên/quét; khi đổi pha, Boss đổi hoàn toàn phong cách từ giữ khoảng cách sang áp sát liên hoàn. | **Abyss Regent** dùng Void Blink (20 tick báo điểm xuất hiện) để đổi góc ở Pha 1 (học giả giữ tầm) và dịch chuyển áp sát đánh chùy ở Pha 2 (bạo quân hung hãn). | Không thêm thanh stamina/parry; dùng đúng input đi bộ + Dash hiện có của CURSEBREAK. |
| **Furi · The Burst** (The Game Bakers, đã đối chiếu ở Archer rev2) | Tay súng cơ động liên tục đổi vị trí theo vật che/đường ngắm, không đứng yên chịu đòn; người chơi phải chủ động cắt góc để ép Boss vào thế bất lợi. | **Void Archer** bỏ kiểu đi bộ chậm `120 px/s` kiểu Warden, chuyển sang nhảy đổi trục (`Vault/Strafe Hop`) giữ cự ly 3,5–5,5D và chủ động đổi góc quanh chiếc đinh. | Không đổi kiến trúc phòng Boss K-W v3 hay thêm cột che vật lý mới; chiếc đinh trên sàn tiếp tục là điểm mốc chiến thuật chính. |
| **Path of Exile 2 · Act/Pinnacle Multi-Phase Bosses** (Grinding Gear Games; tài liệu PoE2DB/Fextralife) | Đòn đa nhịp (tia để lại vết nứt nổ trễ, cú đập tạo sóng lan) biến 1 đòn thành câu đố di chuyển 2 nhịp rõ ràng, tăng chiều sâu mà không cần nhồi thêm HP. | **Abyss Regent** có Xuyên tuyến để lại **dư chấn nổ trễ (+24 tick)**, Quạt 2 nhịp lệch góc, và Nện pha 2 kèm sóng vành. | Giữ độ rõ silhouette & cue gọn cho màn hình điện thoại 320–390 px, tránh bullet-hell dày đặc che sàn. |

---

## 2. Bản sắc Movement của bốn Boss sau Delta

| Boss | Bản sắc di chuyển (Movement) | Vai trò chiến thuật | Thay đổi ở `P4-PT-03` |
| --- | --- | --- | --- |
| **Chain Warden** | Đi bộ áp sát chậm, nặng (`120 px/s`), giữ trụ | Brawler cận chiến + móc kéo xa | **Giữ nguyên P2** (chỉ thêm VFX ở `P4-PT-02`) |
| **Seal Binder (Ấn Truy)** | Lơ lửng, bay lên đuổi bóng rồi Giáng dịch chuyển | Kiểm soát mặt sàn bằng 5 đòn + ấn tích + dụ kẹt | **Giữ nguyên K-B §2.6** (chỉ thêm VFX ở `P4-PT-02`) |
| **Void Archer (Sếu Khâm Liệm)** | **Nhảy đổi trục (Vault/Strafe Hop 240 px/s) & Quét cánh bật lùi** — không đi bộ lờ đờ kiểu Warden | Thợ săn cơ động tầm trung–xa, vừa xả đạn/dây vừa tạo góc dụ mắc đinh → hở chuông ×1,5 | **REWORK (Delta §3)** |
| **Abyss Regent (Trận cuối)** | **Dịch chuyển Hư Không (Void Blink có 20 tick báo điểm đến)** — không đi bộ kiểu Warden | Trùm cuối 2 pha đối lập: Pha 1 kiểm soát không gian đa nhịp → Pha 2 dịch chuyển áp sát + sóng chùy liên hoàn | **REWORK (Delta §4)** |

---

## 3. Delta Void Archer · Sếu Khâm Liệm (thay cục bộ K-B rev7 §2.5)

**Giữ nguyên lõi được yêu thích:** Đinh cắm sàn → dụ **Sải mỏ** mắc đinh → gục **hở chuông 120 tick (×1,5 base hit, echo thường)**; HP base `2.400`; 3 đợt 5 Grunt ở 75/50/25%; tái dùng 100% atlas `archer-v1` (74 khung).

### 3.1. Movement mới: Nhảy đổi trục (`Vault / Strafe Hop`)
- Thay vì đi bộ `120 px/s` chờ vào tầm, mỗi khi cần chỉnh vị trí hoặc sau khi hồi đòn ở cự ly xấu, Sếu thực hiện **bước nhảy cơ động dài 2–3D trong 18–22 tick (`~240 px/s`, vô hại, dùng pose `move`)** theo hướng ngang/chéo giữ cự ly săn **3,5–5,5D** với Player (và tránh bị kẹt tường qua `sweepDisc r=1D`).
- Bỏ khoảng đứng im `60 tick` lê thê sau Đóng đinh → rút thành **nhịp nối 24 tick** (vẫn đủ để Player chủ động đứng sau đinh dụ Sải mỏ vì Sải mỏ có 48 tick windup!).

### 3.2. Bộ 5 đòn & chuyển hóa Pha 2 (≤ 50% HP)

| # | Đòn | Hình học & hành vi mới (60 tick/s) | Nhịp (Báo / Active / Hồi + Gap) | Pose `archer-v1` |
| --- | --- | --- | --- | --- |
| 1 | **Đóng đinh nhảy lùi (`nail`)** | Disk `r = 0,75D` tại Player (12 dmg), cắm đinh tại tâm dù trúng hay trượt. Ngay sau khi cắm, Sếu **nhảy lùi/chéo 2D trong 16 tick** để mở góc mới. **Pha 2 (≤ 50% HP):** giữ tối đa **2 đinh** trên sàn (`cast` riêng), mở nhiều góc gài bẫy hơn. | Báo `42` / pulse `C` / nhảy `16` + gap `12` | `nail/{windup,active,recovery}` → `move` |
| 2 | **Sải mỏ liên kích (`lunge`)** | Hành lang rộng `0,8D`, dài tối đa `5,5D`, tốc độ **`0,30D/tick`** (nhanh & sắc hơn bản cũ `0,25D/tick`), 18 dmg. Chạm đinh (thứ tự tường → đinh → Player) → **mắc đinh & hở chuông 120 tick (×1,5 base hit)**. **Pha 2 (≤ 50% HP):** nếu cú lao 1 **trượt** (chưa mắc đinh), Sếu quay đầu khóa lại Player và tung **cú Sải mỏ 2** (báo nhanh `36` tick) — ép né 2 nhịp và cho cơ hội thứ 2 để dụ mắc đinh! | Báo `48` / tối đa `19` / hồi `30` (hoặc `120` khi mắc) + gap `18` | `beak/{windup,active,recovery}`, `stuck/{stuck,rise}` |
| 3 | **Quét cánh bật lùi (`wing`)** | Kích hoạt ngay khi Player áp sát `≤ 2,5D`. Cone `150°`, bán kính `2,4D`, 14 dmg. Ở tick kết thúc active, Sếu **vỗ cánh bật lùi 2,5D** ngược hướng Player (14 tick, vô hại) để tách cận chiến và mở lại đòn tầm xa. | Báo `36` / active `8` / bật lùi `14` + hồi `20` + gap `16` | `sweep/{windup,active,recovery}` → `move` |
| 4 | **Xạ lông ngạnh (`feather_volley` — MỚI)** | Khi ở tầm trung–xa (`≥ 3D`), Sếu giương cánh bắn **loạt 3 mũi lông ngạnh** (`±18°`, tốc độ `8D/s`, tầm `7,5D`, `r = 0,14D`, 10 dmg). **Pha 2 (≤ 50% HP):** bắn **2 nhịp liên tiếp** (nhịp 1: 3 mũi `±18°`; sau `18` tick nhịp 2: 2 mũi lệch góc `±9°`) ép di chuyển liên tục trong lúc giữ góc đinh. | Báo `38` / bay / hồi `28` + gap `18` | `cord/windup` → `cord/active` → `cord/recovery` (+ VFX lông đồng-tím ở `P4-PT-02`) |
| 5 | **Bẫy dây giật (`cord`)** | Dải `0,6D` nối Sếu ↔ Đinh (Pha 2 có 2 đinh: nối thêm dây giữa 2 đinh!), 12 dmg. Hết active: thu đinh, đồng thời nếu Sếu cách đinh `> 3,5D` sẽ **lướt nhanh về điểm giữa dây** đổi vị trí đột ngột. Ưu tiên sau 2 cú lao trượt trên cùng đinh hoặc khi có 2 đinh. | Báo `46` / active `8` / lướt `14` + hồi `22` + gap `18` | `cord/{windup,active,recovery}` |

**Luật chọn đòn mới (linh hoạt theo khoảng cách & trạng thái đinh):**
- Player `≤ 2,5D` (trừ lúc vừa Quét cánh xong) → **Quét cánh bật lùi** để tách khoảng cách.
- Chưa có đinh → **Đóng đinh nhảy lùi**.
- Có đinh: luân phiên giữa **Sải mỏ liên kích** (luôn có cơ hội dụ hở chuông), **Xạ lông ngạnh** (ép di chuyển tầm xa) và **Bẫy dây giật** (dọn/đổi bố cục đinh sau 2 lần trượt hoặc đủ 2 đinh ở pha 2).

---

## 4. Delta Abyss Regent · Trận cuối 2 pha (thay cục bộ K-B rev7 §2.3)

**Giữ nguyên nền đã khóa:** HP base `14.000` (nấc 9/A0), chuyển pha ở `≤ 50% HP` với **freeze 1.400 ms** (§3.2), 3 đợt 5 Grunt ở 75/50/25%, `final-clear` không draft (§3.4), tái dùng 100% atlas `regent-v1` (105 khung).

### 4.1. Movement mới: Dịch chuyển Hư Không (`Void Blink`)
- Regent **không đi bộ rề rà `120 px/s`** giữa các đòn. Thay vào đó, mỗi lần cần đổi góc/cự ly (hoặc mở đầu đòn đặc trưng), Regent dùng **Void Blink**:
  - **20 tick báo điểm đến** (vết nứt tím trên mặt sàn hợp lệ `canOccupy(r=1D)` + LOS tới Player, cách Player `3,5–5,5D` ở Pha 1 hoặc **`2,2–3,2D` phía sườn/sau Player** ở Pha 2).
  - Trong 20 tick báo, Regent giữ nguyên vị trí cũ (vẫn nhận sát thương bình thường); ở tick 20, dịch chuyển tức thời sang điểm mới và mở đòn ngay.
  - Không gây sát thương khi dịch chuyển; không bao giờ đặt chồng lên collider Player (`khoảng cách ≥ 2,0D`).

### 4.2. Pha 1 (> 50% HP) — *Học giả Hư Không* (4 đòn kiểm soát không gian đa nhịp)

| # | Đòn Pha 1 | Hình học & hành vi mới (60 tick/s) | Nhịp (Báo / Active / Hồi + Gap) | Pose `regent-v1` |
| --- | --- | --- | --- | --- |
| 1 | **Xuyên tuyến dư chấn (`pierce`)** | Lane `7,5D × 0,85D` theo F (22 dmg). Sau khi tia chính tắt, để lại **vết nứt hư không dọc theo đúng lane** nổ **dư chấn** (14 dmg) sau `24` tick — ép Player không bước lại vào vệt giáo quá sớm. | Báo `44` / active `8` / dư chấn `+24` / hồi `36` + gap `18` | `p1/*/lance/*` |
| 2 | **Quạt mảnh 2 nhịp (`fan`)** | Nhịp 1 (tick C): 5 mảnh void (`±28°`, `7,5D/s`, `7,5D`, 8 dmg). Nhịp 2 (`C + 22` tick): **4 mảnh lệch góc** (`±21°`, cùng tốc độ, 8 dmg) — buộc né ziczac 2 nhịp thay vì đứng yên. | Báo `42` / 2 nhịp cách `22` / bay / hồi `34` + gap `18` | `p1/*/fan/*` |
| 3 | **Tam ấn vây (`seals`)** | Đặt **3 đĩa ấn** `r = 2D` theo vị trí Player & 2 điểm chặn hướng chạy (`P`, `P + 2,4D·N`, `P − 2,4D·N` hoặc theo bước chạy), nổ lần lượt tại `C`, `C + 14`, `C + 28` (12 dmg/đĩa). | Báo `48` / 3 deadline cách `14` / hồi `36` + gap `18` | `p1/*/seals/*` |
| 4 | **Bước Hư Không → Xuyên tuyến (`blink_pierce`)** | **Void Blink** sang sườn Player (báo điểm đến `20` tick, cách `4D`) rồi lập tức khóa hướng và tung **Xuyên tuyến nhanh** (báo `38` tick, không dư chấn). | Blink `20` → Báo `38` / active `8` / hồi `34` + gap `18` | `p1/*/move` → `p1/*/lance/*` |

### 4.3. Pha 2 (≤ 50% HP, sau freeze 1.400 ms) — *Bạo Quân Hư Không* (4 đòn/chuỗi áp sát & phá sàn)

| # | Đòn Pha 2 | Hình học & hành vi mới (60 tick/s) | Nhịp (Báo / Active / Hồi + Gap) | Pose `regent-v1` |
| --- | --- | --- | --- | --- |
| 1 | **Dịch chuyển Nện Chùy + Sóng Vành (`blink_slam`)** | **Void Blink** áp sát cách Player `2,4D` (báo `20` tick) → nâng chùy giáng **Nện lõi `r = 3D`** (30 dmg, báo `48` tick). Sau khi chùy giáng, mặt sàn phát **Sóng vành `[3D, 5,5D]`** nổ sau `22` tick (18 dmg) → tạo nhịp né 2 bước đặc trưng: **thoát ra khỏi `3D` rồi bước/lướt ngược vào lõi an toàn `< 3D`** để phản công! | Blink `20` → Báo `48` / lõi `8` → vành `+22` (`6` tick) / hồi `48` + gap `18` | `p2/*/move` → `p2/*/slam/*` |
| 2 | **Liên hoàn Xuyên tuyến → Quạt 2 nhịp (`combo`)** | Giữ bản sắc combo R08 nhưng sắc hơn: **Xuyên tuyến dư chấn** (`40` tick báo) → nối ngay (`gap 20` tick, không chen wave) sang **Quạt mảnh 2 nhịp** (5 mảnh + 4 mảnh lệch góc, chụp hướng mới). | `40/8` → gap `20` → Quạt `38` + 2 nhịp / hồi `38` + gap `20` | `p2/*/lance/*` → `p2/*/fan/*` |
| 3 | **Bão Mảnh Khóa Ngược (`shard_storm`)** | Regent tung 6 mảnh void tỏa ra vòng `3,5D` quanh thân rồi lơ lửng `26` tick (vẽ tia khóa về vị trí Player tại snapshot) trước khi lao thẳng cắt chéo sân (12 dmg/mảnh), trong lúc Regent **Void Blink** đổi góc đối diện. | Báo `34` → tỏa `12` → khóa `26` → lao / hồi `36` + gap `18` | `p2/*/fan/*` → `p2/*/move` |
| 4 | **Song Chùy Cận Tử (`double_slam`, kích hoạt ở ≤ 30% HP)** | Hai cú **Nện chùy `r = 2,8D`** liên tiếp: cú 1 (báo `44` tick) → bước/blink ngắn `14` tick bám theo → cú 2 (báo `40` tick), rồi vào **cửa hồi rộng `64` tick** cho Player dồn sát thương kết liễu. | `44/8` → `14` → `40/8` / hồi `64` + gap `20` | `p2/*/slam/*` |

---

## 5. Tác động, ràng buộc & kế hoạch triển khai sau khi duyệt

1. **Ràng buộc lối né (K-B §4.2):** Mọi đòn mới của Archer và Regent đều phải vượt **probe chứng minh đường đi bộ** (`12` tick phản ứng + `0,25D` clearance trên K-W v3 seed 808 ở base & D05 cap) trước khi chốt lock rev2.
2. **Tác động tài liệu & khóa:**
   - Sau khi bạn duyệt hướng Delta này: cập nhật [K-B rev7 → rev8](DR-P4_BOSSES.md) đúng §2.3/§2.5/§2.7, chạy probe witness mới, đánh dấu phần Archer/Regent trong lock rev1 là STALE và lập bản khóa delta rev2.
   - Không đổi `DR-P1` (world), `DR-P2` (Warden/packs), `DR-P3` (kỹ năng Player), không cần sinh lại sprite nhân vật (`archer-v1` & `regent-v1` đủ khung).
3. **Nối thẳng sang `P4-PT-02` (Hệ VFX đòn Boss cho cả 4 Boss):** Ngay sau khi triển khai bộ đòn mới của Archer + Regent, xây dựng module VFX đòn Boss (`p4BossVfx.ts`) cho **cả 4 Boss** (Warden, Archer, Binder, Regent): năng lượng tụ đòn, tia/lưỡi quét/chùy đập thật, sóng xung kích, vết nứt sàn, vệt lông tên, vòng hư không khi Void Blink, hiệu ứng hở chuông/kẹt và nổ chuyển pha 1,4 s.
