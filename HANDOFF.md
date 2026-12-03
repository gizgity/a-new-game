# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · Boss Skill VFX Rework (`AWAITING PLAYTEST`) · 2026-12-03

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P6` (`DONE` / `ACCEPTED`):** Three.js WebGPU/WebGL2 HD-2D mặc định duy nhất (đã gỡ sạch Phaser), PBR env + Tường Nam cutaway, Dev Panel `F9` + mobile `DEV` (dev-only), Player 116-frame + GPU Combat VFX, 4 Boss 2.5D HD-2D, Fractured Occult Crisp HUD + Boss Health Bar + Slay-the-Spire animated Expedition Tree.
- **Boss Skill VFX Rework (`ThreeSkillVfx.ts` — nâng cấp toàn bộ chiêu 4 Boss ngang tầm 3D volumetric `A5`/`A6`, 0 draw call thêm):**
  - **Chain Warden:** `wardenSweep` 3 tầng cung dung nham + 9 mắt xích 3D kèm tia lửa; `wardenSlam` cột lửa núi lửa + 8 ngọn lửa 3D tỏa tròn + 2 tầng sóng chấn động + tàn lửa bay lên; `wardenHook` 10 mắt xích + lửa va chạm 3D.
  - **Void Archer:** `archerNail` thương trời 3 tầng tím-vàng-ngà + ấn lục giác + 4 lông vũ xoay bay lên; `archerWingSlash` 3 tầng móng cào nâng cao dần; `archerGust` lốc xoáy 3 tầng tím-vàng; `archerCordSnap` tia 3 lớp + 5 nút cộng hưởng kim cương.
  - **Seal Binder:** `binderSeal` ấn vuông xoay ngược + trụ đá son-hổ phách + tinh thể bay lên; `binderDescendSlam` 3 tầng sóng vuông nâng dần + 8 cột lửa son + mảnh tinh thể; `binderRing` 12 trụ ấn bao quanh vành đai; `binderCross` chữ thập 3 lớp + 8 cột lửa dọc 4 nhánh.
  - **Abyss Regent & Boss Death:** `regentBlinkArrive` 2 trụ khe nứt hư không tại điểm đi & điểm đến + vòng xoáy; `regentPierce` tia 3 lớp + 6 cột lửa hư không dọc đường; `regentSealsPillar` trụ 3 tầng + 4 kim cương xoắn ốc; `regentSlam` xoáy đơn cực 3D + 8 cột lửa tím-vàng; `regentSlamRing` 12 trụ vành đai; `regentTransformSurge` & `bossDeathBurst` trụ năng lượng 3 lớp + 4 sóng chấn động + 8–10 ngọn lửa 3D + mưa tàn lửa 2 đợt.
  - **Verify:** `npm run typecheck`, `npm test` (`261/261` PASS), `npm run build` PASS (`3.94s`).

## NEXT ACTION
**Chờ User playtest Boss Skill VFX Rework** trên Desktop (`http://localhost:5173/a-new-game/`) & Mobile (`http://192.168.1.9:5173/a-new-game/`), dùng `F9` / nút `DEV` kiểm từng Boss (Warden, Archer, Binder, Regent pha 2 & Boss Death). Sau khi duyệt sẽ commit/push deploy và chuyển sang **`H-P7` (Random Environment Props)**.
