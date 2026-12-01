# H-P1 Three.js WebGPU/WebGL2 Pipeline, 3D Obsidian Environment, Billboard Actors & Lighting/Bloom (`K-R3`)

- **Milestone:** `H-P1`
- **Ticket:** `H-P1-SPEC-02`
- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `READY_FOR_REVIEW`
- **Contracts Owned:** `K-R3`
- **Baseline Coverage:** `H03`, `H05` (bước 1)
- **Dependencies:** [H-P1_RENDER_ADAPTER.md](H-P1_RENDER_ADAPTER.md) rev1 (`K-R1`, `K-R2`)

---

## §1. Khởi tạo Three.js: `WebGPURenderer` & Fallback `WebGL2`

### 1.1. Dependencies & Cấu trúc thư mục
- **NPM packages** (cài ở bước `H-P1-CODE-02`, không cài ở pha spec):
  - `three` (phiên bản hỗ trợ ổn định `three/webgpu`, `three/tsl`, `EffectComposer`, `UnrealBloomPass`, `OutputPass` — từ `0.174+`).
  - `@types/three` (devDependency khớp minor version với `three`).
- **Tổ chức module (`src/render/three/`):**
  - `ThreeDungeonAdapter.ts` — triển khai `DungeonRendererAdapter`, quản lý vòng `requestAnimationFrame` và phối hợp các tầng bên dưới.
  - `ThreeRendererFactory.ts` — khởi tạo `WebGPURenderer` hoặc fallback `WebGLRenderer` (WebGL2) + post-processing, xử lý `webglcontextlost` & dispose.
  - `ThreeCameraRig.ts` — triển khai `CameraProjection` (FOV `35°`, pitch `50°`, raycast `Y = 0`).
  - `ThreeDungeonEnvironment.ts` — dựng sàn/tường/trụ obsidian PBR, cổng Boss 4 trạng thái, vòng tròn nghi lễ emissive, Bayer wall dither.
  - `ThreeAtlasLoader.ts` — nạp atlas JSON+PNG/WebP hiện hành (`NearestFilter`, `SRGBColorSpace`, UV & pivot/trim).
  - `ThreeActorLayer.ts` — 3D billboard cards cho Player, Pack, Boss, Adds, Props + `customDepthMaterial` + occlusion fade.
  - `ThreeLightingAndPost.ts` — `HemisphereLight`, `DirectionalLight` shadow follower, pool 8 `PointLight`, `FogExp2`, Selective HDR Bloom & ACES Tonemapping.
  - `ThreeCombatOverlay.ts` — aim cue, telegraphs (`prepare`/`imminent`/`active`), đạn & skill cues cơ bản (Phase 1) trên `Y = 0.05..0.15`.

### 1.2. Luồng khởi tạo Backend (`ThreeRendererFactory`)
1. **Xác định ưu tiên WebGPU:**
   - Kiểm tra hỗ trợ trình duyệt: `typeof navigator !== 'undefined' && 'gpu' in navigator && navigator.gpu !== null`.
   - Hỗ trợ query debug `?gpu=webgl2` để cưỡng bức nhánh fallback khi kiểm thử trên máy có WebGPU.
2. **Nhánh ưu tiên — `WebGPURenderer` (`three/webgpu`):**
   - Nạp động đúng đường dẫn của `three` r174+:
     - `const { WebGPURenderer, PostProcessing } = await import('three/webgpu');`
     - `const { pass } = await import('three/tsl');`
     - `const { bloom } = await import('three/addons/tsl/display/BloomNode.js');`
   - Khởi tạo `new WebGPURenderer({ antialias: false, powerPreference: 'high-performance', forceWebGL: false })`.
   - Gọi `await Promise.race([renderer.init(), timeout(5000)])` trong `try/catch`:
     - Kiểm tra `signal.aborted` ngay sau `await` (nếu bị abort thì `renderer.dispose()` và dừng).
     - Kiểm tra backend thật sự là WebGPU (tránh trường hợp `WebGPURenderer` âm thầm chạy WebGL backend không qua `EffectComposer`); nếu không phải WebGPU backend hoặc `init()` ném lỗi → `renderer.dispose()`, ghi `console.warn` kỹ thuật, và **chuyển sang Nhánh Fallback WebGL2**.
   - Nếu thành công: `backend = 'webgpu'`, cấu hình `toneMapping = THREE.ACESFilmicToneMapping`, `toneMappingExposure = 1.0`, dùng `PostProcessing` + `pass(scene, camera)` + `bloom(..., threshold = 1.0, strength = 0.55, radius = 0.35)` trong `ThreeLightingAndPost`.
