import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// Bundle the approved P1 fixture locally with this review overlay.
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here,'../../../../../..');
const output = process.argv[2];
if (!output) throw new Error('Pass a path for the standalone playtest HTML.');
const path = (file) => resolve(here,file);
const read = file => readFileSync(file,'utf8');
const encoded = file => {
  const kind = { png:'image/png', jpg:'image/jpeg', svg:'image/svg+xml', json:'application/json', webp:'image/webp' }[file.split('.').at(-1)];
  if (!kind) throw new Error('Unexpected asset type ' + file);
  return 'data:' + kind + ';base64,' + readFileSync(file).toString('base64');
};

const publicRoot = resolve(root,'public');
function directory(dir) {
  return readdirSync(resolve(publicRoot,dir),{withFileTypes:true}).flatMap(entry => {
    const child = dir+'/'+entry.name;
    return entry.isDirectory() ? directory(child) : [child];
  });
}
const assetPaths = [...directory('assets/dungeon'),'assets/actors/occult-actors.png','assets/actors/occult-actors.json','assets/actors/enraged-transform.png'];
const assets = Object.fromEntries(assetPaths.map(file => [file,encoded(resolve(publicRoot,file))]));
const runtime = await build({
  stdin: {
    resolveDir: root, loader:'js',
    contents: `import { mountDungeonFixture, inspectDungeon } from './src/dungeonFixture.ts';
      window.mountHudWorld = screen => {
        const root = document.createElement('div');
        screen.append(root);
        const assetUrl = path => window.hudAssets[path];
        root.style.position = 'absolute';
        mountDungeonFixture(root,assetUrl);
        root.classList.add('test-world');
        window.inspectHudWorld = () => inspectDungeon?.();
        return {
          pad: root.querySelector('[data-move]'),
          stopWhenReady() {
            const observer = new MutationObserver(() => {
              if (root.dataset.phase !== 'playing') return;
              observer.disconnect();
              root.querySelector('[data-pause]').click();
            });
            observer.observe(root,{attributes:true,attributeFilter:['data-phase']});
          }
        };
      };`,
  },
  bundle: true, minify: true, write: false, format:'iife', define:{'import.meta.env.BASE_URL':'"/"'},
  loader:{'.css':'empty'},
  plugins:[{ name:'hud-playtest',setup(builder) {
    builder.onLoad({filter:/dungeonFixture\.ts$/}, ({path}) => {
      const source = read(path);
      const fullScreen = source.replace('playRect = lanes.play;', 'playRect = { x:0, y:0, width:root.clientWidth, height:root.clientHeight };')
        .replace('locate(move, lanes.move);','locate(move,{ x:0, y:0, width:root.clientWidth/2, height:root.clientHeight });')
        .replace("const media = matchMedia('(pointer:coarse)')","const media = { get matches() { return !root.parentElement?.classList.contains('desktop'); }, addEventListener() {} }")
        .replace(" : legacy ? 808 : freshSeed());"," : 808);")
        .replace('{ ...d.layout.entry };','{ x:d.layout.regions[0].x, y:d.layout.regions[0].y };');
      if (fullScreen===source || fullScreen.includes('playRect = lanes.play;')) throw new Error('P1 layout has changed');
      return {contents:fullScreen,loader:'ts'};
    });
  }}],
});
const artVariables = new Map();
function style(file) {
  return read(file).replace(/@import url\("([^"]+)"\);/g,(_,link)=>style(resolve(dirname(file),link)))
    .replace(/url\('([^']+\.png)'\)/g,(_,link)=>{
      const name = basename(link,'.png');
      const source = name==='descent' ? path('descent-preview.jpg') : resolve(dirname(file),link);
      if (!artVariables.has(name)) artVariables.set(name,encoded(source));
      return `var(--image-${name})`;
    });
}
const map = encoded(path('../rev3/scene/map.png'));
const overlay = read(path('mockup.js'))
  .replace("const baseline = '../rev3/scene/' + pov + '-' + scene + '.png';","const baseline = 'live-playtest';")
  .replace("return '../rev3/scene/map.png';",`return '${map}';`)
  .replace("load(baseline),load('../rev3/art/descent.png'),load('../rev3/art/seal.png')",'Promise.resolve(new Image())');
const styles = style(path('mockup.css'));
const inline = text => '<script>' + text.replace(/<\/script/gi,'<\\/script') + '</script>';
const bundle = [
  '<!doctype html><html lang="vi"><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<title>CURSEBREAK · HUD rev4</title><style>',
  read(resolve(root,'src/ui/dungeon.css')).replace("url('/assets/ui/hud-frame.svg')",'none'),
  ':root { '+Array.from(artVariables,([name,data])=>`--image-${name}:url('${data}');`).join(' ')+' }',
  styles,
  '</style><main id="screen"></main>',
  inline('window.hudAssets='+JSON.stringify(assets)),
  inline(runtime.outputFiles[0].text),
  inline(read(path('../rev3/glyphs.js'))), inline(read(path('floating-stick.js'))), inline(overlay),
  '</html>'
].join('\n');
writeFileSync(output,bundle);
console.log(basename(output));
