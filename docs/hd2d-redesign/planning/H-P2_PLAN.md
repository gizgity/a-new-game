# H-P2 Plan — Unified HD-2D Environment Kit & Core Actors (Player + Packs)

- **Milestone:** `H-P2`
- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `READY_FOR_LOCK`
- **P0 Order Source:** [P0_PLAN.md](P0_PLAN.md) rev1 (`APPROVED`, 2026-11-29)
- **Prerequisite:** `H-P1` (`ACCEPTED`, 2026-11-29) — hợp đồng `K-R1`, `K-R2`, `K-R3`
- **Baseline Coverage:** `H05` (bộ asset môi trường PBR đồng style final), `H06` (Player + 4 Pack roles: Grunt, Archer, Volatile, Bulwark + escort/leader/rarity)

---

## 1. Mục tiêu & Ranh giới Milestone

Khóa phong cách mỹ thuật **HD-2D Pixel (2.5D) — Fractured Geometry / Neon Occult** thống nhất cho toàn bộ không gian hầm ngục 3D và nhóm nhân vật cốt lõi trên backend `?renderer=three`, giữ nguyên 100% Phaser mặc định và 249+ unit tests:
- **Environment PBR Kit (`H05` final):** Thay thế texture procedural bước 1 của `H-P1` bằng bộ texture pixel-art PBR đồng bộ (`diffuse` + `normal` + `roughness` + `emissive` mask) cho sàn obsidian, tường Bắc/Đông/Tây, tường Nam cutaway kiểu *Hades*, trụ vát hình học, cổng 4 trạng thái (`locked`/`open`/`engaged`/`cleared`), vòng nghi lễ và đài lửa (brazier props).
- **Core Actors HD-2D (`H06` phần 1):** Thiết kế lại đồng style 1 chuẩn **HD-2D pixel** (`~48–64px` thân chuẩn, `NearestFilter`, 4 hướng `south`/`east`/`north`/`west`, không bake shadow/VFX) cho **Player** (đủ pose di chuyển/tấn công/dash/hit/death + 4 skill pose + turret) và **4 loại Quái thường** (**Grunt**, **Archer**, **Volatile**, **Bulwark**) kèm phân biệt `escort`/`leader` và `white`/`blue`/`amber` rõ ràng cả trên màu lẫn grayscale.
- **Billboard Shadow & Smooth Occlusion:** Nâng cấp bóng đổ silhouette chính xác cho 3D billboard trên cả `WebGPU` và `WebGL2`, kèm hiệu ứng fade vật cản / actor che Player mượt mà.

**OUT OF SCOPE của `H-P2`:**
- Chưa làm lại 4 Boss (`H-P4`).
- Chưa làm hệ thống GPU particle / custom shader VFX nâng cao cho 8 skills (`H-P3`).
- Chưa redesign HUD/UX (`H-P5`).
- Chưa gỡ `phaser` hay đóng gói PC (`H-P6`).
- Không thay đổi gameplay, damage, hitbox, collider, AI hay save schema.

---

## 2. Danh sách Tickets & DAG