3. **Nhánh Fallback tường minh — `THREE.WebGLRenderer` (WebGL2):**
   - Tạo `new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false, depth: true })`.
   - Kiểm tra `if (!renderer.capabilities.isWebGL2)` → dispose và ném lỗi `Error('WEBGL2_UNAVAILABLE')`.
   - Cấu hình `renderer.shadowMap.enabled = true`, `renderer.shadowMap.type = THREE.PCFSoftShadowMap`, `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `renderer.toneMappingExposure = 1.0`, `renderer.outputColorSpace = THREE.SRGBColorSpace`.
   - Khởi tạo pipeline hậu kỳ `EffectComposer` (từ `three/examples/jsm/postprocessing/...`):
     - `WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 })` (bắt buộc `HalfFloatType` để giá trị HDR `> 1.0` không bị kẹp trước `UnrealBloomPass`).
     - `RenderPass(scene, camera)` → `UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.35, 1.0)` → `OutputPass()`.
   - `backend = 'webgl2'`.
4. **Xử lý mất context & Dọn dẹp GPU (`destroy()`):**
   - Gắn listener `webglcontextlost` (`event.preventDefault()`) trên `renderer.domElement`: tạm ngưng vòng `requestAnimationFrame`; nếu không nhận `webglcontextrestored` trong `3000ms` (hoặc trên WebGPU nhận `device.lost`) → gọi `context.onError(new Error('GPU_CONTEXT_LOST'))`.
   - Khi nhận `webglcontextrestored`: khôi phục kích thước (`resize`) và tiếp tục vòng render nếu chưa bị `destroy()`.
   - `destroy()`:
     1. Hủy `requestAnimationFrame` đang chờ (`cancelAnimationFrame`), tháo toàn bộ DOM/window listeners.
     2. Traverse toàn bộ `scene`: gọi `geometry.dispose()` và `material.dispose()` (xử lý cả mảng material).
     3. Dispose toàn bộ textures cached (procedural PBR maps, atlas textures, ritual textures) và `EffectComposer` + render targets.
     4. Gọi `renderer.dispose()` và gỡ `renderer.domElement` khỏi `host`.

---

## §2. `ThreeDungeonEnvironment`: Không gian 3D Obsidian PBR

Đầu vào: `world: WorldDefinition`, `sessionToken: string`.
Hệ tọa độ: `SCALE = 1 / CELL` (`CELL = 16`), mặt sàn walkable ở `Y = 0`.

### 2.1. Ngân sách Draw Calls (`<= 6` draw calls toàn phòng)
| Thành phần | Nguồn dữ liệu | Kỹ thuật hình học | Draw Calls |
| --- | --- | --- | --- |
| **Sàn walkable (`Floor`)** | `world.grid.rows[y][x] === '1'` | Greedy quad merging theo hàng/khối chữ nhật → 1 `BufferGeometry` gộp (tấm dày `0.2` units, mặt trên `Y = 0`) | `1` |
| **Tường vây (`Walls`)** | `world.renderPlacements.boundaryRuns` | 1 `InstancedMesh` hộp vát (`BoxGeometry(1, WALL_HEIGHT, 1)` chỉnh UV/bevel) scale theo `run.length * SCALE` | `1` |
| **Trụ góc (`Pillars`)** | Đỉnh giao các `boundaryRuns` | 1 `InstancedMesh` trụ vát 8 cạnh (`CylinderGeometry` 8 segments hoặc chamfered box, cao `3.6` units) | `1` |
| **Cổng Boss (`BossGate`)** | `world.layout.gate`, `gateEnds` | 2 trụ cổng + 1 thanh/màn chắn năng lượng (`Mesh` dùng chung) | `2` |
| **Vòng nghi lễ (`RitualCircles`)** | `entry`, `boss`, giao lộ bậc `>= 3` | 1 `InstancedMesh` Quad nằm ngang tại `Y = 0.02` | `1` |
| **Tổng cộng** | | | **`<= 6`** |

### 2.2. Sàn & Vật liệu Obsidian PBR
- **Gộp lưới sàn (`Floor`):** Duyệt `world.grid` (`width × height`), gộp các ô `'1'` liên tiếp thành các hình chữ nhật tối giản (greedy meshing) thành 1 `BufferGeometry` duy nhất, đỉnh mặt trên tại `Y = 0` (`normal = (0, 1, 0)`), tọa độ UV tỉ lệ world (`u = x3d * 0.5`, `v = z3d * 0.5`). `receiveShadow = true`, `castShadow = false`.
- **Procedural Canvas Textures (`256×256`, cache dùng chung, `RepeatWrapping`, `colorSpace = THREE.NoColorSpace`):**
  - Sinh 1 lần từ heightfield đá phiến obsidian kết hợp đường nứt hình học vát góc (Fractured Geometry Voronoi/angular cracks):
    - `roughnessMap`: giá trị kênh G trong khoảng `[0.35 .. 0.65]` (mặt đá bóng vừa để phản chiếu `PointLight` kỹ năng, rãnh nứt nhám hơn).
    - `normalMap`: tính gradient Sobel trên heightfield để tạo độ nổi chi tiết cho rãnh đá và cạnh vát dưới ánh sáng động.
- **Vật liệu sàn (`floorMaterial`):**
  - `THREE.MeshStandardMaterial({ color: 0x121826, roughness: 0.48, metalness: 0.2, normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap })`.

### 2.3. Tường, Trụ vát & Cơ chế Fade che khuất trước Player
- **Vị trí tường từ `boundaryRuns`:**
  - `WALL_HEIGHT = 3.2` units (`51.2` sim px), `WALL_THICKNESS = 1.0` unit (`CELL`), đặt từ `Y = -0.2` tới `Y = 3.0` (`centerY = 1.4`).
  - Đối chiếu `boundaryRuns(grid)` trong `geometry.ts`, `(run.x, run.y)` nằm đúng tại mép ngoài của ô `'1'` tiếp xúc tường:
    - `side === 'N'`: dài `len3d = run.length * SCALE` theo trục X, tâm `(run.x * SCALE + len3d / 2, 1.4, run.y * SCALE - 0.5)`.
    - `side === 'S'`: dài `len3d` theo trục X, tâm `(run.x * SCALE + len3d / 2, 1.4, run.y * SCALE + 0.5)`.
    - `side === 'W'`: dài `len3d` theo trục Z, tâm `(run.x * SCALE - 0.5, 1.4, run.y * SCALE + len3d / 2)`.
    - `side === 'E'`: dài `len3d` theo trục Z, tâm `(run.x * SCALE + 0.5, 1.4, run.y * SCALE + len3d / 2)`.
  - Tường và trụ bật `castShadow = true`, `receiveShadow = true`, dùng chung `wallMaterial` (`color: 0x192133`, `roughness: 0.52`, `metalness: 0.22`, `normalMap`, `roughnessMap`).
- **Fade tường chắn phía trước Player (Bayer 4×4 Screen-Door Dither):**
  - Tường phía Nam (`vWorldPos.z > uPlayerPos.z + 0.25`) nằm trong hành lang tia nhìn từ `uCamPos` tới `uPlayerPos` (khoảng cách ngang `|vWorldPos.x - uPlayerPos.x| < 1.8` và `vWorldPos.y > 0.35`) sẽ bị `discard` theo ma trận **Bayer 4×4** dựa trên `gl_FragCoord.xy` (độ trong suốt hiệu dụng `~0.22`).
  - Lợi ích: giữ nguyên **1 `InstancedMesh` duy nhất**, giữ nguyên `depthWrite = true` và `castShadow = true` không gây lỗi alpha sorting, nhìn xuyên mượt mà khi Player đi sát sau tường Nam.
  - Hỗ trợ song song trong WebGL2 (`material.onBeforeCompile` truyền uniform `uPlayerPos`) và WebGPU (TSL `alphaTestNode` / `opacityNode`).

### 2.4. Cổng Boss 4 Trạng thái (`BossGate`)
- Đặt tại `world.layout.gate` (`gateEnds[0]`, `gateEnds[1]`, hướng về `world.layout.boss`).
- Hai trụ cổng đá obsidian (`width = 1.2`, `height = 3.8`, `depth = 1.2`) + thanh chắn / màn năng lượng rộng `gateOpeningWorld * SCALE = 12.0` units.
- **4 trạng thái `GateState` đổi màu emissive (HDR > 1.0 để kích hoạt Selective Bloom):**

| `GateState` | Màu Emissive (`color` / `emissive`) | `emissiveIntensity` | Trạng thái thanh chắn |
| --- | --- | --- | --- |
| `'locked'` | `#FF4E50` (Đỏ phong ấn) | `1.6` | Đóng kín (`scaleY = 1.0`, `opacity = 0.72`) |
| `'open'` | `#6BF3D0` (Cyan mở khóa) | `2.2` | Mở rộng (`scaleY = 0.12` sát ngưỡng sàn, `opacity = 0.85`) |
| `'engaged'` | `#B86BFF` (Tím khóa Boss arena) | `2.4` | Đóng sập (`scaleY = 1.0`, `opacity = 0.85`) |
| `'cleared'` | `#63D9F5` (Lam dịu hoàn thành) | `1.2` | Hạ hoàn toàn (`visible = false` cho màn chắn) |

