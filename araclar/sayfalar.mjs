// Bütün HTML sayfalarını, site haritasını ve önizleme kartlarının listesini üretir.
// Kullanım: node araclar/sayfalar.mjs   (metinler assets/app-tr.js ve assets/app-en.js içindedir)
// İki dil de "Gökten yere" tasarımını kullanır (tasarimlar/3-gokten-yere; assets/tasarim-tr.*, tasarim-en.*).
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import vm from 'node:vm';import {execFileSync} from 'node:child_process';
const kokDizin=path.resolve(import.meta.dirname,'..');process.chdir(kokDizin);
const SITE='https://seriferoglu60.github.io/kuran-mucizeleri/';
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const surum=f=>createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0,8);
const D={
 tr:{on:'',ad:"Kur'an Mucizeleri",menu:'Ana menü',yol:'Yolculuk',ara:'Konu ara',h:'Hakkında',ses:'Site sesleri',atla:'İçeriğe geç',soru:'Sorular ve itirazlar',tum:'Bütün konular',locale:'tr_TR',
  acik:"Kur'an'daki 41 konu: ayet, etkileşimli anlatım, kaynaklar ve itirazlar.",hak:'Bu sunum nasıl hazırlandı, hangi kaynaklar kullanıldı?',
  alt:'Ayetler: Arapça Uthmani metin ve Türkiye Diyanet Vakfı meali (alquran.cloud). Alıntılar verilen kaynak kitaplardan birebir alınmıştır; İngilizce alıntıların Türkçe çevirileri bize aittir. Sayfa numaraları PDF sayfa sırasıdır. Klavyede ← → ile konular arasında geçebilirsiniz.'},
 en:{on:'en/',ad:"Qur'an Miracles",menu:'Main menu',yol:'Journey',ara:'Search',h:'About',ses:'Site sounds',atla:'Skip to content',soru:'Questions and objections',tum:'All topics',locale:'en_US',
  acik:"41 topics from the Qur'an: the verse, an interactive explanation, sources and objections.",hak:'How was this presentation prepared, and which sources were used?',alt:null}};
function oku(l){const js=fs.readFileSync(`assets/app-${l}.js`,'utf8'),satir=js.split('\n').find(x=>x.startsWith('const S={'));
 const S=JSON.parse(satir.slice(8).replace(/;\s*$/,'')),x={SURE:{}};
 for(const m of js.matchAll(/^const SURE=(\{.*?\});/gm))Object.assign(x.SURE,vm.runInNewContext('('+m[1]+')'));
 for(const m of js.matchAll(/^Object\.assign\(SURE,(\{.*?\})\);/gm))Object.assign(x.SURE,vm.runInNewContext('('+m[1]+')'));
 const i=js.indexOf('const refOf='),j=js.indexOf("join(' · ')};",i);x.refOf=vm.runInNewContext('const SURE='+JSON.stringify(x.SURE)+';'+js.slice(i,j+13)+'refOf');return {S,...x}}
// İçerik güvenlik kuralı: yalnızca sitenin kendi dosyaları çalışır. Tek dış kaynak, tilavet sesleri (everyayah.com).
// GitHub Pages başlık (header) ayarına izin vermediği için <meta> ile verilir.
const CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src https://everyayah.com; connect-src 'self'; base-uri 'none'; form-action 'none'";
execFileSync(process.execPath,['tasarimlar/yap.mjs','--site'],{stdio:'inherit'});
const V={tr:{css:surum('assets/tasarim-tr.css'),js:surum('assets/tasarim-tr.js')},en:{css:surum('assets/tasarim-en.css'),js:surum('assets/tasarim-en.js')},yazi:surum('assets/yazi/yazi.css'),css:surum('assets/site.css'),tema:surum('assets/tema.js')};
const altEn=fs.existsSync('en/index.html')?(fs.readFileSync('en/index.html','utf8').match(/<footer class="ft"><div class="wrap"><p>([\s\S]*?)<\/p>/)||[])[1]:'';
D.en.alt=altEn;
const anlatim=id=>{const f=`tasarimlar/anlatim/${id}.json`;if(!fs.existsSync(f))return '';const a=JSON.parse(fs.readFileSync(f,'utf8'));
 return `<h2>Ayrıntılı anlatım</h2>${a.bolumler.map(b=>`<h3>${e(b.baslik)}</h3>${b.paragraflar.map(p=>`<p>${e(p.m)}${p.ayet?` «${e(p.parca)}»`:''}</p>`).join('')}`).join('')}<ol>${a.kaynaklar.map(k=>`<li>${k.url?`<a href="${e(k.url)}">${e(k.ad)}</a>`:e(k.ad)}</li>`).join('')}</ol>`};
