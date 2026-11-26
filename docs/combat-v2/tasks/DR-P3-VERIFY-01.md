# DR-P3-VERIFY-01 — Kiểm tích hợp và chuẩn bị bản chơi thử P3

Status: ACCEPTED · USER MILESTONE PLAYTEST APPROVAL  
Kind: REVIEW  
Revision: 1  
Owner approval: Spec DR-P3 rev1 đã khóa. Visual tích hợp và playtest P3 chưa có phê duyệt.  
Last updated: 2026-11-21  
Related phase: Dungeon Rework DR-P3, sau DR-P3-CODE-08 và CODE-09.  
Source request: `$dungeon-planning next`, ngày 2026-11-21, hội thoại hiện tại.  
Docs read: AGENTS, HANDOFF, Harness rev2, Master Plan, Design Bible, A3, P0 §5–6, P3 Plan rev2, R12 và spec lock DR-P3 rev1.

## 1. Một thay đổi và kết quả

Before: CODE-08 và CODE-09 đã có bằng chứng riêng về skill renderer và HUD.  
After: Có một hồ sơ đối chiếu bản tích hợp, kết quả kỹ thuật theo từng ca và checklist chơi thử P3.  
Scope IN: Chạy kiểm trên build hiện hành, ghi evidence, ticket, ledger và handoff.  
Scope OUT: Sửa runtime, thay gameplay, chỉnh art, mở P2 hoặc phát hành.  
Dependency: CODE-08, CODE-09, bốn target được khóa và K-W rev2.

## 2. Thiết kế và nền tảng

Giữ S3, Actions, Resolution, Rewards rev1 và delta HUD/input rev1. Kiểm Chrome desktop, touch giả lập dọc/ngang, tablet và resize. Các mốc Boss, tiến độ và checkpoint có dữ liệu fixture. K-E/P2, Boss AI/P4, lưu đĩa và expedition/P5–P6 nằm ngoài lát cắt.

## 3. Reference bindings

Baseline là world rev2 đã nghiệm thu. [Lock](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) ràng buộc SKILL-T01 rev1, GLYPH-T01 rev1, BUILD-T01 rev4 và DESKTOP-PANEL-T01 rev1 cùng manifest. Đối chiếu pose hướng đông, cue A1–A8 ở tỷ lệ chơi, glyph và dấu trạng thái, vị trí HUD và panel. Hình concept minh họa giá trị, timing, camera fixture hoặc state theo phạm vi ghi trong manifest. Kết quả simulation đọc từ trace.

## 4. Acceptance

- [x] AC1: 72 cặp, 8 active, build/economy/offer replay và nhánh pending/rollback/claim qua hai map bằng fixture có chú thích.
- [x] AC2: Đã kiểm H01–06, bốn góc, ảnh màu/grayscale và một phần R12. Đã sửa hai sai lệch GLYPH-T01 rev1 và đối chiếu lại bản tích hợp.
- [x] AC3: Smoke P1 với lanes và legacy isolation. Đã ghi bản build, môi trường và phần cần kiểm trên máy thật.
- [x] AC4: Có entry và thao tác playtest touch/desktop gồm Chính→Phụ→Dash, draft→đổi support→nâng ô và Boss1.

Evidence: `docs/dungeon-redesign/evidence/DR-P3-VERIFY-01/`.

## 5. Approval gate

Spec lock: “Duyệt khóa DR-P3 rev1”, 2026-11-20, phạm vi đúng 20 artifact. [Record](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json). Đối chiếu visual tích hợp và nghiệm thu cần bằng chứng ở lượt này. Nếu phát hiện sai contract, giữ kết quả FAIL và ghi việc sửa trước khi trình nghiệm thu.

## 6. Kiểm tra

Candidate là worktree nhánh `codex/dungeon-skill-rework` trên `dc16744`. `npm test` 378/378 và `npm run build` gồm typecheck PASS. Evidence và giới hạn ở [báo cáo](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/README.md). Thay đổi gồm evidence, card, ticket, progress và handoff. Lượt kiểm dùng worktree cục bộ.

## 7. Review và bàn giao

Technical: PASS cho các ca đã chạy. Dấu cấm cạnh glyph và vòng hồi chiêu đã qua đối chiếu renderer. Người dùng xác nhận “duyệt tổng thể” ngày 2026-11-21 cho bản LAN sau sửa Tạm dừng. [Biên bản nghiệm thu](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/ACCEPTANCE.json).  
NEXT ACTION: Mở planning DR-P2 khi người dùng gọi `$dungeon-planning next` hoặc giao milestone.
