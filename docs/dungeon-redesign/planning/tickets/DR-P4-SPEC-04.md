# DR-P4-SPEC-04 — Đưa thiết kế Void Archer được chọn vào K-B

Parent milestone: DR-P4
Kind: SPEC
Status: DONE · DESIGN PROBE PASS
Revision: 1
Dependencies: DR-P4-CONCEPT-01, DR-P4-SPEC-03
Lock binding: NOT_LOCKED
Execution card: [A-H2](../../../combat-v2/tasks/DR-P4-SPEC-04.md)

Người dùng duyệt [concept Sếu Khâm Liệm rev2](../references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json) ngày 25-11. [K-B rev5](../specs/DR-P4_BOSSES.md#25-void-archer--sếu-khâm-liệm) ghi delta R08 và hợp đồng trận hiện hành.

- Ghi delta đúng revision được chọn vào K-B. Thay timeline/shape, thứ tự chọn đòn, gục/chuông, sweep theo tick, va chạm đồng thời, chỗ đóng đinh và thử lại khi điều kiện mất hiệu lực. Làm rõ đòn trực tiếp, auto-aim và hệ số sát thương với K-A.
- Cập nhật vector SPEC-01/02/03 đúng phần Archer. Kiểm thực trên datum và mask K-W, có ca nhử thành công, hụt do sai trục, cận/xa, mất đinh khi reset/chết, wave vượt nhiều ngưỡng, tie gate/đinh/Player, D03/04/05/12, bước chéo và hai lối đi bộ ở mép. Kết quả cũ chỉ chứng minh bộ ba đòn rev1.
- Đồng bộ ART-01, CODE-01/02/05/06 và VERIFY-01 theo đúng design đã chọn. Giữ Binder/Warden/Regent tách khỏi ngoại lệ Archer. Bàn giao source hash, kết quả từng ca, giới hạn actual/playtest và điều kiện audit/lock P4. Không làm artwork production hoặc runtime trong ticket.

## Kết quả

[Probe và vector](../evidence/DR-P4-SPEC-04/README.md) ghi kết quả trên 24 datum, bảy vị trí và ba cấu hình. Các điểm sát mép có thể cần dịch tối đa 2D trước khi khóa điểm đóng đinh. Đã đồng bộ ticket downstream và đánh dấu bằng chứng Archer rev4. Wave, damage và cleanup còn phải đối chiếu runtime với vector SPEC-04.
