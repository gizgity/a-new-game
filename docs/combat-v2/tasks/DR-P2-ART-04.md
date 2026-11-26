# DR-P2-ART-04 — Nguồn production VFX kỹ năng

Status: DONE
Kind: IMPLEMENT
Revision: 1
Owner approval: Delta VFX P2 rev1 đã khóa · target chuyển động và màu rev2 đã duyệt
Last updated: 2026-11-24
Source request: “next” sau khi khóa delta, hội thoại hiện tại.
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, WORKFLOW, SPEC_LOCK, ART_BIBLE, reference index.

## Phạm vi và ràng buộc

Một đầu ra là bộ texture A1–A8 để tích hợp sau. Tạo nguồn mới, xuất frame, ghi nguồn và ảnh ghép đối chiếu. Hình trụ, actor, cue biên và renderer tiếp tục dùng baseline P2 trong lượt này. Gameplay và hình học do K-A/K-W sở hữu.

[Ticket](../../dungeon-redesign/planning/tickets/DR-P2-ART-04.md) · [Delta rev1 đã khóa](../../dungeon-redesign/planning/locks/DR-P2_COMBAT_VFX_DELTA_R1.json) · [Target rev2](../../dungeon-redesign/planning/references/DR-P3-SKILL-VFX-R2/rev2/README.md).

## Nguồn và kiểm

Ảnh đầu vào gồm study rev2, keyframe SKILL-T01 và crowd P2. Giữ hình, màu và thứ tự pha theo đặc tả. Pivot và cỡ export được chọn để gắn trên ảnh P2 ở đúng tỷ lệ. Duyệt visual mẫu ngày 2026-11-22 và duyệt khóa delta “Duyệt khóa delta VFX DR-P2 rev1” ngày 2026-11-24. Đã đối chiếu hash baseline, delta và target.

- Giao alpha, manifest frame/pivot, prompt, hash và quyền sử dụng cho từng nguồn.
- So ảnh ghép trên P2 320/390/844/1440, bốn góc, cảnh bầy và thang xám.
- Tách kết quả ảnh nguồn khỏi thời điểm, clipping, hiệu năng và playtest của renderer tương lai.

Technical: PASS. Hai sheet ImageGen, WebP lossless RGBA 1024 × 498, metadata Phaser 16 frame có alpha/pivot. Typecheck/build PASS và tệp build khớp tệp xuất. [Manifest và quyền dùng](../../dungeon-redesign/art/DR-P2-ART-04/manifest-v1.json).

Visual target: APPROVED rev2. Đã kiểm ảnh ghép ở 320/390/844/1440, bầy, màu/xám và bốn góc. A2/A4 mảnh ở 320 và quan sát HUD bị giới hạn bởi ảnh chụp có sẵn HUD. [Bằng chứng đối chiếu](../../dungeon-redesign/evidence/DR-P2-ART-04/README.md).

User playtest: thuộc bước tích hợp DR-P2.

NEXT ACTION: Khi có `$dungeon-planning next`, thực hiện [DR-P2-CODE-11](../../dungeon-redesign/planning/tickets/DR-P2-CODE-11.md).