### 2.5. Vòng tròn nghi lễ Emissive (`RitualCircles`)
- Dựng bằng 1 `InstancedMesh` (`PlaneGeometry(1, 1)` xoay `-Math.PI / 2` trên trục X, `Y = 0.02`), dùng 1 procedural CanvasTexture `256×256` vẽ họa tiết ấn chú hình học phân mảnh (đa giác lồng vòng tròn + chữ rune gãy), `transparent: true`, `blending: THREE.AdditiveBlending`, `depthWrite: false`.
- **3 nhóm vị trí** (khớp logic `DungeonEnvironment` hiện tại):
  1. **Entry circle:** tại `layout.entry + layout.entryHeading * 128` (sim px), scale `5.0` units, màu Cyan `#63D9F5`, HDR color multiplier `1.8`.
  2. **Boss circle:** tại `layout.boss`, scale `8.0` units, màu Tím `#B86BFF`, HDR color multiplier `2.0`.
  3. **Giao lộ (`degree >= 3`):** với mỗi `reg` trong `layout.regions` có tổng cạnh trong `layout.edges >= 3`, scale `4.5` units, màu Hổ phách `#FF9F43`, HDR color multiplier `1.5`.
- Sử dụng `instanceColor` với giá trị linear RGB nhân hệ số HDR (`> 1.0`) để từng loại vòng nghi lễ phát sáng Selective Bloom khác màu trong cùng **1 draw call**.

