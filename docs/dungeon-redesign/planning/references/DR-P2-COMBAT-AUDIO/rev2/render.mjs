import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';

const rate = 44100;
const tau = 2 * Math.PI;
const folder = new URL('./', import.meta.url);
const tracks = [];

// A damped two-pole resonator. White noise makes air and grit; a voiced source makes breath.
function band(input, frequency, width) {
  const radius = Math.exp(-Math.PI * width / rate);
  const coeff = 2 * radius * Math.cos(tau * frequency / rate);
  let y1 = 0, y2 = 0;
  return input.map(x => {
    const y = x + coeff * y1 - radius * radius * y2;
    y2 = y1; y1 = y;
    return y * (1 - radius) * 2 * Math.sin(tau * frequency / rate);
  });
}

function voice(id, variant = 0) {
  const pcm = new Float64Array(rate);
  let seed = 4127 + variant * 89;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pitch = [1, .962, 1.045][variant % 3];
  function layer(at, duration, gain, sample) {
    const start = Math.round(at * rate);
    const n = Math.floor(duration * rate);
    for (let i = 0; i < n && start + i < pcm.length; i++) {
      const edge = Math.min(1, i / 35, (n - 1 - i) / 100);
      pcm[start + i] += gain * edge * sample(i / rate, i / n, i);
    }
  }
  function tone(at, duration, gain, f0, f1, decay = 4) {
    const k = Math.log(f1 / f0);
    layer(at, duration, gain, (t,u) => {
      const cycles = Math.abs(k) < .00001 ? f0*t : f0 * duration * Math.expm1(k*u) / k;
      return Math.sin(tau * cycles * pitch) * Math.exp(-decay*u);
    });
  }
  function air(at, duration, gain, from, to, shape = 'decay', flutter = 0) {
    let low = 0, high = 0;
    layer(at, duration, gain, (t,u) => {
      const hz = from * (to/from) ** u;
      const noise = random()*2-1;
      low += (1-Math.exp(-tau*hz/rate))*(noise-low);
      high += (1-Math.exp(-tau*hz*.26/rate))*(low-high);
      const envelope = shape === 'swell' ? Math.sin(Math.PI*u)**1.3 : Math.exp(-5*u);
      return (low-high)*envelope*(flutter ? .56+.44*Math.cos(tau*flutter*t) : 1);
    });
  }
  function ring(at, duration, gain, base, ratios) {
    ratios.forEach((r,i) => tone(at,duration/(1+i*.16),gain/(1+i*.9),base*r,base*r*.996,4+i*.3));
  }
  switch (id) {
    case 'blade':
      air(0,.175,1.25,860,6100,'swell'); air(.094,.12,.62,4400,1100,'swell');
      tone(.092,.09,.09,1450,570); break;
    case 'cut':
      air(0,.052,1.1,4600,1600); tone(.004,.105,.37,205,79);
      ring(.011,.085,.095,680,[1,1.63,2.48]); break;
    case 'bolt':
      ring(0,.15,.26,355,[1,2.03,3.02,5.11]); air(0,.024,.92,5500,2300);
      tone(.014,.125,.13,1350,430,3); break;
    case 'stick':
      tone(0,.072,.32,520,160); air(0,.036,.85,3200,750);
      ring(.025,.068,.10,244,[1,2.72]); break;
    case 'pulse':
      for (const [at, f, gain] of [[0,135,.5],[.072,212,.34],[.16,330,.19]]) {
        tone(at,.16,gain,f*1.5,f*.63); air(at,.077,.7,1000,480);
      } break;
    case 'stone': ring(0,.14,.25,265,[1,1.58,2.41]); air(.012,.09,.74,1900,630); break;
    case 'ray':
      layer(0,.34,.23,(t,u) => Math.sin(tau*276*pitch*t+3.7*Math.sin(tau*91*t))*
        (.68+.32*Math.sin(tau*33*t))*Math.sin(Math.PI*u)**.62);
      air(.012,.27,.28,3000,1700,'swell',38); break;
    case 'spark':
      for (const at of [0,.021,.059]) { air(at,.021,1.3,4700,2500); tone(at,.026,.10,1900,530); } break;
    case 'blast':
      air(0,.15,1.22,2700,540); tone(.004,.38,.58,162,43,3.7);
      air(.014,.48,1.35,1230,180,'swell',9);
      for(let i=0;i<9;i++) air(.065+i*.031+random()*.018,.029,.49*(1-i/12),2800,960);
      break;
    case 'field':
      air(0,.81,2.35,500,2300,'swell',4.1);
      air(.09,.65,1.25,1200,410,'swell',5);
      tone(.07,.52,.07,142,187,1.8); break;
    case 'fieldHit': air(0,.115,.76,1100,420); tone(0,.095,.19,205,127); break;
    case 'ward':
      for (const [at,f] of [[0,490],[.047,671],[.101,860]]) {
        ring(at,.11,.14,f,[1,1.46,2.25]); air(at,.033,.85,3600,1150);
      }
      ring(.15,.32,.23,315,[1,2.14,3.53]); break;
    case 'plant':
      tone(0,.15,.46,222,68); air(0,.09,.95,1700,590);
      for(const at of [.10,.146,.182]) ring(at,.041,.19,562,[1,2.34]); break;
    case 'turret':
      for(const at of [0,.038]) {
        air(at,.047,1.18,3200,850); ring(at,.056,.15,426,[1,2.32]);
      } break;
    case 'turretHit': air(0,.029,.92,2420,890); tone(0,.054,.20,248,128); break;
    case 'hurt': {
      // Short involuntary vowel, then breath. Formants keep it readable in mono on small speakers.
      const n = Math.floor(rate*.29);
      let phase = 0;
      const glottis = Float64Array.from({length:n}, (_,i) => {
        const u=i/n;
        phase += (173-68*u+4*Math.sin(tau*14*i/rate))*pitch/rate;
        return (phase%1 < .15 ? 1 : -.1765) + .14*(random()*2-1);
      });
      const vowel = [[695,110,1.5],[1220,155,1.2],[2470,230,.50]].map(([f,w,g]) => [band(glottis,f,w),g]);
      layer(0,.29,1.65,(_t,u,i) => vowel.reduce((s,[v,g])=>s+v[i]*g,0)*
        Math.min(1,u*30)*Math.exp(-2.2*u));
      air(.145,.19,.74,1800,650,'swell'); break;
    }
    default: throw Error(id);
  }
  return pcm;
}

