# DR-P5-UI-T01 rev1 · Concept & Mockup UI Cây hành trình, Unlock và Kết quả

**Trạng thái:** `PROPOSED · AWAITING USER VISUAL APPROVAL` (chưa phải runtime, chưa viết code/CSS production).  
**Ngày tạo:** 2026-11-28 · **Ticket:** [DR-P5-CONCEPT-01](../../../tickets/DR-P5-CONCEPT-01.md) · **Card A-H2:** [DR-P5-CONCEPT-01](../../../../../combat-v2/tasks/DR-P5-CONCEPT-01.md) · **Spec nguồn:** [K-X rev3 §2–6](../../../specs/DR-P5_EXPEDITION.md).

Mở bản tương tác cục bộ để bấm chuyển qua cả 9 trạng thái và đổi `VI / EN` / `Gray`: **[mockup.html](mockup.html)**.

---

## 1. Bộ ảnh Mockup đa viewport (320 / 390 / 844 / 1440 & Thang xám)

Tất cả 17 ảnh được chụp bằng Chrome headless trên chính `mockup.html` (`?bare=1`), đồng bộ hệ màu tối/đá khắc/viền vàng đồng–ngọc bích–san hô của [dungeonP3.css](../../../../../../src/ui/dungeonP3.css) và [ART_BIBLE.md](../../../../../../ART_BIBLE.md), **không thêm 22 icon mod trang trí** (tuân thủ R11).

| Nhóm màn hình | Mobile 320 | Mobile 390 | Ngang 844 | Desktop 1440 | Thang xám |
| --- | --- | --- | --- | --- | --- |
| **Tree 9 nấc + Preview mod & `+0`** | [320 VI](images/M320-tree-preview-vi.png) | **[390 VI (Target chính)](images/M390-tree-preview-vi.png)** | [844 VI](images/L844-tree-preview-vi.png) | [1440 VI](images/D1440-tree-preview-vi.png) · [1440 EN](images/D1440-tree-preview-en.png) | [390 Gray](images/M390-tree-preview-gray.png) |
| **Menu + Ascension 0–4 + Continue** | [320 EN](images/M320-menu-en.png) | [390 VI](images/M390-menu-vi.png) | [844 VI](images/L844-menu-vi.png) | [1440 VI](images/D1440-menu-vi.png) | [1440 Gray](images/D1440-menu-gray.png) |
| **Unlock Catalog (9 mục / 365 điểm)** | — | [390 VI (5/9)](images/M390-unlock-vi.png) | — | [1440 VI (Full 9/9 + điểm dư)](images/D1440-unlock-full-vi.png) | — |
| **Summary Victory / Defeat** | — | [Victory 390](images/M390-victory-vi.png) · [Defeat 390](images/M390-defeat-vi.png) | — | — | — |
| **Lỗi Storage Retry & Corrupt Reset** | — | [Storage Retry 390](images/M390-storage-error-vi.png) · [Corrupt Reset 390](images/M390-corrupt-vi.png) | — | — | — |