| Task ID | Kind | Depends On | Deliverable chính |
| --- | --- | --- | --- |
| **H-P2-SPEC-01** | `SPEC` | — | [specs/H-P2_ENV_PBR_SPEC.md](specs/H-P2_ENV_PBR_SPEC.md) — Hợp đồng `K-A1`: đối chiếu 3 game tham khảo, chuẩn HD-2D Pixel Scale (`~48–64px`, `NearestFilter`), bảng màu Neon Occult HD-2D & tầng đọc P0–P3 (màu + grayscale), kiến trúc bộ texture PBR Environment (`diffuse`/`normal`/`roughness`/`emissive`) & ngân sách 60 FPS. |
| **H-P2-SPEC-02** | `SPEC` | `H-P2-SPEC-01` | [specs/H-P2_ACTORS_ATLAS_SPEC.md](specs/H-P2_ACTORS_ATLAS_SPEC.md) — Hợp đồng `K-A2`: đặc tả atlas 4 hướng & đầy đủ pose cho Player + 4 Pack roles (17 biến thể `escort`/`leader` × rarity + `activeAffix`/`selfDetonated`), pivot `SCALE = 1/CELL`, custom depth shadow silhouette (WebGPU + WebGL2) & smooth occlusion fade. |
| **H-P2-CONCEPT-01** | `CONCEPT` | `H-P2-SPEC-01` | `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/` — Concept board Environment PBR Kit (sàn obsidian, tường/trụ, cổng 4 trạng thái, vòng nghi lễ, đài lửa) + composite mockup trên cảnh runtime `?renderer=three` + checklist consistency `$game-art` → **User Visual Approval**. |
| **H-P2-CONCEPT-02** | `CONCEPT` | `H-P2-SPEC-02` | `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-02/` — Concept sheet Player + 4 Pack roles (Grunt, Archer, Volatile, Bulwark + leader/rarity cues) ở scale chơi thật + composite mockup crowd & grayscale trên cảnh runtime `?renderer=three` + checklist consistency `$game-art` → **User Visual Approval**. |
| **H-P2-ART-01** | `ART` | `H-P2-CONCEPT-01` (sau Lock) | Bộ production PBR textures (`public/assets/hd2d/env/*`) + source & provenance tại `docs/hd2d-redesign/art/H-P2-ART-01/`. |
| **H-P2-ART-02** | `ART` | `H-P2-CONCEPT-02` (sau Lock) | Bộ production sprite atlases HD-2D (`public/assets/hd2d/actors/player-hd2d.*`, `pack-actors-hd2d.*`) + bindings JSON + source & provenance tại `docs/hd2d-redesign/art/H-P2-ART-02/`. |
| **H-P2-CODE-01** | `CODE` | `H-P2-ART-01` | Nâng cấp `ThreeDungeonEnvironment.ts` nạp bộ PBR textures HD-2D (`diffuse`/`normal`/`roughness`/`emissive`), giữ fallback an toàn khi thiếu/lỗi, thêm prop đài lửa & quản lý VRAM dispose sạch. |
| **H-P2-CODE-02** | `CODE` | `H-P2-ART-02`, `H-P2-CODE-01` | Nâng cấp `ThreeAtlasLoader.ts` & `ThreeActorLayer.ts` dùng atlas HD-2D mới cho Player + 4 Pack roles, bóng đổ silhouette (WebGPU + WebGL2) và smooth occlusion fade; giữ nguyên 100% Phaser mặc định. |
| **H-P2-VERIFY-01** | `VERIFY` | `H-P2-CODE-02` | `npm run typecheck`, `npm test` (249+ tests + focused tests cho loader/fallback/occlusion), `npm run build`, ảnh renderer thật Desktop 1440 + Mobile 390/844 + 4 góc + crowd + grayscale + checklist playtest phòng thường. |

---

## 3. Coverage Matrix (`H-P2`)

| Requirement / AC | Spec path + mục/revision | Task IDs | Evidence / verify | Gap chặn lock |
| --- | --- | --- | --- | --- |
| **H05 (final)** 3D Obsidian PBR Environment & Ritual Props đồng style | `specs/H-P2_ENV_PBR_SPEC.md` §1–§6 (rev1) | `H-P2-SPEC-01`, `H-P2-CONCEPT-01`, `H-P2-ART-01`, `H-P2-CODE-01`, `H-P2-VERIFY-01` | Concept + Visual Approval + PBR textures + runtime screenshot | Không còn gap (`H-P2-SPEC-01` QA `PASS`, `H-P2-CONCEPT-01` Visual `ACCEPTED` 2026-11-29) |
| **H06 (phần 1)** Player + 4 Pack roles HD-2D + Silhouette Shadow & Smooth Fade | `specs/H-P2_ACTORS_ATLAS_SPEC.md` §1–§6 (rev1) | `H-P2-SPEC-02`, `H-P2-CONCEPT-02`, `H-P2-ART-02`, `H-P2-CODE-02`, `H-P2-VERIFY-01` | Concept + Crowd/Grayscale Visual Approval + Atlas + runtime screenshot | Không còn gap (`H-P2-SPEC-02` QA `PASS`, `H-P2-CONCEPT-02` Visual `ACCEPTED` 2026-11-30) |
| **H01** Simulation & 249+ tests PASS, không phá Phaser mặc định | `specs/H-P2_ENV_PBR_SPEC.md` §6, `specs/H-P2_ACTORS_ATLAS_SPEC.md` §6 (rev1) | `H-P2-CODE-01`, `H-P2-CODE-02`, `H-P2-VERIFY-01` | `npm run typecheck`, `npm test`, `npm run build` | — |

---

## 4. Hợp đồng bàn giao cho Milestone sau

- **K-A1** (HD-2D Pixel Scale, Neon Occult HD-2D Palette, PBR Texture Standard, P0–P3 Readability Rules) → `H-P3`, `H-P4`, `H-P5`, `H-P6`
- **K-A2** (4-Direction Atlas Format, Pose Mapping, Silhouette Depth Shadow & Smooth Occlusion) → `H-P4`
