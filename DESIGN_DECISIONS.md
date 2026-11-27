# Design Decisions Registry (DDR)

Nguồn sự thật cho **quyết định mới từ sau Release**. Khởi tạo ngày 2026-10-26 theo task Design Memory & Art Consistency System; **0 decision, ID tiếp theo DD-0001**. Không backfill Q7A–Q8C hoặc bất kỳ lịch sử trước Release. Task tạo hệ thống này không tự là một decision được ghi.

## Quy tắc

- Chỉ ghi qua lời gọi rõ ràng `$design-decision` kèm nội dung user đã chốt và nguồn kiểm chứng. Không auto-trigger từ thảo luận, code, handoff hay prompt chỉ nhắc tên skill.
- Append-only: không sửa/xóa entry cũ, không tái sử dụng ID. Mỗi thay đổi nội dung hoặc trạng thái tạo decision mới, ID bằng max ID hiện có + 1 (padding tối thiểu 4 chữ số); kiểm lại HEAD/registry trước commit để tránh trùng khi có người ghi đồng thời.
- Trạng thái quyết định: `Proposed`, `Approved`, `Deferred`, `Rejected`, `Superseded`. Chỉ ghi trạng thái được bằng chứng user hỗ trợ. Agent không tự chốt hoặc suy đoán approval.
- Trạng thái implementation và acceptance theo dõi riêng trong HANDOFF/task evidence; Approved không có nghĩa đã triển khai, visual approved không có nghĩa playtest accepted.
- `Supersedes: None` hoặc danh sách ID cũ. Trạng thái hiệu lực của một chuỗi được đọc từ entry mới nhất có nguồn hợp lệ; entry cũ giữ nguyên trạng thái lịch sử. Decision mới thay quyết định cũ phải chỉ rõ phần thay thế; không dùng Superseded cho quyết định kế nhiệm đang Approved. Nếu user chỉ chốt đánh dấu một entry Superseded mà chưa có nội dung kế nhiệm, ghi event mới trạng thái Superseded, liên kết ID cũ, không tự bịa phương án thay thế. Proposed/Deferred/Rejected không tự vô hiệu hóa Approved trước đó.
- Nguồn phải có quote chính xác, ngày, người chốt, link message hoặc đường dẫn evidence/commit + scope. Nếu chỉ có hội thoại hiện tại không có permalink, ghi rõ “hội thoại task hiện tại, không có permalink”, quote nguyên văn và ngày; không chế URL. Thiếu ngày/Release boundary/approval/scope thì báo phần thiếu, không ghi entry suy đoán.
- Release boundary đã xác minh từ HANDOFF trên main@bcd148b: v0.1.0, target4770bf617f292c407685c4fbed1ebf5d3c6cb84f, published2026-10-26T16:46:46Z; https://github.com/gizgity/a-new-game/releases/tag/v0.1.0 . Không lấy Q8C deploy hoặc ngày tạo registry làm Release. Mỗi lần ghi phải có bằng chứng nội dung thuộc sau Release. Artwork accepted trước Release được audit trong ART_BIBLE.md, không nhập DDR.

## Mẫu entry (không phải decision)

```markdown
### DD-<số> — <tên>
- Ngày: YYYY-MM-DD (ngày user chốt; ngày ghi nếu khác)
- Trạng thái: Proposed | Approved | Deferred | Rejected | Superseded
- Quyết định: <nội dung user đã chốt>
- Lý do: <user nêu; nếu chưa nêu ghi “Chưa được user cung cấp”>
- Phạm vi: <áp dụng và giới hạn>
- Nguồn: <người, quote, ngày, permalink/evidence, bằng chứng sau Release>
- Supersedes: None | DD-...
- Theo dõi implementation/acceptance: <link task/handoff; chưa có thì ghi chưa có>
```

## Registry

_Registry khởi tạo rỗng; decision mới được append bên dưới. Không chép ví dụ vào registry._

### DD-0001 — CURSEBREAK Legacy V1

