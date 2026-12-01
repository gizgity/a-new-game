import * as THREE from 'three';
import type { BossSnapshot } from '../../game/dungeon/bossProfile';

export interface BinderModelState {
  readonly x: number;
  readonly z: number;
  readonly alpha: number;
  readonly isHit: boolean;
  readonly dead: boolean;
  readonly deathProgress: number;
  readonly tick: number;
  readonly dtSec: number;
}

type BinderPose = 'idle' | 'rise' | 'slam' | 'open' | 'open_active' | 'stuck' | 'death';

// Deterministic hash for crisp procedural pixel-art stone textures (zero external assets).
function hash2(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function makePixelStoneTextures(
  size: number,
  baseRgb: readonly [number, number, number],
  seed: number,
  contrast: number,
  crackFreq: number,
): { map: THREE.DataTexture; normalMap: THREE.DataTexture } {
  const rgba = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // 2x2 pixel-art texel clustering for crisp HD-2D look
      const bx = x >> 1;
      const by = y >> 1;
      const n1 = hash2(bx, by, seed);
      const n2 = hash2(bx >> 1, by >> 1, seed + 17);
      // Subtle horizontal masonry strata + stone pitting
      const strata = Math.sin((by * 0.45 + n2 * 1.6) * Math.PI) * 0.08;
      const crack = hash2(bx, by, seed + 91) < crackFreq ? -0.26 : 0;
      const edgeBevel =
        x < 2 || y < 2 ? 0.14 : x >= size - 2 || y >= size - 2 ? -0.18 : 0;
      const v = (n1 * 0.55 + n2 * 0.45 - 0.5) * contrast + strata + crack + edgeBevel;

      const idx = (y * size + x) * 4;
      rgba[idx] = Math.max(0, Math.min(255, Math.round(baseRgb[0] * (1 + v))));
      rgba[idx + 1] = Math.max(0, Math.min(255, Math.round(baseRgb[1] * (1 + v))));
      rgba[idx + 2] = Math.max(0, Math.min(255, Math.round(baseRgb[2] * (1 + v))));
      rgba[idx + 3] = 255;
      height[y * size + x] = 0.5 + v * 0.9;
    }
  }

  const norm = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const gx = (height[y * size + xp] - height[y * size + xm]) * 2.4;
      const gy = (height[yp * size + x] - height[ym * size + x]) * 2.4;
      const inv = 1 / Math.hypot(gx, gy, 1);
      const idx = (y * size + x) * 4;
      norm[idx] = Math.max(0, Math.min(255, Math.round((-gx * inv * 0.5 + 0.5) * 255)));
      norm[idx + 1] = Math.max(0, Math.min(255, Math.round((gy * inv * 0.5 + 0.5) * 255)));
      norm[idx + 2] = Math.max(0, Math.min(255, Math.round((inv * 0.5 + 0.5) * 255)));
      norm[idx + 3] = 255;
    }
  }

  const map = new THREE.DataTexture(rgba, size, size, THREE.RGBAFormat);
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.NearestFilter;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = false;
  map.needsUpdate = true;

  const normalMap = new THREE.DataTexture(norm, size, size, THREE.RGBAFormat);
  normalMap.magFilter = THREE.NearestFilter;
  normalMap.minFilter = THREE.NearestFilter;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.generateMipmaps = false;
  normalMap.needsUpdate = true;

  return { map, normalMap };
}

function makeExtrudedSlab(
  pts: ReadonlyArray<readonly [number, number]>,
  depth: number,
  bevelSize = 0.055,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

function addSealGlyph(
  parent: THREE.Object3D,
  boxGeo: THREE.BoxGeometry,
  matGlyph: THREE.Material,
  matCrimson: THREE.Material,
  pos: readonly [number, number, number],
  rotY: number,
  scale: number,
): void {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const bars: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    [0, 0.14, 0, 0.30, 0.036, 0.035],
    [0, -0.14, 0, 0.30, 0.036, 0.035],
    [-0.14, 0, 0, 0.036, 0.30, 0.035],
    [0.14, 0, 0, 0.036, 0.30, 0.035],
    [0, 0, 0, 0.28, 0.030, 0.035],
    [0, 0, 0, 0.030, 0.28, 0.035],
  ];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const m = new THREE.Mesh(boxGeo, matGlyph);
    m.position.set(b[0], b[1], b[2]);
    m.scale.set(b[3], b[4], b[5]);
    g.add(m);
  }
  const dia = new THREE.Mesh(boxGeo, matCrimson);
  dia.position.set(0, -0.26, 0.004);
  dia.rotation.z = Math.PI * 0.25;
  dia.scale.set(0.085, 0.085, 0.04);
  g.add(dia);

  parent.add(g);
}

