# DR-P2 — Ngắm, chặn thân và hiệu ứng trên bản chơi

2026-11-23 · Seed 808/42 · bản sửa trên working tree `codex/dungeon-skill-rework` với SHA-256 index bắt đầu `ee0afee2f817`. Preview [máy đang chạy Vite](http://localhost:4173/a-new-game/?playtest=dungeon-p2&lang=vi&v=body-vfx) · [điện thoại cùng Wi-Fi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi&v=body-vfx).

## Điều đã kiểm

- **Ngắm kỹ năng.** Chrome dùng bàn phím/chuột thật và CDP touch. Q lúc A5 hồi chiêu, E ở ô trống và chạm ô cooldown đều không có preview. Giữ Q đến khi nút sáng vẫn không mở ngắm. Một lần nhấn/thả mới tạo đúng một intent. [Ca Q đang hóa đá](Q-grey-no-preview.webp) · [Trace input](input-and-body.json).
- **Va chạm.** Ca chẩn đoán giữ một Archer ở lối vào. Đi bộ dừng trước tổng bán kính 36 px của hai thân; Lướt đi qua. Focused test kiểm trượt, tường ưu tiên và thoát vùng chồng sau Lướt. Trong tuyến thật qua bản P2, thân quái là vật cản; quy tắc Dash theo xác nhận “lướt xuyên thân được”. [Delta](../../planning/specs/DR-P2_BODY_COLLISION_DELTA.md).
- **Combat VFX.** Dải jade quét rồi tắt, đầu đạn di chuyển theo path thật, vòng Chấn nổ nở với các mảng nóng, đồng thời hiển thị nhấn contact của Player/quái. Pause giữ tuổi hiệu ứng. Nét vùng cắt theo wall query và các cue nguy hiểm vẫn ở lớp cao hơn. [A1](M390-slice.webp) · [A5](M390-blast.webp) · [Player trúng đòn](M390-playerHit.webp) · [A2 ca đối chứng](D1440-shot.webp) · [Trace renderer](motion.json).
- **Kiểm kỹ thuật.** Typecheck, build và 431 test PASS. Route input 808/42 với va chạm mới qua một draft ở tick 1565, vào Boss ở tick 4625, hạ 15 Grunt, clear ở tick 6042 rồi claim và gắn Ward. Chrome phát lại cùng chuỗi ActionFrame ở viewport desktop và touch mô phỏng. Phím/chuột và sự kiện touch được kiểm riêng. [Replay](browser.json).

## Phần còn lại

Lớp động dùng hình học và nhịp trực tiếp từ kết quả K-A. Bản này chưa có đủ chất liệu lửa/khói/lốc của bộ rev2, âm thanh combat và số sát thương. Cần xác nhận sức đọc hiệu ứng và hiệu năng bản mới khi người dùng đánh bầy trên thiết bị thật. Người dùng đã báo bản tối ưu trước đó “đã giảm giật, tạm ổn”. [Phạm vi còn thiếu](../DR-P2-COMBAT-FEEDBACK/README.md).
