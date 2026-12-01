# Milestone Drafts — CURSEBREAK HD-2D Redesign (`H-P1` .. `H-P6`)

Tài liệu mô tả intent, outcome, phạm vi IN/OUT và tiêu chí nghiệm thu sơ bộ cho từng milestone trong [P0_PLAN.md](P0_PLAN.md).

---

## H-P1 — Render Adapter, Three.js Foundation & HD-2D Vertical Slice (`?renderer=three`)

- **Intent:** Tạo nền tảng kỹ thuật Three.js 2.5D song song với Phaser mà không phá vỡ bất kỳ luật chơi hay test nào; cho phép user trải nghiệm và so sánh ngay chiều sâu 3D, ánh sáng động, bóng đổ và Bloom ở phòng đầu tiên.
- **Outcome:**
  - Tách `src/render/types.ts`, `src/render/phaser/PhaserDungeonAdapter.ts`, `src/render/three/*`.
  - Cài `three` + `@types/three`; khởi tạo `WebGPURenderer` với fallback tường minh sang `WebGL2`.
  - Dựng không gian phòng 3D từ `WorldDefinition` (sàn obsidian PBR procedural/texture, tường/trụ vát hình học, cổng 4 trạng thái, vòng nghi lễ emissive), ánh sáng tối + directional shadow mềm + pool `PointLight` động + `FogExp2` + selective HDR Bloom & ACES Tonemapping.
  - Camera perspective nhẹ (FOV ~35°, pitch ~50°) + `CameraProjection` raycast mặt sàn `Y=0` cho aiming chuột/touch.
  - Hiển thị Player, Pack và Boss dạng 3D billboard từ atlas sẵn có + combat overlay cơ bản (telegraph/skill cues) để chơi thử trọn vẹn phòng 1.
- **Scope IN:** `src/render/`, wiring tối thiểu trong `expeditionApp.ts` (`?renderer=three`), cài `three` + `@types/three`.
- **Scope OUT:** Chưa thay artwork nhân vật/Boss mới, chưa redesign HUD/UX, chưa gỡ Phaser, chưa làm GPU particle shader nâng cao.
- **Acceptance sơ bộ:**
  - `npm run typecheck`, `npm test` (246/246), `npm run build` PASS.
  - Chênh lệch thị giác giữa bản mặc định (Phaser) và `?renderer=three` rõ rệt ngay phòng 1 (chiều sâu 3D, ánh sáng động, bóng đổ, Bloom).
  - 60 FPS ổn định, fallback WebGL2 hoạt động, chuột ngắm & touch chính xác.

---

## H-P2 — Unified HD-2D Environment Kit & Core Actors (Player + Packs)

- **Intent:** Khóa phong cách mỹ thuật **HD-2D Neon Occult** thống nhất bằng bộ asset thiết kế mới cho môi trường 3D PBR + Player + 4 loại quái thường (Grunt, Archer, Volatile, Bulwark).
- **Outcome:**
  - Bộ texture PBR pixel-art mới cho sàn/tường/trụ/cổng/vòng nghi lễ (diffuse + normal + roughness + emissive mask).
  - Bộ sprite atlas mới đồng style (`~48–64px`, `NearestFilter`, 4 hướng, đầy đủ pose `idle`/`move`/`windup`/`attack`/`recovery`/`hit`/`death`) cho Player và 4 loại Pack quái (kèm phân biệt escort/leader/rarity).
  - Custom depth material cho 3D billboard đổ bóng đúng silhouette, fade vật cản mượt.
- **Scope IN:** Concept/mockup (`$game-art`) → User Visual Approval → Production assets → Tích hợp vào `ThreeDungeonEnvironment` & `ThreeActorLayer`.
- **Scope OUT:** Chưa làm lại 4 Boss (`H-P4`), chưa làm GPU shader VFX nâng cao (`H-P3`), chưa thay HUD (`H-P5`).
- **Acceptance sơ bộ:** User Visual Approval cho từng nhóm asset + Playtest phòng thường đạt độ rõ silhouette trong đám đông và grayscale.

---

## H-P3 — GPU Combat VFX, Custom Shaders & Telegraph Readability (8 Skills + Packs)

- **Intent:** Nâng tầm cảm giác đánh (combat feel) lên chuẩn HD-2D bằng GPU particles, custom shaders và ánh sáng điểm động cho toàn bộ 8 active skills + support/dash/flask + đòn quái thường, giữ vững khả năng đọc telegraph P0.
- **Outcome:**
  - Chuyển toàn bộ VFX kỹ năng (vết chém phát sáng, tia năng lượng, đạn, vòng nổ, trường năng lượng, totem/turret, dash ghost trail, flask, hit flash/knockback/damage numbers) sang hệ thống shader/particle 3D.
  - Hệ thống telegraph trên sàn 3D (`prepare` dashed → `imminent` solid + chevrons → `active`) nổi bật rõ ràng dưới ánh sáng động & Bloom.
