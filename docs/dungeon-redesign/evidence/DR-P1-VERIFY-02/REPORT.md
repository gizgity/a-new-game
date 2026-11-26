# DR-P1-VERIFY-02 — Camera, minimap và hình ảnh

Ngày 2026-11-19 · DR-P1 lock rev1 · Candidate local trên `codex/dungeon-skill-rework`, nền `dc16744`. [Tệp và SHA-256](../DR-P1-VERIFY-01/candidate.json).

## Đối chiếu ở tỷ lệ chơi

| Nội dung | Before | Target được duyệt | Actual |
| --- | --- | --- | --- |
| Mốc Player, pocket và crowd | [Q7C 390](../../../q7c/runtime/after-crowd-390.png) · [Q7C desktop](../../../q7c/runtime/after-crowd-1440.png) | [ENV PACK V1](../../planning/references/DR-P1-VISUAL-PACK/v1/index.html) | [C01](../../planning/evidence/CODE-06/C01-390-center-locked-color.png) · [C08](../../planning/evidence/CODE-06/C08-390-center-locked-color.png) · [C00](../../planning/evidence/CODE-06/C00-390-center-locked-color.png) · [C07 gray](../../planning/evidence/CODE-06/C07-320-center-locked-gray.png) |
| Lanes, scale, mép tường và góc | [Q7C 320](../../../q7c/runtime/after-crowd-320.png) · [Q7C 844](../../../q7c/runtime/after-crowd-844.png) | [Camera V7](../../planning/references/DR-P1-CONCEPT-02/v7/index.html) | [320](M320-entry.png) · [390](M390-entry.png) · [844 có inset](L844-safe-entry.png) · [một góc](M390-NW.png) · [56 ca cùng scale](matrix.json) |
| Fog và bốn cửa | [Q7C HUD](../../../q7c/runtime/after-crowd-390.png) | [Minimap vi](../../planning/references/DR-P1-VISUAL-PACK/v1/minimap/state-board-vi.png) · [ENV gate](../../planning/references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md#4-gate-states-và-occlusion) | [Minimap vi 320](../../planning/evidence/CODE-05/320-vi.png) · [Minimap en desktop](../../planning/evidence/CODE-05/1440-en.png) · [Cửa mở](../../planning/evidence/CODE-06/C00-390-gate-open-color.png) · [Cửa engaged](../../planning/evidence/CODE-06/C00-390-gate-engaged-color.png) · [Cửa pending](../../planning/evidence/CODE-07/scenario-pending.png) |

- **W07 PASS kỹ thuật.** Sáu viewport và hai hàng inset mô phỏng khớp playRect, map slot và zoom của C2. Hai trục giữ vòng 7D cộng margin 0,25D. Phép chiếu thuận/ngược khớp trong sai số 0,00001 world px ở 56 pose. Minimap thụ động, HUD nằm ngoài playRect, ba nút đạt tối thiểu 44 CSS px. C2 không phát shake trong fixture. [Matrix](matrix.json)
- **Input/motion PASS kỹ thuật.** Touch qua M05 và O01, keyboard qua cửa, chuột có hướng ngắm tại vị trí con trỏ. Blur/resize và resume hủy input cũ. Trace cho thấy camera theo Player trước cửa và snap lúc gate chuyển engaged. [Trace](follow.json) · [Clip Phaser](gate-follow.webm) · [Lifecycle desktop/touch](../../planning/evidence/CODE-07/flows.json)
- **W09 PASS kỹ thuật cho fixture.** Đã xem native ảnh center, crowd ở ba kiến trúc, gray 320, foreground, các góc và gate so với target. Renderer giữ scale/root của atlas và mask. Player/cue trên phần che của tường, cutaway ưu tiên nhóm giao với Player/cue. Khoảng nhìn ngoài map là void. Ca so sánh dùng pose hợp lệ, roster tĩnh hoặc subset khớp ảnh chuẩn và cue có chủ đích. 0 texture chunk và child của view sau hủy. Cảnh chạy từ URL có toàn bộ roster tương ứng trong tầm camera. [Renderer traces](../../planning/evidence/CODE-06/frames.json) · [Ma trận bản chạy](matrix.json)
- **Bản build.** Chín ca preview local 320/844/1440 vào scene và nhãn không tràn. Q7C mặc định boot ở URL gốc trong lượt smoke riêng. [Preview traces](preview.json)

## Đối chiếu số liệu P1 với mốc Atlas đã khóa

C00 thực tế có 45 pack, 644 thành viên. Tuyến chính dài 149,79D, đạt 598/661 kill-weight và 80/80 elite units. Chín ca G2 phủ 45–70 pack, 405–1.750 thành viên và tuyến chính 149–209,79D. Tọa độ thực khớp worksheet đã khóa, có cận khoảng cách cụm 3–5,626D ở ca được audit. Crowd 150 trong ca stress là roster tĩnh. Khả năng né trong pocket 18D, hành lang 6D và phòng Boss 22D cần playtest khi có combat. [Kết quả G2](../../planning/evidence/CODE-01/results.json) · [Audit khoảng cách](../../planning/evidence/DR-P1_FEASIBILITY_AUDIT.json)

P1 có design/visual target approval theo lock. Candidate runtime đạt kiểm tra kỹ thuật, đang chờ người dùng nghiệm thu hình ảnh và playtest world. Safari/iOS, hiệu năng và combat trên thiết bị thật nằm trong bảng owner. [Phạm vi tích hợp](../DR-P1-VERIFY-01/REPORT.md)
