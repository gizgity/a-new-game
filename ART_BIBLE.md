# Art Bible — Fractured Geometry / Neon Occult

Chuẩn visual cho **CURSEBREAK (Dungeon Edition)**, kế thừa hướng hình ảnh **Fractured Geometry / Neon Occult** đã được người dùng duyệt qua các mốc DR-P1..DR-P6.

## Nguồn và tài liệu liên quan
- Reference & approval artifacts cho Dungeon Rework nằm trong `docs/dungeon-redesign/planning/references/` và `docs/dungeon-redesign/evidence/`.
- Quyết định kiến trúc art sau Release được ghi trong [DESIGN_DECISIONS.md](DESIGN_DECISIONS.md) (ví dụ [DD-0004](DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code): sprite runtime Seal Binder vẽ bằng code).

## Art direction, camera, material, light
- **Phong cách:** Dark occult geometric dungeon, crisp pixel actors, fractured plates/masks/hollow cores, ít chi tiết thừa nhưng role rõ.
- **Môi trường:** Sàn obsidian phẳng với các mặt rộng/bevel nông, tường và cổng phân rõ trạng thái (`open`, `engaged`, `locked`, `cleared`) trong `public/assets/dungeon/`.
- **Camera & Actor:** Top-down three-quarter (`¾`) nhìn cao xuống: thấy đỉnh đầu/vai/vũ khí, thân/chân rút ngắn; 4 hướng `south`/`east`/`north`/`west` vẽ theo hướng, không xoay hình humanoid phẳng 360°. Floor gần orthographic; giữ nguyên camera/zoom/bounds runtime.
- **Chất liệu & Ánh sáng:** Giáp là các mảng jade/ivory hoặc kim loại tối với cạnh sáng tiết chế, joints tối, core nhỏ. Ánh sáng stylized ổn định giữa pose/hướng, bright accents cục bộ; không bloom/fog/halo rộng. Sprite body không bake shadow/ground/aura/VFX; dynamic cues tách lớp.

## Palette HEX và hierarchy

| Tầng | Màu / shape | Quy tắc đọc |
| --- | --- | --- |
| P0 — Player + nguy hiểm tức thì | Player `#9DFFE2` / `#E9FFF0`; prepare `#FF6F87` dashed; imminent `#FFE599` solid + chevrons; active `#FFEDCE` | Tìm Player/cue ngay trong crowd, giữ shape+luminance khi grayscale |
| P1 — Role / Boss / Projectile | Grunt `#FF6F87`, Archer/hostile `#C399FF`, Volatile `#FFCC80`, Bulwark `#63D9F5`; 4 Boss (Chain Warden, Void Archer, Seal Binder, Abyss Regent) theo bảng màu đã duyệt ở DR-P2/DR-P4 | Distinct silhouette, không palette-swap cùng body |
| P2 — Skill / Mark / Feedback | VFX kỹ năng & đòn Boss tách lớp trên sàn/không (`p2SkillVfxView.ts`, `p4BossVfxView.ts`), local ring/arc/beam, không phủ Player hoặc cue | Không che khuất telegraph thật |
| P3 — Floor & Environment | `#090D19`, `#111925`, `#202D3A`; dim rune `#35474D` | Gray-blue, tối hơn combat; không tạo runes màu threat hoặc frame giả collider |

## Silhouette, scale và animation
- **Player:** Mask ivory nhọn gãy, core sáng, jade plates rời bất đối xứng; blade tay phải / gun tay trái (`public/assets/actors/occult-actors.*`, [ActorArt.ts](src/game/ActorArt.ts)).
- **Quái thường (Pack actors):** Grunt, Archer, Volatile, Bulwark (`public/assets/dungeon/p2/pack-actors-v1.*`).
- **4 Boss:**
  - Chain Warden (`public/assets/dungeon/p2/chain-warden-v1.*`)
  - Void Archer (`public/assets/dungeon/p4/archer-v1.*`)
  - Seal Binder (`public/assets/dungeon/p4/binder-v1.*` + ngoại lệ DD-0004 vẽ bằng code trong `p4BossArt.ts`)
  - Abyss Regent (`public/assets/dungeon/p4/regent-v1.*`)
- **Animation:** Pose-key + transforms theo simulation (`idle`/`move`/`windup`/`attack`/`recovery`/`hit`/`death`); Boss giữ đầy đủ cue chuyển pha, hở chuông/kẹt và animation ngã xuống khi kết thúc trận. Pause/hitstop không tự chạy clock giả.

## HUD, VFX và readability
- HUD nằm trực tiếp trên cảnh chơi (`DungeonP3Hud.ts`, `DungeonMinimap.ts`, `DungeonExpeditionUi.ts`), giữ một điểm nhìn sinh lực nhất quán ở portrait (320/390), landscape (844) và desktop (1440), không che nút di chuyển/combat và không tràn ngang.
- Telegraph giữ geometry thật (`prepare` dashed → `imminent` solid → `active`/`recovery`). Graphics hợp lệ cho **dynamic combat cues/VFX** (`p4BossVfxView.ts`, `p2ThreatView.ts`, `p2SkillVfxView.ts`), không thay sprite body/floor bằng procedural drawing (ngoại trừ Seal Binder theo DD-0004).
- Mọi thay đổi art direction hoặc visual lớn cần tuân theo `$game-art`: concept → consistency check → user visual approval → production asset → integration → user playtest acceptance.
