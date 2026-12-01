# H-P1 Render Adapter, Coordinate Mapping & Camera Projection (`K-R1`, `K-R2`)

- **Milestone:** `H-P1`
- **Ticket:** `H-P1-SPEC-01`
- **Revision:** `1`
- **Date:** `2026-11-29`
- **Status:** `READY_FOR_REVIEW`
- **Contracts Owned:** `K-R1`, `K-R2`
- **Baseline Coverage:** `H01`, `H02`, `H04`
- **Sources:** [H-P1_PLAN.md](../H-P1_PLAN.md), [P0_PLAN.md](../P0_PLAN.md), [BASELINE.md](../../../spikes/hd2d-redesign/BASELINE.md)

---

## §1. Bất biến lõi mô phỏng & Test (`H01`)

### 1.1. Danh sách module tuyệt đối không thay đổi luật/chỉ số
Toàn bộ tầng mô phỏng thuần TypeScript, cấu hình cân bằng, audio thuần và i18n phải giữ nguyên 100% hành vi, công thức và digest deterministic:

- **Simulation & World (`src/game/dungeon/`):** `session.ts`, `world.ts`, `queries.ts`, `geometry.ts`, `random.ts`, `hitGeometry.ts`, `encounters.ts`, `packAi.ts`, `packCombat.ts`, `packAttacks.ts`, `encounterProgress.ts`, `p2Run.ts`, `bossEntry.ts`, `bossProfile.ts`, `warden.ts`, `archer.ts`, `binder.ts`, `regent.ts`, `p4Cues.ts`, `p4BossVfx.ts`, `actions.ts`, `actionInput.ts`, `input.ts`, `mainAttacks.ts`, `auxSkills.ts`, `damageResolver.ts`, `skillPresentation.ts`, `skillStats.ts`, `skillCueArt.ts`, `p2SkillVfx.ts`, `build.ts`, `rewards.ts`, `fixtureRun.ts`, `expeditionRun.ts`, `expeditionTree.ts`, `expeditionModifiers.ts`, `expeditionPower.ts`, `expeditionProfile.ts`, `roster.ts`, `dungeonMusic.ts`, `dungeonTutorial.ts`, `p2Audio.ts`.
- **Shared Core & Config (`src/game/` & `src/i18n.ts`):** `src/game/movement.ts`, `src/game/AdaptiveMusic.ts`, `src/game/ActorPose.ts`, `src/game/config/*`, `src/i18n.ts`.
- **Test Suite:** Toàn bộ 34 file `tests/*.test.mjs` (246+ unit tests hiện hành) và lệnh biên dịch `.test-build` trong `package.json` (`npm test`) phải tiếp tục PASS không cần sửa assertion.

### 1.2. Ranh giới phụ thuộc của `src/render/`
- Không một file simulation nào được phép import từ `src/render/`, `three`, hay `phaser`.
- Giao diện thuần `CameraProjection` (chỉ phụ thuộc type `Point` và `Rect`, không import `three` hay `phaser`) được khai báo trực tiếp trong `src/game/dungeon/camera.ts` để tránh circular import với `src/render/types.ts` và giữ nguyên `rootDir` biên dịch `.test-build` của `npm test`.
- Khi `WorldCamera` không được truyền `CameraProjection` (`projection === null`), mọi phép tính `worldToScreen`, `screenToWorld`, `visibleRect` giữ nguyên bit-identical công thức orthographic `Q = 0.75`.
- Toàn bộ 11 file hiện đang import `phaser` được giữ nguyên hoạt động cho nhánh mặc định; ở `H-P1-CODE-01`, `expeditionApp.ts` không còn import trực tiếp `phaser`, `DungeonView`, `DungeonEnvironment`, `DungeonSkillView`, `preloadActorArt` mà đi qua `src/render/createAdapter.ts`.

---

## §2. TypeScript Interfaces (`src/render/types.ts`)

Các type tại `src/render/types.ts` khớp 100% chữ ký thực tế của `expeditionApp.ts`, `WorldSession`, `DungeonP2Run`, `DungeonSkillFrame`, `WorldQueries`, `BossProfileId`, `GateState`, `WorldDefinition`, `WorldCamera`, `Rect`, `Point`, `FixtureCue`:

