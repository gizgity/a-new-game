import {spawn} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
export const dir='docs/dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1';
export async function capture(file,width,height,params={}){return new Promise((resolve,reject)=>{
 const url=pathToFileURL(path.resolve(file)).href+'?'+new URLSearchParams(params);
 const child=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--allow-file-access-from-files','--force-device-scale-factor=1','--user-data-dir='+path.resolve('.tmp-dr-p1-visual-pack'),'--window-size='+width+','+height,'--hide-scrollbars','--virtual-time-budget=2500','--dump-dom',url],{windowsHide:true,stdio:['ignore','pipe','pipe']});
 let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);child.on('error',reject);child.on('exit',code=>{if(code)return reject(Error('Chrome '+code+': '+err.slice(-500)));const m=out.match(/<pre id="result"[^>]*>(\{[\s\S]*?)<\/pre>/);if(!m)return reject(Error('No static result '+out.slice(-250)));const result=JSON.parse(m[1].replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>'));if(result.error)return reject(Error(result.error));resolve(result)});
})}
