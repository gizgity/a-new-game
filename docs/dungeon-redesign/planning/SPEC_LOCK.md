# Spec lock theo milestone — index hiện hành

Revision 46 · 2026-11-25 · DR-P1, DR-P3 và DR-P2 đã nghiệm thu. DR-P4 mở planning.

**Không còn global lock chặn toàn rework.** Mỗi milestone plan→spec/target→user lock→implement→nghiệm thu riêng. Bản packet global cũ được lưu nguyên tại [SPEC_LOCK_R1_HISTORY.md](SPEC_LOCK_R1_HISTORY.md), report/inventory P0 vẫn là lịch sử audit có thật, không bị xóa hoặc biến thành milestone acceptance.

| Milestone | Lock path khi chuẩn bị đủ | Trạng thái hiện tại |
| --- | --- | --- |
| DR-P1 | [Lock rev2](locks/DR-P1_LOCK_R2.json) · [Baseline rev1](locks/DR-P1_LOCK.json) | **Rev2 LOCKED · USER SPEC-LOCK APPROVAL**, “Duyệt khóa DR-P1 rev2”, ngày 2026-11-19. [Approval rev2](locks/DR-P1_LOCK_APPROVAL_R2.json) · [Review rev2](locks/DR-P1_LOCK_R2_REVIEW.md) |
| DR-P2 | [Lock rev1](locks/DR-P2_LOCK.json) | **Rev1 LOCKED · USER SPEC-LOCK APPROVAL**, “Duyệt khóa DR-P2 rev1”, ngày 2026-11-23. [Approval rev1](locks/DR-P2_LOCK_APPROVAL_R1.json) · [DRAFT đã trình](locks/DR-P2_LOCK_R1_DRAFT.json) · [Hồ sơ duyệt](locks/DR-P2_LOCK_REVIEW.md). |
| DR-P3 | [Lock rev1](locks/DR-P3_LOCK.json) | **Rev1 LOCKED · USER SPEC-LOCK APPROVAL**, “Duyệt khóa DR-P3 rev1”, ngày 2026-11-20. [Approval rev1](locks/DR-P3_LOCK_APPROVAL_R1.json) · [DRAFT đã trình](locks/DR-P3_LOCK_R1_DRAFT.json) · [Hồ sơ duyệt và phạm vi](locks/DR-P3_LOCK_REVIEW.md). |
| DR-P4 | [Lock rev1](locks/DR-P4_LOCK.json) | **Rev1 LOCKED · USER SPEC-LOCK APPROVAL**, “Duyệt khóa DR-P4 rev1”, ngày 2026-11-27. [Approval rev1](locks/DR-P4_LOCK_APPROVAL_R1.json). [K-B rev7](specs/DR-P4_BOSSES.md), bốn target đã duyệt, [audit rev2 PASS](DR-P4_READINESS_AUDIT_R2.md). [Bản chụp DRAFT](locks/DR-P4_LOCK_R1_DRAFT.json) · [Hồ sơ duyệt](locks/DR-P4_LOCK_REVIEW.md). |
| DR-P5 | [Lock rev1](locks/DR-P5_LOCK.json) | **Rev1 LOCKED · USER SPEC-LOCK APPROVAL**, “Duyệt khóa DR-P5 rev1”, ngày 2026-11-28. [Approval rev1](locks/DR-P5_LOCK_APPROVAL_R1.json) · [DRAFT đã trình](locks/DR-P5_LOCK_R1_DRAFT.json) · [Hồ sơ duyệt](locks/DR-P5_LOCK_REVIEW.md). |
| DR-P6 | [Lock rev1](locks/DR-P6_LOCK.json) | **Rev1 LOCKED · USER SPEC-LOCK APPROVAL**, “Duyệt khóa DR-P6 rev1”, ngày 2026-11-28. [Approval rev1](locks/DR-P6_LOCK_APPROVAL_R1.json) · [DRAFT đã trình](locks/DR-P6_LOCK_R1_DRAFT.json) · [Hồ sơ duyệt](locks/DR-P6_LOCK_REVIEW.md). |

