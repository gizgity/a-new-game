# DR-P4-CONCEPT-02 rev2 · Probe dư tick Ấn Truy

Status: DESIGN PROBE · 2026-11-26 · không phải chứng minh K-B §4.2 hay visual evidence

[probe.mjs](probe.mjs) dựng lại world seed 808 với mask engaged, digest khớp capture Warden dùng cho concept P4. Player bán kính 16 đi 260 px/s, tức 4,33 px/tick theo `src/game/movement.ts`. Phản ứng 12 tick, khoảng cách tới hình ≥0,25D theo K-B §4.2. Khoảng cách đi bộ đo trên lưới 4 px quanh tường. Mẫu gồm 1.508 vị trí Player cách nhau 0,5D trong vùng Boss, trong 10D quanh điểm Player baseline. [Kết quả thô](results.json).

Chạy bằng Node có `module.registerHooks` (đã dùng Node 25.2.1, Node 20 không chạy được):

~~~powershell
& "C:\Program Files\nodejs\node.exe" docs/dungeon-redesign/planning/evidence/DR-P4-CONCEPT-02-R2/probe.mjs
~~~

## Kết quả

| Ca | Dư nhỏ nhất | Trung vị | Kết luận |
| --- | --- | --- | --- |
| Ấn truy r 1,5D, cue 30 | 5 | 5 | Đạt |
| Ấn truy r 1,5D, cue 26 (pha 2 ×0,85) | 1 | 1 | Không đạt, đổi thành 28 |
| Giáng ấn r 1,6D, khóa → giáng 26 | 0 | 0 | Không đạt, đổi thành 28 |
| Vành kép lõi 3,5D nổ C+24 | −2 | −2 | Không né được |
| Vành kép lõi 3,5D nổ C+30 | 4 | 4 | Đạt. Chọn C+28 theo nội suy, dư 2 |
| Vành kép lõi 3,25D nổ C+28 | 4 | 4 | Phương án dự phòng |
| Vành kép lớp 1 (vào lõi), cue 48 | 28 | 30 | Dư nhiều. Cố ý, vì lớp 2 là phần khó |
| Thập tự ấn cue 42, ba bố cục | 18 | 28 | Quá dễ, đổi thành 27 (dư 3) |
| Kích ấn cue 48, hàng / tam giác / vuông | 12 / 20 / 7 | 34 / 33 / 30 | Quá dễ, đổi thành 44 (dư 8 / 16 / 3) |

Số sau khi sửa là nội suy tuyến tính từ cùng phép đo, vì thời gian đi bộ không đổi theo cue. Cần chạy lại probe với bảng cuối khi viết SPEC.

## Giới hạn

- Dấu đuổi (Ấn truy, Giáng ấn) xét từng lần khóa độc lập, chưa tính dấu trước còn chờ nổ chồng lên đường thoát.
- Chuỗi Thập tự ấn và Kích ấn được xét như mọi nhánh hoặc dấu nổ cùng lúc. Cách này bảo thủ, dư thật lớn hơn.
- Bố cục ấn tích chỉ có ba mẫu: hàng 1,6D, tam giác ±2,5D và vuông 2D. Ca xấu nhất do người chơi tạo ra cần SPEC chứng minh hoặc giới hạn khoảng cách đặt ấn tích.
- Chưa tính adds, Dash/i-frame, D05/D12 và combo pha 2 nối liền. Vị trí O của Vành kép lấy pose hợp lệ đầu tiên theo K-B §2.1. Hai mẫu sát tường không có cách đứng ngoài, nhưng vẫn né được bằng cách vào lõi.