```ts
import type { CameraProjection, WorldCamera, Rect } from '../game/dungeon/camera';
import type { BossProfileId } from '../game/dungeon/bossProfile';
import type { Point } from '../game/dungeon/geometry';
import type { DungeonP2Run } from '../game/dungeon/p2Run';
import type { GateState, WorldQueries } from '../game/dungeon/queries';
import type { WorldDefinition, WorldSession } from '../game/dungeon/session';
import type { DungeonSkillFrame } from '../game/dungeon/skillPresentation';
import type { FixtureCue } from '../game/dungeon/view';

export type { CameraProjection };

export type RendererKind = 'phaser' | 'three';

export type RendererBackend =
  | 'phaser-webgl'
  | 'phaser-canvas'
  | 'webgpu'
  | 'webgl2'
  | 'uninitialized';

export interface DungeonRenderMountContext {
  readonly host: HTMLElement;
  readonly playRect: Rect;
  readonly world: WorldDefinition;
  readonly sessionToken: string;
  readonly bossProfile: BossProfileId;
  readonly initialPlayer: Point;
  readonly assetUrl: (path: string) => string;
  readonly signal: AbortSignal;
  readonly onFrame: (deltaMs: number) => void;
  readonly onError: (err: unknown) => void;
}

export interface DungeonRenderFrame {
  readonly camera: WorldCamera;
  readonly session: WorldSession;
  readonly gate: GateState;
  readonly player: Point;
  readonly angle: number;
  readonly moving: boolean;
  readonly aim: Point | null;
  readonly cues?: readonly FixtureCue[];
  readonly deltaMs: number;
  readonly skillFrame?: DungeonSkillFrame;
  readonly live?: DungeonP2Run;
  readonly queries: WorldQueries;
}

export interface DungeonRenderCounts {
  readonly visibleSprites: number;
  readonly [key: string]: unknown;
}

export interface DungeonRendererAdapter {
  readonly kind: RendererKind;
  readonly backend: RendererBackend;
  readonly projection: CameraProjection | null;
  mount(context: DungeonRenderMountContext): Promise<void>;
  resize(playRect: Rect): void;
  setPaused(paused: boolean): void;
  advancePlayerWalk(distance: number): void;
  advanceP2(
    live: DungeonP2Run,
    frame: NonNullable<ReturnType<DungeonP2Run['step']>>,
    camera: WorldCamera,
  ): void;
  advanceDeathHold(): void;
  render(frame: DungeonRenderFrame): void;
  counts(): DungeonRenderCounts;
  inspectSkills?(): unknown;
  destroy(): void;
}
```

### Ghi chú hợp đồng dữ liệu
1. `DungeonRenderMountContext.world` truyền `WorldDefinition` đã tạo bởi `generateWorldFromIdentity` trong `expeditionApp.ts` (không chạy lại generator trong renderer).
2. `DungeonRenderMountContext.onFrame(deltaMs)` là nhịp clock chính điều khiển `tick(delta)` của `expeditionApp.ts` (tương ứng `ExpeditionScene.update(_time, delta)` ở Phaser và vòng `requestAnimationFrame` ở Three.js).
3. `DungeonRenderFrame.cues` mặc định rỗng trong expedition thật (chỉ dùng cho review fixture nếu có).
4. `DungeonRenderAdapter.projection` trả về `null` với Phaser và trả về thể hiện `CameraProjection` (của `ThreeCameraRig`) với Three.js ngay sau khi `mount()` hoàn tất.

---

## §3. Cơ chế chọn Renderer & `PhaserDungeonAdapter` (`K-R1`)

### 3.1. Chọn Renderer qua URL Query (`src/render/createAdapter.ts`)
- Hàm thuần `resolveRendererKind(search?: string): RendererKind`:
  - Đọc `search ?? (typeof window !== 'undefined' ? window.location.search : '')`.
  - Parse bằng `new URLSearchParams(search).get('renderer')`.
  - Nếu giá trị đúng bằng `'three'` → trả về `'three'`.
  - Mọi trường hợp khác (không có param, rỗng, `'phaser'`, giá trị lạ) → trả về `'phaser'`.
