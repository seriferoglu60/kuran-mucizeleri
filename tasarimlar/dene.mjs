// Bütün konuları gezer: hata, yana taşma, eksik ya da değişmiş metin arar.
// Kullanım: node tasarimlar/dene.mjs <çıktı> <tasarım> <genişlik,yükseklik>
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),[,,cikti,t,wh]=process.argv,[w,h]=wh.split(',').map(Number);
const S=JSON.parse(fs.readFileSync(path.join(path.resolve(cikti),t,'index.html'),'utf8').split('\n').find(x=>x.startsWith('const S={')).slice(8).replace(/;\s*$/,''));
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<700,isMobile:w<700,reducedMotion:'reduce'});
let yer='';const sorun=[];p.on('pageerror',e=>sorun.push(yer+' HATA '+e.message.slice(0,140)));p.on('console',m=>{if(/hatası|kurulum/.test(m.text()))sorun.push(yer+' '+m.text().slice(0,140))});
await p.goto('file://'+path.join(path.resolve(cikti),t,'index.html'));await p.waitForTimeout(700);
const duz=s=>s.replace(/\s+/g,' ');
for(const s of [...S.sections,{id:'ana'},{id:'hakkinda'}]){yer=s.id;await p.evaluate(i=>{location.hash=i},s.id);await p.waitForTimeout(260);
 const r=await p.evaluate(async kart=>{if(kart&&document.getElementById('dsB')){const n=document.querySelectorAll('.kt').length;for(let i=0;i<n-1;i++){document.getElementById('dsI').click();await new Promise(r=>setTimeout(r,15))}}
  const ayr=[...document.querySelectorAll('.ayrac button')].find(b=>b.textContent==='İnceleyin');if(ayr&&ayr.offsetHeight){ayr.click();await new Promise(r=>setTimeout(r,60))}
  const tas=[...document.querySelectorAll('.kt')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className);return {m:document.getElementById('app').textContent+' '+document.querySelector('.ft').textContent,x:document.documentElement.scrollWidth-innerWidth,tas,mod:document.getElementById('mod')?.innerHTML.length??-1,sah:!!document.querySelector('.dz'),an:document.querySelectorAll('.an p').length,anV:typeof ANLATIM!=='undefined'&&!!ANLATIM[location.hash.slice(1)]}},t[0]==='2');
 if(r.x>0)sorun.push(s.id+' yana taşma '+r.x);if(r.tas.length)sorun.push(s.id+' kart taşması '+r.tas);if(r.mod===0)sorun.push(s.id+' boş modül');
 if(!s.hero)continue;const m=duz(r.m),bak=(ad,x)=>{if(!m.includes(duz(x)))sorun.push(s.id+' EKSİK '+ad+': '+x.slice(0,60))};
 s.hero.forEach(k=>{bak('ayet',S.ayet[k].ar);bak('meal',S.ayet[k].tr)});bak('özet',s.kisa);bak('giriş',s.lead);s.sorular.forEach(q=>{bak('soru',q[0]);bak('cevap',q[1])});s.alintilar.forEach(k=>bak('alıntı',S.quotes[k].metin));s.kaynaklar.forEach(k=>bak('kaynak',S.kaynak[k]));(s.ekKaynak||[]).forEach(k=>bak('ek kaynak',k[0]));s.alintilar.forEach(k=>S.quotes[k].not&&bak('site notu',S.quotes[k].not));s.ayetler.forEach(([,ks])=>ks.forEach(k=>bak('ayet+',S.ayet[k].ar)));
 if(s.id==='demir')['Demiri yerin altından çıkarırız.','Karaçam ise ayetin mealinde','Kanımızdaki demir.','15.000.000','siz nasıl okuyorsunuz?','alquran.cloud'].forEach(x=>bak('demir anlatısı',x));
 if(/^[35]/.test(t)&&!r.an)sorun.push(s.id+(r.anV?' ayrıntılı anlatım görünmüyor':' ayrıntılı anlatım yazılmamış'));
 if(s.id!=='giris'&&!r.sah)sorun.push(s.id+' sahne yok')}
await b.close();console.log(t,w,sorun.length?'\n  '+sorun.join('\n  '):'sorun yok');
