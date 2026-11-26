# DR-P3-ART-01 — Source production cho skill và pose mới

Parent milestone: DR-P3
Kind: ART
Status: DONE
Revision: 1
Session assignment: $dungeon-planning next · 2026-11-20.
Source: [Plan P3 rev2](../DR-P3_PLAN_R2.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: [DR-P3 rev1 LOCKED](../locks/DR-P3_LOCK.json) và [DR-P3-SKILL-T01 rev1](../references/DR-P3-CONCEPT-01/manifest-v1.json).
Execution card: [DR-P3-ART-01](../../../combat-v2/tasks/DR-P3-ART-01.md).

## Phạm vi và đầu vào

DR-P3-SKILL-T01 và spec action/resolver đã khóa. [Audit source và ranh giới với P2/P4/P5/P6](../DR-P3_PLAN.md). Đầu ra của ticket là **Source, runtime export và manifest pose/VFX**.

Cần hoàn tất [CONCEPT-01](DR-P3-CONCEPT-01.md). Các ticket dùng trực tiếp kết quả này gồm CODE-08.

## Thực hiện và nghiệm thu

Lập mapping asset hoặc primitive VFX động theo đúng binding từng family. Sinh source riêng cho artwork cần mới, ghi prompt, quyền, pivot, alpha, frame/timing và export key. Reuse sprite Player đúng manifest.

So đủ hướng/state đã khóa trên nền world, xác nhận scale/hit geometry và source mở được. Giao asset cho CODE-08, không đồng thời ráp renderer.

Lưu manifest source/export, so sánh với target đúng revision và provenance tại `docs/dungeon-redesign/evidence/DR-P3-ART-01/`. Target chưa duyệt hoặc lock sai revision thì dừng trước sản xuất.

## Trạng thái bàn giao

Technical PASS cho export, mapping và geometry source. Dùng một sheet pose bổ sung từ ImageGen, tái dùng Q7C và xuất trụ từ source vẽ bằng code. Đối chiếu composite ở bốn hướng, bốn viewport, grayscale và tám ca góc trên capture P1. Đã kiểm build/typecheck. Timeline thực và nghiệm thu thiết bị chờ tích hợp. [Bàn giao và evidence](../../evidence/DR-P3-ART-01/README.md) · [Manifest](../../evidence/DR-P3-ART-01/manifest-v1.json).
