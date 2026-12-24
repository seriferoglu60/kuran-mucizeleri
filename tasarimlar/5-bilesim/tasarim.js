/* ================= 5 · BİLEŞİM =================
   Eleştiriden sonra dört tasarımın işe yarayan parçaları: sabit kalan ayet (1), dokunarak ilerleyen anlatım (2), küçük resimler (3), kaynak ile itirazın yan yana durması ve soru araması (4).
   Renkler ve yazı tipi bugünkü sitenin aynısı; koyu ve açık tema çalışır. */
const TUMSORU=S.sections.flatMap(s=>s.sorular.map((q,j)=>({s,j,q:q[0],a:q[1]}))),GRUP=[...new Set(S.sections.map(s=>s.grup))],azH=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const SON={al(){try{return S.sections.find(s=>s.id===localStorage.getItem('sonKonu'))}catch(e){}},yaz(id){try{localStorage.setItem('sonKonu',id)}catch(e){}}};
const resim=s=>`<span class="rs-k5">${KRESIM[s.id]?`<img src="${KRESIM[s.id]}" alt="" width="96" height="96">`:`<span lang="ar">${esc(S.ayet[s.hero[0]].ar.split(' ')[0])}</span>`}</span>`;
let gorunum='konu',aranan='',anaY=0,acikSoru=null,acikKalan='';
home=function(){
 navMark('m');const son=SON.al();
 $('app').innerHTML=`<div class="ana5"><header><h1>Kur'an mucizeleri</h1><p>${S.sections.length} konu, ${TUMSORU.length} soru ve itiraz. Her konuda önce ayet, sonra adım adım anlatım, ardından kaynaklar ve itirazlar.</p></header>
  <div class="ara5"><label for="q">Konu, sure ya da soru arayın</label><input id="q" type="search" autocomplete="off" placeholder="demir, Yâsîn, embriyo" value="${esc(aranan)}"></div>
  <div class="ust5"><div class="sec5" role="group" aria-label="Görünüm"><button type="button" data-g="konu">Konular</button><button type="button" data-g="soru">Sorular ve itirazlar</button></div>
   ${son?`<a class="son5" href="${yol(son.id)}">Kaldığınız konu: <b>${esc(son.baslik)}</b></a>`:`<a class="son5" href="${yol('giris')}">Önce ölçüler: <b>${esc(S.sections[0].baslik)}</b></a>`}</div>
  <p id="say" aria-live="polite"></p>
  <div id="konular">${GRUP.map(g=>`<section><h2>${esc(g)}</h2><div class="kl">${S.sections.filter(s=>s.grup===g).map(s=>`<a class="k5" href="${yol(s.id)}" data-t="${esc(O.duz(s.baslik+' '+s.kisa+' '+s.grup+' '+refOf(s.hero)))}">${resim(s)}<span><b>${esc(s.baslik)}</b><small>${esc(refOf(s.hero))}</small><span>${esc(s.kisa)}</span></span></a>`).join('')}</div></section>`).join('')}</div>
  <div id="sorular"><h2 class="vh">Sorular ve itirazlar</h2>${S.sections.map(s=>`<section data-id="${s.id}"><h3><a href="${yol(s.id)}">${esc(s.baslik)}</a></h3>${s.sorular.map(([q,a],j)=>`<details class="sr" data-j="${j}" data-t="${esc(O.duz(s.baslik+' '+q+' '+a))}"><summary>${esc(q)}</summary><p>${esc(a)}</p><p class="sr-a">«${O.meal(s)}» <span>${esc(refOf(s.hero))} · Diyanet Vakfı</span></p><a href="${yol(s.id)}">Ayeti ve anlatımı açın</a></details>`).join('')}</section>`).join('')}</div>
  <p id="bos" hidden>Bu aramayla eşleşen bir konu ya da soru yok. Daha kısa bir kelime deneyin.</p></div>`;
 const kap=[$('konular'),$('sorular')],suz=(k,sec,t)=>{let N=0;k.querySelectorAll('section').forEach(x=>{let n=0;x.querySelectorAll(sec).forEach(e=>{e.hidden=!!t&&!e.dataset.t.includes(t);if(!e.hidden)n++});x.hidden=!n;N+=n});return N};
 // arama yazılınca konular ile sorular birlikte çıkar
 const sur=()=>{const t=O.duz(aranan.trim()),a=suz(kap[0],'.k5',t),b=suz(kap[1],'.sr',t);kap[0].hidden=t?!a:gorunum!=='konu';kap[1].hidden=t?!b:gorunum!=='soru';$('say').textContent=t?`${a} konu, ${b} soru bulundu`:'';$('bos').hidden=!t||a+b>0;document.querySelector('.sec5').hidden=!!t;document.querySelectorAll('.sec5 button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.g===gorunum))};
 $('q').addEventListener('input',e=>{aranan=e.target.value;sur()});document.querySelector('.sec5').addEventListener('click',e=>{const b=e.target.closest('button');if(b){gorunum=b.dataset.g;sur()}});
 $('app').firstElementChild.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;anaY=scrollY;const d=a.closest('.sr');acikSoru=d?+d.dataset.j:null;const o=document.querySelector('.sr[open]');acikKalan=o?o.closest('section').dataset.id+'|'+o.dataset.j:''});
 if(acikKalan){const [a,b]=acikKalan.split('|'),d=document.querySelector(`#sorular section[data-id="${a}"] .sr[data-j="${b}"]`);if(d)d.open=true;acikKalan=''}
 sur();const y=anaY;anaY=0;if(y)requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}));
};
section=function(s,i){
 navMark('m');SON.yaz(s.id);const j0=acikSoru;acikSoru=null;const on=S.sections[i-1],son=S.sections[i+1],z=O.zaman(s),A=O.alintilar(s),sv=O.sahneVar(s),D=s.id==='demir'?O.demirAnlati():null;
 const B=[sv&&['b-anlat','Anlatım'],D&&['b-kelime','Kelime'],ANLATIM[s.id]&&['anlatim','Ayrıntı'],z&&['b-zaman',GAP[s.id].count?'Sayı':'Zaman'],['b-kay','Kaynaklar'],['b-itiraz','İtirazlar'],O.modVar(s)&&['b-mod','İnceleyin']].filter(Boolean);
 $('app').innerHTML=`<div class="srt" id="srt"><div><button type="button" class="srt-a" id="srtA" aria-label="Ayete dön"><b>${esc(refOf(s.hero))}</b> <span>${MARK[s.id]?`«…${esc(MARK[s.id])}…»`:`«${esc(S.ayet[s.hero[0]].tr)}»`}</span></button><nav aria-label="Bölümler">${B.map(([k,a])=>`<button type="button" data-b="${k}">${a}</button>`).join('')}</nav></div></div>
  <article class="kon5"><header class="bas5"><div><p class="grp">${esc(s.grup)} · ${i+1} / ${S.sections.length}</p><h1>${esc(s.baslik)}</h1><p class="hook">${esc(s.kisa)}</p><div class="intro"><p>${esc(s.lead)}</p>${j0!=null?'<button type="button" id="soruya">Az önceki soruya gidin</button>':''}</div></div>
   <div class="ay5${O.ar(s).length>330?' uzun':''}" id="ay5"><p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p><p class="tr">«${O.meal(s)}»</p><p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p>${O.ayetVar(s)?`<details class="dig"><summary>Bu konuda geçen ayetler</summary>${O.digerAyetler(s)}</details>`:''}</div></header>
  ${sv?`<section class="blm gor${s.id==='rum'?' gor-rum':''}" id="b-anlat"><h2>${s.id==='rum'?esc(s.modBaslik):'Görsel anlatım'}</h2>${O.sahne(s)}<p class="note">Çizimler temsilîdir.</p></section>`:''}
  ${D?`<section class="blm dan dan-4" id="b-kelime">${D.map(h=>`<div>${h}</div>`).join('')}</section>`:''}
  ${O.anlatim(s)}
  ${z?`<section class="blm" id="b-zaman">${z}</section>`:''}
  <section class="ter5" aria-label="Kaynaklar ve itirazlar"><div id="b-kay"><h2>Kaynaklar ne diyor?</h2>${A.slice(0,3).join('')}${A.length>3?`<details class="dahas"><summary>${A.length-3} alıntı${s.hadis?' ve hadis':''} daha</summary>${A.slice(3).join('')}</details>`:''}</div>
   <div id="b-itiraz" class="it5"><h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s,s.sorular.length>3?(j0??0):true)}${D?`<p class="dan-s">${esc(D.soru)}</p>`:''}</div></section>
  ${O.modVar(s)?`<section class="blm" id="b-mod">${O.modBaslik(s)}${O.mod(s)}</section>`:''}
  <section class="blm"><details class="dahas"><summary>Kaynak kitaplar (${O.kaynakSay(s)})</summary>${O.kaynakca(s)}</details></section>${PAYLAS()}
  <nav class="sir5" aria-label="Diğer konular">${on?`<a href="${yol(on.id)}">${resim(on)}<span><small>Önceki</small><b>${esc(on.baslik)}</b></span></a>`:'<span></span>'}${son?`<a href="${yol(son.id)}">${resim(son)}<span><small>Sonraki</small><b>${esc(son.baslik)}</b></span></a>`:`<a href="${yol('')}"><span><small>Son konuydu</small><b>Bütün konular</b></span></a>`}</nav></article>`;
 paylasInit(s,i);O.anlatimBagla(s);O.modAc(s);O.sahneAc(s);O.tuslar(e=>O.sahneTus(e)||e.key==='ArrowRight'||e.key==='ArrowLeft'); // ok yalnızca sahnede adım değiştirir; okurken konudan atmaz
 if(j0!=null){const d=document.querySelector(`.it5 details[data-j="${j0}"]`);if(d){d.open=true;d.classList.add('gelen');$('soruya').addEventListener('click',()=>{scrollTo({top:scrollY+d.getBoundingClientRect().top-130,behavior:azH()?'auto':'smooth'});d.querySelector('summary').focus({preventScroll:true})})}}
 const git5=e=>e.scrollIntoView({behavior:azH()?'auto':'smooth',block:'start'}),srt=$('srt'),ay=$('ay5'),BE=B.map(([k])=>$(k)),dug=[...srt.querySelectorAll('nav button')];
 $('srtA').addEventListener('click',()=>scrollTo({top:0,behavior:azH()?'auto':'smooth'}));srt.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)git5($(b.dataset.b))});
 // sahnenin sonundaki "Okumaya devam" bir sonraki bölümün başlığına götürür
 $('app').firstElementChild.nextElementSibling.addEventListener('click',e=>{const b=e.target.closest('.dz-i');if(b&&b.textContent==='Okumaya devam'){e.stopPropagation();git5($(B[1][0]))}},true);
 // ayet ekrandan çıkınca üstte bir satır olarak kalır; telefonda sahne ekranı kaplarken gizlenir
 let bek=0;const bak=()=>{bek=0;const h=innerHeight,g=$('b-anlat'),r=g&&g.querySelector('.sahne,.rs-g'),q=r&&r.getBoundingClientRect(),kapla=innerWidth<900&&q&&q.top<h*.45&&q.bottom>h*.7,a=ay.querySelector('.ref').getBoundingClientRect().bottom<56&&!kapla;srt.classList.toggle('var',a);srt.inert=!a;
  let k=-1;BE.forEach((e,j)=>{if(e.getBoundingClientRect().top<h*.4)k=j});dug.forEach((b,j)=>b.setAttribute('aria-current',j===k))};
 const onS=()=>{if(!bek)bek=requestAnimationFrame(bak)};addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);cleanup.push(()=>{removeEventListener('scroll',onS);removeEventListener('resize',onS);cancelAnimationFrame(bek)});bak();
};
demirPage=section;
// tema değişince sayfa yeniden kuruluyor: sahnenin adımı ve odak yerinde kalsın
$('tema').addEventListener('click',()=>{const n=document.querySelector('.dz-n'),k=n?parseInt(n.textContent)-1:0;setTimeout(()=>{const m=document.querySelector('.dz-n');if(m&&m!==n)for(let j=0;j<k;j++)document.querySelector('.dz-i').click();$('tema').focus({preventScroll:true})})},true);
{const p=document.querySelector('.ft p');p.textContent=p.textContent.replace(' Klavyede ← → ile konular arasında geçebilirsiniz.','')}
