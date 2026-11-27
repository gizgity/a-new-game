# Nghiệm thu tổng thể DR-P4 · Boss roster và trận cuối

2026-11-28 · **MILESTONE REVIEW READY · AWAITING USER VISUAL & PLAYTEST ACCEPTANCE** · Technical PASS trong phạm vi tự động.  
[Plan DR-P4 rev2](../../planning/DR-P4_PLAN.md) · [K-B rev7](../../planning/specs/DR-P4_BOSSES.md) · [Lock DR-P4 rev1](../../planning/locks/DR-P4_LOCK.json) · [Hồ sơ VERIFY-01](../DR-P4-VERIFY-01/README.md).

Bản tích hợp trên nhánh `codex/dungeon-skill-rework` (`41ec2ee`), bản dựng `dist/index.html` SHA-256 `6c4aa355359a9f6ab8bd62b021714bd9ae7817fdaa39341c9bf633be89bfaa08`, map seed `808`, reward seed `42`, K-W v3. Phạm vi gồm hồi quy **Chain Warden** (P2) cùng ba Boss mới: **Void Archer (Sếu Khâm Liệm)**, **Seal Binder (Ấn Truy, DD-0004)** và **Abyss Regent (trận cuối hai pha)**. Entry P4 chạy cô lập một node trong bộ nhớ; P5 sở hữu tree chín nấc/profile/save/Ascension; P6 sở hữu shell/HUD/audio toàn lượt.

## 1. Bản chơi thử (Vite preview `dist/`, cổng `4173`)

Mở trên máy bàn (`localhost`) hoặc điện thoại/tablet cùng mạng Wi-Fi (`192.168.1.13`):