---

## §3. `ThreeAtlasLoader` & `ThreeActorLayer`

### 3.1. `ThreeAtlasLoader`: Nạp bộ Atlas JSON + PNG/WebP hiện có
- **Danh sách 7 atlas được hỗ trợ đầy đủ:**

| Texture Key | File JSON & Ảnh (`assets/...`) | Vai trò | Điều kiện nạp |
| --- | --- | --- | --- |
| `'occult-actors'` | `assets/actors/occult-actors.json` + `.png` | Player & actor fallback | Luôn nạp |
| `'dungeon-p3-skills'` | `assets/dungeon/p3/skills-v1.json` + `.png` | Player skill poses (`+deploy/+pulse/+channel/+cast`) & turret | Luôn nạp |
| `'pack-actors-v1'` | `assets/dungeon/p2/pack-actors-v1.json` + `.png` | 4 Pack roles × rarity (`white`/`blue`/`amber`) × `escort`/`leader` | Luôn nạp |
| `'chain-warden-v1'` | `assets/dungeon/p2/chain-warden-v1.json` + `.png` | Boss Chain Warden + hook head | Khi `bossProfile === 'warden'` |
| `'archer-v1'` | `assets/dungeon/p4/archer-v1.json` + `.png` | Boss Void Archer + nail props | Khi `bossProfile === 'archer'` |
| `'binder-v1'` | `assets/dungeon/p4/binder-v1.json` + `.png` | Boss Seal Binder + seal decal | Khi `bossProfile === 'binder'` |
| `'regent-v1'` | `assets/dungeon/p4/regent-v1.json` + `.png` | Boss Abyss Regent | Khi `bossProfile === 'regent'` |

