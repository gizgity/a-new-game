import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const lock = JSON.parse(readFileSync(new URL('../../planning/locks/DR-P2_COMBAT_AUDIO_DELTA_R1.json', import.meta.url)));
const source = new URL('../../planning/references/DR-P2-COMBAT-AUDIO/rev2/render.mjs', import.meta.url);
const code = readFileSync(source, 'utf8').replaceAll('\r\n', '\n');
assert.equal(createHash('sha256').update(code).digest('hex'), lock.artifacts.find(item => item.path.endsWith('/rev2/render.mjs')).sha256);

// Evaluate just the locked voice definitions, leaving the audition renders untouched.
const first = code.indexOf('const rate = ');
const last = code.indexOf('const sequences = ');
assert.ok(first >= 0 && last > first);
const definitions = code.slice(first, last).replace(/^const folder = .*;\n/m, '');
const { rate, voice } = runInNewContext(`${definitions}\n({ rate, voice })`);
const cues = 'blade cut bolt stick pulse stone ray spark blast field fieldHit ward plant turret turretHit hurt'.split(' ');
const samples = [];
const pack = {};
const pcmScale = 2;
const guardFrames = Math.round(rate * 0.004);
let cursor = 0;
let peak = 0;
for (const cue of cues) {
  pack[cue] = [];
  for (let variant = 0; variant < 3; variant++) {
    const pcm = Int16Array.from(voice(cue, variant), value => {
      assert.ok(Number.isFinite(value) && Math.abs(value) <= pcmScale, `${cue}/${variant} PCM overflow`);
      peak = Math.max(peak, Math.abs(value));
      return Math.round(value * 32767 / pcmScale);
    });
    const length = pcm.findLastIndex(value => value !== 0) + 1 + guardFrames;
    assert.ok(length > guardFrames && length <= pcm.length);
    pack[cue].push([cursor / rate, length / rate]);
    const bytes = Buffer.alloc(length * 2);
    for (let index = 0; index < length; index++) bytes.writeInt16LE(pcm[index], index * 2);
    samples.push(bytes);
    cursor += length;
  }
}
const header = Buffer.alloc(44);
header.write('RIFF');
header.writeUInt32LE(36 + cursor * 2, 4);
header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24);
header.writeUInt32LE(rate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(cursor * 2, 40);

const target = new URL('../../../../public/assets/dungeon/p2/audio/', import.meta.url);
mkdirSync(target, { recursive: true });
const wav = Buffer.concat([header, ...samples]);
writeFileSync(new URL('combat-rev2.wav', target), wav);
writeFileSync(new URL('combat-rev2.json', target), `${JSON.stringify(pack, null, 2)}\n`);
console.log(JSON.stringify({ cues: cues.length, variants: samples.length, frames: cursor, rate, peak, pcmScale,
  bytes: wav.length, wavSha256: createHash('sha256').update(wav).digest('hex') }));