function classifyBinderPose(boss: BossSnapshot, tick: number, dead: boolean): BinderPose {
  if (dead) return 'death';
  const view = boss.binder;
  if (!view) return 'idle';
  if (view.stuck && tick < view.stuck.until) return 'stuck';
  const attack = view.attack;
  const phase = view.phase;
  if (attack && (phase === 'windup' || phase === 'active')) {
    if (attack.pattern === 'descend') {
      return phase === 'active' ? 'slam' : 'rise';
    }
    if (attack.pattern === 'ring' || attack.pattern === 'cross' || attack.pattern === 'burst') {
      const striking = attack.strikes.some(s => tick >= s.from && tick < s.until);
      return striking ? 'open_active' : 'open';
    }
  }
  return 'idle';
}

/**
 * True 3D Pixel-Art Seal Binder (H-P4 rev3):
 * Faithful to approved concept (DR-P4-CONCEPT-02) with crisp NearestFilter pixel-stone PBR textures,
 * real 3D shadows & lighting, and smooth 60fps articulated slab/crystal animation.
 */
export class ThreeBinderModel {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly coreGroup = new THREE.Group();
  private readonly crystalMesh: THREE.Mesh;
  private readonly frontPivot = new THREE.Group();
  private readonly leftPivot = new THREE.Group();
  private readonly rightPivot = new THREE.Group();
  private readonly rearCap = new THREE.Group();

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly materials: THREE.MeshStandardMaterial[] = [];
  private readonly stoneMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly matCrystal: THREE.MeshStandardMaterial;
  private readonly matCrimson: THREE.MeshStandardMaterial;

  // Smoothed 60fps animation state (zero allocations per frame)
  private clock = 0;
  private wingOpen = 0;
  private frontDrop = 0;
  private liftY = 0;
  private tiltX = 0;
  private tiltZ = 0;
  private coreEnergy = 1.1;
  private crystalScale = 1;
  private scatter = 0;
  private lastAlpha = 1;
  private lastHit = false;
  private disposed = false;