### Các quyết định bố cục chính cần duyệt
1. **Cây 9 nấc (`Tree`):** hiển thị từ nấc `D1` (đáy) lên `D9` (`Abyss Regent`, đỉnh) với cạnh nối SVG phẳng không cắt chéo. Trạng thái node tách biệt bằng **cả hình dạng viền, nhãn chữ (`ĐÃ QUA`, `MỞ`, `KHÓA`, `CUỐI`), gạch ngang và độ tương phản** — đọc rõ trong thang xám mà không phụ thuộc màu. Trên màn rộng (≥820 px: 844 ngang & 1440 desktop), panel Preview đặt cạnh cây (2 cột); trên điện thoại dọc (320/390), panel Preview xếp ngay dưới cây.
2. **Node Preview & Cảnh báo `+0`:** tách hai vùng rõ ràng: **(1) Modifier mới của node** và **(2) Tổng tích lũy sau khi vào node**. Dùng nhãn text ngắn (`BUFF` viền đơn ngọc `#9dffe2`, `DEBUFF` viền kép san hô `#ff8578`, `CAP +0` khung vàng `#ffe599`) kèm banner giải thích khi mod chạm cap (`+0`, không reroll). Tuyệt đối không tạo 22 icon mod trang trí (R11). Nút **Hủy xem trước** và **Vào Hầm (Khóa nhánh)** đặt cuối panel.
3. **Menu + Ascension 0–4 + Continue:** tách thẻ **Hành trình đang dở** (nấc hiện tại, Ascension, điểm đã chốt) ở đầu để người chơi quay lại ngay; dãy 5 nút Ascension (`A0`–`A4`) hiện hệ số điểm (`×1.00`..`×1.60`) và trạng thái khóa/mở kèm bảng tác động HP/Damage/điểm full-clear.
4. **Unlock Catalog 9 mục (365 điểm):** dạng lưới 1 cột (mobile) / 2–3 cột (tablet/desktop), phân biệt rõ 3 trạng thái (**Đã mở**, **Mở khóa · giá**, **Thiếu điểm · giá**), ghi chú *"Chỉ áp dụng cho hành trình kế tiếp"*. Khi mở đủ 9/9, hiện banner hoàn thành catalog và tiếp tục hiển thị điểm Meta dư (không thêm cosmetic hay sink mới).
5. **Summary & Hộp thoại lỗi Storage/Corrupt:** Victory nêu rõ breakdown điểm Boss + thưởng hoàn thành + mở khóa Ascension kế; Defeat nhấn mạnh giữ 100% điểm Boss trước và `+0` cho Boss hiện tại (kể cả đồng tử trận). Hai hộp thoại `role="alertdialog"` hiển thị đúng yêu cầu K-X §5.4: **Thử lưu lại** (giữ nguyên RAM/màn hiện tại) và **Đặt lại hồ sơ hầm ngục** (sau khi đã backup 1 lần, không đụng save Arena cũ).

---

## 2. Đối chiếu ≥3 game tương tự (theo AGENTS.md)

