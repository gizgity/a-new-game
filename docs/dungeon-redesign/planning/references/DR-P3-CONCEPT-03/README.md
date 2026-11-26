# DR-P3-BUILD-T01 · Panel thưởng, build và vùng thao tác

Revision 1 · 2026-11-19 · DR-P3-CONCEPT-03 · **TARGET / APPROVED VISUAL**.

## Ảnh duyệt

| Tình huống | Ảnh ghép ở 1:1 CSS px |
| --- | --- |
| Đạt mốc, panel đóng | [320 dọc](images/M320-pending-compare.png) · [390 dọc](images/M390-pending-compare.png) · [844 ngang](images/L844-pending-compare.png) · [844 có inset](images/L844safe-pending-compare.png) · [1440 desktop](images/D1440-pending-compare.png) |
| Mở draft, xem trước rồi nhận một trong ba | [320 EN](images/M320-draft-en.png) · [390 VI](images/M390-draft-vi.png) · [844 EN](images/L844safe-draft-en.png) · [1440 VI](images/D1440-draft-vi.png) |
| Túi, ô và nâng cấp | [320 EN đầu panel](images/M320-build-en.png) · [320 EN cuộn đến nút cuối](images/M320-build-scrolled-en.png) · [844 EN cuộn đến nút cuối](images/L844safe-build-scrolled-en.png) |
| Phân giải và từ chối | [390 VI phân giải một bản](images/M390-salvage-vi.png) · [1440 EN support không hợp](images/D1440-reject-en.png) |
| Đang giữ ngắm kỹ năng phụ | [320 VI hủy bằng kéo](images/M320-aim-vi.png) · [844 EN hủy bằng kéo](images/L844safe-aim-en.png) · [1440 EN hủy RMB/Esc](images/D1440-aim-en.png) |
| Kiểm đọc trận và mép vùng chơi | [12 góc 320/390/1440](images/corners.png) · [390 crowd khi đóng, grayscale](images/M390-pending-gray.png) · [390 draft, grayscale](images/M390-draft-gray.png) · [1440 draft, grayscale](images/D1440-draft-gray.png) |

## Hành vi và dữ liệu hiển thị

| Trạng thái / trigger | Bố cục và hành vi mục tiêu | Nguồn dữ liệu khi tích hợp |
| --- | --- | --- |
| Đạt mốc mid, panel đóng | Nút **Thưởng sẵn sàng** ở cạnh minimap khi dọc/desktop, ở cột trái khi ngang. Combat và input tiếp tục. Cửa Boss/chuyển node vẫn bị chặn bởi pending. | `pending.kind`, `claimId` và `offers[]` từ Rewards. |
| Nhấn mở, hoặc đang ở cửa sổ chuẩn bị/sau Boss | Modal bắt input, đóng băng simulation, có hai vùng Thưởng và Kỹ năng khi cửa sổ có draft. Chuẩn bị dùng phần Kỹ năng. Sau Boss dùng cùng khung với tiêu đề theo loại thưởng và quyền chuyển node từ P5. Đóng trước claim giữ nguyên pending cùng thứ tự offer. | `window`, `pending` và trạng thái pause. Trạng thái không có offer ẩn vùng Thưởng hoặc hiện đã nhận theo receipt, không hiện offer giả. |
| Xem và nhận thưởng | Hiện đúng số offer hợp lệ, tối đa ba. Mỗi lựa chọn có glyph, tên, công dụng và đánh đổi phù hợp với kỹ năng. Nhấn thẻ chỉ chọn để xem. Nút Nhận gọi claim cho đúng lựa chọn, sau khi thành công người chơi có thể tiếp tục chỉnh build trong cùng cửa sổ. | `offers[]`, metadata R01/R02, `claimId`, token, `expectedBuildRev`, receipt. Ảnh draft dùng vector catalog mở sẵn seed thưởng 42, n1, A7/P7/P4. |
| Trang bị hoặc tháo | Ba ô và cấp sở hữu 3/2/2 socket. Chọn bản trong túi hoặc socket để xem, dùng nút để gắn/tháo. Túi gộp số lượng theo loại trên bề mặt, lệnh chọn một `copyId`. Ô phụ trống có dấu gạch và socket bị khóa. | `build.slots`, `copies[].location`, `ownedActives`, compatibility R02. |
| Nâng ô hoặc phân giải | Hiện cấp hiện tại → cấp kế, số mảnh và chi phí thật. Ca Cấp 2 → 3 có 3/4 mảnh nên nút bị khóa. Chọn Phân giải mở xác nhận một bản đang trong túi, ghi rõ mất bản đó và được 2 mảnh. | `slots[].level`, `shards`, `copyId`, kết quả giao dịch. Ca phân giải và nâng là snapshot minh họa độc lập. |
| Giao dịch bị từ chối | Giữ panel, lựa chọn và state đã trả về. Nêu nguyên nhân ở gần thao tác, ví dụ P8 không gắn vào main A1. Lỗi checkpoint giữ cửa sổ và có lối thử lại với cùng identity theo P5. | Lý do do transaction trả về. P6 lấy chuỗi vi/en theo key đến từ view model. |
| Đóng, mất focus hoặc đổi viewport | Modal có nút Đóng 44 px và vùng cuộn độc lập. Khi mở hoặc đóng, xóa held/preview/buffer và ngăn click-through. Blur/ẩn tab cần Tiếp tục. Manual cần press mới. Auto khi resume đọc mode và cadence còn lại. | Session/token, pause/input lifecycle của Actions và Rewards. |