- **Quy chuẩn Texture bắt buộc:**
  - `texture.minFilter = THREE.NearestFilter`
  - `texture.magFilter = THREE.NearestFilter`
  - `texture.generateMipmaps = false`
  - `texture.colorSpace = THREE.SRGBColorSpace`
- **Parse JSON Hash (`frames[name]`):**
  - Đọc `frame: { x, y, w, h }`, `spriteSourceSize: { x, y, w, h }`, `sourceSize: { w, h }`, `meta.size: { w, h }`.
  - Tính UV cho WebGL/WebGPU (`flipY = true` mặc định của `TextureLoader` / `ImageBitmap` chuẩn hóa):
    - `u0 = frame.x / texW`, `u1 = (frame.x + frame.w) / texW`
    - `v1 = 1 - frame.y / texH`, `v0 = 1 - (frame.y + frame.h) / texH`
  - Tính kích thước world 3D và offset chân theo `pivotNormalized = [px, py]` để phần cắt `trimmed` đặt đúng chân nhân vật tại `(x3d, 0, z3d)`:
    - `width3d = frame.w * scale * SCALE`
    - `height3d = frame.h * scale * SCALE`
    - `offsetX3d = (spriteSourceSize.x + frame.w * 0.5 - sourceSize.w * px) * scale * SCALE`
    - `offsetY3d = (sourceSize.h * py - (spriteSourceSize.y + frame.h * 0.5)) * scale * SCALE`

### 3.2. `ThreeActorLayer`: 3D Billboard Cards, Custom Depth & Occlusion Fade
- **Hình học & Nghiêng Card (HD-2D Billboard):**
  - Mỗi actor card là một `THREE.Mesh` dùng `PlaneGeometry(1, 1)` (bản sao geometry nhẹ riêng UV attribute 8 floats hoặc cập nhật UV buffer trực tiếp khi đổi `frameName` — chỉ ghi GPU buffer khi `frameName` thay đổi!).
  - Độ nghiêng card: `rotation.x = -0.35` rad (`~ -20°` ngả nhẹ về phía Bắc) để mặt card hướng về camera pitch `50°` mà vẫn đón ánh sáng `DirectionalLight` và `PointLight` từ trên xuống tự nhiên.
  - Điểm chân card đặt tại `(point.x * SCALE, 0, point.y * SCALE)`, thân card dịch local theo `(offsetX3d, offsetY3d, 0)` (vì `offsetY3d` đã tính sẵn khoảng cách từ pivot chân tới tâm vùng ảnh `trimmed`, không cộng thêm `height3d * 0.5`).
- **Bộ 4 Material tĩnh cho mỗi Atlas & Silhouette Shadow:**
  - Pre-allocate sẵn **4 `MeshStandardMaterial` tĩnh** cho mỗi atlas key lúc `mount()` (tuyệt đối không sửa thuộc tính trên shared material hay cấp phát material mới mỗi frame):
    1. `normal`: `map: atlasTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, metalness: 0.05, transparent: false, opacity: 1.0`
    2. `fade`: như `normal` với `transparent: true, opacity: 0.35`
    3. `hit`: như `normal` với `emissive: 0xff5544, emissiveIntensity: 0.85`
    4. `fadeHit`: như `fade` với `emissive: 0xff5544, emissiveIntensity: 0.85`
  - `mesh.castShadow = true`, `mesh.receiveShadow = true`.
  - **`customDepthMaterial` (đổ bóng đúng silhouette alpha):**
    - Trong WebGL2: gắn `mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlasTex, alphaTest: 0.5 })` (cùng 1 material template cho mỗi atlas key). Vì UV frame được cập nhật ngay trên `geometry.attributes.uv`, shadow pass tự động cắt đúng hình dáng từng frame animation (vung kiếm, nhảy, ngã) mà không cần tạo lại material.
    - Trong WebGPU: `MeshStandardNodeMaterial` với `map` + `alphaTest: 0.5` tự động sinh depth/shadow pass có alpha cutout; giữ đồng bộ `alphaTest: 0.5`.
