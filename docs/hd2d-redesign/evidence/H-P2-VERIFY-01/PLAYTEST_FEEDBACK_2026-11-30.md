# H-P2 Playtest Feedback — User Review (`2026-11-30`)

- **Milestone:** `H-P2` (`hd2d-redesign`, branch `spike/hd2d-redesign`)
- **Kết quả Playtest:** **`CHANGES_REQUESTED` (CHƯA NGHIỆM THU)**
- **Chỉ dẫn của User:** *"chỉ ghi nhận, sẽ làm trong next tiếp theo"* (chưa sửa code/asset/spec trong phiên này).

---

## Danh sách điểm ghi nhận từ User Playtest

1. **Sàn (Floor):**
   - **Đánh giá:** Ổn (giữ làm điểm neo tốt).
2. **Tường & Tường Nam (Walls & South Wall):**
   - Tường hiện chưa đạt độ sắc nét/đồng bộ, nhìn **chắp vá và không rõ ràng** → cần nghiên cứu tham khảo thêm các game khác về asset tường và làm lại.
   - **Tường Nam:** Thay vì làm bản chất tường thấp sẵn (cutaway thấp cố định), nên thể hiện theo hướng **tường bình thường nhưng bị ẩn/mờ bớt 1 phần** để thấy nhân vật phía sau.
3. **Đồng bộ Pixel Art, Chiều sâu 2.5D & Kiểm soát Bloom:**
   - Quái và nhân vật hiện **chưa có cảm giác 2.5D / chiều sâu, khá phẳng**, và độ sắc nét chưa tương thích với môi trường xung quanh.
   - **Định hướng đồng bộ cần chốt ở bước kế:** Đã chọn **Pixel Art** thì nên đồng bộ toàn diện (nhân vật, quái, môi trường, UI/UX) ở cùng một chuẩn sắc nét (không cần ép "HD" lệch tông; có thể vẽ lại asset riêng nếu cần).
   - **Bloom:** Cần **giảm Bloom**, không lạm dụng; ưu tiên chỉ kích hoạt Bloom có chủ đích cho **skill lúc bùng nổ**.
4. **Chưa nghiệm thu được Skill & Yêu cầu Dev Control Panel:**
   - Chưa thể nghiệm thu skill do chưa trang bị/chuyển nhanh được skill trong lúc test.
   - Yêu cầu xây dựng **bảng điều khiển Dev** mở bằng phím tắt (agent tự chọn phím tắt tiện dụng), cho phép tùy chỉnh trực tiếp toàn bộ các thiết lập có thể chỉnh của game để phục vụ nghiệm thu mà không cần sửa code:
     - Trang bị / chuyển đổi skill nhanh
     - Bật / tắt AI quái (hành động hoặc đứng yên)
     - Vào / ra phòng Boss tức thì
     - Các tham số cấu hình game hữu ích khác cho việc kiểm thử (ví dụ god-mode/HP, spawn quái/pack, tốc độ/bloom/debug…).
5. **Hiệu năng (Performance):**
   - **Chưa đạt — thường xuyên giật lag.** Cần đo profile thực tế và xử lý dứt điểm nguyên nhân giật/khựng khung hình trước khi trình nghiệm thu lại `H-P2`.

---

## Tác động lên Spec & Quy trình cho lượt `next` kế tiếp
- Vì mục (2) và (3) chạm vào thiết kế đã khóa trong `H-P2_LOCK.json` rev1 (`K-A1`: tường Nam cutaway thấp cố định, ngưỡng Bloom môi trường, chuẩn pixel scale/asset tường & nhân vật), lượt `/feature-planning next` kế tiếp cần:
  1. Đề xuất phương án chi tiết (kèm nghiên cứu 3 game tham khảo cho tường + tường Nam ẩn động, chiều sâu 2.5D cho pixel actor, giảm Bloom, và thiết kế Dev Control Panel) → đánh dấu phần spec bị ảnh hưởng là `STALE` và xin User duyệt delta/rev2 trước khi sửa production.
  2. Profile & xử lý triệt để vấn đề hiệu năng giật lag.
  3. Cung cấp Dev Control Panel để User kiểm thử được cả skill, AI quái và phòng Boss khi nghiệm thu lại `H-P2`.
