# BASELINE — CURSEBREAK HD-2D Redesign (`hd2d-redesign`)

- **Initiative slug đề xuất:** `hd2d-redesign`
- **Nguồn:** Chưng cất từ [SPIKE.md](SPIKE.md)
- **Status:** `APPROVED` (user: "duyệt", 2026-11-29)
- **Date:** `2026-11-29`
- **Branch:** `spike/hd2d-redesign`

---

## 1. Mục tiêu tổng thể (Goal)

Thiết kế lại toàn diện lớp đồ họa, VFX, nhân vật, môi trường, HUD và UX của **CURSEBREAK** sang phong cách **HD-2D Pixel (2.5D) — Fractured Geometry / Neon Occult** thống nhất một style duy nhất trên nền **Three.js (`WebGPURenderer` + fallback `WebGL2`)**, giữ nguyên 100% lõi mô phỏng và cân bằng gameplay hiện có, đồng thời hỗ trợ xuất song song **Web (Vite)** và **PC Desktop** từ cùng một codebase TypeScript.

---

## 2. Yêu cầu cốt lõi (Baseline Requirements `H01–H10`)

| ID | Hạng mục | Yêu cầu bắt buộc |
| --- | --- | --- |
| **H01** | **Simulation & Test Invariance** | Giữ nguyên 100% logic thuần TS trong `src/game/dungeon/` (`WorldSession`, `ExpeditionController`, `DungeonP2Run`, `packAi`, `combat`, `build`, `rewards`, `expeditionTree`, `queries`), không thay luật/chỉ số cân bằng; `npm run typecheck`, `npm test` (246+ tests) và `npm run build` luôn PASS. |
| **H02** | **Renderer Abstraction & Parallel Preview** | Tách tầng `DungeonRendererAdapter` tại `src/render/` giữa simulation và renderer; cho phép chạy song song Phaser cũ (mặc định) và Three.js mới (`?renderer=three`) trong giai đoạn phát triển mà không làm gãy bản cũ. |
| **H03** | **Three.js WebGPU + WebGL2 Fallback & 60 FPS** | Ưu tiên `WebGPURenderer` + TSL, có fallback an toàn tường minh sang `WebGL2`; khung hình mục tiêu **60 FPS** trên trình duyệt desktop & máy tầm trung (tối ưu InstancedMesh/merged geometry, pool `PointLight`, 1 directional shadow caster bám khung hình, giới hạn DPR). |
| **H04** | **HD-2D Perspective Camera & Input Precision** | Camera 3/4 perspective nhẹ (FOV ~35°, góc nghiêng ~50°) kèm `CameraProjection` (raycast sàn `Y = 0` cho `screenToWorld` và project cho `worldToScreen`), giữ độ chính xác chuột/phím desktop và touch mobile tương đương, không che 4 góc biên. |
| **H05** | **3D Obsidian PBR Environment & Ritual Props** | Thiết kế mới bộ asset & không gian hầm ngục 3D đồng style HD-2D: sàn đá obsidian có normal/roughness phản chiếu ánh sáng kỹ năng, tường/trụ vát hình học, vòng tròn nghi lễ & vết nứt emissive (cyan/violet/amber), cổng 4 trạng thái (`locked`/`open`/`engaged`/`cleared`), ánh sáng động + bóng đổ mềm + depth fog + selective HDR Bloom & ACES Tonemapping. |
| **H06** | **Unified HD-2D Pixel Actors (Player, Packs, 4 Bosses)** | Thiết kế lại đồng bộ 1 style HD-2D pixel (`~48–64px` nhân vật, `NearestFilter`, không baked shadow/VFX) cho Player, 4 loại quái thường (Grunt, Archer, Volatile, Bulwark + rarity/leader) và 4 Boss (Chain Warden, Void Archer, Seal Binder, Abyss Regent), hiển thị dạng 3D billboard có alpha cutout, cast shadow đúng silhouette và nhận ánh sáng động. |
| **H07** | **GPU VFX, Custom Shaders & Telegraph Readability** | Thiết kế lại toàn bộ VFX kỹ năng (8 active skills + support/dash/flask), hit feedback và Boss VFX bằng GPU particles / custom shaders (vết chém phát sáng, rạn nứt hình học, shockwave, đèn điểm động) nhưng bảo đảm tầng đọc P0 (Player + telegraph `prepare`/`imminent`/`active`) luôn rõ ràng trong đám đông và trên grayscale. |
| **H08** | **Fractured Occult Crisp HUD & UX Overhaul** | Thiết kế lại đồng nhất HUD trong trận (vitals, skill bar, dash/flask, minimap, boss bar, mobile touch controls) và toàn bộ UX ngoài trận (menu chính, cây thám hiểm 9 nấc, bảng thưởng/build, pause, settings, tutorial) theo phong cách **Fractured Occult Crisp UI** (khung vát góc obsidian mảnh, viền phát sáng cyan/amber, pixel skill icons, typography sạch dễ đọc tiếng Việt `vi`/`en` qua `t()`/`tf()`). |
| **H09** | **Phaser Removal & Art Bible Alignment** | Sau khi toàn bộ đồ họa/VFX/HUD/UX Three.js đạt nghiệm thu, chuyển Three.js làm renderer mặc định, gỡ bỏ hoàn toàn dependency `phaser` và 11 file adapter/view Phaser cũ; cập nhật `ART_BIBLE.md` / DDR tương ứng theo approval. |
| **H10** | **Dual-Target Web + PC Desktop Packaging** | Thiết lập cấu hình đóng gói PC Desktop (**Electron** hoặc **Tauri v2** — user chốt lựa chọn cuối trước milestone đóng gói) từ cùng 1 codebase; `vite.config.ts` hỗ trợ linh hoạt `base: '/a-new-game/'` cho Web GitHub Pages và `base: './'` cho PC bundle với script build PC độc lập. |