- Factory bất đồng bộ `createDungeonRendererAdapter(kind: RendererKind): Promise<DungeonRendererAdapter>`:
  - Nếu `kind === 'three'`:
    ```ts
    const { ThreeDungeonAdapter } = await import('./three/ThreeDungeonAdapter');
    return new ThreeDungeonAdapter();
    ```
  - Nếu `kind === 'phaser'`:
    ```ts
    const { PhaserDungeonAdapter } = await import('./phaser/PhaserDungeonAdapter');
    return new PhaserDungeonAdapter();
    ```
- **Cách ly bundle & hành vi:**
  - Đường chạy mặc định (`?renderer` không phải `'three'`) không bao giờ nạp module `three` hay chạm WebGPU/WebGL2 pipeline mới.
  - Khi người dùng yêu cầu tường minh `?renderer=three`, **không tự ý fallback im lặng về Phaser** nếu Three.js khởi tạo lỗi (chỉ fallback nội bộ trong Three.js từ `WebGPURenderer` → `WebGL2`; nếu cả WebGL2 hỏng thì gọi `onError` để chuyển phase `'error'` báo rõ cho người dùng).

### 3.2. `PhaserDungeonAdapter` (`src/render/phaser/PhaserDungeonAdapter.ts`)
`PhaserDungeonAdapter` bọc nguyên vẹn pipeline Phaser hiện hành mà không sửa logic của `DungeonView`, `DungeonEnvironment`, `DungeonSkillView`, `DungeonP2View`:

- `kind = 'phaser'`, `projection = null`.
- `backend`: `'uninitialized'` trước `mount()`; sau khi `Phaser.Game` khởi tạo xong, kiểm tra `game.renderer.type === Phaser.WEBGL ? 'phaser-webgl' : 'phaser-canvas'`.
- `mount(context)`:
  1. Tải song song `loadDungeonMetadata(context.assetUrl, context.signal)` và `import('../../game/dungeon/p2View')`. Kiểm tra `context.signal.aborted` ngay sau `await`.
  2. Tạo phần tử mount con trong `context.host` (`context.host.replaceChildren(mountEl)`).
  3. Trả về `Promise<void>` bọc khởi tạo `new Phaser.Game({ ... })` với đúng cấu hình hiện tại trong `expeditionApp.ts` (`type: Phaser.AUTO`, `parent: mountEl`, `width: context.playRect.width`, `height: context.playRect.height`, `banner: false`, `backgroundColor: '#060910'`, `pixelArt: true`, `audio: { noAudio: true }`, `input: { keyboard: false, mouse: false, touch: false }`, `scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER }`):
     - `ExpeditionScene.preload()`: gọi `queueDungeonArt(this, kit, assetUrl)`, `preloadActorArt(this, assetUrl)`, `queueDungeonSkillArt(this, assetUrl, true)`, `p2View.queueDungeonP2Art(this, assetUrl, context.bossProfile)`.
     - `ExpeditionScene.create()`: kiểm tra `context.signal.aborted` (nếu đã abort thì thoát ngay và không resolve); kiểm tra `this.textures.exists('occult-actors')`; khởi tạo `DungeonSkillView(this, true)` và `DungeonView(this, context.world, new DungeonEnvironment(this, context.world, kit, context.sessionToken), skillView, p2View.DungeonP2View)`; resolve promise. Nếu có ngoại lệ trong `create()` hoặc loader lỗi → reject promise.
     - `ExpeditionScene.update(_time, delta)`: nếu `!paused` và `!destroyed`, gọi `context.onFrame(delta)`.
  4. Gắn listener trên `context.signal` (`{ once: true }`): nếu bị abort trong lúc `Phaser.Game` đang boot, gọi `destroy()` và reject `AbortError`.
