import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import crypto from 'node:crypto';

// Offline concept composition only; copies the approved camera worksheet unchanged
// except material sampling and explicit concept labels. No game module imports.
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-01/v1';
const camera='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7';
const cameraURL=pathToFileURL(path.resolve(camera)+'/').href;
let html=await fs.readFile(camera+'/scene.html','utf8');
const replace=(from,to)=>{if(!html.includes(from))throw Error('Missing static worksheet marker: '+from);html=html.replaceAll(from,to)};
replace("load('../baseline/'","load('../../DR-P1-CONCEPT-02/baseline/'");
replace('load(layer.source)',`load(new URL(layer.source,${JSON.stringify(cameraURL)}).href)`);
replace("const c=document.querySelector('canvas');",`
const variant=Number(params.get('variant')||1);if(![1,2,3].includes(variant))throw Error('Invalid concept variant');
const material=await load('./source/variant-materials-v1.png');
const materialCrop=[(variant-1)*724+4,4,716,716];
const envFloor=document.createElement('canvas');envFloor.width=512;envFloor.height=512;
envFloor.getContext('2d').drawImage(material,...materialCrop,0,0,512,512);
const c=document.querySelector('canvas');`);
replace("ctx.createPattern(floor,'repeat')","ctx.createPattern(envFloor,'repeat')");
replace('CONCEPT CAMERA V7','ENV V1 · MATERIAL STUDY');
replace('CAMERA CONCEPT V7','ENV V1 · MATERIAL STUDY');
replace("window.reviewResult={wallAudit,",`window.reviewResult={env:{variant,materialCrop,worldTile:[512,512],scope:'FLOOR_MATERIAL_ONLY_INHERITED_CAMERA_WALLS_NOT_FULL_ENV_TARGET',source:'source/variant-materials-v1.png'},wallAudit,`);
await fs.writeFile(dir+'/scene.html',html);

const protectedFiles=[];
async function walk(p){const s=await fs.stat(p);if(s.isDirectory())for(const n of await fs.readdir(p))await walk(path.posix.join(p,n));else protectedFiles.push({path:p,sha256:crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex')})}
for(const p of ['src','public','ART_BIBLE.md','DESIGN_DECISIONS.md','GAME_BRIEF.md','package-lock.json',camera,'docs/dungeon-redesign/planning/specs/DR-P1_WORLD.md','docs/dungeon-redesign/planning/specs/DR-P1_CAMERA_PROPOSAL.md','docs/dungeon-redesign/planning/specs/DR-P1_GENERATION_FEASIBILITY.md'])await walk(p);
await fs.writeFile(dir+'/protected.json',JSON.stringify(protectedFiles,null,2)+'\n');
console.log(JSON.stringify({protectedFiles:protectedFiles.length,sceneBytes:html.length,composition:'FLOOR_ONLY_NOT_FULL_ENV_TARGET'}));