**Rev2 là spec lock hiện hành của DR-P1.** PROGRESS.json dẫn manifest rev2. Rev1 tiếp tục là baseline của generator v2 và lưu approval lịch sử. Script kiểm spec, target, hashes và approval theo revision ghi trong ledger.

**Bổ sung phạm vi DR-P2 sau playtest, 2026-11-23.** Người dùng xác nhận “lướt xuyên thân được” cho [delta va chạm rev1](specs/DR-P2_BODY_COLLISION_DELTA.md) sau khi giao đi bộ phải bị chặn bởi thân quái. Người dùng cũng yêu cầu từ chối mở ngắm khi ô Phụ hóa đá. Hai quyết định này bổ sung riêng movement và điều kiện mở ngắm trong P2. Manifest DR-P2 rev1 tiếp tục pin các artifact lịch sử; trace route movement của bản cũ được thay trong phạm vi kiểm lại bởi bằng chứng mới. [Input gate](../../combat-v2/tasks/DR-P2-AUX-AIM-READY.md) · [Movement](../../combat-v2/tasks/DR-P2-BODY-COLLISION.md).

**Rev1 là spec lock hiện hành của DR-P3.** Approval khóa spec ràng buộc đúng bộ 20 artifact của bản DRAFT đã trình. Các nhãn chờ khóa trong hồ sơ review và ticket planning phản ánh thời điểm soạn. Người dùng xác nhận “duyệt tổng thể” ngày 2026-11-21 trên bản LAN sau khi sửa Tạm dừng. [Biên bản nghiệm thu DR-P3](../evidence/DR-P3-VERIFY-01/ACCEPTANCE.json).

## Hồ sơ baseline P1rev1

Task [DR-P1-LOCK-01](../../combat-v2/tasks/DR-P1-LOCK-01.md) chỉ audit/đóng gói, không child execution. [Auditrev1](locks/DR-P1_LOCK_AUDIT.json) ghi proof/link/DAG checks và historical cardV2→rev2snapshot resolution đúng exacthash; manifests/spec/art được duyệt giữ nguyên bytes. [Planrev18 snapshot](DR-P1_PLAN_R18_LOCK_SNAPSHOT.md) pin scope/deps, tránh khóa hash workflow status. Approval visual vẫn riêng; user “Duyệt khóa DR-P1 rev1” là bằng chứng milestone-spec-lock mới. [Draftrev1 nguyên bytes](locks/DR-P1_LOCK_R1_DRAFT.json) giữ snapshot trước approval. Các nhãn DRAFT/NOT_LOCKED trong ticket/spec/report cũ là snapshot planning; trạng thái hiện hành đọc manifest LOCKED và approvalrecord, không xin khóa lại.

## Phản hồi playtest và spec lock P1 rev2

Người dùng đã duyệt concept bất đối xứng và yêu cầu seed ngẫu nhiên mỗi dungeon mới ngày 2026-11-19. [Delta phòng, seed và binding](specs/DR-P1_ASYMMETRIC_RUN_DELTA.md) đã có audit toàn tuyến và đối chiếu ENV/fog/minimap dùng mask mới. Footprint, placement/route và hình gắn theo mask rev1 là evidence baseline, **STALE với candidate rev2**. Manifest rev1 tiếp tục áp dụng với baseline đã chạy thử.

Người dùng xác nhận “duyệt r” ngày 2026-11-19 cho bản chơi thử spec rev2, gồm generator v3, seed/reset và chuyển động cửa trong fixture. Approval sau đó “Duyệt khóa DR-P1 rev2” áp dụng cho đúng 37 artifact trong manifest đã trình. Snapshot draft và nội dung review được lưu theo hash tại thời điểm duyệt. Sau khi tái kiểm, người dùng xác nhận “Nghiệm thu DR-P1 rev2” cho milestone world. [Approval bản thử](../../combat-v2/tasks/DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử) · [Snapshot draft rev2](locks/DR-P1_LOCK_R2_DRAFT.json) · [Approval khóa rev2](locks/DR-P1_LOCK_APPROVAL_R2.json) · [Nghiệm thu DR-P1](../evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json).

