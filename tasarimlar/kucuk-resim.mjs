// Her konunun sahnesinden yazısız bir küçük resim çıkarır (yalnızca 3. tasarım kullanır).
// Kullanım: node tasarimlar/yap.mjs <çıktı> ; node tasarimlar/kucuk-resim.mjs <çıktı>
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const ADIM={demir:1,rum:5,genisleme:3,korunmusluk:1,'meydan-okuma':1,embriyo:1,ari:4,orumcek:1,irem:1,firavun:3,'on-lob':2,berzah:4,pulsar:3,dalga:0,gul:4,tavan:2,yorunge:1,petrol:4,ruzgar:0,hiyeroglif:3,sayisal:2,uyku:3,kevser:3};
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:900,height:900}});
let h=fs.readFileSync(path.join(path.resolve(process.argv[2]),'2-hikaye/index.html'),'utf8');
h=h.replace('\nhashGel();route();',()=>`\nwindow.__kr=(ADIM)=>{const o={};for(const s of S.sections){if(!SCN[s.id])continue;const c=document.createElement('canvas');c.width=360;c.height=600;const x=c.getContext('2d');x.fillText=()=>{};x.roundRect=()=>{};x.fillStyle='#07080c';x.fillRect(0,0,360,600);const N=(O.metin(s)||[]).length;try{for(let i=0;i<3;i++){x.fillStyle='#07080c';x.fillRect(0,0,360,600);SCN[s.id](x,360,600,Math.min(ADIM[s.id]??2,N-1),4200+i*16,SH)}}catch(e){console.log(s.id,e.message);continue}const y=document.createElement('canvas');y.width=y.height=220;y.getContext('2d').drawImage(c,30,64,300,300,0,0,220,220);o[s.id]=y.toDataURL('image/jpeg',.78)}return o};\nhashGel();`);
const f=path.join(path.resolve(process.argv[2]),'kr.html');fs.writeFileSync(f,h);p.on('console',m=>console.log(m.text().slice(0,150)));
await p.goto('file://'+f);await p.waitForTimeout(500);const o=await p.evaluate(a=>window.__kr(a),ADIM);await b.close();fs.unlinkSync(f);
fs.writeFileSync(path.join(import.meta.dirname,'kucuk-resim.json'),JSON.stringify(o));console.log(Object.keys(o).length,'resim');
