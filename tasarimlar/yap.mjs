// Alternatif tasarımları tek dosyalık, çift tıklayınca açılan sayfalar olarak üretir.
// Kullanım: node tasarimlar/yap.mjs <çıktı klasörü>
// Metin, sahne ve modüller assets/app-tr.js içinden aynen gelir; tasarımlar yalnızca düzeni değiştirir.
import fs from 'node:fs';import path from 'node:path';
const kok=path.resolve(import.meta.dirname,'..'),cikti=path.resolve(process.argv[2]||path.join(kok,'tasarimlar/cikti'));
const oku=f=>fs.readFileSync(path.join(kok,f),'utf8'),b64=f=>fs.readFileSync(path.join(kok,f)).toString('base64');
const degis=(s,a,b)=>{if(!s.includes(a))throw new Error('Uygulama değişmiş, bulunamadı: '+a);return s.replace(a,()=>b)};
const aralik=[...oku('assets/yazi/yazi.css').matchAll(/unicode-range:([^}]+)}/g)].map(m=>m[1]),LATIN=aralik.find(a=>a.startsWith('U+0000')),EXT=aralik.find(a=>a.startsWith('U+0100'));
const temelYazi=oku('assets/yazi/yazi.css').replace(/url\(([^)]+)\)/g,(_,f)=>`url(data:font/woff2;base64,${b64('assets/yazi/'+f)})`);
const yazi=(ad,dosya,agirlik,stil='normal')=>['latin','latin-ext'].map(k=>`@font-face{font-family:'${ad}';font-style:${stil};font-weight:${agirlik};font-display:swap;src:url(data:font/woff2;base64,${b64(`tasarimlar/yazi/${dosya.replace('*',k)}.woff2`)}) format('woff2');unicode-range:${k==='latin'?LATIN:EXT}}`).join('\n');
const T=[
 {ad:'1-hasiye',baslik:'Haşiye',yazi:()=>yazi('Gentium Book Plus','gentium-book-plus-*-400-normal','400')+yazi('Gentium Book Plus','gentium-book-plus-*-700-normal','700')+yazi('Gentium Book Plus','gentium-book-plus-*-400-italic','400','italic')},
 {ad:'2-hikaye',baslik:'Hikâye',yazi:()=>yazi('Bricolage Grotesque','bricolage-grotesque-*-wght-normal','200 800')},
 {ad:'3-gokten-yere',resim:true,baslik:'Gökten yere',yazi:()=>yazi('Familjen Grotesk','familjen-grotesk-*-wght-normal','400 700')},
 {ad:'4-soru-defteri',baslik:'Soru defteri',yazi:()=>yazi('Schibsted Grotesk','schibsted-grotesk-*-wght-normal','400 900')}];
// konu küçük resimleri: node tasarimlar/kucuk-resim.mjs üretir, sahnelerin kendi çizimidir
const KR=fs.existsSync(path.join(kok,'tasarimlar/kucuk-resim.json'))?oku('tasarimlar/kucuk-resim.json'):'{}';
let app=oku('assets/app-tr.js');
app=degis(app,"YEREL=location.protocol==='file:'","YEREL=true");
app=degis(app,"const KMQ=matchMedia('(max-width:640px),(max-width:1100px) and (max-aspect-ratio:9/10)');","const KMQ={matches:true,addEventListener(){},removeEventListener(){}}; // tasarımlarda sahneler her ekranda dokunarak ilerler\n");
app=degis(app,"if(KMQ.matches){const k=8;","if(this.canvas.height>this.canvas.width){const k=8;");
app=degis(app,'if(!gor()){','if(!gor()||!cv.width||!cv.height){').replaceAll('if(!gor()){','if(!gor()||!cv.width||!cv.height){'); // gizli bölümdeki tuval beklesin
const siteCss=oku('assets/site.css').replaceAll('Figtree,','var(--yz),');
const ortakJs=oku('tasarimlar/ortak/ortak.js'),ortakCss=oku('tasarimlar/ortak/ortak.css');
for(const t of T){const d='tasarimlar/'+t.ad+'/';if(!fs.existsSync(path.join(kok,d,'tasarim.js'))){console.log('atlandı',t.ad);continue}
 const js=degis(app,'hashGel();route();','const KRESIM='+(t.resim?KR:'{}')+';\n'+ortakJs+'\n'+oku(d+'tasarim.js')+'\nhashGel();route();').replaceAll('</script','<\\/script');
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
<div id="prog" aria-hidden="true"></div>
${oku(d+'ust.html')}
<main id="app"></main>
<script>${js}</script>
</body>
</html>
`;const f=path.join(cikti,t.ad,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);console.log(t.ad,(html.length/1e6).toFixed(2)+' MB')}
