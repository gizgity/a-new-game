# DR-P3-LOCK-01 — Hồ sơ duyệt khóa spec DR-P3

Revision 1 · 2026-11-20 · **AWAITING USER SPEC-LOCK APPROVAL**  
Bước `prepare_lock` theo yêu cầu “$dungeon-planning next”. [Manifest DRAFT rev1](DR-P3_LOCK.json) · [Plan rev2 và coverage](../DR-P3_PLAN_R2.md#4-coverage-và-gói-cần-khóa) · [Flow từng milestone](../WORKFLOW.md).

## Phạm vi quyết định

Khóa thiết kế của lát cắt P3 trên world P1 rev2. Người chơi sẽ dùng tám active, phối chín support, đổi build và cấp ô, chọn thưởng rồi mang build qua map kế. Bản thử sẽ chạy action, hit, build và giao dịch thưởng K-A thật. Target chiến đấu, modifier, tín hiệu tiến độ/Boss clear và bộ nhớ checkpoint có thể do fixture cấp và phải ghi nhãn theo từng ca. Trong ca kiểm offer/claim, fixture kích mốc để K-A tự tạo pending và xử lý lượt chọn theo Rewards.

P2 sở hữu encounter/AI, ngưỡng tiến độ và bình. P4 sở hữu Boss và kết quả encounter cuối batch. P5 sở hữu expedition, modifier, lưu đĩa và meta. P6 sở hữu shell, hướng dẫn, audio và nghiệm thu full run. Entry P3 cô lập theo CODE-07. VERIFY-01 có ca kiểm lại entry P1 và game mặc định. [K-W đã khóa](DR-P1_LOCK_R2.json) · [Nghiệm thu world P1 rev2](../../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) · [Hợp đồng P0 §5–6](../DR-P0_PLAN.md#5-dependencies-hợp-đồng--tránh-vòng-p2p3p4).

## Spec hiệu lực khi khóa

| Nội dung | Nguồn và phần cần duyệt | Owner và tiêu chí triển khai |
| --- | --- | --- |
| Phạm vi K-A và nguồn giá trị | [S3 rev1](../specs/DR-P3_BUILD.md) cùng [R01–R12 V1](../../REVIEW_V1.md). Plan rev2 là inventory ticket, target và coverage hiện hành. | CODE-07 nối K-A vào K-W rev2. Dữ liệu bàn giao gồm intent/hit/kill, build/offer và view state. |
| Input và tám active | [Actions rev1](../specs/DR-P3_ACTIONS.md) quy định tick, ưu tiên Dash/phụ/main, geometry, preview, buffer, cooldown và trace A1–A8. [Delta HUD/input rev1](../specs/DR-P3_HUD_INPUT_DELTA.md) bổ sung §2–3 và thay cách xác định `playRect` dùng lanes của K-W tại entry P3. | CODE-01/03/04/09 kiểm cùng intent trên touch và keyboard/mouse. Canvas phủ sân, bounds HUD định tuyến input trực tiếp. Target auto dùng world `visibleRect`, range và LOS. Kiểm capture, fresh press và các ca H01–06. |
| Support, damage và kill | [Resolution rev1](../specs/DR-P3_RESOLUTION.md) quy định 35/72 cặp hợp lệ, tradeoff, bucket/cap, identity của volley/echo và thứ tự contact/batch. | CODE-02/03/04/05 kiểm damage và family không shotgun, kill một lần, cleanup và trường hợp Player/Boss cùng chết. |
| Build và thưởng | [Rewards rev1](../specs/DR-P3_REWARDS.md) quy định 3/2/2 socket, cấp thuộc ô, mảnh, RNG, ưu tiên phụ Boss 1, pending/claim/retry và ranh giới checkpoint. | CODE-05/06/07/09 kiểm reject giữ state, replay cùng offer, đóng băng clock, 17 mốc draft và ca final. P5 kiểm ghi bền về sau. |

Actions, Resolution và Rewards cụ thể hóa phần tương ứng của S3. Delta HUD/input chỉ có hiệu lực ở các điểm camera/HUD/input được chỉ định. Với layout touch đang chơi, dùng rev4 kể cả dưới lớp mờ trong ảnh panel rev3. Phân công desktop và panel đọc target riêng bên dưới. Các nhãn draft và số lượng target trong tài liệu rev1 là ảnh chụp thời điểm soạn. [Plan rev2 §3–4](../DR-P3_PLAN_R2.md#3-inventory-và-dependency).

## Target đã duyệt và bàn giao

| Target | Phạm vi đã duyệt | Bàn giao sau khóa |
| --- | --- | --- |
| [DR-P3-SKILL-T01 rev1](../references/DR-P3-CONCEPT-01/manifest-v1.json) | Pose hướng đông, cue A1–A8, thứ bậc với threat, tỷ lệ trụ | ART-01 → CODE-08. Pose hướng khác và chuyển động cần nguồn production/bằng chứng theo ticket. |
| [DR-P3-GLYPH-T01 rev1](../references/DR-P3-CONCEPT-02/manifest-v1.json) | Hình, nghĩa và độ dễ đọc của 20 glyph ở 24/18 CSS px, cue sẵn sàng/CD/incompatible/bản trùng | ART-02 → CODE-09. Ba glyph reuse Q7B và 17 glyph cần nguồn riêng. |
| [DR-P3-BUILD-T01 rev4](../references/DR-P3-CONCEPT-03/rev4/manifest-v4.json) | Bố cục HUD touch, cụm năm nút, vệt Auto và joystick đổi tâm ở nửa trái | ART-03/CODE-09 và routing CODE-01 theo delta. HP/charge/CD lấy từ state. |
| [DR-P3-DESKTOP-PANEL-T01 rev1](../references/DR-P3-CONCEPT-04/manifest-v1.json) | HUD desktop và foreground draft/build/pause/bản đồ trong 11 ảnh, gồm header, chân dung và mặt ấn | ART-03 → CODE-09. Wrap chữ, scroll và padding thích ứng theo viewport/inset. |

Manifest khóa pin từng ảnh chính và từng manifest visual. Các manifest visual giữ danh sách hash của ảnh cùng bộ, nguồn ảnh, bối cảnh và phạm vi duyệt. Ảnh minh họa HP, cue và offer dùng để so hình thức. Gameplay và thời gian lấy từ spec. Artwork mới có nguồn production riêng theo ART-01/02/03. [Binding nguồn HUD](../../../combat-v2/tasks/DR-P3-CONCEPT-04.md#nguồn-bàn-giao-cho-code-09).

## Kiểm tra trước khi trình

- Đối chiếu 5 spec, coverage Plan rev2 và dependency của 21 ticket với ledger. Findings P3-AUDIT-01/02 đã có delta HUD/input, các ca H01–06 và bằng chứng duyệt desktop/panel. [Audit lịch sử](../DR-P3_READINESS_AUDIT.md) · [VERIFY-01](../tickets/DR-P3-VERIFY-01.md).
- Đối chiếu SHA-256 của các đường dẫn được hash trong cả bốn manifest visual, ảnh đại diện với hash tại approval, và các bản ghi approval với completion của CONCEPT-01–04. Mở bốn ảnh đại diện để kiểm binding. Đối chiếu 35 cặp hợp lệ và tái tạo hai bộ vector RNG seed 42 trong Rewards bằng `streamSeed` và `WorldRandom` của K-W.
- Kiểm trạng thái bằng selector. P3 runtime, actual-vs-target, cảm giác điều khiển và thiết bị thật sẽ được kiểm trong các ticket sau khóa. Kiểm hồ sơ lượt này dùng tài liệu và bằng chứng đã có.

**Quyết định đang chờ:** `Duyệt khóa DR-P3 rev1` hoặc ghi phần cần sửa trong spec/target cụ thể. Approval áp dụng cho đúng manifest rev1 của DR-P3. Nghiệm thu gameplay và hình ảnh tích hợp dùng bản thử P3 sau VERIFY-01.