- **Object Pooling & Quy mô:**
  - Pre-allocate pool cố định `MAX_ACTOR_CARDS = 160` cho Pack/Adds, cộng card riêng cho Player, Boss, Turret (`A8`), Warden Hook, và pool `Props` (`MAX_PROPS = 24` cho Archer nail & Binder seal decal).
  - Culling theo `camera.visibleRect` với margin `84` (ngang) / `140` (dọc) giống `DungeonP2View`.
- **Logic chọn Pose/Frame:**
  - Tái sử dụng 100% hàm thuần sẵn có (không viết lại logic AI/pose):
    - Player: `playerWalkArt`, `dungeonPoseFrame`, `actorFrame` (kèm bobbing theo `walk?.bob * SCALE`).
    - Pack & Adds: `packFrame`, `artDirection`, bảng `variants` trong `bindings-v1.json`.
    - Boss: `bossFrames` (`chain-warden-v1`), `p4Profile` / `p4Frame` / `p4Aim` / `p4Alpha` (`p4BossArt.ts`).
- **Fade vật cản phía trước Player & Hit Feedback (Phase 1) bằng Material Swap:**
  - Kiểm tra che khuất: khi ở khu Boss (`live.player.zone === 'boss'`) hoặc có actor đứng phía trước Player (`body.y > player.y`), kiểm tra `occludesPlayer(player, body.point, 0.75, box.halfWidth, box.height)` với `BODY_OCCLUSION` từ `p4BossArt.ts` → `isFaded`.
  - Kiểm tra hit feedback: actor nằm trong `impacts` (`tick - impactTick < 6`) → `isHit`.
  - Gán `mesh.material = atlasMaterials[variant]` (`normal` / `fade` / `hit` / `fadeHit`) chỉ khi trạng thái đổi; khi hết cửa sổ impact/che khuất trả ngay về `normal` (zero allocation, không rò rỉ tint sang các card khác dùng chung atlas).

---

## §4. `ThreeLightingAndPost`: Ánh sáng, Shadow, Fog & Selective Bloom

### 4.1. Ánh sáng toàn cục & Shadow Follower
1. **`HemisphereLight`:**
   - Sky color `#101828`, ground color `#070b14`, `intensity = 0.65`.
2. **`DirectionalLight` (duy nhất `castShadow = true`):**
   - Color `#9eb8e8`, `intensity = 1.1`.
   - **Bám khung hình theo Player mỗi frame:**
     - `dirLight.target.position.set(playerX3d, 0, playerZ3d)`
     - `dirLight.position.set(playerX3d - 12, 22, playerZ3d + 10)`
     - `dirLight.target.updateMatrixWorld()`
   - **Tight Shadow Frustum (`32×32` units):**
     - `shadow.camera.left = -16`, `right = 16`, `top = 16`, `bottom = -16`
     - `shadow.camera.near = 2`, `shadow.camera.far = 60`
     - `shadow.bias = -0.0005`, `shadow.normalBias = 0.02`
   - **Shadow Map Resolution theo thiết bị:**
     - Mobile (`isTouchContext` / `pointer: coarse` hoặc `Math.min(width, height) < 768`): **`1024 × 1024`**.
     - Desktop: **`2048 × 2048`**.

### 4.2. Pool cố định 8 `PointLight` (`castShadow = false`, `decay = 2`)
Cấp phát 1 lần lúc `mount()` và tuyệt đối không `add`/`remove` đèn khỏi `scene` trong combat:

| Slot | Vai trò | Màu mặc định | `intensity` | `distance` | Độ cao `Y` |
| --- | --- | --- | --- | --- | --- |
| `0` | **Player Aura Light** | `#9DFFE2` | `1.8` | `9.0` | `1.1` |
| `1` | **Boss Aura Light** | Theo profile: Warden `#FF7B47`, Archer `#FFCF66`, Binder `#FF3B4E`, Regent `#B86BFF` | `2.4` (khi `inBoss` & chưa terminal, ngược lại `0`) | `12.0` | `1.6` |
| `2..7` (6 đèn) | **Dynamic Active Skill / Projectile Pool** | Theo màu cue/đạn (`#6BF3D0` skill, `#FFAA83` bolt, `#B86BFF` void) | `1.4 .. 2.2` (slot dư đặt `0`) | `6.5` | `0.6` |

