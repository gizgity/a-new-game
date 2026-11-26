# DR-P3-ART-01 — Bộ nguồn pose và cue A1–A8

Status: DONE · PRODUCTION SOURCE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P3 lock rev1 và DR-P3-SKILL-T01 rev1
Last updated: 2026-11-20
Related phase: DR-P3 · sau CONCEPT-01
Source request: “$dungeon-planning next”, hội thoại hiện tại. Chỉ dẫn sản xuất “goal là gen image ít nhất có thể” ngày 2026-11-20.

## 1. Thay đổi và kết quả

P1 đang dùng atlas Q7C và chưa có bộ nguồn cho A1–A8. Ticket bàn giao pose theo hướng, source/export cho hình mới và cue theo hình học action để CODE-08 tích hợp. Phạm vi gồm authoring, xuất asset, mapping và đối chiếu ở tỷ lệ chơi. Gameplay, input, HUD, camera, balance, collider và nối vào renderer thuộc phạm vi khác.

## 2. Phương án sản xuất

Tái dùng frame Q7C khi bám silhouette và động tác. Vẽ cue động từ geometry đã resolve. Giữ trụ thấp ba chân, thân obsidian, nòng theo aim. Ưu tiên source tạo bằng code cho trụ và chỉ sinh ảnh mới cho pose còn thiếu sau khi audit Q7C. Nguồn concept giữ riêng. Dùng các hướng Q7C, chân neo như world P1, camera q = 0,75. Supersedes: NONE.

## 3. Binding

- [DR-P3 lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json) · [Actions](../../dungeon-redesign/planning/specs/DR-P3_ACTIONS.md) · [Resolution](../../dungeon-redesign/planning/specs/DR-P3_RESOLUTION.md).
- [DR-P3-SKILL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json) ràng buộc silhouette pose hướng đông, cue A1–A8, thứ bậc threat và tỷ lệ trụ. Các hướng còn lại theo góc nhìn và tay thuận Q7C. Timing/tầm/hit lấy từ spec.
- [Q7C runtime assets](../../q7c/runtime-assets.json) · [P1 world rev2 đã nghiệm thu](../../dungeon-redesign/evidence/DR-P1-REV2-REVIEW/ACCEPTANCE.json) · [Thử nghiệm A1](../../dungeon-redesign/evidence/DR-P3-CODE-ART-STUDY/README.md).

## 4. Tiêu chí

- [x] Có mapping bốn hướng và các pose theo state, kèm key nguồn, pivot, alpha và provenance.
- [x] Có source/export trụ và binding cue theo tâm, hướng, biên, lifetime thực của action.
- [x] Đối chiếu candidate và target ở tỷ lệ chơi trên nền P1, gồm dọc 320/390, ngang 844, desktop 1440, crowd, grayscale và bốn góc.
- [x] Ghi chênh lệch hình và phạm vi xác minh, giữ G5/G6 của renderer thực cho CODE-08 và VERIFY-01.

## 5. Approval

Người dùng xác nhận “Duyệt khóa DR-P3 rev1” ngày 2026-11-20 và “Duyệt visual DR-P3-SKILL-T01 rev1” ngày 2026-11-19 trong hội thoại hiện tại. [Nguồn khóa](../../dungeon-redesign/planning/locks/DR-P3_LOCK_APPROVAL_R1.json) · [Nguồn visual](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-01/manifest-v1.json). Dừng trước tích hợp nếu source lệch target.

## 6. Implementation và evidence

Output gồm [source, mapping và export](../../dungeon-redesign/evidence/DR-P3-ART-01/manifest-v1.json), [module cue động](../../../src/game/dungeon/skillCueArt.ts) và [gói đối chiếu](../../dungeon-redesign/evidence/DR-P3-ART-01/README.md). Từng state ưu tiên frame Q7C có sẵn. Một sheet ImageGen cung cấp các pose cast/ghì súng còn thiếu. Trụ xuất từ hình học do repo author. Typecheck/build PASS. Kiểm hình học, khóa hash, alpha và viewport trên capture P1 PASS trong phạm vi source. Commit: chưa tạo.

## 7. Bàn giao

Technical: PASS trong phạm vi ART. Visual target: APPROVED. Actual renderer và user playtest: chờ CODE-08/VERIFY-01.

**NEXT ACTION:** Lượt `$dungeon-planning next` tiếp theo chọn ticket có dependency đủ.
