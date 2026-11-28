# DR-P5-LOCK-01 — Hồ sơ duyệt khóa spec DR-P5

Revision 1 · 2026-11-28 · **LOCKED · USER SPEC-LOCK APPROVAL** (“Duyệt khóa DR-P5 rev1”)  
Bước `prepare_lock` theo `/dungeon-planning next`. [Manifest LOCKED rev1](DR-P5_LOCK.json) · [Bản chụp DRAFT](DR-P5_LOCK_R1_DRAFT.json) · [Approval rev1](DR-P5_LOCK_APPROVAL_R1.json) · [Plan rev2](../DR-P5_PLAN.md) · [Audit rev1 PASS](../DR-P5_READINESS_AUDIT.md).

## Phạm vi quyết định

Khóa toàn bộ thiết kế vòng lặp hành trình (expedition) 9 nấc của **DR-P5** trên nền tảng đã nghiệm thu **K-W rev2 (P1)**, **K-A rev1 (P3)**, **K-E rev1 (P2)** và **K-B rev7 (P4)**:
- Cây 9 nấc phẳng (`inDegree ≤ 2`, 0 lặp Boss kề, `Abyss Regent` nấc 9), 22 modifier tích lũy có cap, lọc `+0` và mở rộng `checkBossEntry` cho K-W v3.
- Meta Unlock 9 mục (365 điểm), Ascension 0–4 (`108/128/144/161/175` điểm) và **Lực chiến ẩn & cân bằng quy mô Quái/Boss late-game** (miễn phạt `ratio ≤ 1,20`, trần cap `monsterHp ×1,65 / bossHp ×1,85 / damage ×1,30`, bảo toàn 100% cửa né K-B).
- Fresh Profile cách ly tuyệt đối save Arena production (`cursebreak.dungeon.profile.v1`), state machine 12 trạng thái, atomic save/retry và corrupt backup 1 lần + xác nhận reset.
- Giao diện 5 màn hình ngoài trận theo target **`DR-P5-UI-T01` rev1** đã duyệt.

Không mở DR-P6 (tutorial/audio/shell toàn game), không migrate save cũ, không đổi entry mặc định `main.ts` (triển khai trên `?playtest=dungeon-p5`).

## Spec và bằng chứng hiệu lực khi khóa

| Nội dung | Nguồn | Kiểm sau khóa |
| --- | --- | --- |
| Hợp đồng K-X rev4 (§1–7) | [DR-P5_EXPEDITION.md](../specs/DR-P5_EXPEDITION.md) | `CODE-01..04` + `VERIFY-01` |
| Tree 9 nấc, 22 mod, K-B legality | [Evidence SPEC-01 (probe 1.000 seed)](../evidence/DR-P5-SPEC-01/README.md) | `CODE-01` + `VERIFY-01` |
| Meta, Ascension, Profile & Persistence | [Evidence SPEC-02 (15 vector X-01..X-15)](../evidence/DR-P5-SPEC-02/README.md) | `CODE-02` + `VERIFY-01` |
| Lực chiến ẩn & Cân bằng late-game | [Evidence SPEC-03 (14 kịch bản P-01..P-14)](../evidence/DR-P5-SPEC-03/README.md) | `CODE-01/02/04` + `VERIFY-01` |

## Target đã duyệt

| Target | Approval | Ghi chú |
| --- | --- | --- |
| `DR-P5-UI-T01` rev1 | `"ok, duyệt"` · 2026-11-28 ([APPROVAL_R1.json](../references/DR-P5-CONCEPT-01/rev1/APPROVAL_R1.json)) | 17/17 ảnh 320/390/844/1440 & thang xám, 0 tràn ngang, 100% nút ≥44 CSS px, không thêm 22 icon mod (R11). |

## Kiểm tra đã làm
- 13 artifact trong [DR-P5_LOCK.json](DR-P5_LOCK.json), mọi hash SHA-256 khớp đĩa.
- Audit rev1 PASS: 10 ticket, DAG khớp, 149/149 liên kết nội bộ mở được, target đã duyệt, 100% coverage P0 + yêu cầu Lực chiến ẩn 2026-11-28.
- Chưa kiểm: runtime code, actual-vs-target browser, thiết bị di động thật, user playtest — thuộc `CODE-01..04` và `VERIFY-01` sau khi khóa.

**Quyết định đang chờ:** **`Duyệt khóa DR-P5 rev1`** để mở khóa triển khai `DR-P5-CODE-01..04` và `DR-P5-VERIFY-01` (hoặc nêu phần cần chỉnh sửa). Approval chỉ áp dụng cho đúng manifest rev1, không phải nghiệm thu playtest.
