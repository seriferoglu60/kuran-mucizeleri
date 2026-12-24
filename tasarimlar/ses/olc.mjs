// Sesleri tarayıcıda çalmadan üretir: düzeylerini ölçüp ayar.js'e yazar, istenirse dinlemek için WAV çıkarır.
// Kullanım: node tasarimlar/ses/olc.mjs                      → bütün seslerin düzeyini ölçer, ayar.js yazar
//           node tasarimlar/ses/olc.mjs wav <klasör>          → tek tek sesler (vurus-*, katman-*)
//           node tasarimlar/ses/olc.mjs sahne <klasör> [konu] → sahnelerin sayfadaki akışı: arka plan + bütün adımlar
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),d=import.meta.dirname,[,,is='olc',hedef,konu]=process.argv,oku=f=>fs.readFileSync(path.join(d,f),'utf8');
const AF=path.join(d,'ayar.js'),AYAR=is!=='olc'&&fs.existsSync(AF)?JSON.parse(fs.readFileSync(AF,'utf8').replace(/^[^{]*|;\s*$/g,'')):{};
const KY=path.join(d,'../../assets/ses'),KD=Object.fromEntries(fs.readdirSync(KY).filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),fs.readFileSync(path.join(KY,f)).toString('base64')]));
const b=await chromium.launch(),yeni=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error('HATA',e.message);process.exitCode=1});
 await p.setContent('<p>');await p.addScriptTag({content:oku('motor.js')+oku('sahneler.js')+`
 window.SESLER=SESLER;window.SM=SM;window.KATSES=KATSES;
 // kulağın bası az duymasını taklit eden süzgeçle en gürültülü 0,4 saniye ve ortalama (dB)
 const HAM=${JSON.stringify(KD)},KAY={};window.yukle=async()=>{for(const [a,b] of Object.entries(HAM)){const u=Uint8Array.from(atob(b),x=>x.charCodeAt(0));KAY[a]=await new OfflineAudioContext(1,1,32000).decodeAudioData(u.buffer)}};
 window.uret=async(sn,f,AY)=>{const SR=32000,c=new OfflineAudioContext(2,SR*sn,SR),m=c.createGain();m.connect(c.destination);window.m_son=m;await f(SM(c,m,AY,KAY),c);const r=await c.startRendering();
  const o=new OfflineAudioContext(2,SR*sn,SR),s=o.createBufferSource(),h=o.createBiquadFilter(),k=o.createBiquadFilter();h.type='highpass';h.frequency.value=140;h.Q.value=.5;k.type='highshelf';k.frequency.value=1700;k.gain.value=4;s.buffer=r;s.connect(h).connect(k).connect(o.destination);s.start();const w=await o.startRendering();
  const a=w.getChannelData(0),b=w.getChannelData(1),p=SR*.1|0,E=[];let tepe=0;for(const q of [r.getChannelData(0),r.getChannelData(1)])for(const v of q)if(Math.abs(v)>tepe)tepe=Math.abs(v);
  for(let i=0;i+p<=a.length;i+=p){let e=0;for(let j=i;j<i+p;j++)e+=a[j]*a[j]+b[j]*b[j];E.push(e/p)}
  let en=0;for(let i=0;i+4<=E.length;i++)en=Math.max(en,(E[i]+E[i+1]+E[i+2]+E[i+3])/4);const ic=E.slice(25),dB=x=>10*Math.log10(x+1e-12);
  return {en:dB(en),ort:dB(ic.length?ic.reduce((x,y)=>x+y,0)/ic.length:0),tepe,ham:r}};
 window.wav=r=>{const n=r.length,a=new Int16Array(n*2),x=r.getChannelData(0),y=r.getChannelData(1);for(let i=0;i<n;i++){a[i*2]=Math.max(-1,Math.min(1,x[i]))*32767;a[i*2+1]=Math.max(-1,Math.min(1,y[i]))*32767}let s='';const u=new Uint8Array(a.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};`});await p.evaluate(()=>yukle());return p};
