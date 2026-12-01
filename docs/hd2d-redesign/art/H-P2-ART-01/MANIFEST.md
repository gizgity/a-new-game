# H-P2-ART-01 — Production Environment PBR Kit Manifest

- **Ticket:** `H-P2-ART-01`
- **Revision:** `1`
- **Contract:** `K-A1` ([H-P2_ENV_PBR_SPEC.md](../../planning/specs/H-P2_ENV_PBR_SPEC.md))
- **Approved Reference:** [env-concept-v1.png](../../planning/references/H-P2-CONCEPT-01/env-concept-v1.png) (`ACCEPTED`)
- **Provenance / Generator:** Sinh deterministic hoàn toàn từ mã nguồn mở nội bộ [scripts/build-env-pbr.mjs](scripts/build-env-pbr.mjs) (Node.js thuần, zero external dependencies, CC0 / repository-owned original asset).
- **Palette:** [palette-k-a1.gpl](palette-k-a1.gpl)
- **VRAM GPU ước tính (RGBA8 + mipmaps ×1.333):** **`2.95 MB`** (ngân sách `< 8.00 MB`, mục tiêu §6.1 `~2.95 MB`) — **PASS**

## 1. Runtime PBR Assets (`public/assets/hd2d/env/`) — 15 Textures

| File | Kích thước | Kênh | Mipmaps | Kết quả kiểm định dải giá trị | Bytes | SHA-256 |
| --- | --- | --- | --- | --- | ---: | --- |
| `floor-diffuse.png` | 256×256 | RGBA | Không | RGB [20..102], luma [26.5..75], A [255..255] | 11771 | `c50452866a98d1902bb35b5b18bc48847e897ee7cacde52fa8b89b264ad8aa99` |
| `floor-normal.png` | 256×256 | RGBA | Có (×1.333) | OpenGL +Y up, RGB [1..255] | 77984 | `ccfb1baa5ffbf7a6d99754798559c9f99d9042ecdb0fa398bf20c7a20646408d` |
| `floor-roughness.png` | 256×256 | RGBA | Có (×1.333) | gray [204..242] (0.80..0.95) | 14128 | `8715bd7c38ccdc308b8d76e16cb0a2f1fef3d4a7ccb9e64a112e1165e1c1d5d9` |
| `floor-emissive.png` | 256×256 | RGB | Không | luma [0..65.1], area 3.8% | 2436 | `82106ba7f8340358b2c9f080975efd2319ee3e543c2f9b0caeefd3cd895aa410` |
| `wall-diffuse.png` | 256×256 | RGBA | Không | RGB [24..88], luma [31.2..73], A [255..255] | 2782 | `6b8e45f83cb063ac9dd82188d77661b1b78246014dcecd23ea551e13b7cf7142` |
| `wall-normal.png` | 256×256 | RGBA | Có (×1.333) | OpenGL +Y up, RGB [1..255] | 3344 | `99f921fb54effd6529e465ff3fb8f07241da9967f1d18119c699afe9778feb8c` |
| `wall-roughness.png` | 256×256 | RGBA | Có (×1.333) | gray [199..235] (0.78..0.92) | 3489 | `a991192b4c9baaf3899b4ef4c16d7f62ecf7de84039d465e31f9d320b6c14596` |
| `wall-emissive.png` | 256×256 | RGB | Không | luma [0..76.1], area 2.2% | 877 | `7f2b1dab850a8bbd4e58b5b9b64c0dec36134e8c973b36fdf73d42ae510325eb` |
| `gate-barrier-diffuse.png` | 128×128 | RGBA | Không | RGB [0..255], luma [0..255], A [0..255] | 1221 | `fbfb468c90c1dcfe686f16f815ff0afeb6d51fabca5563b5721ef0c9f4c6667a` |
| `gate-barrier-emissive.png` | 128×128 | RGB | Không | luma [0..255], area 43.75% | 1074 | `a1f718c7b5e280804b67cadc2c7a9bdd17ddab512ca0e47da72ec6e13e63af92` |
| `ritual-emissive.png` | 256×256 | RGBA | Không | luma [0..255], area 67.19% | 6313 | `d4191407f52f9afe5c314e1742e70dc4dc597609f31e4e1de871301db1fb5365` |
| `brazier-diffuse.png` | 128×128 | RGBA | Không | RGB [26..92], luma [34.2..68.2], A [255..255] | 675 | `08f528c2bc05798f2b7c0acb908435e0c57e644978a708370be1c1a6df40ab21` |
| `brazier-normal.png` | 128×128 | RGBA | Có (×1.333) | OpenGL +Y up, RGB [4..255] | 1307 | `b30a0c06735b17cd0174bc15231a1bdb9799289b7276fbf100dc68c1fa46a60b` |
| `brazier-roughness.png` | 128×128 | RGBA | Có (×1.333) | gray [199..230] (0.78..0.90) | 1173 | `c105d141f5be94b3655d9cc88dcf3f2f6587f71e39bed1d6af04f6303ef9652d` |
| `brazier-flame-emissive.png` | 64×64 | RGBA | Không | luma [0..255], area 29.71% | 621 | `cfb65f7ec295ca96763c5a93f9bee4376643af41440c07eb6c7ad47aa8dde761` |

## 2. Source Heightmaps (`docs/hd2d-redesign/art/H-P2-ART-01/sources/`) — 3 Files

| File | Kích thước | Vai trò | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| `sources/floor-height.png` | 256×256 | Grayscale Heightmap | 26203 | `f6af8d2c4d7b1b26954243d4559c8da73a42768c261b3cd367110c8415cdd478` |
| `sources/wall-height.png` | 256×256 | Grayscale Heightmap | 2023 | `bdfa22d2babe542d0248b3bfee934e76f7d71882919661414243d1820e22dda0` |
| `sources/brazier-height.png` | 128×128 | Grayscale Heightmap | 589 | `83eb960cbe8d3c8f358e83db87c446ccb4055a18565b97c68162f8bcc0fe8b6b` |

## 3. Tự kiểm định (Automated Self-Verification)

- Kích thước & kênh toàn bộ 15 runtime PNG + 3 source heightmaps: **PASS**
- `floor-diffuse.png` sRGB Rec.709 luma `[26.5..75]` trong `[20..78]`, chứa `#141B29`, `#202B3D`, `#3B4D66`: **PASS**
- `floor-roughness.png` grayscale `[204..242]` trong `[204..242]`: **PASS**
- `floor-emissive.png` diện tích mạch `#244852` = `3.8%` trong `[3.0..5.0]%`: **PASS**
- `wall-diffuse.png` sRGB channel `[24..88]` trong `[24..88]`: **PASS**
- `wall-roughness.png` grayscale `[199..235]` trong `[199..235]`: **PASS**
- `wall-emissive.png` diện tích mạch `#2B5460` = `2.2%` trong `[2.0..5.0]%`: **PASS**
- `ritual-emissive.png` nét trắng `#FFFFFF` alpha `255`, nền khắc tối dịu max alpha `<= 56`: **PASS**
- `brazier-roughness.png` grayscale `[199..230]` trong `[199..230]`: **PASS**
- Tổng VRAM uncompressed RGBA8: `2.95 MB` (`< 8.00 MB`): **PASS**