| Ca chơi thử | Desktop (`localhost`) | Điện thoại cùng Wi-Fi (`192.168.1.13`) | Nhãn mô phỏng |
| --- | --- | --- | --- |
| **Warden (hồi quy từ đầu map)** | [Mở P2 mặc định](http://localhost:4173/a-new-game/?playtest=dungeon-p2&lang=vi) | [Mở P2 qua Wi-Fi](http://192.168.1.13:4173/a-new-game/?playtest=dungeon-p2&lang=vi) | Không (tự chơi từ đầu map) |
| **Void Archer · Sếu Khâm Liệm** | [Mở Archer](http://localhost:4173/a-new-game/?playtest=dungeon-p4&profile=archer&case=gate&lang=vi) | [Mở Archer qua Wi-Fi](http://192.168.1.13:4173/a-new-game/?playtest=dungeon-p4&profile=archer&case=gate&lang=vi) | `depth, previous, progress, position` |
| **Seal Binder · Ấn Truy** | [Mở Binder](http://localhost:4173/a-new-game/?playtest=dungeon-p4&profile=binder&case=gate&lang=vi) | [Mở Binder qua Wi-Fi](http://192.168.1.13:4173/a-new-game/?playtest=dungeon-p4&profile=binder&case=gate&lang=vi) | `depth, previous, progress, position` |
| **Abyss Regent · Trận cuối** | [Mở Regent](http://localhost:4173/a-new-game/?playtest=dungeon-p4&profile=regent&case=gate&lang=vi) | [Mở Regent qua Wi-Fi](http://192.168.1.13:4173/a-new-game/?playtest=dungeon-p4&profile=regent&case=gate&lang=vi) | `depth, previous, progress, position` |

*(Nếu server preview chưa chạy, mở từ gốc repo bằng `npm run preview`.)*

## 2. Checklist chơi thử (Desktop chuột–phím & Mobile cảm ứng dọc/ngang)

Vào từng ca `case=gate`: bấm **Mở thưởng** → chọn 1 món → **Nhận** → **Tiếp tục**, rồi đi xuống qua cổng Boss. Trên desktop dùng `WASD`, chuột trái (Chính), `Q`/`E` (Phụ), `Space` (Lướt), `F` (Bình); trên mobile dùng cần trái và cụm nút phải.

1. **Hồi quy Warden (`dungeon-p2`):** đi từ lối vào, dọn bầy, nhận mid draft, qua cửa thật hạ Warden + 3 đợt 5 Grunt, nhận thưởng sau Boss một lần rồi đóng tới Chiến thắng.
2. **Void Archer · Sếu Khâm Liệm (`profile=archer`):**
   - Né **Đóng đinh** (vòng vàng) và nhìn đinh cắm trên sàn.
   - Thử cả né thường và **dụ Sải mỏ mắc đinh**: đứng sau đinh chờ sếu khóa trục rồi bước lệch → mỏ dừng tại đinh, sếu gục mở chuông (×1,5 sát thương đòn trực tiếp trong 2 giây).
   - Áp sát sườn xem **Quét cánh**; giữ xa hoặc để trượt 2 cú lao xem **Thu dây** thu đinh.
   - Hạ qua 75% (đợt 5 Grunt) và 50% HP (xem **Bước chéo** sau lần gục nửa sau trận), kiểm lối đi bộ ở hốc/mép phòng khi có add.
3. **Seal Binder · Ấn Truy (`profile=binder`):**
   - Chạy né 3 dấu **Ấn truy** để tạo 3 ấn tích vuông đỏ; kiểm **Kích ấn** tự chèn khi có ≥ 3 ấn tích.
   - Trong **Giáng ấn**, kéo bóng tím đè lên một ấn tích rồi thoát ra → Binder **kẹt** 2 giây (×1,5 sát thương).
   - Trong **Vành kép**, thử đứng ở lõi an toàn lớp 1 rồi bước ra ngoài trước khi lõi nổ lớp 2.
   - Qua ≤ 50% HP để kiểm cặp pha 2 (**Ấn truy → Giáng ấn** không nghỉ giữa cặp), mật độ ấn tích cùng 5 Grunt, và xác nhận độ hài lòng với sprite vẽ bằng code (DD-0004) + pose `open`/`open_active` của Kích ấn.
4. **Abyss Regent (`profile=regent`, độ sâu 09/09):**
   - Pha 1: né **Xuyên tuyến** (lane cắt đúng tường/cổng), **Quạt** (5 tia báo + 5 mảnh void bay thật), **Hai ấn** (2 đĩa vàng).
   - **Mốc 50% HP (ưu tiên kiểm trực tiếp):** quan sát chuyển pha đóng băng **1,4 giây**; thử bấm **Tạm dừng** giữa lúc chuyển pha rồi **Tiếp tục** (đồng hồ đóng băng phải giữ nguyên, không nhảy tick hay kẹt phím cũ).
   - Pha 2: kiểm combo **Xuyên tuyến → Quạt → Nện**, độ tách nền của áo obsidian Regent, 5 Grunt tiếp viện, và kết thúc trận (**Chiến thắng** trực tiếp, **không** mở bảng thưởng/draft).
   - Kiểm tình huống **Defeat**: không mở thưởng, nút Chơi lại reset sạch.

**Cách phản hồi:** ghi `<profile> · <thiết bị/trình duyệt> · <tình huống/mốc HP> · <điều thấy>` nếu có lỗi, hoặc xác nhận nghiệm thu DR-P4 (kèm phạm vi chấp nhận các điểm mở ở §4 nếu đồng ý).

## 3. Coverage và đối chiếu target

| Yêu cầu (DR-P4 Plan) | Bằng chứng kỹ thuật & actual | Trạng thái |
| --- | --- | --- |
| **P0 C17** · 3 Boss thường, snapshot aim, không lặp node kề | [traces.json](../DR-P4-VERIFY-01/traces.json) (`W-01`, `A-01..09`, `B-01..17`, `KX-01`), 476/476 unit test | Technical PASS |
| **P0 C18** · Regent hai pha, 50% freeze 1,4 s, combo | [traces.json](../DR-P4-VERIFY-01/traces.json) (`KC01–KC12`), [dungeon-regent.test.mjs](../../../../tests/dungeon-regent.test.mjs), [dungeon-p4-view.test.mjs](../../../../tests/dungeon-p4-view.test.mjs) | Technical PASS (xem G-V02) |
| **P0 C16/C19** · Gate, 75/50/25, cap 5, +4 charge/add, terminal | `W-01`, `KC04/06/07/09/11/12`; 5 adds chụp live cho Archer & Binder | Technical PASS |
| **R05/R09** · Scaling depth/A0–A4, mod cap & lối né | `A-08`, `B-17`, `R-SCALE` (`39.200 HP` / `62,72` Nện / `6` viên Quạt / `+30%` speed), proof SPEC-03/04/05 | Technical PASS |
| **R11/R12** · Ba silhouette mới, cue, 320/390/844/1440, 4 góc, thang xám, adds | [VERIFY-01 README §3](../DR-P4-VERIFY-01/README.md#3-đối-chiếu-actual-vs-target-chrome-157-trên-bản-dist) · [browser.json](../DR-P4-VERIFY-01/browser.json) (0 lỗi console/JS/404) | Technical PASS · Visual chờ user |
| **R10** · Luồng bản chơi, hồi quy P2, normal vs final, reset | `p2-regression-1440.png`, `profile=nope` bị chặn trước canvas, desktop & touch mô phỏng kiểm riêng | Technical PASS · Playtest chờ user |

## 4. Điểm mở và giới hạn đã công khai (G-V01–G-V05)

- **G-V01 (`.p4-label`):** nhãn chẩn đoán đè chữ phím `W A S D` trên 1440 desktop (sạch trong `.p3-touch` thuần; không ảnh hưởng `dungeon-p2`).
- **G-V02 (Regent pha 2 trên browser):** clip chuyển pha 50% (`t0–t4`), Nện pha 2 và 5 adds Regent đã kiểm bằng mô phỏng/atlas nhưng chưa chụp live browser tự động — ưu tiên kiểm trực tiếp trong lượt playtest.
- **G-V03 (Regent xám & `fadeBehindBodies`):** áo obsidian Regent tương phản thấp trong thang xám trên sàn tối (đúng cảnh báo CONCEPT-03 rev3); `fadeBehindBodies` dùng toàn bbox `384×384` nên Regent mờ 35% khi Player đứng sát cổng góc NE.
- **G-V04 (Art mang sang):** ghi chú ART-01/02/03 & Binder `burst` dùng lại pose `open`/`open_active`; dây Archer và mảnh Quạt Regent vẽ bằng Graphics.
- **G-V05 (Thiết bị thật & nghiệm thu):** điện thoại/tablet vật lý, Safari/iOS, âm thanh trực tiếp, **Visual Approval** và **User Playtest Acceptance** đều **NOT CHECKED** — chỉ đóng sau xác nhận trực tiếp của người dùng.
