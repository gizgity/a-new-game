# DR-P4 — Audit trước khi chuẩn bị khóa spec

Revision 1 · 2026-11-27 · **NEEDS_REPAIR**. Đây là bước `audit_planning` theo C10, phạm vi gồm K-B rev6, bốn target, 19 ticket và coverage của [plan DR-P4](DR-P4_PLAN.md). Audit đạt khi mọi contract có nguồn, owner và bằng chứng, và mọi gap có cách đóng trước khi trình lock. [Flow](WORKFLOW.md) · [P0 §5–6](DR-P0_PLAN.md#5-dependencies-hợp-đồng--tránh-vòng-p2p3p4).

## Phạm vi đã đối chiếu

| Hạng mục | Kết quả |
| --- | --- |
| Ticket và DAG | 19 ticket. Header khớp `dependsOn` trong PROGRESS, không có dependency thiếu hay vòng. Design xong: PLAN-01, SPEC-01–05, CONCEPT-01–03. Production còn PLANNED và `NOT_LOCKED`: ART-01–03, CODE-01–06, VERIFY-01. |
| Bốn target | Warden `DR-P2-WARDEN-T01` dẫn approval P2 cũ. Archer `DR-P4-ARCHER-T01` [rev2](references/DR-P4-CONCEPT-01/rev2/APPROVAL_R2.json), Binder `DR-P4-BINDER-T01` [rev2](references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json) và Regent `DR-P4-REGENT-T01` [rev3](references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json) có approval, quote, ngày và hash. |
| K-B rev6 | Mục §2.5 Archer theo SPEC-04, §2.6 Binder theo SPEC-05, còn Warden và Regent theo SPEC-01–03. Hash `4dd78ae4…` khớp completion của SPEC-04 và SPEC-05. Tạo hình Regent rev3 không đổi luật: lane, quạt 5 viên, hai disk, nện và chuyển pha giữ nguyên K-B §2.3/§3.2. |
| Coverage | Plan gán owner và bằng chứng cho C16–C19, R05/R09, R10, R11/R12. Phần còn mở thuộc runtime sau lock: actual cue, áp lực adds, K-X và thiết bị. |
| Link nội bộ | 256 link trong plan, K-B và 19 ticket. Một link hỏng, ghi ở P4-AUDIT-01. |

Audit chỉ kiểm hồ sơ và bản ghi có sẵn, chưa chạy runtime. Ba gap dưới đây cần đóng trước khi chuẩn bị lock.

## P4-AUDIT-01 — Đồng bộ target Regent rev3 vào K-B, plan và ticket

- **Vấn đề.** K-B rev6 §5 vẫn ghi Regent “Chưa có target”, và §6 còn mở G-P4-04. Plan rev1 có ba chỗ đã lỗi thời:
  - bảng audit ghi chưa có target cho Archer, Binder và Regent;
  - coverage R11/R12 ghi “Chưa có target”;
  - dòng “Bước tiếp theo” vẫn trỏ SPEC-05.

  Link fixture `src/dungeonFixture.ts` đã chuyển sang `src/playtest/dungeonFixture.ts`. Archer và Binder đã có mục đồng bộ trong ART/CODE-05/VERIFY-01, nhưng Regent thì chưa. ART-03, CODE-05 và VERIFY-01 chưa liệt kê bảy pose rev3, mão vỡ, chùy pha 2, mảnh void làm đạn Quạt, ấn tay cho Hai ấn và chuỗi death/cleanup.
- **Việc sửa.**
  - Lập K-B rev7, chỉ đổi §5/§6 (chỉ mục target và đóng G-P4-04), không đổi luật.
  - Re-pin hash K-B trong completion của SPEC-04 và SPEC-05, giữ `previousSha256` và ghi chú như lần re-pin rev6.
  - Lập plan rev2: sửa ba chỗ lỗi thời và link fixture, ghi bước kế là lock.
  - Thêm mục “Đồng bộ CONCEPT-03 rev3” vào ART-03, CODE-05 và VERIFY-01, liệt kê trạng thái cần có và dẫn [APPROVAL_R3](references/DR-P4-CONCEPT-03/rev3/APPROVAL_R3.json).
- **Điều kiện đạt.** K-B và plan không còn ghi thiếu target. Hash trong PROGRESS khớp file. Ba ticket của Regent nêu đúng trạng thái theo target rev3. Link fixture mở được. Selector không báo lỗi hash.

## P4-AUDIT-02 — Ghi binding target concept-only cho Binder và Regent

- **Vấn đề.** K-B §5, plan (dòng “Design hình”) và acceptance của CONCEPT-03 đòi mockup trên room runtime, ở 320/390/844/1440, bốn góc, thang xám và adds.
  - Archer rev2 có bộ ảnh đó.
  - Binder rev2 là concept-only theo chỉ dẫn của người dùng ngày 2026-11-26: “chỉ cần concept đủ để m có thể vẽ lại, … t chỉ cần duyệt concept art là đủ, k cần mockup”.
  - Regent rev3 được duyệt bằng “Duyệt rev3”, trong khi câu hỏi miễn mockup chưa được trả lời riêng.

  Lock không nên ngầm coi hai target này đã qua kiểm tỷ lệ chơi.
- **Việc sửa.** Trong K-B rev7 §5 và plan rev2, ghi Binder và Regent là target concept-only. Phần chứng minh tỷ lệ chơi, góc, thang xám và adds chuyển sang ảnh ghép production của ART-02/03, đã có trong acceptance của hai ticket, và sang actual của VERIFY-01. Archer giữ bộ mockup rev2. Khi trình lock, nêu riêng điểm này để người dùng xác nhận cho Regent.
- **Điều kiện đạt.** Hồ sơ lock nói rõ target nào có mockup và target nào concept-only, kèm nguồn chỉ dẫn. Ticket ART/VERIFY nhận đúng phần kiểm còn lại. Không ghi người dùng đã miễn mockup cho Regent khi chưa có câu trả lời riêng.

## P4-AUDIT-03 — Chốt cách làm nguồn production Binder (ART-02)

- **Vấn đề.** Người dùng từng chỉ dẫn vẽ sprite Binder bằng code. ART-02 ghi chờ `$design-decision` vì chỉ dẫn này mâu thuẫn với quy tắc art hiện hành: dùng ImageGen, không Graphics procedural. ART-01 và ART-03 vẫn dùng ImageGen. Ngày 2026-11-27, người dùng kết luận SVG không đủ để thể hiện concept (“m k có khả năng vẽ concept, svg là k đủ để thể hiện”), nên hướng vẽ sprite bằng code cần xác nhận lại. Không chốt điểm này thì lock không pin được phạm vi ART-02.
- **Việc sửa.** Người dùng quyết định một trong hai hướng:
  1. Gọi `/design-decision` ghi quyết định vẽ sprite Binder bằng code, kèm phạm vi.
  2. Trả ART-02 về nguồn ImageGen như ART-01/03.

  Sau đó cập nhật đoạn phạm vi ART-02, cùng CODE-05 nếu renderer đổi. Agent không tự chọn.
- **Điều kiện đạt.** ART-02 có một cách làm nguồn duy nhất, có nguồn quyết định đúng format. Nếu chọn hướng 1, DDR có decision Approved mới trước khi đổi quy tắc art.

## Bước tiếp theo

`/dungeon-planning next` sửa P4-AUDIT-01 và P4-AUDIT-02. Cả hai là đồng bộ hồ sơ, agent làm được. P4-AUDIT-03 cần quyết định của người dùng: gọi `/design-decision` cho sprite Binder vẽ bằng code, hoặc nói rõ trả ART-02 về ImageGen. Sau khi đóng cả ba, chạy lại audit rồi chuẩn bị lock P4 rev1.
