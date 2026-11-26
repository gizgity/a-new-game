# DR-P4-SPEC-05 — Đưa thiết kế Seal Binder Ấn Truy vào K-B

Parent milestone: DR-P4
Kind: SPEC
Status: DONE · DESIGN PROBE PASS
Revision: 1
Dependencies: DR-P4-CONCEPT-02, DR-P4-SPEC-03
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-SPEC-05.md)

Người dùng duyệt [concept Seal Binder rev2](../references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json) ngày 26-11. Hướng trận ở [DIRECTION.md](../references/DR-P4-CONCEPT-02/rev2/DIRECTION.md) thay ba hàng Binder của R08 và K-B rev5 §2.3, theo tiền lệ Archer ở SPEC-04.

## Phạm vi

- Thêm K-B §2.6 Seal Binder · Ấn Truy và thay ba hàng Binder trong §2.3 bằng năm đòn: Ấn truy, Vành kép, Thập tự ấn, Giáng ấn, Kích ấn.
- Ghi đủ các phần sau:
  - Vòng đời ấn tích: tạo, giới hạn 4/5, thay cái cũ nhất, tiêu khi kẹt hoặc Kích ấn, reset/chết/cleanup.
  - Snapshot của dấu đuổi theo từng lần khóa.
  - Cửa kẹt 120 tick ×1,5 theo cùng quy tắc hở chuông Archer với K-A.
  - Thứ tự chọn đòn hai pha và hai combo pha 2.
  - Cách xen tiếp viện và chuyển pha.
- Dùng nhịp đã sửa theo [probe dư tick](../evidence/DR-P4-CONCEPT-02-R2/README.md) và chạy lại probe với bảng cuối. Bổ sung ca probe chưa phủ:
  - dấu đuổi chồng nhau
  - bố cục ấn tích xấu nhất do người chơi tạo, hoặc luật giới hạn khoảng cách đặt
  - D05/D12 với các khe hẹp hơn
  - combo pha 2 nối liền
- Cập nhật vector Binder trên datum và mask K-W. Thực hiện: vector B-01–B-17 trong evidence SPEC-05 thay phần Binder của vector SPEC-01/02/03. Không đổi HP 2.400, tiếp viện, Warden, Archer hay Regent.
- Đồng bộ ART-02, CODE-01/02/05/06 và VERIFY-01 theo design đã chọn. Người dùng chỉ dẫn sprite Binder vẽ bằng code từ concept: “chỉ cần concept đủ để m có thể vẽ lại, tạo sprite bằng code là đủ”. Ghi chỉ dẫn này vào ART-02 dưới dạng phạm vi chờ quyết định. Thay quy tắc art hiện hành cần `$design-decision` trước khi làm ART-02.
- Không làm artwork production hoặc runtime trong ticket.

## Acceptance

- [x] K-B có §2.6 và bảng §2.3 mới. Target index §5 trỏ tới approval rev2.
- [x] Probe chạy lại với bảng cuối. Mọi ca bắt buộc có witness theo K-B §4.2 (yêu cầu ≥0), dư nhỏ nhất đo được 1 tick (Vành kép, Giáng ấn); mục tiêu ≥2 của ticket không đạt ở hai đòn này, có ca chồng dấu và bố cục ấn tích xấu nhất.
- [x] Vector cho CODE: tạo, tiêu và reset ấn tích, kẹt, combo, wave và cleanup.
- [x] Ticket downstream đồng bộ, PROGRESS và handoff cập nhật.

## Kết quả · 2026-11-26

[K-B rev6](../specs/DR-P4_BOSSES.md#26-seal-binder--ấn-truy) thay ba hàng Binder và thêm §2.6. [Probe](../evidence/DR-P4-SPEC-05/README.md) chạy trên 24 datum × 7 vị trí × 3 cấu hình. Ba vị trí bắt buộc có witness cho mọi đòn. Dư nhỏ nhất:
- Ấn truy pha 2 cap 0,31D, khoảng 2 tick.
- Vành kép 1.
- Thập tự ấn 3.
- Giáng ấn 1.
- Kích ấn 15.

17 vector B-01–B-17 bàn giao CODE.

**Khác với bảng DIRECTION đã duyệt,** chỉnh theo probe:
- Lõi Vành kép nổ C+30, không phải C+28 (dư 0 → 1 tại cap).
- Thập tự ấn dùng ≤3 ấn tích mới nhất, kèm luật bỏ dần và thay lượt.
- D05 không áp Giáng ấn, vì có D05 thì không còn lối né.
- Ấn tích gộp khi cách nhau <1,5D.
- Kích ấn bỏ dần ấn tích không có witness.

Năm đòn, nhịp chính, cửa kẹt và combo giữ nguyên.

Giới hạn: chưa có adds sống, Dash, frame-time. WAIT ở vị trí không bắt buộc cần runtime chứng minh trận vẫn tiến. ART-02 chờ `$design-decision` cho sprite vẽ bằng code.

**Người dùng chấp nhận phần chỉnh ngày 2026-11-26:** “Accept tweaks”. Áp cho năm điểm khác DIRECTION ở trên: lõi Vành kép C+30, Thập tự ấn ≤3 ấn tích mới nhất cùng luật bỏ dần và thay lượt, D05 không áp Giáng ấn, gộp ấn tích <1,5D, Kích ấn bỏ dần. Đây là chấp nhận design, chưa phải lock P4 hay playtest.
