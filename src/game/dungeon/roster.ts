import { WorldRandom, streamSeed } from './random.js';

export interface MapIdentity {
  readonly worldSpecVersion: 1;
  readonly generatorVersion: 2 | 3;
  readonly mapSeed: number;
  readonly nodeId: string;
  readonly depth: number;
  readonly ascension: number;
  readonly modifierSnapshotId: string;
}

export interface Modifier {
  readonly id: string;
  readonly depth: number;
  readonly numerator: number;
  readonly denominator: number;
}

export type Rarity = 'white' | 'blue' | 'amber';
export type Role = 'grunt' | 'archer' | 'volatile' | 'bulwark';
export interface Member {
  memberId: string; leader: boolean; role: Role; rarity: Rarity;
  radius: number; killWeight: number; eliteUnits: number;
}
export interface Pack {
  packId: string; rarity: Rarity; baseEscorts: number; blueEscortPack: boolean;
  members: Member[]; killWeight: number; eliteUnits: number;
}

const integerIn = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
export function validIdentity(id: MapIdentity): boolean {
  return !!id && id.worldSpecVersion === 1 && (id.generatorVersion === 2 || id.generatorVersion === 3) &&
    integerIn(id.mapSeed, 1, 0xffffffff) && integerIn(id.depth, 1, 9) && integerIn(id.ascension, 0, 4) &&
    typeof id.nodeId === 'string' && !!id.nodeId.trim() &&
    typeof id.modifierSnapshotId === 'string' && !!id.modifierSnapshotId.trim();
}

// R05 roll ranges at the depth received, before the cumulative cap.
const ranges: Record<string, [number, number]> = {
  B01: [5, 15], B02: [4, 10], B03: [4, 10], B04: [3, 8], B05: [5, 12], B06: [3, 7],
  B07: [4, 10], B08: [8, 16], B09: [1, 1], B10: [6, 15], D01: [8, 18], D02: [5, 12],
  D03: [4, 10], D04: [1, 1], D05: [4, 10], D06: [6, 15], D07: [3, 6], D08: [1, 3],
  D09: [5, 12], D10: [6, 14], D11: [4, 10], D12: [5, 12],
};
export function validModifiers(depth: number, mods: readonly Modifier[]): boolean {
  if (!Array.isArray(mods)) return false;
  const seen = new Set<string>();
  for (const mod of mods) {
    if (!mod || typeof mod.id !== 'string' || !Object.hasOwn(ranges, mod.id) || !integerIn(mod.depth, 1, depth) ||
      !Number.isSafeInteger(mod.numerator) || !Number.isSafeInteger(mod.denominator) || mod.denominator <= 0) return false;
    const key = mod.depth + '/' + mod.id;
    if (seen.has(key)) return false;
    seen.add(key);
    if ((mod.id === 'D07' || mod.id === 'D04') && mod.depth < 3 ||
      (mod.id === 'D08' || mod.id === 'B09') && mod.depth < 5) return false;
    const scale = mod.id === 'B09' || mod.id === 'D04' ? 100 : mod.depth <= 2 ? 35 :
      mod.depth <= 4 ? 55 : mod.depth <= 6 ? 80 : 100;
    const [low, high] = ranges[mod.id];
    const value = BigInt(mod.numerator) * 100n;
    const factor = BigInt(mod.denominator) * BigInt(scale);
    if (value < BigInt(low) * factor || value > BigInt(high) * factor) return false;
  }
  return true;
}

export function normalizedModifiers(mods: readonly Modifier[]): Modifier[] {
  return mods.map(({ id, depth, numerator, denominator }) => {
    let a = BigInt(numerator), b = BigInt(denominator);
    while (b) [a, b] = [b, a % b];
    return { id, depth, numerator: Number(BigInt(numerator) / a), denominator: Number(BigInt(denominator) / a) };
  }).sort((a, b) => a.depth - b.depth || (a.id < b.id ? -1 : 1));
}

export function packCount(id: MapIdentity): number {
  const rng = new WorldRandom(streamSeed(id.mapSeed, 'anchors'));
  return id.depth <= 3 ? rng.integer(45, 55) : id.depth <= 6 ? rng.integer(50, 60) : rng.integer(55, 70);
}

