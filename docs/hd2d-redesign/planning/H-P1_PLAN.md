# H-P1 Plan — Render Adapter, Three.js Foundation & HD-2D Vertical Slice (`?renderer=three`)

- **Milestone:** `H-P1`
- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `SPEC_PLAN_IN_PROGRESS`
- **P0 Order Source:** [P0_PLAN.md](P0_PLAN.md) rev1 (`APPROVED`, 2026-11-29)
- **Baseline Coverage:** `H01`, `H02`, `H03`, `H04`, `H05` (bước 1 — khung 3D obsidian PBR + lighting/shadows/fog/bloom)

---

## 1. Mục tiêu & Ranh giới Milestone

Dựng hoàn chỉnh tầng abstraction `DungeonRendererAdapter` tại `src/render/` và triển khai backend **Three.js 2.5D (HD-2D)** chạy song song qua `?renderer=three` (mặc định vẫn là Phaser 100% nguyên vẹn), cho phép chơi được ngay phòng dungeon 3D đầu tiên với:
- `WebGPURenderer` + fallback tường minh sang `WebGL2` (`THREE.WebGLRenderer` + `EffectComposer`/`UnrealBloomPass`), mục tiêu 60 FPS.
- Camera Perspective nhẹ (FOV ~35°, pitch ~50°) + `CameraProjection` raycast mặt sàn `Y = 0` (`screenToWorld` / `worldToScreen`) giữ nguyên độ chính xác chuột/touch và vị trí HUD.
- Không gian phòng dungeon 3D từ `WorldDefinition` (sàn obsidian PBR procedural normal/roughness, tường/trụ vát hình học, cổng 4 trạng thái, vòng tròn nghi lễ emissive), ánh sáng tối + 1 directional shadow caster bám khung hình + pool `PointLight` động + `FogExp2` + Selective HDR Bloom & ACES Tonemapping.
- Hiển thị Player, Pack quái và Boss dạng 3D billboard có alpha cutout & cast shadow từ các atlas sẵn có + combat overlay cơ bản (telegraphs/skill cues/aim indicator).

**OUT OF SCOPE của `H-P1`:**
- Chưa thay bộ artwork pixel mới cho Player/Pack/Boss (`H-P2`, `H-P4`).
- Chưa làm GPU particle shader nâng cao cho 8 skills (`H-P3`).
- Chưa redesign HUD/UX (`H-P5`).
- Chưa gỡ `phaser` hay đóng gói PC (`H-P6`).

---

## 2. Danh sách Tickets & DAG

| Task ID | Kind | Depends On | Deliverable chính |
| --- | --- | --- | --- |
| **H-P1-SPEC-01** | `SPEC` | — | [specs/H-P1_RENDER_ADAPTER.md](specs/H-P1_RENDER_ADAPTER.md) — Hợp đồng `K-R1` (`DungeonRendererAdapter`, `DungeonRenderFrame`, `?renderer=three` wiring, `PhaserDungeonAdapter`) & `K-R2` (`SCALE = 1/CELL`, `ThreeCameraRig`, `CameraProjection` raycast `Y=0`). |
| **H-P1-SPEC-02** | `SPEC` | `H-P1-SPEC-01` | [specs/H-P1_THREE_PIPELINE.md](specs/H-P1_THREE_PIPELINE.md) — Hợp đồng `K-R3` (`WebGPURenderer` + fallback `WebGL2`, 3D Obsidian Environment, 3D Billboard Atlas Loader & Shadow Silhouette, Lighting/Shadows/Fog/Bloom & 60 FPS Budget, Combat Overlay cơ bản). |
| **H-P1-CODE-01** | `CODE` | `H-P1-SPEC-01` (sau Lock) | Tách `src/render/types.ts`, `src/render/phaser/PhaserDungeonAdapter.ts`, nối `?renderer=three` + `CameraProjection` vào `expeditionApp.ts` & `camera.ts` không phá vỡ Phaser mặc định. |
| **H-P1-CODE-02** | `CODE` | `H-P1-CODE-01`, `H-P1-SPEC-02` | Cài `three` + `@types/three`; triển khai `ThreeDungeonAdapter`, `ThreeCameraRig`, `ThreeLightingAndPost`, `ThreeDungeonEnvironment` (3D obsidian PBR, tường/trụ, cổng 4 trạng thái, vòng nghi lễ emissive, WebGPU + fallback WebGL2). |
| **H-P1-CODE-03** | `CODE` | `H-P1-CODE-02` | Triển khai `ThreeAtlasLoader`, `ThreeActorLayer` (Player/Pack/Boss 3D billboard + custom depth shadow + fade vật cản) và `ThreeCombatOverlay` (aim cue, telegraphs prepare/imminent/active, skill cues cơ bản, dynamic point light theo skill). |
| **H-P1-VERIFY-01** | `VERIFY` | `H-P1-CODE-03` | Chạy `npm run typecheck`, `npm test` (246+ tests + focused unit tests cho `ThreeCameraRig`/projection & fallback), `npm run build`, kiểm tra WebGPU/WebGL2 + so sánh thực tế Phaser vs `?renderer=three` + lập gói bàn giao playtest. |

