# DR-P2-BODY-COLLISION — Đi bộ dừng ở thân quái

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-23
Owner approval: Người dùng yêu cầu đi bộ bị chặn, rồi xác nhận “lướt xuyên thân được”, ngày 2026-11-23.

[Baseline khóa P2 rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) và [delta va chạm rev1](../../dungeon-redesign/planning/specs/DR-P2_BODY_COLLISION_DELTA.md). Lọc thân sống cùng zone quanh đường đi, sweep Player và trượt với wall/body. Cửa nhận vị trí thật sau bước đi. Lướt xuyên thân và vẫn sweep tường/cửa. Kiểm body, cạnh tường, overlap khi hết Lướt và ảnh hưởng route 808/42.

Technical PASS. Đã chạy lại bầy, draft, cửa, Warden/15 add, claim và gắn Ward theo input phát lại. [Tóm tắt tích hợp](../../dungeon-redesign/evidence/DR-P2-LIVE-REPAIR/README.md).