- Ngày: 2026-10-26 (ngày user chốt và ngày ghi).
- Trạng thái: **Approved — Design Only** (`Approved` trong schema DDR; chỉ duyệt thiết kế).
- Quyết định: toàn bộ contract Legacy V1 ở các mục 1–7 dưới đây.
- Lý do: Chưa được user cung cấp.
- Phạm vi: CURSEBREAK Legacy V1; chỉ ghi tài liệu, không implementation, không sửa gameplay, Art Bible hay roadmap; không backfill lịch sử trước Release.
- Nguồn: user, ngày 2026-10-26, **hội thoại task hiện tại, không có permalink**; invocation nguyên văn: “$design-decision — CURSEBREAK Legacy V1”; chỉ thị nguyên văn: “Đọc AGENTS.md và skill $design-decision. Ghi toàn bộ quyết định dưới đây vào DESIGN_DECISIONS.md, dùng ID tiếp theo, trạng thái Approved — Design Only.”; giới hạn nguyên văn: “Documentation only. No implementation.” Nội dung các mục 1–7 ghi lại kết luận user cung cấp trong cùng message, không phải thiết kế tự đề xuất của agent.
- Bằng chứng sau Release: đây là quyết định mới được user giao trong task hiện tại sau khi registry đã được khởi tạo trên main@66254cd; Release boundary đã xác minh tại HANDOFF/DDR là [v0.1.0](https://github.com/gizgity/a-new-game/releases/tag/v0.1.0), target `4770bf617f292c407685c4fbed1ebf5d3c6cb84f`, published `2026-10-26T16:46:46Z`. Không lấy deploy/ngày khởi tạo registry làm Release, không nhập lịch sử Q7A–Q8D.
- Supersedes: None.
- Theo dõi implementation/acceptance: [HANDOFF.md](HANDOFF.md#legacy-v1-status). Chưa triển khai Legacy V1; chưa có implementation/visual/playtest acceptance cho Legacy V1. Approval thiết kế không cấp phép tự mở implementation.

#### 1. Elemental Legacy

- **Controlled Power Growth**; không tích lũy stat vô hạn.
- 6 Sigil, mỗi loại 2 Branch:

| Sigil | Core / cơ chế | Branch 1 | Branch 2 |
| --- | --- | --- | --- |
| Fire | Ignite | Wildfire | Furnace |
| Water | Soaked | Undertow | Flow State |
| Lightning | Perfect Dodge | Arc Relay | Overclock |
| Ice | Frostbite/Shatter | Brittle | Crystal Echo |
| Shadow | Dodge/Ambush | Nightfall | Veilstep |
| Wind | Momentum | Tailwind | Cyclone |

- Mỗi run: 1 Sigil + tối đa 1 Branch (ngoại lệ run #1 theo mục 2).
- Không có phản ứng chéo giữa các nguyên tố trong V1.
- Giữ nguyên 4 Mutation + 2 Curse và combat hiện tại.

#### 2. Run & Unlock Loop

- Run #1: không Sigil, không Anomaly.
- Victory #1: nhận 2 Sigil cơ bản ngẫu nhiên khác nhau.
- Victory tiếp theo: 1 unlock ngẫu nhiên chưa sở hữu, không trùng; Defeat không thưởng.
- Branch chỉ unlock sau Sigil tương ứng; Sigil chưa có Branch dùng Core.
- Đầu mỗi run từ #2: RNG đưa ra 2 bộ Sigil+Branch hợp lệ khác nhau, chọn 1. Roll Sigil trước rồi Branch để tránh thiên vị.
- Giữa run (~2:15): RNG đưa ra 2 Anomaly khác nhau, chọn 1; pause simulation và tránh trùng các Draft/transition.
- Restart/refresh giữ ticket, seed và offers đến Victory/Defeat. Defeat/Victory đóng ticket; run kế tiếp tạo roll mới.

#### 3. Weighted RNG

- Victory reward: chỉ xét unlock chưa sở hữu, đủ dependency.
- Trọng số từng unlock: Sigil **5**, Branch **3**, Anomaly **2**.
- Pity: sau **3 Victory liên tiếp** không nhận Sigil mới, nếu còn Sigil chưa mở thì Victory tiếp theo bảo đảm Sigil.
- Run offers: không trùng nhau; giảm xác suất Sigil/Anomaly vừa xuất hiện, không loại hoàn toàn.
- Không reroll miễn phí qua Restart.

#### 4. Arena Anomalies

- 6 Anomaly V1; 2 mở sẵn nhưng chỉ hoạt động từ run #2.
- 4 Anomaly còn lại mở qua Victory.
- Mỗi Anomaly phải có benefit + drawback, buộc thay đổi chiến thuật; không chỉ cộng/trừ stat.
- Pool đề xuất của user:

| Anomaly | Benefit | Drawback |
| --- | --- | --- |
| Fractured Storm | Sét đánh trúng quái | Sét cũng đánh trúng player |
| Blood Moon | Melee finisher hồi tài nguyên | Quái truy đuổi tích cực |
| Volatile Ground | Detonate lan rộng | Sàn có vùng nổ |
| Static Field | Perfect Dodge phản kích | Projectile dày hơn |
| Broken Seal | Heavy kiểm soát tốt hơn | Quái chống stagger ngắn |
| Echo Chamber | Chain relay lan thêm | Quái phản công |

- **Fractured Storm** và **Blood Moon** mở sẵn.

#### 5. Ascension & Endgame

- 5 cấp: **0–4**, mở hệ thống sau khi sở hữu đủ 6 Sigil.
- Người chơi tự chọn cấp đã mở trước run.
- Thắng cấp hiện tại để mở cấp tiếp theo.
- Collection hoàn tất: tiếp tục tiến trình Ascension và Cosmetic hữu hạn; không tăng sức mạnh vô hạn.
- **6 cosmetic variants dự kiến**, không ảnh hưởng gameplay.

#### 6. Balance & Integrity

- Không proc loop vô hạn; secondary effects có cooldown/budget.
- Boss không bị slow/stagger lock.
- Attack-speed bonus có hard cap; không phá animation/readability.
- Anomaly phải có telegraph, counterplay và không gây tình huống bất khả kháng.
- Save chỉ lưu unlock IDs, ticket và progression; combat stats luôn derive từ catalog.
- Validation, allowlist, schema migration, idempotent reward, pending reward và tách debug/playtest khỏi progression thật.
- Offline-only; không khóa hoặc chống DevTools.

#### 7. Phạm vi và Balance Tuning / TBD

- Lưu đúng quyết định vào DDR; không backfill lịch sử trước Release.
- Thông số **damage/cooldown/radius**: **Balance Tuning / TBD**; không chốt số mới trong decision này.
- Chi tiết cosmetic của 6 variants dự kiến: **Balance Tuning / TBD**.
- Không tự thay đổi design, không sửa gameplay, Art Bible hay roadmap.
- Chỉ documentation; không implementation. Commit/push tài liệu và báo Decision ID cùng commit hash.


### DD-0002 — Elemental Mechanics Contract

- Ngày: 2026-10-27 (user duyệt và ngày ghi).
- Trạng thái: **Approved — Design Only**; implementation và experience acceptance theo dõi riêng.
- Quyết định: chốt toàn bộ contract 6 Sigil/12 Branch, P1–P8, proc synergy/bounded root/death dedup, lethal Ambush và platform parity trong [contract revision09267ed](https://github.com/gizgity/a-new-game/blob/09267ed/docs/design-drafts/DD-0002-elemental-mechanics-proposed.md).
- Contract pinned: [draft đúng commit09267ed](https://github.com/gizgity/a-new-game/blob/09267ed/docs/design-drafts/DD-0002-elemental-mechanics-proposed.md), bản local tại [contract](docs/design-drafts/DD-0002-elemental-mechanics-proposed.md). Các nhãn Proposed/chờ duyệt trong snapshot là trạng thái lịch sử trước approval này; toàn bộ lựa chọn cơ chế được user duyệt qua message dưới. Damage/duration/CD/range/root budgets/caps là tunable config, chưa được coi là approved balance.
- Lý do: hoàn tất đặc tả để Q9A triển khai đúng contract, không tự thiết kế gameplay (mục tiêu user giao trong task contract).
- Phạm vi: chi tiết hóa Elemental Legacy DD-0001, giữ run/unlock/economy/progression và các approval trước đó. User đồng thời mở lại Q9A; không Q9B. Không cấp approval artwork/experience.
- Nguồn: user, ngày2026-10-27, hội thoại task hiện tại không có permalink, quote chính xác: “duyệt dd-0002. bắt đầu triển khai q9a”. Đây là chỉ thị trực tiếp duyệt decision được nêu tên và triển khai, supersede yêu cầu cú pháp invocation máy móc trong skill cho lần ghi cụ thể này; không tự suy approval từ tests/code/deploy.
- Bằng chứng sau Release: approval mới tiếp sau draft09267ed và DD-0001@9b1f988; Release boundary v0.1.0 target4770bf617f292c407685c4fbed1ebf5d3c6cb84f published2026-10-26T16:46:46Z theo entry DD-0001, không backfill.
- Supersedes: None. Bổ sung DD-0001; DD-0002 chưa từng được append Proposed nên không sửa trạng thái entry cũ.
- Theo dõi implementation/acceptance: [HANDOFF.md](HANDOFF.md#q9a-status); chưa nghiệm thu Q9A.


### DD-0003 — Q9E Final Design & Implementation

- Ngày: 2026-10-28.
- Trạng thái: **Approved** (design); implementation/visual/playtest acceptance riêng.
- Quyết định: Collection Codex dùng catalog/progression hiện hành, đủ 6 Sigil/12 Branch/6 Anomaly/Seal 0–4; locked/unlocked, cơ chế, dependency, X/Y và filter category. Không tạo nguồn progression thứ hai.
- Cosmetics: 6 Elemental Trails, mở bằng Victory hợp lệ với Sigil tương ứng: Fire → Ember Trail, Water → Tidal Echo, Lightning → Volt Trace, Ice → Frost Shards, Shadow → Umbral Wake, Wind → Gale Spiral. Tối đa 1 hoặc None, lưu qua run. Chỉ visual; không combat/timing/collider/RNG. Bắt buộc game-art concept cả6, mockup runtime mobile/desktop/crowd/grayscale; dừng USER VISUAL APPROVAL trước production/integration. Không procedural Graphics thay artwork.
- Challenges hữu hạn, badge/completion chỉ: First Victory (1 win), Elemental Explorer (6 Sigil), Branch Master (12 Branch), Anomaly Survivor (win mỗi6Anomaly), Seal Breaker (clear4), Elemental Conqueror (win mỗi6Sigil). Không damage/currency/stat; debug/playtest không tính.
- History tối đa20run: thời gian, result, duration, Seal, Sigil/Branch, Anomaly, Mutation/Curse, kills, Boss result. Victory/Defeat recap có build/unlock mới/challenge progress/next goal; không replay/frame data. Dùng runID/reward journal/validation chống double count; lỗi metadata không được làm hỏng progression chính.
- UX/integrity: menu Collection/Challenges/History ngoài combat; touch/keyboard–mouse/focus/safe area/responsive và vi/en; Skip/Continue giữ replay loop; save versioned/migration/allowlist/reset/refresh an toàn. Giữ Q9A–D, không tự balance/progression/Boss/combat; KISS, không backend/framework/analytics mới.
- Execution: A DDR + Collection/Challenges/History/Recap, focused tests/typecheck/build. B concept+runtime mockup6trail, dừng AWAITING USER VISUAL APPROVAL. C chỉ sau visual approval: production/integration, visual/performance/regression portrait/landscape/desktop. Commit/push từng phase; deploy bản hoàn chỉnh sauC, cập nhật HANDOFF/docs/evidence/version/coverage. Dừng AWAITING USER PLAYTEST APPROVAL Q9E, không Q10 hoặc tự acceptance.
- Lý do: Chưa được user cung cấp.
- Phạm vi: Q9E; giữ approval Q9A–Q9D theo xác nhận user trong task này; không đổi Art Bible.
- Nguồn: user hội thoại hiện tại ngày2026-10-28, không permalink; quote “User đã chốt Q9E. Gọi $design-decision để lưu quyết định mới vào DDR (append-only, không sửa lịch sử), sau đó triển khai theo contract dưới đây.” và contract1–6 cùng message.
- Bằng chứng sau Release: quyết định mới sau v0.1.0 target4770bf617f292c407685c4fbed1ebf5d3c6cb84f published2026-10-26T16:46:46Z đã xác minh ở DD-0001; không backfill.
- Supersedes: DD-0001 chỉ phần cosmetic TBD/6variants dự kiến và chi tiết collection/endgame hữu hạn được cụ thể hóa ở đây. Giữ mọi phần khác DD-0001 và DD-0002.
- Theo dõi implementation/acceptance: [docs/q9e/README.md](docs/q9e/README.md), [HANDOFF](HANDOFF.md). Chưa visual/playtest approval Q9E.


### DD-0004 — Sprite runtime Seal Binder vẽ bằng code

- Ngày: 2026-11-27 (ngày user chốt và ngày ghi).
- Trạng thái: **Approved**. Implementation, visual actual và playtest acceptance theo dõi riêng.
- Quyết định: Sprite runtime Seal Binder (DR-P4-ART-02) vẽ bằng code thay cho source ImageGen. Giữ đúng identity của [concept rev2 Ấn Truy đã duyệt](docs/dungeon-redesign/planning/references/DR-P4-CONCEPT-02/rev2/APPROVAL_R2.json): năm pose Khép/Bay lên, Giáng, Mở, Kẹt và decal Ấn tích; ba phiến đá ngà, bevel obsidian, lõi kim cương son. Chỉ áp dụng cho Binder. Archer (ART-01) và Regent (ART-03) vẫn dùng ImageGen. Visual actual vẫn qua VERIFY-01 và user playtest.
- Lý do: Chưa được user cung cấp trong invocation. Ngày 2026-11-26 user có nêu: “chỉ cần concept đủ để m có thể vẽ lại, tạo sprite bằng code là đủ”.
- Phạm vi: Ngoại lệ có giới hạn cho quy tắc “artwork dùng ImageGen/không procedural Graphics thay body” ở [ART_BIBLE.md](ART_BIBLE.md) và AGENTS.md, chỉ cho body/pose/decal Seal Binder của DR-P4. Không đổi palette, camera, scale hay hierarchy. Không áp dụng cho actor khác, và không tự approve ảnh runtime cụ thể nào.
- Nguồn: user, 2026-11-27, hội thoại task hiện tại, không có permalink.
  - Audit [P4-AUDIT-03](docs/dungeon-redesign/planning/DR-P4_READINESS_AUDIT.md#p4-audit-03--chốt-cách-làm-nguồn-production-binder-art-02) hỏi chọn ImageGen hay vẽ bằng code. User trả lời: “Vẽ bằng code”.
  - User sau đó gọi `/design-decision` với nội dung quyết định ở trên. Nội dung này do agent soạn nháp theo yêu cầu và user gửi lại nguyên văn.
- Bằng chứng sau Release: quyết định mới thuộc DR-P4 dungeon rework, sau [v0.1.0](https://github.com/gizgity/a-new-game/releases/tag/v0.1.0) (target `4770bf617f292c407685c4fbed1ebf5d3c6cb84f`, published `2026-10-26T16:46:46Z`), HEAD lúc ghi `ed6ff73`. Không backfill.
- Supersedes: None. Không entry DDR nào trước đó quy định cách làm nguồn sprite. Ngoại lệ trên quy tắc Art Bible ghi ở mục Phạm vi.
- Theo dõi implementation/acceptance: [DR-P4-ART-02](docs/dungeon-redesign/planning/tickets/DR-P4-ART-02.md), [HANDOFF](HANDOFF.md). Chưa lock P4, chưa triển khai, chưa visual hay playtest acceptance.
