# H-P2-SPEC-02 — Đặc tả Core Actors HD-2D Atlas, Silhouette Shadow & Smooth Occlusion (`K-A2`)

Parent milestone: H-P2
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: H-P2 spec-plan (2026-11-29)
Source: H06 + P0_PLAN.md rev1 + H-P2_PLAN.md rev1
Lock binding: NOT_LOCKED
Execution card: NONE

## Intent và scope
Vấn đề / before: `ThreeActorLayer.ts` ở `H-P1` đang dùng lại atlas Phaser cũ (`occult-actors`, `pack-actors-v1`, `dungeon-p3-skills`), custom depth shadow mới chỉ bật ở nhánh `webgl2` (`useCustomDepth = backend === 'webgl2'`), và occlusion fade hiện nhảy cứng 2 trạng thái (`normal` / `fade` 0.35).
Outcome / after: Đặc tả hoàn chỉnh hợp đồng `K-A2` cho bộ sprite atlas HD-2D mới của **Player** và **4 Pack roles** (Grunt, Archer, Volatile, Bulwark — đủ 17 biến thể `escort`/`leader` × rarity + `activeAffix` + `selfDetonated` + turret), 4 hướng `south`/`east`/`north`/`west`, pivot chuẩn theo `SCALE = 1 / CELL`, bóng đổ silhouette chính xác trên cả `WebGPU` & `WebGL2`, và smooth occlusion fade.
IN: `docs/hd2d-redesign/planning/specs/H-P2_ACTORS_ATLAS_SPEC.md`.
OUT: 4 Boss (`H-P4`), GPU combat VFX (`H-P3`), sinh ảnh concept (`H-P2-CONCEPT-02`), code implementation (`H-P2-CODE-02`).

## Dependencies và thứ tự
Spec dependencies: `H-P2_ENV_PBR_SPEC.md` (`K-A1`), `H-P1_THREE_PIPELINE.md` (`K-R3`).
Artifact/task dependencies: `H-P2-SPEC-01`.
Output artifacts: `docs/hd2d-redesign/planning/specs/H-P2_ACTORS_ATLAS_SPEC.md`.
Task bị ảnh hưởng phía sau: `H-P2-CONCEPT-02`, `H-P2-ART-02`, `H-P2-CODE-02`, `H-P4`.

## Acceptance và evidence
- [ ] AC1: Định nghĩa đầy đủ bảng frame, kích thước pixel (`~48–64px` thân chuẩn, `NearestFilter`), pivot, và silhouette riêng cho Player (đủ 15 pose `occult-actors` + 4 pose `skills-v1` + turret) và 4 Pack roles (17 biến thể `escort`/`leader` × `white`/`blue`/`amber`, `activeAffix`, `selfDetonated`) khớp 100% logic của `ThreeActorLayer.ts` & `ActorPose.ts`.
- [ ] AC2: Quy định rõ cách phân biệt `escort` vs `leader` và rarity (`white`/`blue`/`amber`) bằng silhouette + viền/phụ kiện (vương miện/áo choàng/core sáng), không chỉ đổi màu phẳng, đọc tốt trong crowd và grayscale.
- [ ] AC3: Đặc tả kỹ thuật bóng đổ silhouette đúng alpha-cutout cho cả `WebGPU` và `WebGL2`, cùng cơ chế smooth occlusion fade (hysteresis/lerp alpha không cấp phát object trong hot path) và fallback an toàn.
- [ ] AC4: Định nghĩa schema `bindings` & TexturePacker JSON Hash chuẩn tái sử dụng cho `H-P4` (4 Boss). Không có Blocking TBD; đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: `docs/hd2d-redesign/planning/specs/H-P2_ACTORS_ATLAS_SPEC.md` (rev1, sha256 `a1bc8d0d7af1605e2e0176daed3fa3037129f8fc981534dbb60776d9ee1d6eb4`).
Technical / visual / user playtest: Independent Reviewer/QA `PASS` (đã xác minh `maskShadowNode` trên `three.webgpu.js` r187, `pixelsPerWorldUnit = 24`, 92 frames Player/Turret & 17 biến thể Pack).
NEXT ACTION: Chờ hoàn tất `H-P2-CONCEPT-02` và User Visual Approval để khóa `H-P2_LOCK.json`.
