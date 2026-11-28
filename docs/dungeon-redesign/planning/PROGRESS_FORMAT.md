# Progress ledger cho dungeon-planning next

Schema1 · workflow rev2 · chỉ scope dungeon rework.

## Nguồn và cách cập nhật

- PROGRESS.json là index nhỏ cho selector: path plan/lock, task IDs/dependencies, readiness/issues, outputs và approval evidence. Thứ tự milestone lấy từ P0 qua orderSource, không từ vị trí record trong milestones. Không chứa bản sao nội dung spec hoặc status ticket.
- Status/Kind lấy từ header ticket thật: DRAFT, PLANNED, SPEC_READY, READY, IN_PROGRESS, BLOCKED, PARTIAL, NEEDS_REVIEW, ACCEPTED, DONE. PLAN/SPEC/CONCEPT có thể chạy trước lock; ART/CODE/VERIFY cần lock milestone.
- Task đang làm cập nhật IN_PROGRESS; xong kỹ thuật nhưng chưa user acceptance dùng DONE hoặc NEEDS_REVIEW đúng scope. ACCEPTED cần user evidence; CONCEPT hoàn tất luôn cần approval thật trước coi là target sẵn sàng.
- Field dependsOn liệt kê task IDs trong milestone. Hợp đồng với mốc khác ghi trong plan/spec, không tạo dependency giả tới task chưa có hoặc ép toàn planning tương lai. Khi đổi DAG, cập nhật cả plan và index rồi chạy status.

## Nguồn thứ tự đã duyệt

orderSource bắt buộc gồm path, sha256, normalization, revision, orderSection, dependencySection và approval (quote/date/source). Hiện path là DR-P0_PLAN.md rev1, normalization=lf, orderSection=6/dependencySection=5. Approval ghi lại user “y” đã duyệt P0, không là approval mới.

Selector đọc các hàng Planning DR-Pn theo số thứ tự §6, kiểm IDs trùng/thiếu/thừa so registry và đối chiếu K-* producer/consumer trong §5. Milestones array chỉ giữ records; đảo array không được đổi tuyến. Metadata hiện sắp P1/P3/P2/P4/P5/P6 để dễ xem nhưng không là nguồn thứ tự thứ hai. Nguồn đổi hash/thiếu approval hoặc order trái dependency phải sửa/đối chiếu revision đã duyệt; không tự cập nhật hash, fallback theo số ID hay phục hồi global lock.

Report luôn có planningOrder/orderSource khi resolve thành công để user kiểm chứng. Task dependencies/lock/acceptance của milestone hiện tại vẫn được kiểm như trước; planning order không tự cấp quyền vượt gate.

## Records

Mỗi milestone có id, plan, lock, requiredSpecs (paths), requiredTargets (IDs), planningAudit, tasks, review, acceptance. Future plan/lock path là đích dự kiến hợp lệ; không giả file đã tồn tại. Tasks có id/file/dependsOn và các record bên dưới khi thực sự có kết quả.

Proof cho output: một object có path tương đối repo và sha256. Mặc định hash bytes; Markdown/JSON/text có thể khai báo normalization="lf" và hash nội dung UTF-8 đã đổi CRLF→LF để checkout Windows không tạo stale giả. Chỉ bật lf cho đuôi text được hỗ trợ, asset binary luôn hash bytes; schema/hash sai bị chặn. File thiếu/hash sai/path ra ngoài repo đều có prompt sửa. Nên dùng report/snapshot bất biến cho completion evidence, không lấy source code sẽ thay ở milestone sau làm evidence cố định vĩnh viễn. Hash đúng không chứng minh nội dung/visual đạt; hash approval/raw lịch sử không bị sửa bởi cơ chế normalization này.

