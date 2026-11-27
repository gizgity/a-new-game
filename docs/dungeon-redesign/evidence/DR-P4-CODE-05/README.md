# DR-P4-CODE-05 — Hồ sơ nối renderer ba Boss P4

2026-11-27 · Technical PASS · Actual renderer: ĐÃ XEM MỘT PHẦN (Archer đủ 4 viewport, Regent/Binder một góc) · Visual/playtest: NOT CHECKED.

## Thay đổi

- [threatPaint.ts](../../../../src/game/dungeon/threatPaint.ts) (tách từ p2ThreatView): `Paint`, màu, `clip/sector/lane`; thêm `fillOnly`.
- [p4Cues.ts](../../../../src/game/dungeon/p4Cues.ts): cue từ snapshot, không timer riêng. Archer: đĩa đinh, cone cánh, lane mỏ cắt đúng điểm dừng (tường/đinh), dây giữa hai đầu. Binder: bóng đuổi Giáng ấn (live tới khi khóa), đĩa/vành kép (quad fill, giữ lõi trống)/thập tự bốn nhánh clip riêng. Regent: lane Xuyên tuyến clip theo tường, năm tia Quạt trước commit, hai đĩa Hai ấn, đĩa Nện.
- [p4BossArt.ts](../../../../src/game/dungeon/p4BossArt.ts): chọn frame từ snapshot (pose, hở chuông/kẹt, hit/death, transform t0–t4 theo `elapsedMs/durationMs`), pivot/box atlas, alpha dọn xác.
- [p2View.ts](../../../../src/game/dungeon/p2View.ts): nhánh `drawP4Boss`, đinh/ấn tích là prop sàn (đinh `spent` mờ dần 40 tick), snapshot làm mới khi `live.frozen`; `queueDungeonP2Art(..., profile)` chỉ tải atlas của profile đang chơi. [p2ThreatView.ts](../../../../src/game/dungeon/p2ThreatView.ts): vẽ cue P4 và mảnh `regent.fan` từ `batch.paths`.
- [dungeonFixture.ts](../../../../src/playtest/dungeonFixture.ts): truyền `profile` khi queue art.

## Kiểm

- `npm run typecheck`, `npm run build`, `npm test` 476/476 PASS. Test mới: [dungeon-p4-art.test.mjs](../../../../tests/dungeon-p4-art.test.mjs) (mọi pose đạt được tồn tại trong atlas bốn hướng; hở chuông, Binder, Seals sau latch, clip transform, alpha), [dungeon-p4-view.test.mjs](../../../../tests/dungeon-p4-view.test.mjs) (run thật vào phòng boss, snapshot live: Archer nail/lunge, Binder seal/descend/ring/cross, Regent pierce/fan/seals/slam + clip t0–t4; mọi đòn có cue không rỗng).
- Built-in browser: `?playtest=dungeon-p4&profile=archer&case=gate` → `phase playing`, `archer-v1.{png,json}` 200, không lỗi JS (một 404 tài nguyên không thuộc p4, chưa truy nguồn).

## Actual renderer (built-in browser, 2026-11-27)

Cách vào: `?playtest=dungeon-p4&profile=<archer|binder|regent>&case=gate` nay đặt người chơi sát cổng (nhãn chẩn đoán `progress, position`), bấm Mở thưởng → chọn → Tiếp tục, giữ S ~1,8 s qua cổng. Ảnh chụp chỉ xem trực tiếp, chưa lưu file vào repo.
- **Archer**: sprite thân, đinh `prop/nail` trên sàn, dải mỏ clip hiển thị đúng hướng; đọc được ở 390×844, 844×390, 320×640 và 1440×900; HUD nằm lane riêng, không che boss. Auto-aim hạ boss trong vài giây nên chưa bắt được cánh/dây/hở chuông.
- **Regent (pha 1)**: pose Xuyên tuyến kèm lane clip, năm mảnh void quanh tay đẩy; ở 800×698. Chưa bắt được chuyển pha (14000 HP, auto-aim chậm) — mới phủ bằng test snapshot.
- **Binder**: thân lơ lửng đọc rõ ở trạng thái đứng; frame chụp đứng yên (không bắt được ấn tích/Vành kép/Giáng ấn).
- Không có lỗi JS. Pane browser ẩn thì Phaser dừng; mất focus làm game tự tạm dừng.

## Chưa kiểm — user chọn chuyển VERIFY-01 (2026-11-27, “Để VERIFY-01”)

- Chưa chụp cue→commit→recovery đầy đủ cho Binder/Regent, hit/death, freeze Regent, wave; chưa kiểm bốn góc, thang xám, năm adds; chưa đối chiếu target/actual. Cần cách bắt đúng khoảnh khắc (ví dụ ca fixture tắt auto-aim hoặc boss nhiều HP).
- Live test chưa phủ Archer wing/cord (cần đinh + khoảng cách); mới phủ ở mức tên frame. Binder `burst` dùng pose `open`/`open_active` (stateMap ART-02 không nêu riêng) cần user/VERIFY xác nhận.
- Mảnh Quạt và dây vẽ bằng Graphics (atlas không có sprite). Visual approval và user playtest: NOT CHECKED.