  constructor(parent: THREE.Object3D) {
    // 1. Crisp procedural pixel-art stone textures (NearestFilter, HD-2D matched)
    const sandTex = makePixelStoneTextures(64, [224, 206, 173], 101, 0.24, 0.045);
    const obsTex = makePixelStoneTextures(64, [38, 34, 52], 202, 0.30, 0.06);
    const bronzeTex = makePixelStoneTextures(32, [160, 128, 86], 303, 0.22, 0.03);
    this.textures.push(
      sandTex.map,
      sandTex.normalMap,
      obsTex.map,
      obsTex.normalMap,
      bronzeTex.map,
      bronzeTex.normalMap,
    );

    const matSandstone = new THREE.MeshStandardMaterial({
      map: sandTex.map,
      normalMap: sandTex.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.64,
      metalness: 0.08,
    });
    const matObsidian = new THREE.MeshStandardMaterial({
      map: obsTex.map,
      normalMap: obsTex.normalMap,
      normalScale: new THREE.Vector2(1.5, 1.5),
      roughness: 0.56,
      metalness: 0.22,
    });
    const matBronze = new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      normalMap: bronzeTex.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.42,
      metalness: 0.52,
    });
    const matWell = new THREE.MeshStandardMaterial({
      color: 0x07050c,
      roughness: 0.9,
      metalness: 0.05,
    });
    const matGlyph = new THREE.MeshStandardMaterial({
      color: 0x3b2820,
      roughness: 0.85,
      metalness: 0.05,
    });
    this.matCrimson = new THREE.MeshStandardMaterial({
      color: 0xd92a1e,
      emissive: 0xe6321c,
      emissiveIntensity: 0.65,
      roughness: 0.35,
      metalness: 0.15,
    });
    this.matCrystal = new THREE.MeshStandardMaterial({
      color: 0xff6b26,
      emissive: 0xff4514,
      emissiveIntensity: 1.4,
      roughness: 0.18,
      metalness: 0.15,
      flatShading: true,
    });

    this.stoneMaterials.push(matSandstone, matObsidian, matBronze, matGlyph);
    this.materials.push(
      matSandstone,
      matObsidian,
      matBronze,
      matWell,
      matGlyph,
      this.matCrimson,
      this.matCrystal,
    );

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    this.geometries.push(boxGeo);

    // 2. Central Core Assembly (Y-up in Three.js; faces +Z toward camera)
    const shaftGeo = makeExtrudedSlab(
      [
        [0, 0.62],
        [0.62, 0],
        [0, -0.62],
        [-0.62, 0],
      ],
      1.55,
      0.055,
    );
    shaftGeo.rotateX(Math.PI * 0.5);
    this.geometries.push(shaftGeo);
    const shaft = new THREE.Mesh(shaftGeo, matObsidian);
    shaft.position.set(0, 0.12, 0);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    this.coreGroup.add(shaft);

    // Recessed diamond-square socket well rim (4 beveled bronze walls)
    const rimRadius = 0.44;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5 + Math.PI * 0.25;
      const wall = new THREE.Mesh(boxGeo, matBronze);
      wall.scale.set(0.58, 0.26, 0.14);
      wall.position.set(Math.cos(a) * rimRadius * 0.72, 0.96, Math.sin(a) * rimRadius * 0.72);
      wall.rotation.y = -a + Math.PI * 0.5;
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.coreGroup.add(wall);
    }

    // Dark interior well pit
    const wellGeo = makeExtrudedSlab(
      [
        [0, 0.42],
        [0.42, 0],
        [0, -0.42],
        [-0.42, 0],
      ],
      0.16,
      0,
    );
    wellGeo.rotateX(Math.PI * 0.5);
    this.geometries.push(wellGeo);
    const well = new THREE.Mesh(wellGeo, matWell);
    well.position.set(0, 0.92, 0);
    this.coreGroup.add(well);

    // Floating faceted amber-crimson octahedron crystal
    const crystalGeo = new THREE.OctahedronGeometry(0.27, 0);
    crystalGeo.scale(0.88, 1.32, 0.88);
    this.geometries.push(crystalGeo);
    this.crystalMesh = new THREE.Mesh(crystalGeo, this.matCrystal);
    this.crystalMesh.position.set(0, 1.18, 0);
    this.crystalMesh.castShadow = true;
    this.coreGroup.add(this.crystalMesh);

    // Tapered chiseled obsidian bottom pendulum spire
    const spireGeo = new THREE.ConeGeometry(0.52, 1.32, 4);
    spireGeo.rotateX(Math.PI);
    spireGeo.rotateY(Math.PI * 0.25);
    this.geometries.push(spireGeo);
    const spire = new THREE.Mesh(spireGeo, matObsidian);
    spire.position.set(0, -1.24, 0);
    spire.castShadow = true;
    spire.receiveShadow = true;
    this.coreGroup.add(spire);

    // Bronze-gold trim ridges along the lower pendulum spire
    for (const sx of [-1, 1]) {
      const trim = new THREE.Mesh(boxGeo, matBronze);
      trim.scale.set(0.055, 0.78, 0.055);
      trim.position.set(sx * 0.16, -1.22, 0.16);
      trim.rotation.set(-0.22, 0, sx * 0.22);
      trim.castShadow = true;
      this.coreGroup.add(trim);
    }

    this.body.add(this.coreGroup);

    // 3. Front Carved Sandstone Pillar (faces +Z toward camera)
    const frontPoly: ReadonlyArray<readonly [number, number]> = [
      [0.0, 0.96],
      [0.37, 0.72],
      [0.39, -0.52],
      [0.21, -0.96],
      [0.0, -1.24],
      [-0.21, -0.96],
      [-0.39, -0.52],
      [-0.37, 0.72],
    ];
    const frontSlabGeo = makeExtrudedSlab(frontPoly, 0.28, 0.048);
    const frontHuskGeo = makeExtrudedSlab(
      frontPoly.map(([x, y]) => [x * 1.07, y * 1.03] as const),
      0.26,
      0.04,
    );
    this.geometries.push(frontSlabGeo, frontHuskGeo);

    const frontSlab = new THREE.Mesh(frontSlabGeo, matSandstone);
    frontSlab.position.set(0, -0.04, 0.18);
    frontSlab.castShadow = true;
    frontSlab.receiveShadow = true;
    this.frontPivot.add(frontSlab);

    const frontHusk = new THREE.Mesh(frontHuskGeo, matObsidian);
    frontHusk.position.set(0, -0.10, -0.02);
    frontHusk.castShadow = true;
    frontHusk.receiveShadow = true;
    this.frontPivot.add(frontHusk);

    const frontStripe = new THREE.Mesh(boxGeo, this.matCrimson);
    frontStripe.scale.set(0.09, 0.74, 0.06);
    frontStripe.position.set(0, 0.34, 0.35);
    this.frontPivot.add(frontStripe);

    addSealGlyph(this.frontPivot, boxGeo, matGlyph, this.matCrimson, [0, -0.34, 0.355], 0, 0.84);
    this.frontPivot.position.set(0, 0, 0.56);
    this.body.add(this.frontPivot);

    // 4. Left & Right Hinged Wing Sandstone Slabs
    const buildWing = (pivot: THREE.Group, side: -1 | 1, hasShoulderStripe: boolean) => {
      const poly: ReadonlyArray<readonly [number, number]> = [
        [0.0, 1.05],
        [0.42 * side, 0.88],
        [0.46 * side, -0.45],
        [0.24 * side, -0.96],
        [0.0, -1.16],
        [-0.24 * side, -0.82],
        [-0.34 * side, 0.45],
      ];
      // Ensure consistent winding for ExtrudeGeometry
      const ordered = side < 0 ? [...poly].reverse() : poly;
      const slabGeo = makeExtrudedSlab(ordered, 0.30, 0.048);
      const huskGeo = makeExtrudedSlab(
        ordered.map(([x, y]) => [x * 1.07, y * 1.04] as const),
        0.28,
        0.04,
      );
      this.geometries.push(slabGeo, huskGeo);

      const wingHolder = new THREE.Group();
      wingHolder.rotation.y = side * -0.52;

      const slab = new THREE.Mesh(slabGeo, matSandstone);
      slab.position.set(side * 0.24, -0.02, 0.06);
      slab.castShadow = true;
      slab.receiveShadow = true;
      wingHolder.add(slab);

      const husk = new THREE.Mesh(huskGeo, matObsidian);
      husk.position.set(side * 0.12, -0.10, -0.12);
      husk.castShadow = true;
      husk.receiveShadow = true;
      wingHolder.add(husk);

      if (hasShoulderStripe) {
        const stripe = new THREE.Mesh(boxGeo, this.matCrimson);
        stripe.scale.set(0.46, 0.10, 0.08);
        stripe.position.set(side * 0.26, 0.54, 0.24);
        stripe.rotation.z = -0.18;
        wingHolder.add(stripe);
      }

      addSealGlyph(
        wingHolder,
        boxGeo,
        matGlyph,
        this.matCrimson,
        [side * 0.26, -0.16, 0.245],
        0,
        0.68,
      );

      pivot.add(wingHolder);
      pivot.position.set(side * 0.54, 0.10, -0.04);
      this.body.add(pivot);
    };

    buildWing(this.leftPivot, -1, false);
    buildWing(this.rightPivot, 1, true);

    // 5. Rear Sculpted Crown Cap (behind socket well, -Z)
    const rearPoly: ReadonlyArray<readonly [number, number]> = [
      [0.0, 0.65],
      [0.54, 0.32],
      [0.46, -0.25],
      [0.0, -0.45],
      [-0.46, -0.25],
      [-0.54, 0.32],
    ];
    const rearSlabGeo = makeExtrudedSlab(rearPoly, 0.42, 0.05);
    rearSlabGeo.rotateX(Math.PI * 0.5);
    const rearHuskGeo = makeExtrudedSlab(
      rearPoly.map(([x, y]) => [x * 1.08, y * 1.08] as const),
      0.44,
      0.04,
    );
    rearHuskGeo.rotateX(Math.PI * 0.5);
    this.geometries.push(rearSlabGeo, rearHuskGeo);

    const rearSlab = new THREE.Mesh(rearSlabGeo, matSandstone);
    rearSlab.castShadow = true;
    rearSlab.receiveShadow = true;
    this.rearCap.add(rearSlab);

    const rearHusk = new THREE.Mesh(rearHuskGeo, matObsidian);
    rearHusk.position.set(0, -0.26, -0.04);
    rearHusk.castShadow = true;
    rearHusk.receiveShadow = true;
    this.rearCap.add(rearHusk);

    this.rearCap.position.set(0, 0.92, -0.56);
    this.rearCap.rotation.x = 0.24;
    this.body.add(this.rearCap);

    // Scale to match Seal Binder world presence (~6.6 units tall hovering over ground)
    this.body.scale.setScalar(2.05);
    this.body.position.set(0, 4.15, 0);
    this.root.add(this.body);
    this.root.visible = false;
    parent.add(this.root);
  }

  hide(): void {
    this.root.visible = false;
  }

  update(boss: BossSnapshot, state: BinderModelState): void {
    if (this.disposed) return;

    const { x, z, alpha, isHit, dead, deathProgress, tick, dtSec } = state;
    if (alpha <= 0.02) {
      this.root.visible = false;
      return;
    }

    this.root.visible = true;
    this.clock += dtSec;

    const pose = classifyBinderPose(boss, tick, dead);

    // Target pose parameters (smoothly interpolated at 60/120/144Hz)
    let targetWing = 0;
    let targetFrontDrop = 0;
    let targetLift = 0;
    let targetTiltX = 0;
    let targetTiltZ = 0;
    let targetEnergy = 1.35;
    let targetCrystalScale = 1.0;
    let targetScatter = 0;
    let speed = 11;

    switch (pose) {
      case 'idle':
        targetWing = 0.04 + 0.04 * Math.sin(this.clock * 2.4);
        targetLift = 0.24 * Math.sin(this.clock * 2.4);
        targetTiltZ = 0.035 * Math.sin(this.clock * 1.4);
        targetEnergy = 1.35 + 0.25 * Math.sin(this.clock * 3.6);
        break;
      case 'rise':
        targetWing = -0.06;
        targetLift = 2.05;
        targetTiltX = -0.14;
        targetEnergy = 2.1;
        targetCrystalScale = 1.15;
        speed = 9;
        break;
      case 'slam':
        targetWing = 0.0;
        targetLift = -0.78;
        targetTiltX = 0.22;
        targetTiltZ = -0.16;
        targetEnergy = 2.4;
        targetCrystalScale = 1.25;
        speed = 24;
        break;
      case 'open':
        targetWing = 0.96;
        targetFrontDrop = 1.0;
        targetLift = 0.35 + 0.16 * Math.sin(this.clock * 3.2);
        targetEnergy = 2.3;
        targetCrystalScale = 1.35;
        speed = 12;
        break;
      case 'open_active':
        targetWing = 1.08;
        targetFrontDrop = 1.0;
        targetLift = 0.48 + 0.12 * Math.sin(this.clock * 14);
        targetEnergy = 3.6;
        targetCrystalScale = 1.55;
        speed = 18;
        break;
      case 'stuck':
        targetWing = 0.20 + 0.03 * Math.sin(this.clock * 18);
        targetLift = -1.10;
        targetTiltX = 0.28;
        targetTiltZ = 0.24;
        targetEnergy = 0.65;
        targetCrystalScale = 0.85;
        speed = 14;
        break;
      case 'death':
        targetWing = 0.35 + deathProgress * 0.95;
        targetLift = -0.95 * deathProgress;
        targetTiltX = 0.16 * deathProgress;
        targetTiltZ = -0.18 * deathProgress;
        targetEnergy = Math.max(0.05, 1.2 * (1 - deathProgress));
        targetCrystalScale = Math.max(0.1, 1 - deathProgress * 0.9);
        targetScatter = deathProgress;
        speed = 10;
        break;
    }

    const k = 1 - Math.exp(-speed * Math.max(0.001, dtSec));
    this.wingOpen += (targetWing - this.wingOpen) * k;
    this.frontDrop += (targetFrontDrop - this.frontDrop) * k;
    this.liftY += (targetLift - this.liftY) * k;
    this.tiltX += (targetTiltX - this.tiltX) * k;
    this.tiltZ += (targetTiltZ - this.tiltZ) * k;
    this.coreEnergy += (targetEnergy - this.coreEnergy) * k;
    this.crystalScale += (targetCrystalScale - this.crystalScale) * k;
    this.scatter += (targetScatter - this.scatter) * k;

    // Subtle hit recoil tremble without ever freezing floating animation
    const hitShakeX = isHit ? Math.sin(this.clock * 72) * 0.14 : 0;
    const hitShakeZ = isHit ? Math.cos(this.clock * 64) * 0.10 : 0;

    this.root.position.set(x + hitShakeX, 0, z + hitShakeZ);
    this.body.position.set(0, 4.15 + this.liftY, 0);
    this.body.rotation.set(this.tiltX, Math.sin(this.clock * 0.9) * 0.08, this.tiltZ);

    // Wing articulation: hinge outward 86 deg like massive carved stone doors
    const w = this.wingOpen;
    const sc = this.scatter;
    this.leftPivot.position.set(-0.54 - 0.56 * w - 0.85 * sc, 0.10 + 0.14 * w - 0.55 * sc, -0.04 + 0.16 * w);
    this.leftPivot.rotation.set(0.32 * sc, -0.22 * w, 1.48 * w + 0.45 * sc);

    this.rightPivot.position.set(0.54 + 0.56 * w + 0.85 * sc, 0.10 + 0.14 * w - 0.55 * sc, -0.04 + 0.16 * w);
    this.rightPivot.rotation.set(0.32 * sc, 0.22 * w, -1.48 * w - 0.45 * sc);

    // Front pillar tucks away cleanly when open, or shatters forward on death
    const fd = this.frontDrop;
    this.frontPivot.visible = fd < 0.92;
    this.frontPivot.position.set(0, -0.65 * fd - 0.72 * sc, 0.56 - 0.25 * fd + 0.85 * sc);
    this.frontPivot.rotation.set(0.65 * fd + 0.85 * sc, 0, 0);
    this.frontPivot.scale.setScalar(Math.max(0.01, 1 - fd * 0.85));

    // Rear cap pulls back slightly when wings open
    this.rearCap.position.set(0, 0.92 - 0.10 * w - 0.4 * sc, -0.56 - 0.20 * w - 0.55 * sc);
    this.rearCap.rotation.set(0.24 - 0.35 * sc, 0, 0);

    // Floating faceted crystal continuous spin & pulse
    const spinRate = pose === 'open_active' ? 4.8 : pose === 'rise' ? 3.4 : 1.45;
    this.crystalMesh.rotation.y += dtSec * spinRate;
    this.crystalMesh.rotation.x = Math.sin(this.clock * 2.1) * 0.16;
    this.crystalMesh.position.y = 1.18 + Math.sin(this.clock * 3.8) * 0.10 + w * 0.18;
    this.crystalMesh.scale.setScalar(this.crystalScale);
    this.matCrystal.emissiveIntensity = this.coreEnergy;
    this.matCrimson.emissiveIntensity = 0.65 + (this.coreEnergy - 1.2) * 0.35;

    // Occlusion fade & hit-flash updates (dirty-checked)
    const quantAlpha = Math.round(alpha * 20) / 20;
    if (quantAlpha !== this.lastAlpha) {
      this.lastAlpha = quantAlpha;
      const transparent = quantAlpha < 0.99;
      for (let i = 0; i < this.materials.length; i++) {
        const m = this.materials[i];
        m.transparent = transparent;
        m.opacity = quantAlpha;
        m.depthWrite = !transparent;
      }
    }

    if (isHit !== this.lastHit) {
      this.lastHit = isHit;
      for (let i = 0; i < this.stoneMaterials.length; i++) {
        const m = this.stoneMaterials[i];
        if (isHit) {
          m.emissive.setHex(0xff5544);
          m.emissiveIntensity = 0.85;
        } else {
          m.emissive.setHex(0x000000);
          m.emissiveIntensity = 0;
        }
      }
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.root.parent?.remove(this.root);
    for (let i = 0; i < this.geometries.length; i++) this.geometries[i].dispose();
    for (let i = 0; i < this.materials.length; i++) this.materials[i].dispose();
    for (let i = 0; i < this.textures.length; i++) this.textures[i].dispose();
  }
}
