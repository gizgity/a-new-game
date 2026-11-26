# DR-P4-SPEC-05 · Probe Seal Binder Ấn Truy

Status: DESIGN PROBE PASS cho vị trí bắt buộc · 2026-11-26

[probe.mjs](probe.mjs) chạy trên 24 datum K-W v3 của SPEC-03, digest khớp. Mỗi datum có bảy vị trí, chia ba cấu hình: base, cap (D05 ×1,15) và cap+B06 (Player ×1,2). Luật theo K-B §4.2:
- 12 tick phản ứng, tới điểm an toàn ít nhất một tick trước hit.
- Đi thẳng tám hướng, sweep r16 trên mask engaged, không xuyên thân Boss.
- Khoảng cách ≥0,25D tới hợp vùng nguy hiểm.
- Đòn nhiều lớp tính lại 12 tick phản ứng sau khi lớp trước tắt.

[Kết quả thô](results.json) · chạy bằng Node có `module.registerHooks`:

~~~powershell
& "C:\Program Files\nodejs\node.exe" docs/dungeon-redesign/planning/evidence/DR-P4-SPEC-05/probe.mjs
~~~

## Cách đo từng đòn

- **Ấn truy.** Ba dấu đuổi, mỗi dấu khóa vị trí Player live ở tick 0/14/28, nổ sau cue. Player chạy thẳng từ tick 12, có thể rẽ một lần sau dấu đầu (64 chính sách). Đo cả dấu trước còn chờ nổ chồng lên đường thoát. Ba tâm dấu của witness thành bố cục ấn tích thực cho Thập tự ấn và Kích ấn.
- **Vành kép.** Có hai cách né. A: đứng ngoài dải. B: vào lõi (cách thân Boss ≥ r Boss + r Player + 0,25D), rồi sau khi dải tắt bước ra qua 3,5D trong 30 − 6 − 13 bước.
- **Thập tự ấn, Kích ấn.** Xét Player bắt đầu ở cuối Ấn truy và đứng ngay trên từng ấn tích (ca dụ Giáng ấn). Lấy ca xấu nhất. Nhánh nổ được tính như cùng lúc, cách tính bảo thủ.
- **Giáng ấn.** Bóng khóa ngay tại Player, giáng sau 28 tick. Đo cả hai ca có và không áp D05.
- **Stress ấn tích.** Cụm vuông và lục giác dày 1,5D và 2D quanh Player, có luật dự phòng bỏ dần ấn tích cũ nhất.

## Kết quả (dư nhỏ nhất, đơn vị tick theo K-B; Ấn truy tính bằng D vượt khoảng cách)

| Đòn | base | cap | cap+B06 | Ghi chú |
| --- | --- | --- | --- | --- |
| Ấn truy cue 30 | 0,80D | 0,58D | 1,04D | Không WAIT |
| Ấn truy pha 2 cue 28 | 0,53D | 0,31D (≈2 tick) | 0,71D | Không WAIT |
| Vành kép, lõi ở C+30 | 19 | 1 | 2 | Bắt buộc không WAIT. Vị trí sát cửa có WAIT khi thiếu pose 3,5–4,5D. |
| Thập tự ấn, 3 ấn tích mới nhất, trục F/N | 3 | 3 | 4 | 48/168 WAIT ở vị trí không bắt buộc |
| Kích ấn cue 44 | 18 | 15 | 17 | Không WAIT |
| Giáng ấn có D05 | 1 | WAIT ở mọi ca | 2 | Không đạt, nên D05 không áp |
| Giáng ấn không D05 | 1 | 1 | 3 | Đạt |
| Combo Vành kép → Kích ấn | 18 | 16 | 18 | Từ điểm cuối witness Vành |

Luật dự phòng với cụm dày (bỏ ấn tích cũ nhất tới khi có witness):
- Cụm 1,5D: Kích ấn và Thập tự ấn luôn có witness, giữ ít nhất 1 ấn tích.
- Cụm 2D: Kích ấn luôn có witness.
- Cụm 2D: Thập tự ấn vẫn WAIT ở 48–72 lượt xuất phát. K-B §2.6 thêm luật thay lượt để trận không kẹt.

## Giới hạn