const yaz=(ad,b64)=>{const v=Buffer.from(b64,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+v.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(32000,24);h.writeUInt32LE(128000,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(v.length,40);fs.mkdirSync(hedef,{recursive:true});fs.writeFileSync(path.join(hedef,ad+'.wav'),Buffer.concat([h,v]))};
const paralel=async(isler,f)=>{await Promise.all(Array.from({length:4},async()=>{const p=await yeni();for(let x;x=isler.shift();)await f(p,x);await p.close()}))};
const p0=await yeni(),adlar=await p0.evaluate(()=>{const c=new OfflineAudioContext(2,100,32000),m=SM(c,c.destination);return [...Object.keys(m.V).map(a=>['v',a]),...Object.keys(m.L).map(a=>['k',a])]});await p0.close();
if(is==='sahne'){const ids=konu?[konu]:await (async()=>{const p=await yeni(),r=await p.evaluate(()=>Object.keys(SESLER));await p.close();return r})();
 await paralel(ids,async(p,id)=>{const r=await p.evaluate(async([id,AY])=>{const s=SESLER[id],A=s.adim||[],sn=3+Math.max(2,A.length)*4;const r=await uret(sn,async(m,c)=>{const a=m.arka(s.arka,0);
   // adımlar 4 saniyede bir ilerler; arka plan düzeyi de o anda değişsin diye bağlam durdurulup sürdürülür
   a.plan(4);A.forEach((x,i)=>{const t=1+i*4;if(i)m.vurus(s.gecis,t,m_son);m.vurus(x,t+(i?.55:0),m_son);if(i)c.suspend(t).then(()=>{a.adim(i);a.plan(t+4.1);c.resume()})});if(!A.length)a.plan(sn)},AY);return {b:wav(r.ham),en:r.en,tepe:r.tepe}},[id,AYAR]);yaz('sahne-'+id,r.b);console.log(id,'en',r.en.toFixed(1),'tepe',r.tepe.toFixed(2))})}
else{const S={};await paralel([...adlar],async(p,[tur,ad])=>{const r=await p.evaluate(async([tur,ad,AY,w])=>{const r=await uret(tur==='v'?4.5:14,m=>{if(tur==='v')m.vurus(ad,.1,m_son);else m.arka({[ad]:1}).plan(14)},AY);return {en:r.en,ort:r.ort,tepe:r.tepe,b:w?wav(r.ham):0}},[tur,ad,AYAR,is==='wav']).catch(e=>{throw new Error(ad+': '+e.message)});
  S[tur+ad]=r;if(is==='wav')yaz((tur==='v'?'vurus-':'katman-')+ad,r.b)});
 if(is==='olc'){// dinletmede fazla öne çıkan sesler: hedef düzeyleri bu oranda düşük tutulur
 const KISIK={damla:.65,sayfa:.6,kalem:.6,kumas:.7,perde:.75,petrolV:.65,daralma:.55,otV:.65,kasV:.65,cizirti:.6,catirti:.65,petek:.7,mercek:.6,cokus:.8,meteor:.8,vuruslar:.7,yagmurV:.7,dolu:.7,ariV:.75,balV:.65,dipV:.8,dalgaV:.8,kum:.75,akis:.75};
 const A={};for(const [k,r] of Object.entries(S)){const v=k[0]==='v',u=10**(((v?-23:-38)-(v?r.en:r.ort))/20);A[k]=+((v&&KISIK[k.slice(1)]||1)*Math.min(u,(v?.42:.25)/r.tepe)).toPrecision(3)}fs.writeFileSync(AF,'const SESAYAR='+JSON.stringify(A)+';\n');
  console.log(Object.entries(S).map(([k,r])=>k+' en '+r.en.toFixed(0)+' ort '+r.ort.toFixed(0)+' tepe '+r.tepe.toFixed(2)+' ×'+A[k]).join('\n'))}}
await b.close();
