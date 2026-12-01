# H-P1-SPEC-02 — Đặc tả Three.js WebGPU/WebGL2 Pipeline, 3D Obsidian Environment, Billboard Actors & Lighting/Bloom (`K-R3`)

Parent milestone: H-P1
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: H-P1 spec-plan (sau khi user duyệt P0 ngày 2026-11-29)
Source: H03, H05 (bước 1) + P0_PLAN.md rev1
Lock binding: NOT_LOCKED
Execution card: NONE

## Intent và scope
Vấn đề / before: Chưa có kiến trúc render Three.js, cơ chế fallback WebGPU→WebGL2, dựng lưới 3D từ `WorldDefinition`, nạp atlas sprite hiện có thành 3D billboard có shadow, hay ngân sách ánh sáng/Bloom 60 FPS.
Outcome / after: Đặc tả chi tiết từng module trong `src/render/three/*` đủ rõ để Coder triển khai trực tiếp mà không phải đoán thông số hay xử lý lỗi.
IN: `ThreeDungeonAdapter`, `ThreeCameraRig`, `ThreeLightingAndPost`, `ThreeDungeonEnvironment`, `ThreeAtlasLoader`, `ThreeActorLayer`, `ThreeCombatOverlay`, telemetry/debug hook & 60 FPS budget.
OUT: Bộ art pixel mới (`H-P2`), GPU particle shaders nâng cao (`H-P3`), 4 Boss mới (`H-P4`), HUD mới (`H-P5`).

## Dependencies và thứ tự
Spec dependencies: `docs/hd2d-redesign/planning/specs/H-P1_RENDER_ADAPTER.md` (`H-P1-SPEC-01`).
Output artifacts: `docs/hd2d-redesign/planning/specs/H-P1_THREE_PIPELINE.md`.
Task bị ảnh hưởng phía sau: `H-P1-CODE-02`, `H-P1-CODE-03`, `H-P1-VERIFY-01`.

## Acceptance và evidence
- [ ] AC1: Quy định rõ luồng khởi tạo `WebGPURenderer` + fallback tường minh sang `THREE.WebGLRenderer` (WebGL2) + xử lý lỗi context/dispose.
- [ ] AC2: Quy định rõ cách dựng sàn obsidian PBR (procedural normal/roughness), tường/trụ vát hình học từ `WorldDefinition.grid` & `boundaryRuns`, cổng 4 trạng thái và vòng tròn nghi lễ emissive bằng InstancedMesh/merged geometry.
- [ ] AC3: Quy định rõ cách nạp toàn bộ atlas sẵn có (`occult-actors`, `skills-v1`, `pack-actors-v1`, 4 Boss) thành 3D billboard (`NearestFilter`, `alphaTest`, `customDepthMaterial` cast shadow silhouette, fade vật cản).
- [ ] AC4: Quy định rõ ngân sách ánh sáng (1 Directional shadow caster bám khung hình, pool 6-8 PointLight), `FogExp2`, Selective HDR Bloom (`threshold >= 1.0`) + ACES Tonemapping, DPR cap và combat overlay cơ bản; đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: NONE
Technical / visual / user playtest: NOT CHECKED
NEXT ACTION: Giao Coder subagent soạn `docs/hd2d-redesign/planning/specs/H-P1_THREE_PIPELINE.md` và Reviewer/QA duyệt.
