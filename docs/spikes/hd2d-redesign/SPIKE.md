# SPIKE — HD-2D Redesign (Three.js 2.5D + Unified Art/VFX/HUD/UX + PC Packaging)

- **Topic slug:** `hd2d-redesign`
- **Status:** `PROMOTED_TO_P0` (user duyệt `BASELINE.md` ngày 2026-11-29 → mở `docs/hd2d-redesign/planning/`)
- **Date:** `2026-11-29`
- **Branch:** `spike/hd2d-redesign` (cách ly hoàn toàn khỏi `main` và không chạm `docs/dungeon-redesign/planning/PROGRESS.json`)

---

## 1. Bối cảnh & Bài toán

Phiên bản hiện tại của **CURSEBREAK (`a-new-game`)** chạy trên **Phaser 3.90** (TypeScript 5.9 + Vite 7.3) với phong cách **Fractured Geometry / Neon Occult**. Phaser 3 đang là nút thắt về đồ họa (không có không gian 3D thật, vật liệu PBR, ánh sáng điểm động, bóng đổ thật, HDR Bloom, depth fog và GPU shader VFX).

Mục tiêu của đợt này **không chỉ là port renderer sang Three.js**, mà là **thiết kế lại toàn diện trải nghiệm hình ảnh & giao diện** sang **HD-2D (2.5D Pixel)** trong **một phong cách thống nhất duy nhất** bao trùm:
- Môi trường / Map 3D (sàn, tường, trụ, cổng, vòng tròn nghi lễ)
- Nhân vật, Quái thường & 4 Boss
- VFX & thể hiện Skill (GPU particles, custom shaders, dynamic lighting, impact feel)
- HUD & UX (trong trận + hệ thống menu/cây thám hiểm/build/reward)
- Chuẩn bị đóng gói song song **Web (Vite)** và **PC Desktop (Electron hoặc Tauri v2)** từ cùng 1 codebase TypeScript.

---

## 2. Kết quả Audit Codebase thực tế (Verified)

Đã đọc trực tiếp: `AGENTS.md`, `GAME_BRIEF.md`, `ART_BIBLE.md`, `HANDOFF.md`, `package.json`, `vite.config.ts`, `src/main.ts`, `src/game/ActorArt.ts`, `src/game/dungeon/expeditionApp.ts`, `src/game/dungeon/camera.ts`, `src/game/dungeon/environment.ts`, `src/game/dungeon/view.ts`, `src/game/dungeon/skillView.ts`, `src/game/dungeon/p2View.ts`, `src/game/dungeon/session.ts`, `src/ui/DungeonActionControls.ts`.

- **Entry duy nhất:** `src/main.ts` → `mountDungeonExpeditionFixture` trong `src/game/dungeon/expeditionApp.ts` (code Arena cũ, `src/entry.ts`, `src/playtest/` đã được dọn sạch trước đó).
- **Mức độ phụ thuộc Phaser rất gọn:** chỉ **11 file** trong `src/` import `phaser`:
  - `src/game/ActorArt.ts`, `expeditionApp.ts`, `environment.ts`, `gateClosing.ts`, `view.ts`, `skillView.ts`, `p2View.ts`, `p2HitView.ts`, `p2SkillVfxView.ts`, `p2ThreatView.ts`, `p4BossVfxView.ts`.
  - `Phaser.Game` trong `expeditionApp.ts` đã tắt `audio` và `input` — chỉ làm nhiệm vụ load atlas, chạy vòng lặp RAF và vẽ 2D.
  - Toàn bộ lõi mô phỏng (`WorldSession`, `ExpeditionController`, `DungeonP2Run`, `packAi`, `packCombat`, `damageResolver`, `build`, `rewards`, `expeditionTree`, `queries`), Input (`DungeonActionControls`), Audio (`AdaptiveMusic`, `DungeonP2Audio`), HUD (`DungeonExpeditionUi`, `DungeonP3Panel`, `DungeonMinimap`) đều thuần TS/DOM/WebAudio.
- **Asset hiện có (dùng tạm trong giai đoạn prototype kỹ thuật trước khi thay art mới):**
  - Player: `public/assets/actors/occult-actors.{png,json}` + skill poses `public/assets/dungeon/p3/skills-v1.{png,json}`
  - Pack quái: `public/assets/dungeon/p2/pack-actors-v1.{png,json}`
  - 4 Boss: `chain-warden-v1`, `archer-v1`, `binder-v1` (có ngoại lệ DD-0004 vẽ bằng code), `regent-v1`
  - Environment: `public/assets/dungeon/` (`metadata.json`, `floor-1..3.png`, `ENV-02..10`)
- **Kiểm tra nền tảng:** `npm test` hiện chạy **246/246** unit tests thuần TS cho lõi Dungeon; `vite.config.ts` đang khóa `base: '/a-new-game/'` (cần làm động cho Web vs PC bundle ở pha đóng gói).
- **Điểm cần lưu ý với `ART_BIBLE.md`:** bản hiện hành ghi *"không bloom/fog/halo rộng"*. Khi `PROMOTE → P0` và chốt visual HD-2D, cần cập nhật chuẩn art / ghi DDR phù hợp theo quy trình.

---

## 3. Nghiên cứu đối chiếu 3 game tham khảo