- Chính sách đi của Player là đường thẳng hoặc rẽ một lần. Witness đủ chứng minh có đường né, không mô hình cách người chơi thật đi.
- Thập tự ấn và Kích ấn được tính như nổ cùng lúc. Dư thật lớn hơn.
- Chưa có thân adds sống, Dash, áp lực đạn và frame-time. Phần này thuộc CODE/VERIFY.
- WAIT ở vị trí không bắt buộc là kết quả hợp lệ theo §4.2. Runtime phải chứng minh trận vẫn tiến.

## Vector cho CODE

Kỳ vọng theo K-B rev6 §2.6. Tick tính từ S của từng cue. CODE dựng fixture rồi so snapshot.

| ID | Thiết lập | Kỳ vọng |
| --- | --- | --- |
| B-01 | Ấn truy, Player chạy thẳng từ tick 12 | Tâm dấu = vị trí Player ở tick 0/14/28. Deadline 30/44/58. Ba ấn tích tạo ở đúng deadline, markSeq tăng dần. |
| B-02 | Ấn truy, Player đứng yên | Trúng dấu 1 (10). Dấu 2 và 3 cùng tâm nên gộp, còn 1 ấn tích, cũ bị tiêu theo luật <1,5D. |
| B-03 | Dấu 2 chụp lúc Player ngoài LOS từ O | Dấu 2 bỏ, không có ấn tích. Dấu 3 vẫn chạy, đòn kết thúc ở deadline dấu 3. |
| B-04 | Pha 1 có 4 ấn tích, Giáng ấn trượt | Ấn tích cũ nhất bị tiêu, ấn tích mới tại L. Tổng vẫn 4. |
| B-05 | Giáng ấn, L cách ấn tích 0,59D | Kẹt 120 tick từ deadline, ấn tích đó bị tiêu, không tạo ấn tích mới. Hit trực tiếp 21,5 thành 32,25 trước defense. Echo giữ hệ số thường. Hết kẹt ở +120, lượt mới sớm nhất +144. |
| B-06 | Giáng ấn, L cách ấn tích 0,61D | Không kẹt. Tạo ấn tích tại L. |
| B-07 | Giáng ấn, L sát tường không đặt được thân r1D | Giữ O, vẫn giáng tại L, xét kẹt như B-05/B-06. |
| B-08 | Giáng ấn không đủ điều kiện khóa ở S+30 | Bóng tiếp tục đuổi, tái kiểm mỗi 6 tick, quá S+60 trả `WAIT`, không hit. |
| B-09 | Vành kép, Player trong lõi 2,9D | Lớp 1 không trúng. Không ra qua 3,5D trước C+30 thì trúng lớp 2 (18). |
| B-10 | Thập tự ấn với 5 ấn tích | Tập lấy 3 mới nhất. Chữ thập nổ ở C, C+10, C+20 theo thứ tự tạo. Ấn tích còn nguyên. |
| B-11 | Thập tự ấn, tập 3 không có witness | Bỏ dần ấn tích cũ nhất. Tập rỗng thì chữ thập qua P. Vẫn không có witness thì thay bằng Kích ấn hoặc Ấn truy và ghi lý do. |
| B-12 | Kích ấn với 4 ấn tích, 1 cái làm mất witness | Ấn tích cũ nhất bị bỏ khỏi tập và còn lại. Ba cái nổ ở C, C+12, C+24 rồi bị tiêu. |
| B-13 | Đầu lượt có 3 ấn tích ở pha 1 | Chèn Kích ấn, rotation không đếm lượt chèn. |
| B-14 | Batch đưa HP từ 51% xuống 49% giữa Vành kép | Đòn hiện tại chạy hết. Admission kế tiếp dùng pha 2, bắt đầu cặp theo vị trí rotation. Ấn tích giới hạn 5. |
| B-15 | Cặp Ấn truy → Giáng ấn pha 2 | Giáng ấn mở cue ngay sau active dấu 3, không hồi/gap. Mốc wave 75/50/25 trong cặp chỉ cue sau nhịp. |
| B-16 | Terminal (Player chết hoặc Binder chết) khi đang kẹt và có 5 ấn tích | Dọn ấn tích, bóng, kẹt theo token tại T. Không hit/kill thêm. |
| B-17 | D05 cap 1,15 | Disk Ấn truy/Kích ấn r 1,725D, vành ngoài 5,75D. Lõi 3,5D và Giáng ấn 1,6D giữ nguyên. |