- Quy tắc chọn 6 nguồn cho Slots `2..7` mỗi frame: thu thập vị trí `skillFrame.paths`, `skillFrame.cues` (`beam`, `field`, `totem`), `skillFrame.motions` và `batch.paths` gần Player nhất (bình phương khoảng cách tăng dần, tối đa 6 đèn).

### 4.3. Depth Fog chuẩn hóa theo khoảng cách Camera, ACES Tonemapping & Selective HDR Bloom
- **Fog & Nền:**
  - `scene.background = new THREE.Color(0x070b14)`
  - `scene.fog = new THREE.FogExp2(0x070b14, 0.014)`
  - Khi `ThreeCameraRig.sync(...)` hoặc `resize(...)` cập nhật khoảng cách camera `dist`, chuẩn hóa mật độ sương mù:
    `fog.density = 0.55 / Math.max(1, dist)`
  - *(Lý do: ở Desktop `1280×720`, `dist ≈ 38.9` → `density ≈ 0.0141`; ở Mobile Portrait `320/390×844`, `dist ≈ 112` → `density ≈ 0.0049`, giữ độ sáng rõ tương đương nhau và tránh tối đen màn hình Mobile Portrait.)*
- **Tonemapping:** `THREE.ACESFilmicToneMapping`, `toneMappingExposure = 1.0`.
- **Selective HDR Bloom:**
  - `threshold = 1.0`
  - `strength = 0.55`
  - `radius = 0.35`
  - Nhờ `threshold = 1.0` kết hợp RenderTarget `HalfFloatType` (WebGL2) / HDR pass (WebGPU), mọi vật liệu thông thường (sàn, tường, sprite actor không bị hit) giữ nguyên độ sắc nét pixel art; chỉ các bề mặt có HDR color/emissive `> 1.0` (vòng tròn nghi lễ, cổng Boss, đạn/skill cues, telegraph active) mới phát hào quang Bloom.

---

## §5. `ThreeCombatOverlay` (Phạm vi Phase 1)

Mục tiêu của `ThreeCombatOverlay` trong `H-P1` là giúp **chơi được ngay hoàn chỉnh** node combat 3D trên `?renderer=three` với độ rõ ràng chiến thuật ngang bằng bản 2D (GPU particle shader nâng cao cho 8 skills thuộc `H-P3`).

### 5.1. Phân tầng độ cao trên mặt sàn (`Y = 0.05 .. 0.15`)
| Tầng `Y` | Nội dung vẽ | Màu & HDR Bloom |
| --- | --- | --- |
| `Y = 0.05` | Ground fill cho telegraphs & ground previews (`A5`, `A6`, `A8`) | Opacity `0.12 .. 0.22`, `depthWrite: false` |
| `Y = 0.09` | Viền Telegraph enemy/Boss (`prepare`, `imminent`, `active`) | `prepare`: **`#FF6F87`** (nét đứt, HDR `1.1`) · `imminent`: **`#FFE599`** (nét liền, HDR `1.35`) · `active`: **`#FFEDCE`** (HDR `1.6`) |
| `Y = 0.12` | Aim cue từ Player & Skill cues cơ bản (`sweep`, `pulse`, `blast`, `beam`, `ward`, `field`) | Aim cue: **`#9DFFE2`** · Skill strokes theo màu từ `skillCueArt.ts` (HDR `1.35`) |
| `Y = 0.15` | Đạn (`A2`, `A8`, `archer`, `spines`, `archer.volley`, `regent.fan/storm`), Warden tether & hit flash ring | `InstancedMesh` đầu đạn + line trail (HDR `1.5`), hit ring mờ nhanh |

### 5.2. Zero Per-Frame Geometry Allocation
- Khởi tạo trước bộ buffer tái sử dụng (không bao giờ gọi `new THREE.BufferGeometry()` hay `setFromPoints()` trong `render()`):
  - **Line pool (`THREE.LineSegments`):** 1 `BufferGeometry` cấp phát sẵn `MAX_LINE_VERTICES = 4096` (mỗi vertex `position` 3 floats + `color` 3 floats HDR), `LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, toneMapped: false })`. Mỗi frame ghi trực tiếp vào `Float32Array` rồi đặt `geometry.setDrawRange(0, vertexCount)` và `attribute.needsUpdate = true` (kèm `updateRange` nếu cần).
  - **Fill triangle pool (`THREE.Mesh`):** 1 `BufferGeometry` cấp phát sẵn `MAX_FILL_VERTICES = 3072` (`position` 3 floats + `color` 4 floats RGBA), `MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })`, cập nhật `setDrawRange(0, fillVertexCount)`.
  - **Projectile head pool (`THREE.InstancedMesh`):** `MAX_PROJECTILES = 128` diamond/arrow quads đặt tại `Y = 0.15`, cập nhật ma trận xoay theo hướng bay + `instanceColor` HDR và đặt `mesh.count = activeCount`.