**Bổ sung phản hồi trúng đòn DR-P2, 2026-11-23.** Người dùng “duyệt làm như mẫu đi” cho [phản ứng thân và số HP mất rev1](references/DR-P2-HIT-RESPONSE/rev1/README.md). Phạm vi thay nét contact của P2. [Task card](../../combat-v2/tasks/DR-P2-HIT-RESPONSE.md).

**Delta tích hợp âm thanh DR-P2 rev1 · LOCKED, 2026-11-24.** Người dùng xác nhận “Duyệt khóa delta âm thanh DR-P2 rev1”. Bản khóa gắn mẫu rev2 đã duyệt với các cue A1–A8 và Player mất HP từ batch thật trong entry P2. [Spec delta](specs/DR-P2_COMBAT_AUDIO_DELTA.md) · [Manifest đã khóa](locks/DR-P2_COMBAT_AUDIO_DELTA_R1.json) · [Biên bản duyệt](locks/DR-P2_COMBAT_AUDIO_DELTA_APPROVAL_R1.json) · [Ticket tích hợp](tickets/DR-P2-CODE-10.md).

**Delta VFX DR-P2 rev1 · LOCKED, 2026-11-24.** Người dùng xác nhận “Duyệt khóa delta VFX DR-P2 rev1”. Delta gắn chuyển động và màu A1–A8 rev2 đã duyệt visual ngày 2026-11-22 với dữ liệu trận thật và điều kiện kiểm của entry P2. [Đặc tả delta](specs/DR-P2_COMBAT_VFX_DELTA.md) · [Manifest đã khóa](locks/DR-P2_COMBAT_VFX_DELTA_R1.json) · [Biên bản duyệt](locks/DR-P2_COMBAT_VFX_DELTA_APPROVAL_R1.json).

**Delta Đạn tinh thạch và menu P2 rev2 · USER APPROVED, 2026-11-25.** Các quy tắc A2 cũ về một lượt xuyên cơ bản, Xuyên trước Chain và nảy trúng ngay trong cùng batch đã được thay trong phạm vi delta A2. Chỉ dẫn đổi gameplay của người dùng, “ok, đạt” trên bản thử 4193 và lượt `next` ràng buộc đúng [thẻ rev2](../../combat-v2/tasks/DR-P2-SUPPORT-REVIEW.md#rev2--đạn-tinh-thạch-và-menu-co-giãn) và patch đã nghiệm thu. Scope menu gồm bố cục co giãn, Chi tiết và hiển thị hỗ trợ đang gắn. Manifest baseline lưu lịch sử, áp dụng theo delta trong phạm vi trên. [Hồ sơ tích hợp](../evidence/DR-P2-CODE-11-R4/README.md).

## Cấu trúc manifest khi trình khóa

~~~json
{
  "milestone": "DR-P1",
  "revision": 1,
  "status": "DRAFT",
  "issues": [],
  "artifacts": [
    {"type": "SPEC", "path": "đường dẫn thật", "sha256": "64 ký tự hash thật", "revision": 3},
    {"type": "TARGET", "id": "ENV-T01", "path": "ảnh thật", "sha256": "hash thật", "revision": 1,
     "approval": {"quote": "nguyên văn user duyệt đúng target", "date": "YYYY-MM-DD", "source": "hội thoại/file có evidence"}}
  ],
  "approval": null
}
~~~

Đây chỉ là schema minh họa, không phải manifest thật/approval thật. DRAFT chỉ được trình khi đủ specs/targets/coverage và không blocking issues. User khóa đúng revision mới ghi LOCKED và approval quote/date/source. Nếu hash thay đổi: STALE, chuẩn bị delta/impact để review lại; không cập nhật hash âm thầm mà giữ approval cũ.

Manifest phải bao phủ scope core milestone. Non-visual logic không tự cần ảnh nhưng milestone có visual thì target tương ứng cần thật/approved. Interface tạm hoặc fixture dùng để tách mốc phải có giới hạn/expected behavior rõ, không dời thiếu thiết kế sang lúc code. Specs/targets cho mốc sau chưa làm không tự là blocker milestone hiện tại.
