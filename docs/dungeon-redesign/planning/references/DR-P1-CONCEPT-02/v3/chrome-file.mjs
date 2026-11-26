import {spawn} from 'node:child_process';
import path from 'node:path';
export async function capture(html,width,height,output){return new Promise((resolve,reject)=>{
 const args=['--headless=new','--disable-gpu','--no-sandbox','--no-first-run','--disable-extensions','--disable-background-networking','--allow-file-access-from-files','--force-device-scale-factor=1','--user-data-dir='+path.resolve('.tmp-camera-v3-export'),'--window-size='+width+','+height,'--hide-scrollbars','--virtual-time-budget=2000','--dump-dom'];
 if(output)args.push('--screenshot='+path.resolve(output));args.push(html);
 const p=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',args,{windowsHide:true,stdio:['ignore','pipe','pipe']});let out='',err='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);p.on('error',reject);p.on('exit',code=>{if(code)return reject(Error('Chrome '+code+': '+err.slice(-800)));const m=out.match(/<pre id="result"[^>]*>(\{[\s\S]*?)<\/pre>/);if(!m)return reject(Error('No result: '+out.slice(-400)+' '+err.slice(-300)));resolve(JSON.parse(m[1].replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')))});
})}
