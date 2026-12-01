# H-P2-ART-02 — Core Actors HD-2D Atlases Manifest & Provenance

- **Ticket:** `H-P2-ART-02`
- **Contract:** `K-A2` (`H-P2_ACTORS_ATLAS_SPEC.md` rev1)
- **Concept Reference (`ACCEPTED`):** `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-02/actors-concept-v1.png`
- **Generator Script:** `docs/hd2d-redesign/art/H-P2-ART-02/scripts/build-actors-hd2d.mjs` (Node.js thuần, zero external deps)
- **Scale & Pixel Density:** `1.5×` HD-2D crisp pixel-art (`Scale3x` + `2×` medoid downsample + binary alpha `0`/`255` + 1px `#0A0E16` outline), `pixelsPerWorldUnit = 24`, `worldScale = 0.6666666666666666`.

## 1. Legacy Master Sources (Read-Only)

| Input | SHA-256 (`bytes`) |
| --- | --- |
| `public/assets/actors/occult-actors.png` | `e5c40ac0851be3f1147719c79eed3e574a6664510406a5de7eb7cb83f4542a71` |
| `public/assets/actors/occult-actors.json` | `410e1b61243c012af806b5b3d5dddb47956823d496f7b995a0b4b70ebed0597d` |
| `public/assets/dungeon/p3/skills-v1.png` | `03ab449d94bc288bbb98dac5daa4164f1ba1b48e0c5c4f377f42175334c550a1` |
| `public/assets/dungeon/p3/skills-v1.json` | `a2fdf80a32c0246d1be979846b5acb2b49dec20c47953ee25621ff8797490ff3` |
| `public/assets/dungeon/p2/pack-actors-v1.png` | `a93623a0608fc3ea14083a1694bcc296edb9340f7f3b8c0a07ae1ae505014f09` |
| `public/assets/dungeon/p2/pack-actors-v1.json` | `5f757751e495de35a8b643ddffe8ad96628242f080fcb0460b878fa0348cf8b6` |

## 2. Production Outputs & SHA-256

| File | Kích thước / Frames | VRAM RGBA8 | SHA-256 (`bytes`) | SHA-256 (`lf`) |
| --- | --- | --- | --- | --- |
| `public/assets/hd2d/actors/player-hd2d.png` | `768×480` (`92` frames) | `1.41 MB` | `7d0e625dd1b25bff77098f9d244241e4d259718cc93ce665a0ba9dc6eb4b188f` | — |
| `public/assets/hd2d/actors/player-hd2d.json` | `92` frames (`76` Player + `16` Turret) | — | `b05393a477ddb78aaef7fb585fd272e9fccbe2b9acc2799cd6fbc9da8f27ff7e` | `b05393a477ddb78aaef7fb585fd272e9fccbe2b9acc2799cd6fbc9da8f27ff7e` |
| `public/assets/hd2d/actors/pack-actors-hd2d.png` | `2048×1344` (`500` frames) | `10.50 MB` | `ca836f511863a4d00fde08ee35ebd5499c71c0dd618e448e136b99117c34d5c4` | — |
| `public/assets/hd2d/actors/pack-actors-hd2d.json` | `500` frames (`17` variants × `4` dirs + `24` `affixWindup` + `8` `selfDetonated`) | — | `08f97f51bd03e332577074bff2ccc0a24d52bbadaa8adb81552254c61a35ca15` | `08f97f51bd03e332577074bff2ccc0a24d52bbadaa8adb81552254c61a35ca15` |
| `docs/hd2d-redesign/art/H-P2-ART-02/bindings-v1.json` | Schema v2 (`K-A2`), `17` variants | — | `7bc1f260a36d806cc6c8f87956353d8e050cdf1cc77d8d0e2e482c990c73e62b` | `7bc1f260a36d806cc6c8f87956353d8e050cdf1cc77d8d0e2e482c990c73e62b` |
| `docs/hd2d-redesign/art/H-P2-ART-02/sources/preview-sheet.png` | `1280×720` visual contact sheet | — | `cfee622ee0646ced7cf91a2bfad4f312323d51592c13a090c6bc72cad88b5719` | — |

## 3. Kiểm định tự động (`build-actors-hd2d.mjs`)

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| `player-hd2d` frames | **PASS** | `92 / 92` (`76` Player `144×144` pivot `[72, 90]` + `16` Turret `72×60` pivot `[36, 42]`) |
| `pack-actors-hd2d` frames | **PASS** | `500 / 500` (`420` standard + `24` `affixWindup` + `56` volatile gồm `8` `selfDetonated`), `216×216` pivot `[108, 144]` |
| Missing frames / Bindings resolution | **PASS** | `0` missing frames; toàn bộ `variants` trong `bindings-v1.json` resolve 100% |
| Alpha nhị phân (`0` / `255`) | **PASS** | `0` pixel bán trong suốt `alpha ∈ [1..254]` trên cả 2 atlas |
| Format & Padding (`rotated: false`) | **PASS** | `trimmed: true`, `rotated: false`, `padding: 2` px (0 overlap) |
| Ngân sách VRAM (`< 12.00 MB`) | **PASS** | `1.41 MB` + `10.50 MB` = **`11.91 MB`** |