- **Scope IN:** `ThreeCombatOverlay`, GPU VFX/Shader pool cho A1–A8 + packs + hit feedback.
- **Scope OUT:** Chưa thay Boss VFX chuyên biệt (`H-P4`), chưa thay HUD (`H-P5`).
- **Acceptance sơ bộ:** Visual Approval (crowd + grayscale), giữ vững 60 FPS khi đông quái + nhiều skill cùng lúc, playtest xác nhận cảm giác đánh & đọc telegraph đạt.

---

## H-P4 — 4 Bosses HD-2D Art & Signature Boss VFX

- **Intent:** Hoàn thiện 4 trận Boss (Chain Warden, Void Archer, Seal Binder, Abyss Regent) đồng bộ 100% với style HD-2D mới và hiệu ứng đặc trưng đỉnh cao.
- **Outcome:**
  - Bộ sprite atlas HD-2D mới cho cả 4 Boss (tỉ lệ lớn tương xứng, 4 hướng, đủ pose chuyển pha/hở chuông/kẹt/death).
  - Toàn bộ signature VFX & arena props 3D (xích/móc kéo, đinh & dây nối, ấn tích/vành kép/thập tự ấn, Void Blink/bão mảnh/freeze chuyển pha 1.400ms, boss death presentation).
- **Scope IN:** Concept + Visual Approval + Production atlas & GPU VFX cho 4 Boss.
- **Scope OUT:** Không thay đổi AI, timing windup/recovery hay damage của 4 Boss.
- **Acceptance sơ bộ:** User Visual Approval cho cả 4 Boss + Playtest thực tế qua các trận Boss D1–D9 không lỗi hiển thị hay rớt FPS.

---

## H-P5 — Fractured Occult Crisp HUD & Full Expedition UX Overhaul

- **Intent:** Thiết kế lại toàn bộ HUD trong trận và UX ngoài trận theo phong cách **Fractured Occult Crisp UI** đồng bộ hoàn toàn với thế giới HD-2D trên cả Mobile và Desktop/PC.
- **Outcome:**
  - HUD trong trận mới: vitals, thanh skill/dash/flask kèm icon pixel sắc nét, Boss HP bar, minimap, thông báo trạng thái, cụm touch joystick/buttons mới cho mobile.
  - UX ngoài trận mới: menu chính, cây thám hiểm 9 nấc (D1–D9), bảng chọn thưởng & biên tập build, Pause overlay, Settings (8 tùy chỉnh + chất lượng đồ họa nếu cần), Tutorial banner.
  - Toàn bộ text qua `t(key)` / `tf(key, vars)` đủ cả `vi` và `en`.
- **Scope IN:** `src/ui/*`, CSS design tokens, icon assets cho HUD/UI.
- **Scope OUT:** Không đổi logic progression/save `cursebreak.dungeon.profile.v1` hay luật thưởng/draft.
- **Acceptance sơ bộ:** User Visual Approval + kiểm chứng 4 góc màn hình không che canvas trên Mobile (portrait 320/390, landscape 844) và Desktop (1440 + resize).

---

## H-P6 — Phaser Removal, Art Bible Finalization & Dual-Target Web/PC Packaging

- **Intent:** Dọn sạch hoàn toàn Phaser, chốt tài liệu chuẩn mới và thiết lập đóng gói song song Web + PC Desktop từ cùng 1 codebase.
- **Outcome:**
  - Chuyển Three.js làm renderer duy nhất mặc định; gỡ `phaser` khỏi `package.json` và xóa toàn bộ 11 file adapter/view Phaser cũ không còn dùng.
  - Cập nhật `ART_BIBLE.md` và ghi DDR (khi user xác nhận) phản ánh chuẩn HD-2D mới.
  - Cấu hình `vite.config.ts` hỗ trợ `base: '/a-new-game/'` (Web GitHub Pages) và `base: './'` (PC Desktop); thiết lập wrapper PC (**Electron** hoặc **Tauri v2** theo lựa chọn cuối của user) + script build PC độc lập.
- **Scope IN:** Cleanup Phaser, cập nhật `vite.config.ts`, `package.json`, cấu hình PC desktop, kiểm thử cuối Web + PC.
- **Scope OUT:** Không tự force push hay tự merge `main` khi chưa có xác nhận nghiệm thu cuối của user.
- **Acceptance sơ bộ:** `npm run typecheck`, `npm test` (246+), `npm run build` (Web), và script build PC đều PASS; kiểm tra WebGPU + fallback WebGL2 + 60 FPS + nghiệm thu cuối của user.