- Các method chuyển tiếp 1-1 tới `DungeonView`:
  - `resize(playRect)`: `game?.scale?.resize(playRect.width, playRect.height)`.
  - `setPaused(paused)`: lưu cờ nội bộ `paused` (lưu ý `expeditionApp.ts` vẫn giữ kiểm tra `phase === 'playing'` trong `tick()`, nên `onFrame` vẫn có thể an toàn).
  - `advancePlayerWalk(distance)`: `view?.advancePlayerWalk(distance)`.
  - `advanceP2(live, frame, camera)`: `view?.advanceP2(live, frame, camera)`.
  - `advanceDeathHold()`: `view?.advanceDeathHold()`.
  - `render(frame)`: gọi `view?.render(frame.camera, frame.gate, frame.player, frame.angle, frame.moving, frame.aim, frame.cues, frame.deltaMs, frame.skillFrame, frame.live, frame.queries)`.
  - `counts()`: trả về `view?.counts ?? { visibleSprites: 0 }`.
  - `inspectSkills()`: trả về `view?.inspectSkills()`.
  - `destroy()`: gọi `view?.destroy()`, `game?.destroy(true)`, đặt về `undefined`, và `host?.replaceChildren()`.

---

## §4. Hệ tọa độ 2D→3D, `ThreeCameraRig` & `CameraProjection` (`K-R2`)

### 4.1. Quy ước hệ tọa độ 2D Simulation ↔ 3D World
Trong simulation (`src/game/dungeon/geometry.ts`), `CELL = 16` (16 sim px = 1 grid cell) và `D = 32` (32 sim px = 2 cells).

- **Tỷ lệ chuẩn:** `SCALE = 1 / CELL = 0.0625` (1 grid cell = `1.0` Three.js world unit).
- **Trục tọa độ:**
  - 2D Sim: `+x` hướng Đông (phải màn hình), `+y` hướng Nam (xuống dưới màn hình).
  - 3D Three.js (Right-Handed, `+Y` lên trời): `+X` hướng Đông, `+Z` hướng Nam, `+Y` hướng lên trên (`height`).
- **Hàm chuyển đổi thuần:**
  - `simToWorld3D(p: Point, height3D = 0): { x: number; y: number; z: number }`:
    - `x3d = p.x * SCALE` (`p.x / 16`)
    - `y3d = height3D`
    - `z3d = p.y * SCALE` (`p.y / 16`)
  - `world3DToSim(x3d: number, z3d: number): Point`:
    - `x = x3d * CELL`
    - `y = z3d * CELL`

### 4.2. Thông số `ThreeCameraRig`
- `FOV_DEG = 35` (PerspectiveCamera vertical FOV = `35°`, `near = 0.5`, `far = 350`).
- `PITCH_DEG = 50` (góc chúc xuống của trục nhìn so với mặt phẳng ngang `Y = 0`; góc giữa tia nhìn từ target lên camera và mặt đất là `50°`, đặt camera lệch về phía Nam `+Z` và lên cao `+Y`).
- **Liên kết 1-1 với `WorldCamera.center` và `WorldCamera.zoom`:**
  - `WorldCamera.update(player, aim, dt, playing)` tiếp tục giữ nguyên toàn bộ logic mượt hóa (`blend = 1 - Math.exp(-elapsed / 0.08)`), aim look-ahead (`0.75 * D`) và clamp biên (`limitX`, `limitY`).
  - Từ `(center, zoom, rect)` tại bất kỳ thời điểm nào, `ThreeCameraRig.sync(center, zoom, rect)` đặt camera xác định như sau:
    1. `aspect = rect.width / Math.max(1, rect.height)`. Nếu `perspectiveCamera.aspect !== aspect`, cập nhật `perspectiveCamera.aspect = aspect` và gọi `perspectiveCamera.updateProjectionMatrix()`.
    2. Tâm nhìn trên mặt sàn `Y = 0`:
       `targetX = center.x * SCALE`, `targetZ = center.y * SCALE`.
    3. Khoảng cách từ camera tới `target` để vùng nhìn dọc trên mặt sàn khớp với camera 2D (`Q = 0.75`):
       $$\text{desiredZUnits} = \frac{\text{rect.height}}{\text{zoom} \cdot Q \cdot \text{CELL}}$$
       $$\text{dist} = \frac{\text{desiredZUnits} \cdot \sin(\text{PITCH\_RAD})}{2 \cdot \tan(\text{FOV\_RAD} / 2)}$$
       *(Lưu lại `lastDistance = dist` để `ThreeLightingAndPost` chuẩn hóa mật độ sương mù theo khoảng cách camera trên Mobile Portrait.)*
    4. Vị trí camera:
       - `camX = targetX`
       - `camY = dist * Math.sin(PITCH_RAD)`
       - `camZ = targetZ + dist * Math.cos(PITCH_RAD)`
       - `perspectiveCamera.position.set(camX, camY, camZ)`
       - `perspectiveCamera.lookAt(targetX, 0, targetZ)`
       - `perspectiveCamera.updateMatrixWorld()`