const kartlar=[];
// arama sonucunda yarım kalmasın: 160 karakterden uzun açıklama sözcük sınırında kesilir
const kisalt=t=>t.length<=160?t:t.slice(0,158).replace(/[\s,;:.]+\S*$/,'')+'…';
function sayfa(l,id,baslik,aciklama,govde){aciklama=kisalt(aciklama);const d=D[l],derin=(id?1:0)+(l==='en'?1:0),r='../'.repeat(derin)||'./',dk=id?'../':'./',u=id?id+'/':'';
 const adres=x=>SITE+D[x].on+u,kart=SITE+`assets/kart/${l}/${!id||id==='hakkinda'?'ana':id}.jpg`,altHam=l==='en'?d.alt:e(d.alt);
 const [dl,dad]=l==='en'?['tr','Türkçe']:['en','English'];
 const ust=`<header class="ust"><a class="ad" href="${dk}">${e(d.ad)}</a><nav aria-label="${d.menu}"><a href="${dk}" id="nM">${d.yol}</a><button type="button" id="tumu">${d.ara}</button><a href="${dk}hakkinda/" id="nH">${d.h}</a></nav><div class="langsw"><a href="${r}${dl==='en'?'en/':''}${u}" data-kok="${dl==='en'?'en/':'../'}" lang="${dl}" hreflang="${dl}" title="${dad}">${dl.toUpperCase()}</a></div><button type="button" id="sesG" aria-pressed="false" aria-label="${d.ses}" hidden></button><button type="button" id="tema" hidden></button></header>`;
 const html=`<!DOCTYPE html>
<html lang="${l}" data-palet="gece" data-kok="${dk}" data-sayfa="${id}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(baslik)}</title>
<meta name="description" content="${e(aciklama)}">
<link rel="canonical" href="${adres(l)}">
<link rel="alternate" hreflang="tr" href="${adres('tr')}">
<link rel="alternate" hreflang="en" href="${adres('en')}">
<link rel="alternate" hreflang="x-default" href="${adres('tr')}">
<meta property="og:type" content="${id&&id!=='hakkinda'?'article':'website'}">
<meta property="og:site_name" content="${e(d.ad)}">
<meta property="og:locale" content="${d.locale}">
<meta property="og:title" content="${e(baslik)}">
<meta property="og:description" content="${e(aciklama)}">
<meta property="og:url" content="${adres(l)}">
<meta property="og:image" content="${kart}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}assets/simge.svg" type="image/svg+xml">
<link rel="stylesheet" href="${r}assets/yazi/yazi.css?v=${V.yazi}">
<link rel="stylesheet" href="${r}assets/tasarim-${l}.css?v=${V[l].css}">
</head>
<body>
<a class="atla" href="#app">${d.atla}</a>
<div id="prog" aria-hidden="true"></div>
${ust}
<main id="app" tabindex="-1">${govde}</main>
<footer class="ft"><div class="wrap"><p>${altHam}</p></div></footer>
<script src="${r}assets/tasarim-${l}.js?v=${V[l].js}"></script>
</body>
</html>
`;const f=path.join(d.on,u,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);return adres(l)}
const adresler=[];
for(const l of ['tr','en']){const {S,refOf}=oku(l),d=D[l];
 const liste=on=>`<h2>${d.tum}</h2><ul>${S.sections.map(s=>`<li><a href="${on}${s.id}/">${e(s.baslik)}</a> (${e(refOf(s.hero))})</li>`).join('')}</ul>`;
 sayfa(l,'',d.ad,d.acik,`<div class="narrow"><h1>${e(d.ad)}</h1><p>${e(d.acik)}</p>${liste('./')}</div>`);kartlar.push({l,id:'ana',baslik:d.ad,ref:'',ar:S.ayet['17:88'].ar,kisa:d.acik});
 sayfa(l,'hakkinda',`${d.h} | ${d.ad}`,d.hak,`<div class="narrow"><h1>${d.h}</h1><p>${e(d.hak)}</p></div>`);
 for(const s of S.sections){const ref=refOf(s.hero);
  const ay=s.hero.map(k=>`<p class="ar" lang="ar" dir="rtl">${e(S.ayet[k].ar)}</p><p>${e(S.ayet[k].tr)}</p>`).join('');
  sayfa(l,s.id,`${s.baslik} (${ref}) | ${d.ad}`,s.kisa,`<article class="narrow"><h1>${e(s.baslik)}</h1><p>${e(ref)}</p>${ay}<p>${e(s.lead)}</p>${l==='tr'?anlatim(s.id):''}<h2>${d.soru}</h2>${s.sorular.map(q=>`<h3>${e(q[0])}</h3><p>${e(q[1])}</p>`).join('')}${liste('../')}</article>`);
  kartlar.push({l,id:s.id,baslik:s.baslik,ref,ar:s.hero.map(k=>S.ayet[k].ar).join(' '),kisa:s.kisa});if(l==='tr')adresler.push(s.id+'/')}}
// GitHub Pages her derinlikteki yanlış adreste bu sayfayı gösterir; bu yüzden adresler tamdır.
const kokYol=new URL(SITE).pathname;
fs.writeFileSync('404.html',`<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sayfa bulunamadı | Kur'an Mucizeleri</title>
<link rel="icon" href="${kokYol}assets/simge.svg" type="image/svg+xml">
<script src="${kokYol}assets/tema.js?v=${V.tema}"></script>
<link rel="stylesheet" href="${kokYol}assets/yazi/yazi.css?v=${V.yazi}">
<link rel="stylesheet" href="${kokYol}assets/site.css?v=${V.css}">
</head>
<body><main><div class="narrow" style="padding-block:18vh"><h1>Sayfa bulunamadı</h1><p>Bu adreste bir sayfa yok. <a href="${kokYol}">Bütün mucizelere dönün</a>.</p><p lang="en">Page not found. <a href="${kokYol}en/">Go to all miracles</a>.</p></div></main></body>
</html>
`);
const hepsi=['','hakkinda/',...adresler];
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${hepsi.flatMap(u=>['tr','en'].map(l=>`<url><loc>${SITE+D[l].on+u}</loc>${['tr','en'].map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${SITE+D[x].on+u}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(kartlar)); // kartlar.mjs bu listeyi kullanır
console.log('sayfa:',hepsi.length*2,'kart:',kartlar.length);