## Bố cục bàn giao cho CODE-09 và P6

- **Dọc 320/390.** Joystick bên trái. Bên phải xếp Chính / Phụ 1 / Phụ 2 ở hàng trên và Lướt / Bình / Auto ở hàng dưới. Ca đang ngắm mới có hàng Hủy. Nút 44×44 CSS px, gap 4 px. Nút thông báo ở nửa trái HUD. Minimap tiếp tục ở nửa phải.
- **Ngang 844.** Cột trái tách nút thưởng và joystick. Cột phải dưới minimap chứa 2×3 nút và hàng Hủy. Ca inset minh họa 24 px hai bên và 10 px đáy, dùng playRect P1 đo với cùng inset.
- **Desktop.** Sáu nút trên một hàng dưới playRect. Trình bày phím LMB/Q/E/Space/F, giá trị/tình trạng của ô và Auto. Khi có CD, badge thời gian chiếm chỗ phím trên nút tương ứng. RMB/Esc hủy preview trước khi Esc có thể mở pause.
- **Panel mở.** Một cột offer ở portrait, ba cột ở 844/1440. Khung tối có đầu panel, tab và nút Nhận ở ngoài vùng cuộn. Bề rộng tối đa 680 CSS px. Ở 320, panel cao tối đa 590 CSS px để thành phần phía sau vẫn nhận diện được khi pause. Modal làm dịu cảnh, chỉ phần nội dung cuộn. Panel đóng trả toàn bộ playRect cho renderer.
- **Control state.** 24 px cho glyph điều khiển, 18 px trong socket, theo DR-P3-GLYPH-T01. Viền sẵn sàng, vòng và số cho CD, dấu gạch cho ô trống, chữ Bật/On cho Auto và số lượt bình. `2.4 s`, `×1` và các mảnh là giá trị mẫu. CODE-09 đọc CD/cadence/charge thật, dùng intent từ CODE-01 và i18n `t(key)` cho cả hai bộ từ điển.

Phạm vi visual rev1 gồm vị trí nút pending, các hàng điều khiển, vùng Hủy trong lane, trần chiều cao và bố cục xác nhận phân giải. K-U/P6 tiếp nhận envelope tương tác này để ráp shell, kiểm focus, click-through, modal và assist cùng playRect thực. Điều kiện mở/đóng, thưởng, chi phí, input và pause dẫn từ [Actions rev1](../../specs/DR-P3_ACTIONS.md), [Resolution rev1](../../specs/DR-P3_RESOLUTION.md) và [Rewards rev1](../../specs/DR-P3_REWARDS.md).

## Nguồn và kiểm đối chiếu

- Khung/inset lấy từ SVG gốc Q7B đã nghiệm thu. Bản ghép tái sử dụng glyph rev1 được duyệt ngày 2026-11-19 ở đúng cỡ, lấy preview trong board cho mục đích đối chiếu. Source/hình và quyền sử dụng của glyph theo [manifest CONCEPT-02](../DR-P3-CONCEPT-02/manifest-v1.json). Ticket này thiết kế bố cục với artwork sẵn có. ART-02 sở hữu export production.
- Nền seed 808 lấy từ một frame renderer P1 rev2. Các cặp crowd có thêm quái/cue được gắn vào ref của CONCEPT-01/02. Ca góc phòng dùng pose probe renderer, gồm bốn ảnh 320 mới chụp và ảnh 390/1440 từ review P1. [Nguồn renderer và truy vết P1](../../../evidence/DR-P1-REV2-REVIEW/REPORT.md).
- Header của fixture giữ locale của ảnh nguồn. Ngôn ngữ trong ảnh EN/VI áp dụng cho phần panel và điều khiển P3. Ảnh đang ngắm minh họa vùng hủy bằng cùng cảnh nguồn, còn preview điểm cast thuộc Actions.
- **Bố cục ảnh PASS.** Dùng Chrome headless ở DPR 1. Tất cả nút mẫu đạt 44×44 CSS px, control đóng nằm ngoài playRect và các vùng inset, panel không cuộn ngang. Ảnh 320/844 cho thấy vùng cuộn tới thao tác cuối. Các nút ngoài modal được đánh dấu inert trong mẫu.
- **So ảnh PASS.** 17 phép so baseline/ảnh ghép khi đóng giữ nguyên từng pixel trong playRect, gồm 12 pose góc. Tìm được Player và cue khi so cùng ảnh crowd và grayscale. Viền và glyph lấy lại palette Art Bible. Tỷ lệ camera, chiều cao Player và hướng actor đọc từ baseline; chiều sâu/handedness/animation không áp dụng cho panel và glyph phẳng. [Trace hình học và ảnh](capture-v1.json).
- Review này dựa trên bản ghép tĩnh và dữ liệu minh họa. Simulation P3, thao tác touch và keyboard/mouse trong game, focus/scroll trên thiết bị thật, hiệu năng, Safari/iOS và thiết bị có tai thỏ vật lý còn chờ kiểm. [Manifest và SHA-256](manifest-v1.json) · [Card A-H2](../../../../combat-v2/tasks/DR-P3-CONCEPT-03.md).

Người dùng xác nhận **“duyệt”** ngày 2026-11-19, trả lời trực tiếp bộ ảnh **DR-P3-BUILD-T01 rev1**. Phạm vi duyệt gồm bố cục panel, thứ tự đọc và vùng thao tác trên mobile/desktop. CODE-09 cần spec lock DR-P3 trước khi tích hợp.