*Kiểm chứng tỷ lệ góc nhìn:* Ở `1280×720`, `zoom = 1.875`, `desiredZUnits = 32` units (`512` sim px), `dist ≈ 38.87` units (`camY ≈ 29.78`, `camZOffset ≈ 24.99`). Ở Mobile portrait `390×844`, `zoom = 390 / 512`, bề rộng ngang tại mặt sàn là `32 * (sin(50°) / 0.75) ≈ 32.7` units — bảo toàn đồng nhất khoảng nhìn chiến thuật trên cả Mobile và Desktop.

### 4.3. Gắn `CameraProjection` vào `WorldCamera` (`src/game/dungeon/camera.ts`)
Để giữ nguyên 100% API cho `DungeonActionInput`, `DungeonActionControls` và `DungeonP3Hud` mà không sửa chữ ký gọi hàm ở bất kỳ consumer nào:

1. Khai báo `export interface CameraProjection` ngay trong `src/game/dungeon/camera.ts` (`src/render/types.ts` chỉ re-export type này):
   ```ts
   export interface CameraProjection {
     worldToScreen(world2D: Point, center: Point, zoom: number, rect: Rect): Point;
     screenToWorld(screen: Point, center: Point, zoom: number, rect: Rect): Point;
     visibleRect(center: Point, zoom: number, rect: Rect): Rect;
   }
   ```
2. Mở rộng `WorldCamera` thêm thuộc tính và setter:
   ```ts
   private projection: CameraProjection | null = null;

   setProjection(projection: CameraProjection | null) {
     this.projection = projection;
   }
   ```
2. Cập nhật 3 member của `WorldCamera`:
   - `worldToScreen(p: Point): Point`:
     - Nếu `this.projection` tồn tại → `return this.projection.worldToScreen(p, this.center, this.zoom, this.rect);`
     - Ngược lại giữ nguyên công thức orthographic hiện tại.
   - `screenToWorld(p: Point): Point`:
     - Nếu `this.projection` tồn tại → `return this.projection.screenToWorld(p, this.center, this.zoom, this.rect);`
     - Ngược lại giữ nguyên công thức orthographic hiện tại.
   - `get visibleRect(): Rect`:
     - Nếu `this.projection` tồn tại → `return this.projection.visibleRect(this.center, this.zoom, this.rect);`
     - Ngược lại giữ nguyên công thức orthographic hiện tại.

### 4.4. Công thức `screenToWorld`, `worldToScreen` & `visibleRect` trong `ThreeCameraRig`
Tất cả phép tính dùng scratch objects tái sử dụng (`_ndc`, `_vec3`, `_raycaster`, `_groundPlane = Plane((0,1,0), 0)`, `_hit`), không cấp phát trong hot path (chỉ tạo object `{ x, y }` hoặc `{ x, y, width, height }` đúng hợp đồng trả về của `Point`/`Rect`):

