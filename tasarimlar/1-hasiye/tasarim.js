/* ================= 1 · HAŞİYE =================
   Klasik tefsir sayfası: ayet ortada durur, açıklama kenarda (haşiye) akar. Ayet hiç gözden kaybolmaz. */
document.documentElement.dataset.palet='parsomen';
const SIRALI=S.sections.map((s,i)=>({s,i,sure:+s.hero[0].split(':')[0],ayet:+s.hero[0].split(':')[1]})).sort((a,b)=>a.sure-b.sure||a.ayet-b.ayet);
let fihristSira='mushaf';
home=function(){
 navMark('m');
 const satir=x=>`<a class="fs" href="${yol(x.s.id)}" data-t="${esc((x.s.baslik+' '+x.s.kisa+' '+x.s.grup+' '+refOf(x.s.hero)).toLocaleLowerCase('tr'))}"><span class="fs-r">${esc(refOf(x.s.hero))}</span><span class="fs-b">${esc(x.s.baslik)}</span><span class="fs-n" aria-hidden="true"></span><span class="fs-a" lang="ar" dir="rtl" aria-hidden="true">${esc(S.ayet[x.s.hero[0]].ar.split(' ').slice(0,3).join(' '))}</span><span class="fs-k">${esc(x.s.kisa)}</span></a>`;
 const varOlan=new Map();SIRALI.forEach(x=>{if(!varOlan.has(x.sure))varOlan.set(x.sure,[]);varOlan.get(x.sure).push(x)});
 $('app').innerHTML=`<div class="fih">
  <header class="fih-u"><h1>Kur'an mucizeleri</h1><p>${S.sections.length} konu, mushaftaki yerlerine göre dizildi. Bir ayeti açın: ayet sayfada sabit durur, açıklaması kenarında ilerler.</p></header>
  <div class="serit" aria-label="Mushaf şeridi: konuların geçtiği sureler"><div class="serit-c">${Array.from({length:114},(_,k)=>{const v=varOlan.get(k+1);return v?`<button type="button" class="v" data-sure="${k+1}" style="--n:${v.length}" aria-label="${esc(SURE[k+1])} suresi, ${v.length} konu"><i></i></button>`:'<span><i></i></span>'}).join('')}</div><div class="serit-y"><span>1. sure</span><output id="srY">Çizgi mushafın 114 suresidir; kırmızılara dokunun.</output><span>114. sure</span></div></div>
  <div class="fih-a"><label><span class="vh">Fihristte ara</span><input id="q" type="search" placeholder="Ara: demir, Yâsîn, 55:19" autocomplete="off"></label><div class="sec" role="group" aria-label="Sıralama"><button type="button" data-s="mushaf">Mushaf sırası</button><button type="button" data-s="konu">Konulara göre</button></div></div>
  <div id="liste"></div><p id="bos" hidden>Bu aramayla eşleşen bir konu yok.</p></div>`;
 const dok=()=>{const L=$('liste');L.className='liste '+fihristSira;
  if(fihristSira==='mushaf')L.innerHTML=[...varOlan].map(([n,v])=>`<section id="sr${n}"><h2><span>${n}</span>${esc(SURE[n])}</h2>${v.map(satir).join('')}</section>`).join('');
  else L.innerHTML=[...new Set(S.sections.map(s=>s.grup))].map(g=>`<section><h2>${esc(g)}</h2>${S.sections.map((s,i)=>({s,i})).filter(x=>x.s.grup===g).map(satir).join('')}</section>`).join('');
  document.querySelectorAll('.sec button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===fihristSira));sur()};
 const sur=()=>{const t=$('q').value.trim().toLocaleLowerCase('tr');let n=0;document.querySelectorAll('.liste section').forEach(sec=>{let m=0;sec.querySelectorAll('.fs').forEach(a=>{const ok=!t||a.dataset.t.includes(t);a.hidden=!ok;if(ok)m++});sec.hidden=!m;n+=m});$('bos').hidden=n>0};
 $('q').addEventListener('input',sur);
 document.querySelector('.sec').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fihristSira=b.dataset.s;dok()}});
 document.querySelector('.serit-c').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('q').value='';if(fihristSira!=='mushaf')fihristSira='mushaf';dok();const h=$('sr'+b.dataset.sure);document.querySelectorAll('.liste .sec-on').forEach(x=>x.classList.remove('sec-on'));h.classList.add('sec-on');h.scrollIntoView({block:'center',behavior:RED1()?'auto':'smooth'})});
 const anlat=e=>{const b=e.target.closest('button');if(b)$('srY').textContent=SURE[b.dataset.sure]+': '+varOlan.get(+b.dataset.sure).map(x=>x.s.baslik).join(' · ')};
 document.querySelector('.serit-c').addEventListener('pointerover',anlat);document.querySelector('.serit-c').addEventListener('focusin',anlat);
 dok();
};
const RED1=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
section=function(s){
 navMark('m');
 const p=SIRALI.findIndex(x=>x.s===s),on=SIRALI[p-1],son=SIRALI[p+1];
 const z=O.zaman(s),A=O.alintilar(s);
 const Y=[['konu','Ayet',`<h1>${esc(s.baslik)}</h1><p class="hook">${esc(s.kisa)}</p><p>${esc(s.lead)}</p>`],
  O.sahneVar(s)&&['anlatim','Anlatım',`<h2>${s.id==='rum'?esc(s.modBaslik):'Görsel anlatım'}</h2>`+O.sahne(s)+'<p class="note">Çizimler temsilîdir.</p>'],
  z&&['zaman',GAP[s.id].count?'Sayı':'Zaman',`<h2>${GAP[s.id].count?'Rakamlarla':'Aradan geçen zaman'}</h2>`+z],
  O.modVar(s)&&['incele','İnceleyin',O.modBaslik(s)+O.mod(s)],
  ['kaynak','Kaynaklar',`<h2>Kitaplardan, birebir</h2>${A.join('')}<details class="kay"><summary>Kaynak kitaplar (${s.kaynaklar.length})</summary>${O.kaynakca(s)}</details>`],
  ['itiraz','İtirazlar',`<h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s,0)}`]].filter(Boolean);
 $('app').innerHTML=`<div class="sayfa">
  <aside class="metin" aria-label="Ayet"><div class="cetvel"><div class="m-u"><span>${esc(refOf(s.hero))}</span><button type="button" id="mAc" aria-expanded="false">Tamamını oku</button></div>
   <div class="m-g"><p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p><p class="tr">«${O.meal(s)}»</p><p class="m-k">Meal: Türkiye Diyanet Vakfı</p></div><p class="m-p">«${esc(O.parca(s))}»</p></div></aside>
  <div class="hasiye" id="has">${Y.map(([k,ad,h],j)=>`<section class="yp" id="yp-${k}" data-k="${j}" aria-label="${esc(ad)}"><span class="no" aria-hidden="true">${O.AR(j+1)}</span><div class="yp-i">${h}${k==='konu'?`<div class="dig"><h3>Bu konuda geçen ayetler</h3>${O.digerAyetler(s)}</div>`:''}</div></section>`).join('')}
   <div class="pay-k">${PAYLAS()}</div>
   <nav class="sir" aria-label="Mushaf sırasında">${on?`<a href="${yol(on.s.id)}"><small>Mushafta önceki · ${esc(refOf(on.s.hero))}</small>${esc(on.s.baslik)}</a>`:'<span></span>'}${son?`<a href="${yol(son.s.id)}"><small>Mushafta sonraki · ${esc(refOf(son.s.hero))}</small>${esc(son.s.baslik)}</a>`:`<a href="${yol('')}"><small>Mushafın sonu</small>Fihriste dön</a>`}</nav></div>
  <nav class="ayrac" aria-label="Sayfa bölümleri">${Y.map(([k,ad],j)=>`<button type="button" data-k="${j}">${esc(ad)}</button>`).join('')}</nav></div>`;
 paylasInit(s,S.sections.indexOf(s));O.modAc(s);O.sahneAc(s);
 const dar=matchMedia('(max-width:899px)'),yp=[...document.querySelectorAll('.yp')],ay=[...document.querySelectorAll('.ayrac button')],kap=$('app').firstElementChild;let k=0;
 const isaret=j=>{k=j;ay.forEach((b,i)=>b.setAttribute('aria-current',i===j));const b=ay[j],n=b.parentElement;n.scrollTo({left:b.offsetLeft-n.clientWidth/2+b.offsetWidth/2,behavior:RED1()?'auto':'smooth'})};
 const ac=(j,kay=true)=>{isaret(j);yp.forEach((y,i)=>y.classList.toggle('acik',i===j));kap.classList.toggle('sonda',j===yp.length-1);if(kay&&dar.matches)scrollTo({top:0,behavior:'instant'})};
 ay.forEach((b,j)=>b.addEventListener('click',()=>{if(dar.matches)ac(j);else{isaret(j);yp[j].scrollIntoView({behavior:RED1()?'auto':'smooth',block:'start'})}}));
 ac(0,false);
 const io=new IntersectionObserver(es=>{if(dar.matches)return;const v=es.filter(e=>e.isIntersecting).pop();if(v)isaret(+v.target.dataset.k)},{rootMargin:'-35% 0px -60% 0px'});yp.forEach(y=>io.observe(y));cleanup.push(()=>io.disconnect());
 $('mAc').addEventListener('click',()=>{const a=kap.classList.toggle('m-acik');$('mAc').setAttribute('aria-expanded',a);$('mAc').textContent=a?'Kısalt':'Tamamını oku'});
 // telefonda anlatımın sonundaki "Okumaya devam" bir sonraki yaprağı açar
 kap.addEventListener('click',e=>{const b=e.target.closest('.dz-i');if(b&&b.textContent==='Okumaya devam'&&dar.matches){e.stopPropagation();ac(Math.min(k+1,yp.length-1))}},true);
 O.tuslar(O.sahneTus);
};
demirPage=section;
