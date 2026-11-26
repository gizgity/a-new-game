# DR-P2-CODE-09 — HUD đọc tài nguyên, tiến độ và thưởng P2

2026-11-23 · nhánh `codex/dungeon-skill-rework`, working tree trên `dc16744` · `?playtest=dungeon-p2`, Hầm Ấn Vỡ nấc 1/A0, seed map 808 và seed thưởng 42. [Card A-H2](../../../combat-v2/tasks/DR-P2-CODE-09.md) · [Lock P2 rev1](../../planning/locks/DR-P2_LOCK.json).

## HUD trong trận

- Năm nút dùng mặt đá WebP của ART-03 và giữ glyph, phím/số, hitbox. Bình dùng `x/100` và hóa đá khi đầy HP, đang reuse hoặc dưới 40 điểm. Tại deadline reuse, viền sáng trở lại dù dấu `+` bên HP còn hiệu lực. Dữ liệu HP, charge và HoT lấy từ snapshot sau batch. Phản hồi bình lấy kết quả lần nhấn, rồi ẩn khi điều kiện qua hoặc sau hai giây chơi.
- Chính/Phụ dùng cooldown thực, ô Phụ trống có dấu `–`. Lướt hết lượt mới hóa đá, lượt thứ nhất nạp lại thì viền sáng. Auto trên Chính ẩn khi mặt hóa đá và trở lại khi sẵn, giữ hiệu ứng tĩnh nếu bật giảm chuyển động. A1 có khoảng hồi chiêu. A4 dùng nhịp channel của K-A và giữ mặt sẵn sàng khi clock không có cooldown.
- Cửa và draft dùng snapshot K-E. Mốc dọn quái đủ nhưng còn pending hiển thị `75% · Chờ chọn thưởng`. Bản đồ giữ hai thanh và hai vạch 75%/45%. Nút thưởng dùng giao dịch K-A đã có. Sau clear, panel Boss đọc tài nguyên đã commit, khóa đóng đến khi nhận thưởng.

## Ảnh runtime và đo Chrome

| Ca | Bằng chứng |
| --- | --- |
| 320 × 720 dọc · vi | [Bình sẵn sàng](M320-ready.webp) · [Defeat](M320-defeat.webp) |
| 390 × 844 dọc · vi | [Hồi dần](M390-hot.webp) · [Thử lại khi lỗi](M390-retry.webp) · [Chờ chọn thưởng](M390-pending.webp) · [Ảnh thang xám](M390-pending-gray.webp) · [Hai thanh trong bản đồ](M390-map.webp) |
| 844 × 390 ngang · en · inset mô phỏng 34 px hai bên | [Thiếu điểm](L844-low.webp) |
| 1440 × 1000 desktop · en | [Hồi dần và phím F](D1440-hot.webp) · [Thưởng Boss](D1440-boss-reward.webp) |
| Bốn góc ở cảnh chẩn đoán 45 quái với telegraph thật | Touch [trên trái](M390-corner-1.webp), [trên phải](M390-corner-2.webp), [dưới trái](M390-corner-3.webp), [dưới phải](M390-corner-4.webp). Desktop [trên trái](D1440-corner-1.webp), [trên phải](D1440-corner-2.webp), [dưới trái](D1440-corner-3.webp), [dưới phải](D1440-corner-4.webp). |

Đối chiếu [FLASK-T01 rev2](../../planning/references/DR-P2-CONCEPT-03/rev2/README.md) và [CUES-T01 rev1](../../planning/references/DR-P2-CONCEPT-04/README.md) với renderer thật. Tại cả bốn kích thước, hộp nút 46 × 46 CSS px, Chính touch 64 × 64 px, caption nằm trong hộp. Hitbox và thứ tự cụm giữ theo P3. Mặt nút giảm opacity còn 0,20 khi chồng lên Player, overlay góc trên còn 0,28. Một phần cue vẫn có thể nằm dưới cụm touch ở góc dưới phải.

[Trace](trace.json) ghi snapshot, sự kiện và DOM của ca Chrome headless, DPR 1. Tình huống charge, ngưỡng, A4 và góc camera dùng chẩn đoán có chuẩn bị trong runtime, sau đó hiển thị bằng HUD thật. Phần input dùng sự kiện chuột/phím và touch Chrome. Có lượt chơi xuyên map bằng input phát lại ở [CODE-07](../DR-P2-CODE-07/README.md).

## Kiểm kỹ thuật

- Typecheck, Vite build và 428/428 test PASS. WebP trong `dist` khớp hash nguồn ART-03. [Smoke P1/P3/P2/arena](entry-smoke.json) xác nhận chỉ P2 dùng mặt đá và ba entry dungeon không chạm storage lúc khởi động.
- F giữ hoặc tap touch gửi đúng một press edge. Kiểm full, 39,9 hiển thị 39/100, reuse ở tick kế sát deadline, HoT còn hiệu lực khi reuse kết thúc. Trace ghi giữ Chính với Auto bật/tắt, reduced motion, cooldown A5 sau commit, Dash 0/1/2, chuột đổi hướng, hủy Phụ qua `pointercancel`, đổi tab gây blur/pause, fresh press và resize touch từ dọc sang ngang.
- Giao dịch draft ở mốc 496/661 và 36/80 giữ cửa khóa cho đến khi claim rồi trở lại chơi. Ca tiêm `empty-pool` hiển thị Thử lại, cùng giao dịch trở lại pending khi trigger phục hồi. Chrome mở bản đồ, chọn thưởng và claim qua nút UI. Panel thưởng Warden khóa đóng trước claim, nhận A7 và gắn ô Phụ 2 qua panel rồi mới hiện chiến thắng. Defeat lấy từ damage runtime, HP về 0 và không còn dấu hồi dần.

User visual và user playtest của bản P2 tích hợp đang chờ VERIFY-01. Thiết bị thật, Safari/iOS, độ đọc khi tự chơi trọn lượt và cảm giác tay cầm vẫn cần xác minh ở bước đó.