export function rollRoster(id: MapIdentity, mods: readonly Modifier[], count: number) {
  // Common denominator also represents the half percentage point per Ascension exactly.
  const relevant = mods.filter(m => ['D06', 'D07', 'D08'].includes(m.id));
  const unit = relevant.reduce((d, m) => d * BigInt(m.denominator), 2n);
  function bonus(code: string, cap: number) {
    const total = relevant.filter(m => m.id === code).reduce((t, m) =>
      t + BigInt(m.numerator) * (unit / BigInt(m.denominator)), 0n);
    return total < BigInt(cap) * unit ? total : BigInt(cap) * unit;
  }
  const blue = BigInt((id.depth <= 3 ? 10 : id.depth <= 6 ? 14 : 18) + 2 * id.ascension) * unit + bonus('D07', 15);
  const amber = BigInt(id.depth <= 3 ? 3 : id.depth <= 6 ? 4 : 5) * unit + BigInt(id.ascension) * unit / 2n + bonus('D08', 6);
  const whole = 100n * unit;
  const rates = [whole - blue - amber, blue, amber];
  const quotas = rates.map(rate => BigInt(count) * rate);
  const counts = quotas.map(q => Number(q / whole));
  const order = [2, 1, 0].sort((a, b) => {
    const delta = quotas[b] % whole - quotas[a] % whole;
    return delta > 0n ? 1 : delta < 0n ? -1 : b - a;
  });
  const missing = count - counts.reduce((a, b) => a + b, 0);
  for (const i of order.slice(0, missing)) counts[i]++;
  const rng = new WorldRandom(streamSeed(id.mapSeed, 'encounters'));
  const ids = Array.from({ length: count }, (_, i) => 'p' + String(i).padStart(3, '0'));
  const shuffled = rng.shuffle([...ids]);
  const blueIds = new Set(shuffled.slice(counts[0], counts[0] + counts[1]));
  const amberIds = shuffled.slice(counts[0] + counts[1]).sort();
  const blueEscorts = new Set(rng.shuffle([...amberIds]).slice(0, id.depth < 3 ? 0 : Math.floor((12 * counts[2] + 50) / 100)));
  const amberSet = new Set(amberIds);
  const escortFactor = whole + bonus('D06', 35);
  const packs = ids.map(packId => {
    const rarity: Rarity = amberSet.has(packId) ? 'amber' : blueIds.has(packId) ? 'blue' : 'white';
    const baseEscorts = rng.integer(8, 18);
    const e = Number(BigInt(baseEscorts) * escortFactor / whole);
    const leaderRole = (['grunt', 'archer', 'bulwark'] as const)[rng.integer(0, 2)];
    const a = rng.integer(0, Math.floor(e / 4));
    const v = rng.integer(0, Math.floor(3 * e / 20));
    const b = rng.integer(0, Math.floor(e / 10));
    const roles: Role[] = [...Array(e - a - v - b).fill('grunt'), ...Array(a).fill('archer'),
    ...Array(v).fill('volatile'), ...Array(b).fill('bulwark')];
    const blueEscortPack = blueEscorts.has(packId);
    const members = [leaderRole, ...rng.shuffle(roles)].map((role, i): Member => {
      const leader = i === 0;
      const color = leader ? rarity : blueEscortPack ? 'blue' : 'white';
      return {
        memberId: packId + '/m' + String(i).padStart(3, '0'), leader, role, rarity: color,
        radius: leader ? { white: 20, blue: 22, amber: 26 }[color] : role === 'bulwark' ? 22 : 14,
        killWeight: { white: 1, blue: 3, amber: 8 }[color], eliteUnits: color === 'amber' ? 30 : color === 'blue' ? (leader ? 10 : 1) : 0
      };
    });
    return {
      packId, rarity, baseEscorts, blueEscortPack, members,
      killWeight: members.reduce((s, m) => s + m.killWeight, 0), eliteUnits: members.reduce((s, m) => s + m.eliteUnits, 0)
    };
  });
  return { packs, encounterDrawCount: rng.draws, counts };
}