1. **`screenToWorld(screen, center, zoom, rect)`:**
   - Gọi `sync(center, zoom, rect)`.
   - Chuyển tọa độ screen client sang NDC:
     `ndcX = ((screen.x - rect.x) / rect.width) * 2 - 1`
     `ndcY = -((screen.y - rect.y) / rect.height) * 2 + 1`
   - `_raycaster.setFromCamera(_ndc.set(ndcX, ndcY), this.camera)`
   - Chiếu tia xuống mặt phẳng sàn `Y = 0`:
     `const hit = _raycaster.ray.intersectPlane(_groundPlane, _hit);`
   - Nếu `hit === null` (tia gần song song hoặc hướng lên trên đường chân trời — guard an toàn), lấy điểm trên hướng tia phóng xa `far = 200` chiếu xuống `Y = 0` hoặc clamp về `center` để tuyệt đối không trả `NaN`/`Infinity`.
   - Trả về `{ x: hit.x * CELL, y: hit.z * CELL }`.
2. **`worldToScreen(world2D, center, zoom, rect)`:**
   - Gọi `sync(center, zoom, rect)`.
   - `_vec3.set(world2D.x * SCALE, 0, world2D.y * SCALE).project(this.camera)`
   - Trả về:
     `{ x: rect.x + ((_vec3.x + 1) * 0.5) * rect.width, y: rect.y + ((1 - _vec3.y) * 0.5) * rect.height }`
3. **`visibleRect(center, zoom, rect)`:**
   - Hình chiếu frustum trên `Y = 0` là hình thang (cạnh xa phía Bắc rộng hơn cạnh gần phía Nam).
   - Unproject 4 góc của `rect`:
     `tl = screenToWorld({ x: rect.x, y: rect.y }, ...)`
     `tr = screenToWorld({ x: rect.x + rect.width, y: rect.y }, ...)`
     `bl = screenToWorld({ x: rect.x, y: rect.y + rect.height }, ...)`
     `br = screenToWorld({ x: rect.x + rect.width, y: rect.y + rect.height }, ...)`
   - Tính AABB bảo thủ bao trùm toàn bộ hình thang để `DungeonP2View` / `ThreeActorLayer` / `actionInput` không bao giờ cull nhầm thực thể ở 2 góc trên:
     `minX = Math.min(tl.x, tr.x, bl.x, br.x)`, `maxX = Math.max(tl.x, tr.x, bl.x, br.x)`
     `minY = Math.min(tl.y, tr.y, bl.y, br.y)`, `maxY = Math.max(tl.y, tr.y, bl.y, br.y)`
     Trả về `{ x: minX, y: minY, width: maxX - minX, height: maxY - minY }`.

### 4.5. Kiểm chứng tương thích `DungeonActionControls` & `DungeonP3Hud`
- `DungeonActionInput` (`src/game/dungeon/actionInput.ts`):
  - Con trỏ chuột `context.camera.screenToWorld(this.cursor)` raycast chính xác xuống mặt sàn `Y = 0` nơi collider & logic va chạm của simulation đang vận hành.
  - `context.camera.rect` giữ nguyên CSS pixels của `.dungeon-play`, do đó `safeDirectPoint` và joystick positioning không bị lệch.
  - Khoảng cách fallback `context.camera.rect.width / (2 * context.camera.zoom)` giữ nguyên tỷ lệ zoom nhất quán với `WorldCamera.scale`.
- `DungeonP3Hud.markWorldOverlap(camera.worldToScreen(point), margin)`:
  - `worldToScreen(point)` trả tọa độ màn hình thật sau phép chiếu Perspective của chân Player, nên các cụm nút HUD ở 4 góc vẫn tự làm mờ (`data-world-overlap`) chính xác khi Player đi sát mép màn hình trên cả Mobile và Desktop.

---

## §5. Lifecycle & Telemetry (`expeditionApp.ts` + `__DR_P6_DEBUG__`)