~~~json
{
  "completion": {
    "technical": "PASS",
    "outputs": [{"path": "report thật", "sha256": "hash thật"}],
    "approval": {"quote": "nguyên văn nếu đã user duyệt", "date": "YYYY-MM-DD", "source": "nguồn đúng scope"}
  },
  "review": {
    "ready": false,
    "outputs": [],
    "issues": []
  }
}
~~~

- completion: DONE cần technical PASS và outputs thật; ACCEPTED hoặc CONCEPT cần thêm user approval. Không lấy user y duyệt plan để duyệt output concept/code chưa tồn tại.
- planningAudit: status PASS/NOT_RUN/NEEDS_REPAIR, outputs proof, issues (id/file/detail/fix/doneWhen). PASS nói detailed plan/tickets/coverage đủ để làm các bước đã phân rã, không tự nói toàn artwork/runtime hoàn tất. Các task SPEC/CONCEPT còn lại vẫn phải chạy và đạt riêng trước lock.
- task issues: những gap kỹ thuật đã biết; status BLOCKED/PARTIAL (không có `waitingHuman` hợp lệ) hoặc issues không rỗng chọn `repair_task`. Status `NEEDS_REVIEW` nhưng thiếu `review.ready`/output thật cũng chọn `repair_task`, không xin duyệt bản thiếu.
- `waitingHuman` (nhánh chờ human, tùy chọn trên task): dùng khi Orchestrator đánh giá 1 task bị block bởi câu hỏi/quyết định cần human nhưng các task độc lập khác vẫn có thể tiếp tục. Schema bắt buộc: `{"reason": "lý do ngắn", "question": "câu hỏi/quyết định cụ thể cho human", "since": "YYYY-MM-DD"}`, đi kèm status ticket `AWAITING_USER` hoặc `BLOCKED`. Khi tồn tại task khác `runnable` trong cùng pha, selector tự động chạy tiếp task độc lập và liệt kê các task chờ trong mảng `waitingHuman` của report; khi hết sạch task `runnable`, selector dừng trả `request_human_unblock` (`canExecute: false`). Nếu `waitingHuman` thiếu trường hợp lệ → `repair_task`. Sau khi human unblock, gỡ `waitingHuman` và chuyển status về `READY`/`IN_PROGRESS`.
- review của milestone: ready true chỉ sau agent audit technical/actual-vs-target/coverage và chuẩn bị playtest rõ. Có outputs proof và issues trống trước xin nghiệm thu.
- acceptance: null tới khi có user nghiệm thu milestone thật; sau đó lưu outputs proof + approval quote/date/source. Chỉ technical PASS/all task DONE không được bỏ qua bước này.
- lock manifest dùng schema tại SPEC_LOCK.md; requiredSpecs/requiredTargets phải được cập nhật theo scope plan thật. Không dùng danh sách trống để lách gate.

## Selector và agent

Script đọc, không ghi metadata hay tự approve. Mỗi report có milestone/task/action/canExecute/reasons/suggestedPrompt. canExecute true nghĩa agent có thể thực hiện bước được next giao, không là quyền đổi design tùy ý. request_* trả canExecute false: cần user quyết định thật; agent dẫn artifact cụ thể, không xin lại quyền routine.

Agent phải đọc nội dung liên quan sau selector. Nếu biết spec/ảnh/cross-contract còn thiếu mà index chưa ghi, bổ sung issues và đưa prompt sửa, không lấy nhãn PASS làm cớ dừng chờ review. Nếu output script sai do dữ liệu lỗi, sửa index theo artifact thật và kiểm lại; không sửa trạng thái cho đủ để đi tiếp.

Các hồ sơ P0/audit global giữ lịch sử. P1 đã migrate qua C10-P1-FLOW: approved plan/S1/PLAN-01 rev2 giữ snapshot *_R2_HISTORY.md; current plan/S1 rev3 + child rev4 và2SPEC rev1 theo lock P1. Planning audit PASS chỉ xác nhận phân rã/deps; các task design/targets phải thực hiện riêng, không xóa gap hoặc dùng status để tự khóa.
