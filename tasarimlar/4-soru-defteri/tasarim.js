/* ================= 4 · SORU DEFTERİ =================
   Site iddiayla değil soruyla açılır: ana sayfa, sitedeki bütün soru ve itirazların aranabilir defteri. Konu sayfasında kaynak ile itiraz yan yana, eşit genişlikte durur. */
document.documentElement.dataset.palet='parsomen';
const TUMSORU=S.sections.flatMap(s=>s.sorular.map((q,j)=>({s,j,q:q[0],a:q[1]}))),kucuk=O.duz;
let secGrup='',aranan='',defterY=0,acikSoru=null,acikKalan='';
home=function(){
 navMark('m');const G=[...new Set(S.sections.map(s=>s.grup))];
 $('app').innerHTML=`<div class="dft"><h1>Kur'an mucizeleri</h1><p class="dft-a">${S.sections.length} konu, ${TUMSORU.length} soru ve itiraz. Merak ettiğinizi yazın ya da bir soruyu açın. Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>
  <label class="ara"><span class="ara-e">Sorularda ara</span><input id="q" type="search" autocomplete="off" placeholder="demir, embriyo, yorum" value="${esc(aranan)}"></label>
  <div class="suz"><div class="suz-g" role="group" aria-label="Alan">${['',...G].map(g=>`<button type="button" data-g="${esc(g)}">${esc(g||'Hepsi')}</button>`).join('')}</div><button type="button" id="rast">Bana bir soru seç</button></div><p id="say" aria-live="polite"></p>
  <div id="def">${S.sections.map(s=>`<section class="kn" data-g="${esc(s.grup)}" data-id="${s.id}"><div class="kn-k"><h2><a href="${yol(s.id)}">${esc(s.baslik)}</a></h2><p class="ref">${esc(refOf(s.hero))}</p><p>${esc(s.kisa)}</p></div><div class="kn-s">${s.sorular.map(([q,a],j)=>`<details class="sr" data-j="${j}"><summary>${esc(q)}</summary><div><p>${esc(a)}</p><p class="sr-a">«${O.meal(s)}» <span>${esc(refOf(s.hero))} · Diyanet Vakfı</span></p><a class="tam-a" href="${yol(s.id)}">Ayeti ve anlatımı açın</a></div></details>`).join('')}</div></section>`).join('')}</div><p id="bos" hidden>Bu aramayla eşleşen bir soru yok. Daha kısa bir kelime deneyin.</p></div>`;
 const D=[...document.querySelectorAll('.kn')];
 const sur=()=>{const t=kucuk(aranan.trim());let n=0;D.forEach(k=>{const s=S.sections.find(x=>x.id===k.dataset.id),g=!secGrup||k.dataset.g===secGrup,kt=!t||kucuk(s.baslik+' '+s.kisa+' '+refOf(s.hero)).includes(t);let m=0;k.querySelectorAll('.sr').forEach((d,j)=>{const ok=g&&(kt||kucuk(s.sorular[j].join(' ')).includes(t));d.hidden=!ok;if(ok)m++});k.hidden=!m;n+=m});
  $('say').textContent=t||secGrup?n+' soru':'';$('bos').hidden=n>0;document.querySelectorAll('.suz-g button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===secGrup))};
 $('q').addEventListener('input',e=>{aranan=e.target.value;sur()});document.querySelector('.suz-g').addEventListener('click',e=>{const b=e.target.closest('button');if(b){secGrup=b.dataset.g;sur()}});
 $('rast').addEventListener('click',()=>{const L=[...document.querySelectorAll('.sr')].filter(d=>!d.hidden&&!d.closest('.kn').hidden);if(!L.length)return;const d=L[Math.floor(Math.random()*L.length)];document.querySelectorAll('.sr[open]').forEach(x=>x.open=false);d.open=true;d.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});d.querySelector('summary').focus({preventScroll:true})});
 $('def').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;defterY=scrollY;const ac=document.querySelector('.sr[open]');acikKalan=ac?ac.closest('.kn').dataset.id+'|'+ac.dataset.j:'';const d=a.closest('.sr');acikSoru=d?+d.dataset.j:null});
 if(acikKalan){const [a,b]=acikKalan.split('|'),d=document.querySelector(`.kn[data-id="${a}"] .sr[data-j="${b}"]`);if(d)d.open=true;acikKalan=''}
 sur();const y=defterY;defterY=0;if(y)requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}));
};
section=function(s,i){
 navMark('m');const j0=acikSoru;acikSoru=null;const on=S.sections[i-1],son=S.sections[i+1],z=O.zaman(s),A=O.alintilar(s),sv=O.sahneVar(s);
 $('app').innerHTML=`<article class="kon"><p class="geri-l"><a href="${yol('')}">Bütün sorular</a><span>${esc(s.grup)}</span></p>
  <header class="kon-b"><div><h1>${esc(s.baslik)}</h1><p class="hook">${esc(s.kisa)}</p><p class="intro">${esc(s.lead)}</p></div>
   <div class="kon-a"><p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p><p class="tr">«${O.meal(s)}»</p><p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p>${sv?`<button type="button" class="izle">${s.id==='rum'?'Haritayı adım adım izleyin':'Görsel anlatımı izleyin'}</button>`:''}${O.ayetVar(s)?`<details class="dig"><summary>Bu konuda geçen ayetler</summary>${O.digerAyetler(s)}</details>`:''}</div></header>
  <section class="ter" aria-label="Kaynaklar ve itirazlar"><div class="ter-s"><h2>Kaynaklar ne diyor?</h2>${A.slice(0,3).join('')}${A.length>3?`<details class="dahas"><summary>${A.length-3} alıntı${s.hadis?' ve hadis':''} daha</summary>${A.slice(3).join('')}</details>`:''}</div>
   <div class="ter-s it"><h2>Sorular ve itirazlar</h2><p class="it-l">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s,s.sorular.length>4?(j0??0):true)}${s.id==='demir'?`<p class="dan-s">${esc(O.demirAnlati().soru)}</p>`:''}</div></section>
  ${s.id==='demir'?`<section class="blm dan dan-4">${O.demirAnlati().map(h=>`<div>${h}</div>`).join('')}</section>`:''}
  ${sv?`<section class="blm gor${s.id==='rum'?' gor-rum':''}"><h2>${s.id==='rum'?esc(s.modBaslik):'Adım adım izleyin'}</h2>${O.sahne(s)}<p class="note">Çizimler temsilîdir.</p></section>`:''}
  ${z||O.modVar(s)?`<section class="blm ek${z&&O.modVar(s)?' iki':''}">${z?`<div>${z}</div>`:''}${O.modVar(s)?`<div>${O.modBaslik(s)}${O.mod(s)}</div>`:''}</section>`:''}
  <section class="blm"><h2>Kaynak kitaplar</h2>${O.kaynakca(s)}</section>${PAYLAS()}
  <nav class="sir" aria-label="Diğer konular">${on?`<a href="${yol(on.id)}"><small>Önceki</small>${esc(on.baslik)}<span>${esc(on.sorular[0][0])}</span></a>`:'<span></span>'}${son?`<a href="${yol(son.id)}"><small>Sonraki</small>${esc(son.baslik)}<span>${esc(son.sorular[0][0])}</span></a>`:`<a href="${yol('')}"><small>Son konu</small>Sorulara dön</a>`}</nav></article>`;
 const iz=document.querySelector('.izle');if(iz)iz.addEventListener('click',()=>{document.querySelector('.gor').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});const b=document.querySelector('.dz-i');if(b)b.focus({preventScroll:true})});
 paylasInit(s,i);O.modAc(s);O.sahneAc(s);O.tuslar(O.sahneTus);
 if(j0!=null){const d=document.querySelector(`.it details[data-j="${j0}"]`);if(d){d.open=true;d.classList.add('gelen')}}
};
demirPage=section;
