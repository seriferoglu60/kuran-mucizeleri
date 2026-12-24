// Alternatif tasarımları tek dosyalık, çift tıklayınca açılan sayfalar olarak üretir.
// Kullanım: node tasarimlar/yap.mjs <çıktı klasörü>   (denemeler, tek dosya)
//           node tasarimlar/yap.mjs --site           (yayındaki site: assets/tasarim-tr.* ve tasarim-en.*; araclar/sayfalar.mjs çağırır)
// Metin, sahne ve modüller assets/app-tr.js içinden aynen gelir; tasarımlar yalnızca düzeni değiştirir.
import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';
import {ORTAK,TASARIM,CSS} from './ingilizce.mjs';
const SITE=process.argv[2]==='--site',kok=path.resolve(import.meta.dirname,'..'),cikti=path.resolve(process.argv[2]||path.join(kok,'tasarimlar/cikti'));
const oku=f=>fs.readFileSync(path.join(kok,f),'utf8'),b64=f=>fs.readFileSync(path.join(kok,f)).toString('base64');
const degis=(s,a,b)=>{if(!s.includes(a))throw new Error('Uygulama değişmiş, bulunamadı: '+a);return s.replace(a,()=>b)};
const aralik=[...oku('assets/yazi/yazi.css').matchAll(/unicode-range:([^}]+)}/g)].map(m=>m[1]),LATIN=aralik.find(a=>a.startsWith('U+0000')),EXT=aralik.find(a=>a.startsWith('U+0100'));
const temelYazi=oku('assets/yazi/yazi.css').replace(/url\(([^)]+)\)/g,(_,f)=>`url(data:font/woff2;base64,${b64('assets/yazi/'+f)})`);
const yazi=(ad,dosya,agirlik,stil='normal')=>['latin','latin-ext'].map(k=>`@font-face{font-family:'${ad}';font-style:${stil};font-weight:${agirlik};font-display:swap;src:url(data:font/woff2;base64,${b64(`tasarimlar/yazi/${dosya.replace('*',k)}.woff2`)}) format('woff2');unicode-range:${k==='latin'?LATIN:EXT}}`).join('\n');
const T=[
 {ad:'1-hasiye',baslik:'Haşiye',yazi:()=>yazi('Gentium Book Plus','gentium-book-plus-*-400-normal','400')+yazi('Gentium Book Plus','gentium-book-plus-*-700-normal','700')+yazi('Gentium Book Plus','gentium-book-plus-*-400-italic','400','italic')},
 {ad:'2-kartlar',baslik:'Kartlar',yazi:()=>yazi('Bricolage Grotesque','bricolage-grotesque-*-wght-normal','200 800')},
 {ad:'3-gokten-yere',resim:true,baslik:'Gökten yere',yazi:()=>yazi('Familjen Grotesk','familjen-grotesk-*-wght-normal','400 700')},
 {ad:'3-gokten-yere-temel-basta',kaynak:'3-gokten-yere',on:'const TEMELBASTA=true;',resim:true,baslik:'Gökten yere, temeller başta',yazi:()=>yazi('Familjen Grotesk','familjen-grotesk-*-wght-normal','400 700')},
 {ad:'4-soru-defteri',baslik:'Soru defteri',yazi:()=>yazi('Schibsted Grotesk','schibsted-grotesk-*-wght-normal','400 900')},
 {ad:'5-bilesim',resim:true,baslik:'Bileşim',yazi:()=>''}];
