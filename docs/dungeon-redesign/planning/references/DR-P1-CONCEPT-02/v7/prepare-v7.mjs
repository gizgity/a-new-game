import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const dir='docs/dungeon-redesign/planning/references/DR-P1-CONCEPT-02/v7';
await fs.mkdir(dir+'/source',{recursive:true});await fs.mkdir(dir+'/mockups',{recursive:true});
const north=JSON.parse(await fs.readFile(dir+'/../v5/registration-v5.json','utf8'));
const contexts=JSON.parse(await fs.readFile(dir+'/../v6/registration-v6.json','utf8')).entries;
const south=JSON.parse(await fs.readFile(dir+'/../v3/registration-v3.json','utf8'));
const layers=[{id:'entry-north',source:'../v5/source/entry-wall-v5.png',worldGroundPolylines:[north.worldGroundPolyline],worldOrigin:north.worldOrigin,imageOrigin:north.imageOrigin,imageSize:north.imageSize,pixelScale:north.pixelScale},...contexts.map(c=>({id:c.id,source:'../v6/source/'+c.sourceFile,worldGroundPolylines:c.worldGroundPolylines,worldOrigin:c.worldOrigin,imageOrigin:c.imageOrigin,imageSize:c.imageSize,pixelScale:c.pixelScale})),{id:'M01-south',source:'./source/south-wall-v7.png',worldGroundPolylines:[south.worldGroundPolyline],worldOrigin:south.worldOrigin,imageOrigin:south.imageOrigin,imageSize:south.imageSize,pixelScale:south.pixelScale}];
await fs.writeFile(dir+'/registration-v7.json',JSON.stringify({kind:'SIX_FIXED_ILLUSTRATIONS_NOT_ENV_KIT_OR_FULL_WORLD',q:.75,face:64,cap:12,layers,C07:'Only the south M01 fragment, translated by the pre-existing V3 C07 center offset. No other C00 context copied into C07.',binding:'All C00 layers present at fixed world anchors for every pose; no pose-dependent source switching. Uniform source fit, same C2/G2 geometry. No interpolation/pathfinding/runtime proof.'},null,2)+'\n');
const proofs=JSON.parse(await fs.readFile(dir+'/../v6/protected-v6.json','utf8'));
async function walk(p){for(const n of await fs.readdir(p)){const file=path.posix.normalize(p+'/'+n);if((await fs.stat(file)).isDirectory())await walk(file);else proofs.push({path:file,sha256:crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex')})}}
await walk(dir+'/../v6');await fs.writeFile(dir+'/protected-v7.json',JSON.stringify(proofs,null,2)+'\n');
console.log(JSON.stringify({fixedLayers:layers.length,protectedFiles:proofs.length}));