---

## 3. Coverage Matrix (`H-P1`)

| Requirement / AC | Spec path + mục/revision | Task IDs | Evidence / verify | Gap chặn lock |
| --- | --- | --- | --- | --- |
| **H01** Simulation & 246+ tests PASS | `specs/H-P1_RENDER_ADAPTER.md` §1, §5 (rev1) | `H-P1-SPEC-01`, `H-P1-CODE-01`, `H-P1-VERIFY-01` | `npm test`, `npm run typecheck`, `npm run build` | — (sau khi SPEC-01 PASS QA) |
| **H02** `DungeonRendererAdapter` & `?renderer=three` | `specs/H-P1_RENDER_ADAPTER.md` §2, §3 (rev1) | `H-P1-SPEC-01`, `H-P1-CODE-01` | Dynamic import isolation + Phaser mặc định giữ nguyên | — |
| **H03** `WebGPURenderer` + fallback `WebGL2` + 60 FPS | `specs/H-P1_THREE_PIPELINE.md` §1, §6 (rev1) | `H-P1-SPEC-02`, `H-P1-CODE-02`, `H-P1-VERIFY-01` | Backend telemetry + fallback test + 60 FPS budget | — |
| **H04** Perspective Camera (~35°/50°) + Raycast `Y=0` | `specs/H-P1_RENDER_ADAPTER.md` §4 (rev1) | `H-P1-SPEC-01`, `H-P1-CODE-01`, `H-P1-CODE-02`, `H-P1-VERIFY-01` | Unit test `screenToWorld`/`worldToScreen` roundtrip + 4 góc | — |
| **H05 (bước 1)** 3D Obsidian PBR + Lighting/Shadows/Fog/Bloom | `specs/H-P1_THREE_PIPELINE.md` §2, §3, §4, §5 (rev1) | `H-P1-SPEC-02`, `H-P1-CODE-02`, `H-P1-CODE-03`, `H-P1-VERIFY-01` | Visual side-by-side Phaser vs `?renderer=three` + playtest | — |

---

## 4. Hợp đồng bàn giao cho Milestone sau

- **K-R1** (`DungeonRendererAdapter`, `DungeonRenderFrame`, `?renderer=three` wiring) → `H-P2..H-P6`
- **K-R2** (`SCALE = 1/CELL`, `ThreeCameraRig`, `CameraProjection`) → `H-P2..H-P5`
- **K-R3** (`WebGPURenderer` + `WebGL2` fallback, Lighting/Shadow/Fog/Bloom & 60 FPS budget) → `H-P2..H-P4`, `H-P6`