// konu küçük resimleri: node tasarimlar/kucuk-resim.mjs üretir, sahnelerin kendi çizimidir
const KR=fs.existsSync(path.join(kok,'tasarimlar/kucuk-resim.json'))?oku('tasarimlar/kucuk-resim.json'):'{}';
const ALT=oku('index.html').match(/<footer class="ft">[\s\S]*?<\/footer>/)[0]; // metin kaynakları notu, ana siteden aynen
// ayrıntılı anlatım: konu başına bir dosya, tasarimlar/anlatim-dene.mjs denetler
const ANL='{'+fs.readdirSync(path.join(kok,'tasarimlar/anlatim')).filter(f=>f.endsWith('.json')).map(f=>JSON.stringify(f.slice(0,-5))+':'+JSON.stringify(JSON.parse(oku('tasarimlar/anlatim/'+f)))).join(',')+'}';
// iki dilin ortak yamaları
function yama(l){let app=oku(`assets/app-${l}.js`);
if(l==='tr'){
// ayrıntılı anlatım artık başka tefsirleri de verdiği için iki cevap ona gönderir
app=degis(app,'klasik tefsir yorumları kaynaklarımızda yer almıyor; bu yüzden sunumda yalnızca bir kaynağın yorumu aktarılır.','klasik tefsir yorumları bu kitaplarda yer almıyor; onlar “Ayrıntılı anlatım” bölümünde veriliyor.');
app=degis(app,'Bu yüzden yorum tek bir kaynağa dayanıyor.','Yani taradığımız kitaplar içinde yorum tek bir kitaba dayanıyor; başka tefsirlerin ne dediği “Ayrıntılı anlatım” bölümünde.');
}
if(!SITE)app=degis(app,"YEREL=location.protocol==='file:'","YEREL=true");
else app=degis(app,"document.querySelectorAll('header.bar a:not([data-kok])')","document.querySelectorAll('.ust a:not([data-kok])')"); // adres değişince menü bağlantıları bozulmasın
app=degis(app,"const KMQ=matchMedia('(max-width:640px),(max-width:1100px) and (max-aspect-ratio:9/10)');","const KMQ={matches:true,addEventListener(){},removeEventListener(){}}; // tasarımlarda sahneler her ekranda dokunarak ilerler\n");
app=degis(app,"if(KMQ.matches){const k=8;","if(DIK||this.canvas.height>this.canvas.width){const k=8;");
// çift tıklayınca açılan dosyada adres boşsa ana sayfa demektir (yoksa Geri tuşu konuda takılı kalıyor)
if(!SITE)app=degis(app,"if(!h)return null;const id=","if(!h)return '';const id=");
// sahnelerin zemini hep siyah: açık temanın koyu vurgu rengi yerine --sh-green kullanılsın
app=degis(app,"css:n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()","css:n=>{const c=getComputedStyle(document.documentElement);return (c.getPropertyValue('--sh'+n.slice(1))||c.getPropertyValue(n)).trim()}");
// kapak kartının arkasındaki sahnede tuval yazıları gizlenebilsin
app=app.replaceAll("ACC=()=>{const h=(getComputedStyle(document.documentElement).getPropertyValue('--green')","ACC=()=>{const h=(getComputedStyle(document.documentElement).getPropertyValue('--sh-green')||getComputedStyle(document.documentElement).getPropertyValue('--green')");
app=degis(app,"x.fillText=function(s,px,py,mw){const m=","x.fillText=function(s,px,py,mw){if(window.YAZISIZ)return;const m=");
app=app.replaceAll("getComputedStyle(document.documentElement).getPropertyValue('--green')",'shYesil()');
app=degis(app,"const css=n=>","const shYesil=()=>{const c=getComputedStyle(document.documentElement);return c.getPropertyValue('--sh-green')||c.getPropertyValue('--green')};\nlet DIK=false;\nconst css=n=>"); // çizimlerin zemini hep siyah: açık renkli katmanlarda da parlak vurgu rengi
// yazı kutusu çizimin altında durduğu için sahneler hep dikey düzeni kullanır; alçak bilgisayar ekranında tuval enine kaçınca çizimin altı kutunun arkasında kalıyordu
// 3B sahneler telefon enine göre yakınlaştırılmıştı; kutu genişledikçe aynı oranda geri çekilir ki üstü altı kesilmesin
app=degis(app,'const G3={T:T3,YAKIN,','const uzakK=(W,H)=>Math.min(1,Math.max(.625,H*.62/W));\nconst G3={T:T3,YAKIN,uzakK,');
app=degis(app,'if(S.cam&&YAKIN[id]){const z=m?YAKIN[id]:','if(S.cam&&(m||YAKIN[id])){const z=m?(YAKIN[id]||1)*uzakK(W,H):');
app=degis(app,'const z=A.m?(S.mz||.72):1;','const z=A.m?(S.mz||.72)*G3.uzakK(A.W,A.H):1;');
app=degis(app,'S.cam.zoom=H>W?G3.YAKIN.demir:1;','S.cam.zoom=H>W?G3.YAKIN.demir*G3.uzakK(W,H):1;');
app=degis(app,'y>(H>W?.5:.8)','y>.5').replaceAll('H>W','(DIK||H>W)');
app=degis(app,"try{draw(ox,W,H,ff,red?4000:t,SH)}catch(e){console.log('sahne hatası',e)}","DIK=true;try{draw(ox,W,H,ff,red?4000:t,SH)}catch(e){console.log('sahne hatası',e)}DIK=false;");
app=degis(app,'wide=W>H*1.05','wide=!DIK&&W>H*1.05');
app=degis(app,'shown=prog;draw(t);hud();','shown=prog;DIK=true;draw(t);DIK=false;hud();');
app=degis(app,'const T=62,B=H*.6-8;','const T=window.SAHNEUST||62,B=H*.6-8;'); // kartlarda üst çubuk daha yüksek
// demir sayfasının anlatısı metni değişmeden alınabilsin (O.demirAnlati)
app=degis(app,"function demirPage(s,i){","function demirPage(s,i,$=id=>document.getElementById(id)){");
app=degis(app,'const loop=t=>{if(!gor()){raf=requestAnimationFrame(loop);return}if(gec)','const loop=t=>{if(!gor()||!cv.width||!cv.height){raf=requestAnimationFrame(loop);return}if(gec)');
app=degis(app,'function loop(t){if(!gor()){','function loop(t){if(!gor()||!cv.width||!cv.height){').replace(/gorunurluk\(cv\);const loop=(\w+)=>\{if\(!gor\(\)\)\{/g,'gorunurluk(cv);const loop=$1=>{if(!gor()||!cv.width||!cv.height){'); // gizli bölümdeki tuval beklesin
return app}
const app=yama('tr');
const siteCss=oku('assets/site.css').replaceAll('Figtree,','var(--yz),');
const ortakJs=oku('tasarimlar/ortak/ortak.js'),ortakCss=oku('tasarimlar/ortak/ortak.css');
const sesJs=oku('tasarimlar/ses/motor.js')+'\n'+oku('tasarimlar/ses/ayar.js')+oku('tasarimlar/ses/sahneler.js'); // sahnelerin sesleri
// kayıtlar: sitede ayrı dosyalar (gerekince iner), tek dosyalık denemede sayfanın içinde
const SESD=fs.readdirSync(path.join(kok,'assets/ses')).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4)),sesSurum=crypto.createHash('sha1').update(Buffer.concat(SESD.map(a=>fs.readFileSync(path.join(kok,`assets/ses/${a}.mp3`))))).digest('hex').slice(0,8);
const sesYol=SITE?`const SESKOK=new URL('ses/',document.currentScript.src).href,SESYOL=ad=>SESKOK+ad+'.mp3?v=${sesSurum}';\n`:'const SESKOK="https://seriferoglu60.github.io/kuran-mucizeleri/assets/ses/",SESYOL=(k=>ad=>"data:audio/mpeg;base64,"+k[ad])('+JSON.stringify(Object.fromEntries(SESD.map(a=>[a,b64(`assets/ses/${a}.mp3`)])))+');\n';
const jsYap=(t,d,app_=app,anl=ANL,cev=x=>x)=>degis(app_,'hashGel();route();','const KRESIM='+(t.resim?KR:'{}')+';\nconst ANLATIM='+anl+';\n'+(t.on||'')+'\n'+sesYol+sesJs+'\n'+cev(ortakJs,ORTAK)+'\n'+cev(oku(d+'tasarim.js'),TASARIM)+'\nhashGel();route();');
if(SITE){const t=T.find(x=>x.ad==='3-gokten-yere-temel-basta'),d='tasarimlar/'+t.kaynak+'/';
 for(const f of ['familjen-grotesk-latin-wght-normal.woff2','familjen-grotesk-latin-ext-wght-normal.woff2','LISANS-familjen-grotesk.txt'])fs.copyFileSync(path.join(kok,'tasarimlar/yazi',f),path.join(kok,'assets/yazi',f));
 const y=['latin','latin-ext'].map(k=>`@font-face{font-family:'Familjen Grotesk';font-weight:400 700;font-display:swap;src:url(yazi/familjen-grotesk-${k}-wght-normal.woff2) format('woff2');unicode-range:${k==='latin'?LATIN:EXT}}`).join('\n');
 const yaz=(l,js,tcss)=>{fs.writeFileSync(path.join(kok,`assets/tasarim-${l}.js`),js);fs.writeFileSync(path.join(kok,`assets/tasarim-${l}.css`),`/* tasarimlar/yap.mjs --site üretir, elle değiştirmeyin */\n${y}\n${siteCss}\n${ortakCss}\n${tcss}`)};
 const cev=(s,liste)=>{for(const [a,b] of liste){if(!s.includes(a))throw new Error('İngilizce karşılığı uygulanamadı: '+a);s=s.replaceAll(a,()=>b)}return s};
 yaz('tr',jsYap(t,d),oku(d+'tasarim.css'));yaz('en',jsYap(t,d,yama('en'),'{}',cev),cev(oku(d+'tasarim.css'),CSS));process.exit()}
for(const t of T){const d='tasarimlar/'+(t.kaynak||t.ad)+'/';if(!fs.existsSync(path.join(kok,d,'tasarim.js'))){console.log('atlandı',t.ad);continue}
 const js=jsYap(t,d).replaceAll('</script','<\\/script');
 const html=`<!DOCTYPE html>
<html lang="tr" data-kok="./" data-sayfa="" data-tasarim="${t.ad}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Kur'an Mucizeleri</title>
<style>${temelYazi}\n${t.yazi()}\n${siteCss}\n${ortakCss}\n${oku(d+'tasarim.css')}</style>
</head>
<body>
<a class="atla" href="#app">İçeriğe geç</a>
<div id="prog" aria-hidden="true"></div>
${oku(d+'ust.html')}
<main id="app" tabindex="-1"></main>
${ALT}
<script>${js}</script>
</body>
</html>
`;const f=path.join(cikti,t.ad,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);console.log(t.ad,(html.length/1e6).toFixed(2)+' MB')}
