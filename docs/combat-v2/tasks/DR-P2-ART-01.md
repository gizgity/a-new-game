# DR-P2-ART-01 — Nguồn sprite cho bầy quái

Status: DONE · PRODUCTION SOURCE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 lock rev1 và DR-P2-PACK-T01 rev2
Last updated: 2026-11-23
Related phase: DR-P2 · sau CONCEPT-01
Source request: “$dungeon-planning next”, hội thoại hiện tại.

## 1. Một thay đổi

Từ 17 tạo hình và ba pose ở một góc đã duyệt, bàn giao nguồn ImageGen riêng và atlas/mapping bốn hướng cho CODE-08. Mỗi cấp giữ dáng và trang bị nhận diện ở tỷ lệ chơi.

Phạm vi gồm Grunt, Archer, Bulwark và Volatile theo roster, tư thế theo simulation, pivot chân, alpha, scale và bằng chứng đối chiếu. Boss, HUD, cue động, tích hợp renderer, gameplay, collider, camera và input thuộc các ticket khác.

## 2. Phương án

Dùng camera, tay thuận và ngôn ngữ pixel Q7C làm chuẩn bổ trợ. Tạo hình và ba pose dùng PACK-T01 rev2, kể cả các pose thay thế trong ảnh impact. Tách hình thân khỏi hiệu ứng. Giữ Grunt hộ tống trắng cho tiếp viện ở 40 world px. Hồi đòn sống của Volatile là N/A. Scale và atlas chỉ điều khiển hiển thị.

## 3. Binding

- [DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) · [S2 Encounters rev3 §1–2](../../dungeon-redesign/planning/specs/DR-P2_ENCOUNTERS.md) · [Slice rev3](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md).
- [PACK-T01 rev2](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-01/rev2/manifest.json) · [Q7C reference và quyền sử dụng](../../q7c/runtime-assets.json) · [P3 visual baseline](../../dungeon-redesign/evidence/DR-P3-VERIFY-01/README.md).
- Thiết kế phải giữ đúng vũ khí, vị trí trang bị, góc cao và pose theo role. Packing, crop nguồn production, resample và pivot thuộc kỹ thuật export. Timing, hit và shape lấy từ spec.

## 4. Tiêu chí

- [x] Đủ 17 bộ, bốn hướng và mapping các phase S2, có source, prompt, quyền, pivot và hash.
- [x] Kiểm vũ khí, alpha và chân tại điểm neo. Giáp tay Grunt lam dễ thấy nhất ở Nam/Đông tại 320 px.
- [x] Đối chiếu trên capture P1/P3 tại 320/390 dọc, 844 ngang, 1440 desktop, crowd, grayscale và bốn góc.
- [x] Ghi tải atlas và các ca còn cần kiểm trong trận tích hợp.

## 5. Approval

“Duyệt khóa DR-P2 rev1” ngày 2026-11-23, [biên bản khóa](../../dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json). “ok đúng r” ngày 2026-11-22, [target và scope duyệt](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-01/rev2/manifest.json). Dừng bàn giao nếu source lệch đáng kể so với target.

## 6. Thực hiện và bằng chứng

Bộ atlas 492 khung, nguồn ImageGen riêng, prompt, mapping S2 và ảnh đối chiếu tại [hồ sơ bàn giao](../../dungeon-redesign/evidence/DR-P2-ART-01/README.md) và [manifest](../../dungeon-redesign/art/DR-P2-ART-01/manifest-v1.json). Technical PASS cho 17 mẫu, pivot, alpha, hash, export, typecheck/build. Ảnh ghép dùng capture P1/P3. Commit chưa tạo.

## 7. Bàn giao

Technical PASS trong phạm vi bộ nguồn. Visual target đã duyệt. Các hướng khuất giáp tay Grunt lam ở 320 px và độ che cue ở góc HUD cần kiểm trong trận. Renderer thực và user playtest thuộc CODE-08 và VERIFY-01.

**NEXT ACTION:** Bàn giao atlas cho CODE-08 khi ticket được giao và các dependency còn lại đã hoàn tất.