const sequences = {
  blade: [[.15,'blade'],[.92,'blade'],[.92,'cut'],[1.55,'blade'],[1.55,'cut']],
  bolt: [[.15,'bolt'],[.88,'bolt'],[1.03,'stick'],[1.53,'bolt'],[1.63,'stick']],
  pulse: [[.15,'pulse'],[1.15,'pulse'],[1.15,'stone']],
  ray: [[.15,'ray'],[1.11,'ray'],[1.28,'spark']],
  blast: [[.15,'blast'],[1.22,'blast']],
  field: [[.15,'field'],[.65,'fieldHit',.65]],
  ward: [[.15,'ward']],
  turret: [[.15,'plant'],[.65,'turret',.75],[.78,'turretHit',.62],[1.15,'turret',.75],[1.29,'turretHit',.62]],
  hurt: [[.15,'hurt'],[1.07,'blast'],[1.07,'hurt']],
  encounter: [[.15,'blade'],[.15,'cut'],[.72,'blade'],[.72,'cut'],[1.29,'bolt'],[1.43,'stick'],
    [1.89,'field'],[2.39,'fieldHit',.65],[2.61,'blast'],[2.61,'hurt'],[3.48,'ward'],
    [4.10,'plant'],[4.60,'turret',.75],[4.73,'turretHit',.62],[5.1,'turret',.75]],
  blind: [[.25,'bolt'],[1.42,'ward'],[2.6,'field'],[3.87,'hurt'],[5.1,'plant'],[5.6,'turret',.75]]
};
for (const [name,events] of Object.entries(sequences)) {
  const mix = new Float64Array(Math.ceil((events.at(-1)[0]+1)*rate));
  const counts = new Map();
  const hurts = events.filter(([,id])=>id==='hurt').map(([t])=>t);
  for (const [start,id,gain=1] of events) {
    const variant = counts.get(id) ?? 0;
    counts.set(id,variant+1);
    const samples = voice(id,variant);
    const offset = Math.round(start*rate);
    samples.forEach((value,i) => {
      const t=start+i/rate;
      let duck=1;
      if(id!=='hurt') for(const h of hurts) if(t>=h && t<h+.27) {
        const elapsed=t-h;
        duck=Math.min(duck,1-.54*Math.min(1,elapsed/.008,(.27-elapsed)/.1));
      }
      mix[offset+i] += value*gain*duck;
    });
  }
  // One master curve for all tracks. Keep the quiet mechanical details relative to the blast.
  const data = Int16Array.from(mix, v=>Math.round(32767*.84*Math.tanh(v*1.22)));
  let last=data.length-1;
  while(last>0 && data[last]===0) last--;
  const length=Math.min(data.length,last+1+Math.round(rate*.17));
  const wav=Buffer.alloc(44+length*2);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28); wav.writeUInt16LE(2,32);
  wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(length*2,40);
  let peak=0, energy=0;
  for(let i=0;i<length;i++) { wav.writeInt16LE(data[i],44+i*2); peak=Math.max(peak,Math.abs(data[i])); energy+=(data[i]/32768)**2; }
  if(!peak || peak>=32767) throw Error(name);
  const file=name+'.wav';
  writeFileSync(new URL(file,folder),wav);
  tracks.push({file,seconds:length/rate,peak:peak/32768,rms:Math.sqrt(energy/length),sha256:createHash('sha256').update(wav).digest('hex'),events});
}
// Present the same two misses and two hits at matching whole-excerpt RMS.
const previous = JSON.parse(readFileSync(new URL('../rev1/manifest.json',folder))).tracks[0];
const original = readFileSync(new URL('../rev1/'+previous.file,folder));
const oldMix = Float64Array.from({length:(original.length-44)/2},(_,i)=>original.readInt16LE(44+i*2)/32768);
const newMix = new Float64Array(oldMix.length);
const replacements = {swing:'blade',light:'cut',gun:'bolt',shotHit:'stick'};
for (const {ms,cue,gain} of previous.events) {
  const offset = Math.round(rate*ms/1000);
  voice(replacements[cue]).forEach((v,i) => { if (offset+i<newMix.length) newMix[offset+i]+=v*gain; });
}
const versions = [oldMix,newMix];
const rms = versions.map(v=>Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length));
const peaks = versions.map(v=>v.reduce((p,x)=>Math.max(p,Math.abs(x)),0));
const level = Math.min(.045,...rms.map((v,i)=>.76*v/peaks[i]));
const gap = Math.round(.6*rate);
const frames = 2*oldMix.length+gap;
const pair = Buffer.alloc(44+frames*2);
original.copy(pair,0,0,44); pair.writeUInt32LE(pair.length-8,4); pair.writeUInt32LE(frames*2,40);
versions.forEach((v,j)=>v.forEach((x,i)=>pair.writeInt16LE(Math.round(32767*x*level/rms[j]),
  44+2*(j*(oldMix.length+gap)+i))));
writeFileSync(new URL('compare.wav',folder),pair);
tracks.push({file:'compare.wav',seconds:frames/rate,rmsPerExcerpt:level,sha256:createHash('sha256').update(pair).digest('hex')});
writeFileSync(new URL('manifest.json',folder),JSON.stringify({revision:2,sampleRate:rate,channels:1,tracks},null,2)+'\n');
