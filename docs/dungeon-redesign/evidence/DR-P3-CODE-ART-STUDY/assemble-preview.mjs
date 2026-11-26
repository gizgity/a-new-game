import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [captureDir, output] = process.argv.slice(2);
if (!captureDir || !output) throw new Error('Usage: node assemble-preview.mjs <capture directory> <preview HTML path>');

const source = filename => readFileSync(new URL(filename, import.meta.url), 'utf8');
const image = path => 'data:image/png;base64,' + readFileSync(path).toString('base64');
const capture = JSON.parse(readFileSync(join(captureDir, 'frames.json'), 'utf8'));
const atlasFrames = JSON.parse(readFileSync('public/assets/actors/occult-actors.json', 'utf8')).frames;
const frames = Object.fromEntries(['attack', 'windup', 'recovery'].map(pose => {
  const key = 'player/east/' + pose;
  return [key, atlasFrames[key]];
}));
const scenes = Object.fromEntries(capture.cases.map(shot => [
  shot.name, { ...shot, q: .75, url: image(join(captureDir, shot.name + '.png')) }
]));
const data = {
  frames, scenes,
  atlas: image('public/assets/actors/occult-actors.png'),
  target: image('docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-01/keyframes-v1.png')
};
const html = source('preview-template.html')
  .replace('/* POSE_SOURCE */', () => source('pose.js'))
  .replace('/* STUDY_DATA */ null', () => JSON.stringify(data));
writeFileSync(output, html);
