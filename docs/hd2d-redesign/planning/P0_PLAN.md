# P0 Plan — CURSEBREAK HD-2D Redesign (`hd2d-redesign`)

- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `APPROVED` (user: "duyệt", 2026-11-29)
- **Baseline:** [BASELINE.md](../../spikes/hd2d-redesign/BASELINE.md) (`APPROVED`, 2026-11-29)
- **Branch:** `spike/hd2d-redesign`

---

## 1. Mục tiêu điều phối P0

Điều phối toàn bộ đợt thiết kế lại **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** thành **6 milestone tuần tự không vòng lặp (`H-P1` → `H-P6`)**, bảo đảm:
- 100% yêu cầu nền `H01–H10` trong `BASELINE.md` có mốc chịu trách nhiệm rõ ràng.
- Lõi mô phỏng `src/game/dungeon/` và 246+ unit tests luôn xanh ở mọi mốc.
- Mỗi mốc đều giữ game chạy được và có cổng duyệt visual/playtest tách biệt trước khi nhân rộng scope.

---

## 2. Kết quả Audit Codebase (Verified)

Đã kiểm chứng trực tiếp ở pha Spike ([SPIKE.md](../../spikes/hd2d-redesign/SPIKE.md#2-kết-quả-audit-codebase-thực-tế-verified)):
- Entry duy nhất: `src/main.ts` → `src/game/dungeon/expeditionApp.ts`.
- Chỉ 11 file trong `src/` import `phaser`; toàn bộ Simulation, Input, Audio, HUD đã tách sạch khỏi Phaser.
- `vite.config.ts` hiện dùng `base: '/a-new-game/'`; `package.json` có `phaser: 3.90.0`, `typescript: ~5.9.3`, `vite: ^7.3.1`.
- Chưa đọc chi tiết từng shader/file VFX bên trong `p2SkillVfxView.ts` và `p4BossVfxView.ts`: đánh dấu `UNVERIFIED` (sẽ audit sâu tại pha `spec-plan` của `H-P3` và `H-P4`).

---

## 3. Bản đồ Coverage (`H01–H10` → Milestones)

| Baseline ID | Yêu cầu | Milestone chính | Milestone đồng kiểm / hoàn thiện |
| --- | --- | --- | --- |
| **H01** | Simulation & Test Invariance (246+ tests PASS) | `H-P1` | `H-P2`, `H-P3`, `H-P4`, `H-P5`, `H-P6` |
| **H02** | `DungeonRendererAdapter` & `?renderer=three` song song Phaser | `H-P1` | `H-P6` (gỡ nhánh Phaser) |
| **H03** | Three.js `WebGPURenderer` + fallback `WebGL2` + 60 FPS | `H-P1` | `H-P3`, `H-P4`, `H-P6` |
| **H04** | Perspective Camera (~35°/50°) + Raycast `screenToWorld` + 4 góc | `H-P1` | `H-P5` (HUD 4 góc Mobile/Desktop) |
| **H05** | 3D Obsidian PBR Environment, Props, Cổng, Ánh sáng/Shadow/Fog/Bloom | `H-P1` (khung 3D + PBR bước 1) | `H-P2` (bộ asset môi trường đồng style final) |
| **H06** | Unified HD-2D Pixel Actors (Player, 4 Pack roles, 4 Bosses) | `H-P2` (Player + Packs) | `H-P4` (4 Bosses) |
| **H07** | GPU VFX, Custom Shaders & Telegraph P0 Readability | `H-P3` (8 Skills + Packs) | `H-P4` (4 Boss signature VFX) |
| **H08** | Fractured Occult Crisp HUD & Full Expedition UX (`vi`/`en`) | `H-P5` | `H-P6` (kiểm tra cuối trên Web + PC) |
| **H09** | Gỡ bỏ hoàn toàn `phaser` + cập nhật `ART_BIBLE.md` / DDR | `H-P6` | — |
| **H10** | Dual-Target Web + PC Desktop Packaging (`Electron` / `Tauri v2`) | `H-P6` | — |

---

## 4. Phạm vi & Ranh giới

- **Không sửa `docs/dungeon-redesign/planning/PROGRESS.json`** hoặc các lock lịch sử của `dungeon-redesign`.
- **Mỗi milestone đi qua 4 bước bắt buộc:** `spec-plan` → **User Spec-Lock** → `spec-implement` (Orchestrator → Coder → Reviewer/QA) → **User Acceptance** (riêng milestone có visual bắt buộc qua **User Visual Approval** theo `$game-art`).
- **Không tự ý chọn Electron hay Tauri v2:** user sẽ chốt lựa chọn PC wrapper trước khi khóa spec `H-P6`.

---

## 5. Hợp đồng Producer / Consumer giữa các Milestone (`K-*`)

| Contract ID | Producer | Consumer(s) | Nội dung hợp đồng |
| --- | --- | --- | --- |
| **K-R1** | `H-P1` | `H-P2`, `H-P3`, `H-P4`, `H-P5`, `H-P6` | Giao diện `DungeonRendererAdapter`, `DungeonRenderFrame`, lifecycle mount/resize/render/destroy và cơ chế chọn renderer `?renderer=three`. |
| **K-R2** | `H-P1` | `H-P2`, `H-P3`, `H-P4`, `H-P5` | Hệ tọa độ 2D→3D (`SCALE = 1 / CELL`), `ThreeCameraRig` (FOV ~35°, pitch ~50°) và `CameraProjection` (`screenToWorld` raycast `Y=0`, `worldToScreen`). |
| **K-R3** | `H-P1` | `H-P2`, `H-P3`, `H-P4`, `H-P6` | Pipeline `WebGPURenderer` + fallback `WebGL2`, Directional shadow frustum, Pool `PointLight` động, `FogExp2`, Selective HDR Bloom (`threshold >= 1.0`) & ACES Tonemapping, ngân sách 60 FPS. |
| **K-A1** | `H-P2` | `H-P3`, `H-P4`, `H-P5`, `H-P6` | Chuẩn HD-2D Pixel Scale (`~48–64px`, `NearestFilter`), bảng màu Neon Occult HD-2D, chuẩn PBR normal/roughness và quy tắc tương phản tầng đọc P0–P3. |
| **K-A2** | `H-P2` | `H-P4` | Format atlas 4 hướng + pose mapping + custom depth material để billboard 2D đổ bóng đúng silhouette. |
| **K-V1** | `H-P3` | `H-P4`, `H-P6` | Hệ thống GPU Particle / Custom Shader Pool, liên kết đèn điểm động theo đòn đánh, và chuẩn kiểm tra P0 Telegraph Readability (crowd + grayscale). |
| **K-B1** | `H-P4` | `H-P6` | Bộ atlas 4 Boss HD-2D + Boss phase/prop/death VFX tích hợp đầy đủ cho D1–D9. |
| **K-U1** | `H-P5` | `H-P6` | Design tokens **Fractured Occult Crisp UI**, layout responsive Mobile (320/390/844) + Desktop (1440+), khóa i18n `vi`/`en` qua `t()`/`tf()`. |
| **K-D1** | `H-P6` | Release | Cấu hình Vite dual-base (`/a-new-game/` vs `./`), script build PC độc lập, báo cáo gỡ bỏ sạch `phaser`. |

---

## 6. Thứ tự triển khai Milestone (`Planning Order`)

| Thứ tự | Milestone ID | Tên Milestone | Phụ thuộc | Cổng duyệt chính |
| --- | --- | --- | --- | --- |
| 1 | **H-P1** | Render Adapter, Three.js Foundation & HD-2D Vertical Slice (`?renderer=three`) | — | Spec-Lock + Tech/Playtest Preview (so sánh Phaser vs Three) |
| 2 | **H-P2** | Unified HD-2D Environment Kit & Core Actors (Player + Packs) | `H-P1` | Spec-Lock + **Visual Approval** (`$game-art`) + Playtest phòng thường |
| 3 | **H-P3** | GPU Combat VFX, Custom Shaders & Telegraph Readability (8 Skills + Packs) | `H-P1`, `H-P2` | Spec-Lock + **Visual Approval** (crowd/grayscale) + Playtest combat |
| 4 | **H-P4** | 4 Bosses HD-2D Art & Signature Boss VFX | `H-P2`, `H-P3` | Spec-Lock + **Visual Approval** (4 Boss) + Playtest Boss D1–D9 |
| 5 | **H-P5** | Fractured Occult Crisp HUD & Full Expedition UX Overhaul | `H-P1`, `H-P2` | Spec-Lock + **Visual Approval** (Mobile + Desktop 4 góc) + UX Playtest |
| 6 | **H-P6** | Phaser Removal, Art Bible Finalization & Dual-Target Web/PC Packaging | `H-P3`, `H-P4`, `H-P5` | Chốt Electron/Tauri + Spec-Lock + Nghiệm thu cuối Web & PC |

*(Ghi chú: `H-P5` chỉ phụ thuộc `H-P1` và `H-P2`, không tạo vòng phụ thuộc; xếp sau `H-P4` để ưu tiên hoàn thiện toàn bộ gameplay combat 2.5D trước khi đánh bóng toàn bộ UX ngoài trận, hoặc có thể hoán đổi `H-P5` lên trước `H-P4` nếu user muốn.)*