---

## §6. Ngân sách Hiệu năng 60 FPS & Kế hoạch Focused Tests (`H-P1-VERIFY-01`)

### 6.1. Ngân sách Hiệu năng & Ràng buộc Hot Path
| Hạng mục | Ngân sách cứng (`H-P1`) |
| --- | --- |
| **Frame Time** | `<= 16.6 ms` (`60 FPS`) trên Desktop & Mobile tầm trung |
| **DPR Cap** | `Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2.0)` |
| **Environment Draw Calls** | `<= 6` (gồm sàn, tường, trụ, cổng, vòng nghi lễ) |
| **Total Frame Draw Calls** | `<= 65` (Environment `<= 6` + Actors `<= 45` + Combat Overlay `<= 8` + Post-process `<= 6`) |
| **Shadow Caster** | Đúng `1` `DirectionalLight` (`1024×1024` Mobile / `2048×2048` Desktop) |
| **Dynamic `PointLight`** | Cố định `8` đèn không shadow trong pool (`1` Player + `1` Boss + `6` Skills/Projectiles) |
| **Hot-path Allocations** | **Zero** `new Vector3/Matrix4/Color/BufferGeometry/Material` và tránh cấp phát mảng/closure thừa trong `render()` |
| **DOM Writes** | Giữ nguyên quy tắc chỉ ghi DOM khi giá trị đổi (kế thừa `expeditionApp.ts` & `DungeonP3Hud`) |

### 6.2. Kế hoạch Focused Tests (triển khai ở `H-P1-VERIFY-01`)
1. **Renderer Selection (`resolveRendererKind`):**
   - Mặc định / `?renderer=phaser` / `?renderer=unknown` → `'phaser'`.
   - `?renderer=three` → `'three'`.
2. **Coordinate & `CameraProjection` Math (`ThreeCameraRig`):**
   - `simToWorld3D` / `world3DToSim` roundtrip chính xác với `SCALE = 1 / 16`.
   - `screenToWorld(worldToScreen(p))` sai số `< 0.5` sim px tại tâm và 4 góc viewport trên cả Mobile (`390×844`) và Desktop (`1440×900`).
   - `visibleRect` luôn bao trọn 4 góc frustum chiếu xuống `Y = 0`.
   - `WorldCamera` không gắn `projection` giữ nguyên kết quả bit-identical với 246+ tests hiện hành.
3. **WebGPU → WebGL2 Fallback (`ThreeRendererFactory`):**
   - Mock `navigator.gpu` không tồn tại hoặc `WebGPURenderer.init()` reject → trả về `backend: 'webgl2'`, dispose sạch tài nguyên thử nghiệm WebGPU.
   - Mock cả WebGL2 lỗi → throw/báo `onError`, không âm thầm chạy Phaser khi đang ở `?renderer=three`.
4. **Environment Draw-Call Budget (`ThreeDungeonEnvironment`):**
   - Kiểm tra với `WorldDefinition` sinh từ `generateWorld`: tổng mesh/instanced draw calls `<= 6`, toàn bộ ô `'1'` khớp lưới, đủ 4 trạng thái cổng và các vòng nghi lễ (`entry`, `boss`, giao lộ bậc `>= 3`).
5. **Regression & Visual Side-by-Side:**
   - `npm run typecheck`, `npm test` (246+ tests + focused tests mới), `npm run build` đều PASS.
   - Chạy kiểm thực tế trên trình duyệt cả chế độ mặc định (Phaser) và `?renderer=three` (WebGPU & `?gpu=webgl2` fallback) ở 4 góc Mobile/Desktop, lập gói bàn giao playtest.