| Game tham khảo | Điểm mạnh cần học cho CURSEBREAK HD-2D | Giới hạn / Điểm cần tránh |
| --- | --- | --- |
| **Octopath Traveler** (Square Enix) | Chuẩn mẫu **HD-2D**: môi trường 3D dán pixel texture có PBR/ánh sáng động + nhân vật 2D pixel billboard sắc nét (`NearestFilter`) + Selective Bloom + Depth Fog nhẹ + **Crisp UI** hiện đại đè lên nền pixel mà vẫn đồng nhất tông màu. | Không dùng Depth-of-Field (blur nền) quá mạnh vì game action roguelike cần đọc đạn & telegraph rõ đến tận rìa màn hình. |
| **Children of Morta** (Dead Mage) | Top-down 3/4 action roguelike pixel art trong hầm ngục tối: ánh sáng điểm từ kỹ năng & đòn đánh hắt lên sàn đá làm combat "đã tay", silhouette nhân vật & quái vẫn tách bạch khi đông quái. | Không để hiệu ứng hạt/ánh sáng phủ kín telegraph nguy hiểm hoặc làm mất dấu vị trí Player. |
| **Dead Cells / Curse of the Dead Gods** (Motion Twin / Passtech) | Cảm giác combat sắc (hitstop, recoil, shader vết chém rực màu nguyên tố), telegraph đọc tức thì ngay cả trong môi trường tối, HUD vát góc sắc cạnh gọn gàng tối ưu cả tay cầm/touch lẫn chuột-phím. | Không làm UI quá nhiều hiệu ứng rối hoặc chiếm góc màn hình trên mobile portrait 320/390. |

---

## 4. Các quyết định đã chốt qua Brainstorm 1-1

1. **Chủ đề & Art Direction:** Nâng cấp **Neon Occult / Fractured Geometry** lên **HD-2D Pixel** (đá obsidian tối, ấn chú phát sáng cyan/violet/amber, kiến trúc hình học gãy).
2. **Chất liệu 2.5D & Pixel:** **HD-2D Chuẩn** — sàn/tường/trụ/cổng 3D dán pixel-PBR texture (normal + roughness) + nhân vật/quái/Boss là crisp 2D pixel billboard (`~48–64px` nhân vật, Boss tỉ lệ lớn tương ứng, `NearestFilter`), nhận ánh sáng động & đổ bóng thật.
3. **Camera & Input Mapping:** **Perspective nhẹ** (FOV ~35°, góc nghiêng ~50°) + `CameraProjection` adapter dùng raycast mặt phẳng sàn `Y = 0` (`screenToWorld` / `worldToScreen`) để giữ aiming chuột/touch và vị trí HUD chính xác 100%.
4. **Gameplay & Skills:** **Giữ nguyên 100% lõi mô phỏng** (`src/game/dungeon/`) và bộ luật/cân bằng/246 unit tests; thiết kế lại toàn bộ thể hiện thị giác, animation, GPU VFX, custom shaders, ánh sáng động và cảm giác impact.
5. **HUD & UX:** **Fractured Occult Crisp UI** — khung vát góc obsidian mảnh + viền phát sáng cyan/amber + icon skill pixel sắc nét + font hiện đại dễ đọc tiếng Việt (tối ưu đồng thời Mobile Touch + Desktop/PC).
6. **Kiến trúc kỹ thuật & Quy trình:**
   - Tách `DungeonRendererAdapter` tại `src/render/` hỗ trợ chạy song song Phaser mặc định và Three.js qua `?renderer=three` trong quá trình phát triển, ưu tiên `WebGPURenderer` + fallback tường minh sang `WebGL2`.
   - Làm trên branch riêng (không đụng `main`), đi theo đúng chuẩn `feature-planning`: chốt `BASELINE.md` → mở **P0** trình đầy đủ bảng chia Milestone `P1..Pn` → duyệt P0 → triển khai từng milestone.

---

## 5. Rủi ro, Trade-off & Kiểm soát

| Rủi ro | Ảnh hưởng | Hướng kiểm soát |
| --- | --- | --- |
| **WebGPU chưa bật hoặc lỗi driver trên trình duyệt/thiết bị cũ** | Màn hình đen hoặc crash khởi tạo | Init `WebGPURenderer` trong `try/catch`, fallback tường minh sang `THREE.WebGLRenderer` (WebGL2) + `EffectComposer`/`UnrealBloomPass`; log backend thực tế trong debug hook. |
| **Perspective Camera làm lệch aiming chuột hoặc vùng hiển thị** | Bắn trượt mục tiêu hoặc HUD che biên | Xây `ThreeCameraRig` cung cấp `screenToWorld` bằng raycast lên mặt phẳng `Y = 0` và `worldToScreen` bằng `Vector3.project`; kiểm chứng trên cả mobile 4 góc & desktop. |
| **Bloom + Dynamic Lights làm mờ telegraph nguy hiểm** | Mất khả năng đọc đòn Boss/quái | Selective HDR Bloom (`threshold >= 1.0`) chỉ ăn vật liệu emissive chủ đích; giữ tầng đọc P0 (Player + prepare/imminent/active telegraph) độ tương phản cao, kiểm tra grayscale & crowd. |
| **Phạm vi redesign toàn bộ asset lớn** | Dễ vỡ tiến độ hoặc lệch style giữa các phần | Chia milestone rõ ràng từ Vertical Slice (1 phòng + Player + 1–2 quái + HUD) để khóa style thật sớm, rồi mới nhân rộng ra toàn bộ quái, 4 Boss, 8 skill VFX và UI hệ thống. |
| **Đóng gói PC làm hỏng deploy Web GitHub Pages** | Gãy workflow `.github/workflows/pages.yml` | `vite.config.ts` mặc định `base: '/a-new-game/'`, chỉ chuyển `base: './'` qua biến môi trường/mode build PC độc lập. |