| Game & nguồn tham khảo | Điều quan sát được | Điểm vận dụng cho CURSEBREAK | Giới hạn áp dụng |
| --- | --- | --- | --- |
| **Slay the Spire** (Mega Crit — PC & bản mobile iOS/Android). Nguồn đối chiếu: bố cục bản đồ DAG đa tầng trên mobile/PC và thảo luận cộng đồng về portrait vs landscape ([Reddit r/slaythespire](https://www.reddit.com/r/slaythespire/)). | Cây DAG đi từ đáy lên đỉnh, đường đã đi tô đậm, nhánh khả dụng nổi sáng, nhánh bỏ qua mờ đi. Bản port mobile giữ nguyên bố cục ngang của PC nên khi ép dọc bị co hẹp, nút nhỏ khó bấm. | Dùng cấu trúc DAG 9 tầng đáy→đỉnh với mã hóa trạng thái bằng cả đường nối + viền + nhãn. **Thiết kế responsive riêng** cho dọc 320/390 (1 cột cuộn dọc, nút ≥44 px) và ngang 844 / desktop 1440 (2 cột Tree + Preview). | Không dùng hệ thống icon loại phòng (quái/shop/lửa trại) vì mọi node của CURSEBREAK đều là hầm + Boss, khác nhau ở Boss profile và 1–4 modifier. |
| **Last Epoch — Monolith of Fate** (Eleventh Hour Games — PC). Nguồn đối chiếu: tài liệu chính thức Echo Web & Echo Modifiers ([lastepoch.com](https://lastepoch.com/)). | Khi xem một node Echo trước khi bước vào, UI tách rõ **phần thưởng/mục tiêu của node** với **danh sách modifier đang tích lũy** để người chơi tránh cộng dồn sát thương/HP quái quá ngưỡng chịu đựng ở Corruption cao. | Tách panel Preview thành hai khối **Modifier mới của node** và **Tổng tích lũy sau khi vào**, đồng thời bổ sung cảnh báo **`CAP +0`** khi tuyến hiện tại đã chạm trần modifier. | Không dùng cơ chế đếm ngược duration từng mod (mod của CURSEBREAK giữ xuyên tới nấc 9) và không mở lưới vô tận dạng mạng nhện. |
| **Hades — Mirror of Night & Pact of Punishment** (Supergiant Games — PC & iOS 2024). Nguồn đối chiếu: Mirror of Night / Pact of Punishment ([Hades Wiki](https://hades.fandom.com/wiki/Mirror_of_Night), [Supergiant iOS](https://www.supergiantgames.com/blog/hades-netflix-games-ios-now-available/)). | Bảng mở khóa meta (Mirror) tách hẳn khỏi màn trận, cho thấy rõ mục đã mở, giá mua và số điểm hiện có; bảng tăng độ khó (Pact/Heat) đặt ngay trước khi bắt đầu lượt mới kèm thông số thưởng theo cấp độ. | Đặt **Unlock Catalog** và **Ascension 0–4** ở luồng Menu giữa các lượt, khóa không cho mua unlock giữa chừng khi đang dở run, và hiện bảng thông số HP/Damage/điểm full-clear ngay dưới nút chọn Ascension. | Không làm hệ thống 2 mặt talent (xanh/tím) hay bật từng điều kiện Heat lẻ; CURSEBREAK dùng đúng 9 mục unlock (365 điểm) và 5 cấp Ascension tuyến tính A0–A4. |

---

## 3. Kiểm tra kỹ thuật tự động (Chrome Headless)

Bằng chứng đo DOM tự động lưu tại [capture-v1.json](capture-v1.json):
- **Tổng ảnh chụp:** `17/17` ảnh qua 4 viewport (`320×640`, `390×844`, `844×390`, `1440×900`), cả hai ngôn ngữ `vi` và `en`, và 2 ảnh thang xám (`filter: grayscale(1)`).
- **Tràn ngang (`overflowX`):** `0/17` ca (`scrollWidth <= clientWidth` trên mọi màn hình kể cả 320 px).
- **Kích thước vùng chạm (`≥44×44 CSS px`):** `0/17` ca vi phạm (`anySmallTarget: false`, mọi nút tương tác chính đo thực tế đều đạt `≥44 CSS px`).
- **R11 (không thêm 22 icon mod):** PASS — chỉ dùng thẻ typography + viền phân cấp (`BUFF` / `DEBUFF` / `CAP +0`).
- **Tương phản thang xám:** PASS trên cả [390 Tree+Preview Gray](images/M390-tree-preview-gray.png) và [1440 Menu Gray](images/D1440-menu-gray.png) — phân biệt rõ `ĐÃ QUA`, `MỞ`, `KHÓA`, `CUỐI` và các nút chính/phụ/khóa.

---

## 4. Phạm vi trình duyệt và giới hạn

- **Cần người dùng duyệt (`DR-P5-UI-T01` rev1):** bố cục và thứ bậc thông tin cho 5 màn hình ngoài trận (Tree 9 nấc, Node Preview + cảnh báo `+0`, Menu + Ascension 0–4 + Continue, Unlock 9 mục + trạng thái full 9/9, Summary Victory/Defeat + 2 hộp thoại Storage Retry/Corrupt Reset) trên 320/390/844/1440.
- **Giới hạn:** đây là mockup tĩnh/tương tác HTML-CSS phục vụ duyệt thiết kế, chưa nối với logic `expedition.ts` / `localStorage` thật và chưa kiểm chạm/cuộn trên điện thoại thật (Safari/iOS). Các kiểm chứng runtime sẽ thực hiện ở `DR-P5-CODE-03`, `DR-P5-CODE-04` và `DR-P5-VERIFY-01` sau khi khóa `DR-P5_LOCK.json`.
