# DR-P4-LOCK-01 — Hồ sơ duyệt khóa spec DR-P4

Revision 1 · 2026-11-27 · **LOCKED · USER SPEC-LOCK APPROVAL** (“Duyệt khóa DR-P4 rev1”)  
Bước `prepare_lock` theo `/dungeon-planning next`. [Manifest DRAFT rev1](DR-P4_LOCK.json) · [Bản chụp DRAFT](DR-P4_LOCK_R1_DRAFT.json) · [Plan rev2](../DR-P4_PLAN.md) · [Audit rev2 PASS](../DR-P4_READINESS_AUDIT_R2.md).

## Phạm vi quyết định

Khóa thiết kế Boss của P4 trên world K-W rev2, K-A rev1 và K-E rev1: Chain Warden (tái dùng P2), Void Archer/Sếu Khâm Liệm, Seal Binder/Ấn Truy và Abyss Regent hai pha. P5 sở hữu tree/profile/bank/Ascension, P6 sở hữu shell/HUD/audio/tutorial toàn lượt. Không thêm roster, không đổi balance, không mở lại artwork Warden.

## Spec hiệu lực khi khóa

| Nội dung | Nguồn | Kiểm sau khóa |
| --- | --- | --- |
| Luật Boss, clock/outcome, wave, cleanup, scaling, K-X | [K-B rev7](../specs/DR-P4_BOSSES.md) (§1–4 = luật rev6; §5/§6 thêm Regent rev3) | CODE-01–06 + VERIFY-01 |
| Vector và proof design | [SPEC-02](../evidence/DR-P4-SPEC-02.md), [SPEC-03](../evidence/DR-P4-SPEC-03/README.md), [SPEC-04 Archer](../evidence/DR-P4-SPEC-04/README.md), [SPEC-05 Binder](../evidence/DR-P4-SPEC-05/README.md) | Timing/damage, add động, actual và playtest là điều kiện kiểm sau triển khai |
| Sprite Binder bằng code | DD-0004 trong `DESIGN_DECISIONS.md` (registry append-only, không hash) | ART-02 |

## Target đã duyệt

| Target | Approval | Giới hạn |
| --- | --- | --- |
| DR-P2-WARDEN-T01 rev1 | “duyệt” · 2026-11-22 | Giữ nguyên từ P2 |
| DR-P4-ARCHER-T01 rev2 | “duyệt concept” · 2026-11-25 | Có mockup tỷ lệ chơi |
| DR-P4-BINDER-T01 rev2 | “ok, concept đã duyệt” · 2026-11-26 | Concept-only theo chỉ dẫn user; tỷ lệ chơi kiểm ở ART-02/VERIFY-01 |
| DR-P4-REGENT-T01 rev3 | “Duyệt rev3” · 2026-11-27 | Concept-only; user chưa nêu riêng việc miễn mockup. Khi duyệt khóa, xác nhận luôn kiểm tỷ lệ chơi ở ART-03/VERIFY-01 |

## Kiểm tra đã làm

- 19 artifact, mọi hash khớp (selector `status`: không còn gap lock).
- Audit rev2: 19 ticket, DAG khớp, 273 link nội bộ, bốn target có approval.
- Chưa kiểm: runtime, actual-vs-target, thiết bị thật, playtest, FPS — thuộc các ticket sau khóa.

**Quyết định đang chờ:** `Duyệt khóa DR-P4 rev1` (kèm xác nhận Regent concept-only nếu đồng ý), hoặc nêu phần cần sửa. Approval chỉ áp dụng cho đúng manifest rev1; không phải nghiệm thu visual/playtest.
