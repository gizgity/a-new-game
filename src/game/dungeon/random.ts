export function hashSeed(key: string): number {
  let hash = 2166136261;
  for (const byte of new TextEncoder().encode(key)) hash = Math.imul(hash ^ byte, 16777619);
  return (hash >>> 0) || 0x9e3779b9;
}

export function streamSeed(seed: number, stream: string, attempt = 0): number {
  return hashSeed(`dr-world-v1|${seed}|${stream}|${attempt}`);
}

export class WorldRandom {
  private state: number;
  draws = 0;
  constructor(seed: number) { this.state = seed; }
  integer(min: number, max: number): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.state = x >>> 0;
    this.draws++;
    return min + Math.floor(this.state / 0x100000000 * (max - min + 1));
  }
  shuffle<T>(values: T[]): T[] {
    for (let i = values.length - 1; i > 0; i--) {
      const j = this.integer(0, i);
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
}

export async function digest(value: unknown): Promise<string> {
  const json = JSON.stringify(value, (_, obj) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
    return Object.fromEntries(Object.keys(obj).sort().map(key => [key, obj[key]]));
  });
  return hashText(json);
}

export async function hashText(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  if (!globalThis.crypto?.subtle) {
    const { portableSha256 } = await import('./sha256.js');
    return portableSha256(data);
  }
  const bytes = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function freezeTree<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeTree(child);
    Object.freeze(value);
  }
  return value;
}