---

## 3. Phạm vi (Scope IN / OUT)

### IN
- Kiến trúc `src/render/` (`DungeonRendererAdapter`, `PhaserDungeonAdapter`, `ThreeDungeonAdapter`).
- Redesign toàn bộ visual & UX trong 1 style HD-2D thống nhất: Environment 3D PBR, Actors (Player + Packs + 4 Bosses), Skill/Boss GPU VFX & Shaders, HUD trong trận & UX toàn luồng Expedition.
- Hỗ trợ Mobile-first + Desktop-equivalent (`vi`/`en` i18n, touch + keyboard/mouse).
- Gỡ bỏ `phaser` khi Three.js thay thế hoàn toàn.
- Cấu hình build & đóng gói PC Desktop độc lập, bảo toàn deploy Web GitHub Pages.

### OUT
- Không thay đổi luật gameplay, công thức sát thương, RNG, cooldown, i-frame, AI quái/Boss hay hệ thống progression/save `cursebreak.dungeon.profile.v1`.
- Không thêm chế độ chơi mới, Boss mới hay skill mới ngoài danh sách hiện có.
- Không đụng vào lịch sử hoặc tiến độ của `docs/dungeon-redesign/`.
- Không merge hoặc đẩy lên `main` trong quá trình phát triển nhánh `hd2d-redesign` khi chưa được user xác nhận.

---

## 4. Cổng kiểm soát & Nghiệm thu (Gates)

- **Visual Gate (`$game-art`):** Mọi bộ asset mới (Environment, Actors, HUD) đều đi qua concept/reference → consistency check → **user visual approval** → production asset → runtime integration.
- **Technical Gate:** `npm run typecheck`, `npm test`, `npm run build` PASS ở mỗi milestone; kiểm tra WebGPU + fallback WebGL2 và mục tiêu 60 FPS.
- **Platform Acceptance Gate:** Kiểm tra riêng trên Mobile (portrait 320/390, landscape 844) và Desktop/PC (1440 + resize), 4 góc màn hình, crowd readability và playtest thực tế của user.