### 5.1. Vòng đời tích hợp trong `expeditionApp.ts`
1. **Khởi tạo Adapter (`enterNode`):**
   - `const rendererKind = resolveRendererKind();`
   - `const nextAdapter = await createDungeonRendererAdapter(rendererKind);` (kiểm tra `ticket !== generation` ngay sau `await`; nếu stale thì `nextAdapter.destroy(); return;`).
   - Lưu `adapter = nextAdapter;` và gọi `await adapter.mount({ host, playRect, world: d, sessionToken: sessionPreviewToken, bossProfile: entry.bossProfile, initialPlayer: d.layout.entry, assetUrl, signal: fetches.signal, onFrame: delta => { if (ticket === generation) tick(delta); }, onError: err => { if (ticket === generation) fail(err); } });`
   - *Lưu ý token:* `session = new WorldSession(d)` phải được tạo trước khi gọi `adapter.mount(...)` (hoặc lấy `session.token` trước khi mount) để truyền `sessionToken` nhất quán cho `DungeonEnvironment` / `ThreeDungeonEnvironment`.
   - Ngay sau khi `await adapter.mount(...)` hoàn tất (và `ticket === generation`):
     - `camera = new WorldCamera(playRect, p);`
     - `camera.setProjection(adapter.projection);`
     - Khởi tạo `map = new DungeonMinimap(...)`, `actionControls.start(...)`, `setPhase('playing')`, `session.reveal(p)`, `drawWorld()`, `map.update(session, p, angle)`.
   - Nếu `mount()` ném lỗi hoặc `signal` abort không phải do `stopWorld()`: gọi `fail(err)` nếu `ticket === generation`.
2. **Thay đổi kích thước (`layout`):**
   - Trong nhánh `overlayMode === 'combat'`:
     `camera?.resize(playRect, p);`
     `adapter?.resize(playRect);`
     `drawWorld();`
3. **Tạm dừng & Tiếp tục (`setPhase`):**
   - Khi `setPhase(next)` chạy: `adapter?.setPaused(next !== 'playing');`.
   - Khi tab ẩn (`visibilitychange` với `document.hidden`) hoặc `blur` → `requestPause('blur')` → `setPhase('paused')` → `adapter.setPaused(true)`, ngưng render scene nặng khi nền ẩn nhưng vẫn giữ context GPU nguyên vẹn.
   - Khi `resumeFromOverlay('playing')` → `setPhase('playing')` → `adapter.setPaused(false)` và reset `dropDelta = true` để frame đầu không nhảy dt lớn.
4. **Dừng trận & Dọn dẹp (`stopWorld` / `destroy`):**
   - `stopWorld()` tăng `generation++`, gọi `fetches?.abort()`, `adapter?.destroy()`, đặt `adapter = undefined`, dọn `host.replaceChildren()`, `camera = undefined`.
   - Trường hợp `stopWorld()` được gọi trong lúc `await adapter.mount(...)` đang chạy: `fetches.abort()` kích hoạt listener abort bên trong adapter để hủy mọi GPU resources đang dở dang; đồng thời guard `if (ticket !== generation)` tại `expeditionApp.ts` sẽ gọi `nextAdapter.destroy()` nếu adapter kịp resolve trước khi nhận tín hiệu abort.
5. **Callback lỗi runtime (`onError`):**
   - Nếu xảy ra lỗi runtime không thể khôi phục (ví dụ `webglcontextlost` quá hạn hoặc lỗi shader/pipeline), adapter gọi `context.onError(err)` → `expeditionApp.ts` gọi `fail(err)` → `stopWorld()` + `setPhase('error')`, hiển thị hộp thoại lỗi kèm nút `worldRetry` để user thử vào lại node.

### 5.2. Telemetry trong `__DR_P6_DEBUG__` (và `__DR_P5_DEBUG__`)
Mở rộng `readTelemetry()` và `debugHook.inspect()` trong `expeditionApp.ts` (không phá vỡ bất kỳ trường cũ nào):

- `rendererKind: RendererKind` — `'phaser'` hoặc `'three'` (lấy từ `adapter?.kind ?? resolveRendererKind()`).
- `rendererBackend: RendererBackend` — `'phaser-webgl'`, `'phaser-canvas'`, `'webgpu'`, `'webgl2'`, hoặc `'uninitialized'` (lấy từ `adapter?.backend ?? 'uninitialized'`).
- `visibleSprites: adapter?.counts().visibleSprites ?? 0` (thay thế `view?.counts.visibleSprites`).
- Trong `inspect()`: bổ sung `renderer: { kind: rendererKind, backend: rendererBackend, counts: adapter?.counts() ?? null }` và bổ sung `inspectSkills: adapter?.inspectSkills?.() ?? null`.
