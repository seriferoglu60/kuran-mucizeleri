/* ================= 2 · KARTLAR =================
   Bütün site dokunarak ilerler: ana sayfa tam ekran bir akış, her konu parmakla ilerleyen kartlardan oluşan bir deste. */
document.documentElement.dataset.palet='gece';
window.SAHNEUST=104;
const azHareket=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,GRUP=[...new Set(S.sections.map(s=>s.grup))];
let sonKonu=null;
/* akışın arkasında oynayan tek tuval: o an ekrandaki konunun sahnesi */
function akisTuvali(cv){
 const c=cv.getContext('2d'),oc=document.createElement('canvas'),ox=oc.getContext('2d');yaziSinirla(ox,null);ox.fillText=()=>{};
 let W=0,H=0,id=null,t0=0,al=0,raf=0,eski=0,dur=false;
 const boy=()=>{const d=Math.min(1.5,devicePixelRatio||1);W=innerWidth;H=innerHeight;[cv,oc].forEach(x=>{x.width=W*d;x.height=H*d;x.getContext('2d').setTransform(d,0,0,d,0,0)})};boy();
 const f=t=>{raf=requestAnimationFrame(f);if(document.hidden||dur)return;const dt=Math.min(60,t-eski);eski=t;al=Math.min(1,al+dt/700);
  c.fillStyle='#000';c.fillRect(0,0,W,H);if(!id||!SCN[id])return;const N=(O.metin({id})||[]).length||1;if(!t0)t0=t;
  const p=azHareket()?.0:((t-t0)/3400)%(N),k=Math.floor(p),u=p-k,F=Math.min(N-1,k+SH.ease(SH.seg(u,.72,1))),son=k===N-1&&u>.85?1-(u-.85)/.15:1;
  ox.save();ox.setTransform(1,0,0,1,0,0);ox.clearRect(0,0,oc.width,oc.height);ox.restore();try{SCN[id](ox,W,H,F,t,SH)}catch(e){}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=al*son;c.drawImage(oc,0,0);c.restore()};
 raf=requestAnimationFrame(f);addEventListener('resize',boy);cleanup.push(()=>{cancelAnimationFrame(raf);removeEventListener('resize',boy)});
 return {goster(x){if(x!==id){id=x;t0=0;al=0}},dur(b){dur=b}};
}
const TUMU=GRUP.map(g=>({ad:g,konular:S.sections.filter(s=>s.grup===g)})),listeKur=()=>O.listeKur(TUMU);
// kaldığı kart hatırlanır: Geri, yenileme ya da kapatıp açma başa döndürmez
const YER={al(id){try{return +sessionStorage.getItem('kart-'+id)||0}catch(e){return 0}},yaz(id,k){try{sessionStorage.setItem('kart-'+id,k)}catch(e){}}};
home=function(){
 navMark('m');document.body.className='akista';window.YAZISIZ=false;
 $('app').innerHTML=`<canvas id="akT" aria-hidden="true"></canvas><div class="ak-p" aria-hidden="true"></div><div class="akis" id="akis" tabindex="-1">
  <section class="ak ak-0" data-id=""><div class="ak-m"><h1>Kur'an mucizeleri</h1><p>${S.sections.length} konu, her biri adım adım: önce ayet, sonra anlatım, ardından kaynaklar ve itirazlar.</p><div class="ak-g">${GRUP.map(g=>`<button type="button" data-g="${esc(g)}">${esc(g)} <span>${S.sections.filter(s=>s.grup===g).length}</span></button>`).join('')}</div></div></section>
  ${S.sections.map((s,i)=>`<section class="ak" data-id="${s.id}" data-g="${esc(s.grup)}"><a class="ak-m" href="${yol(s.id)}"><small>${esc(refOf(s.hero))}</small><h2>${esc(s.baslik)}</h2><p>${esc(s.kisa)}</p><span class="git">Konuyu aç</span></a>${SCN[s.id]||s.id==='demir'?'':`<p class="ak-ar" lang="ar" dir="rtl" aria-hidden="true">${esc(S.ayet[s.hero[0]].ar.split(' ').slice(0,4).join(' '))}…</p>`}<span class="ak-s">${esc(s.grup)} · ${i+1} / ${S.sections.length}</span></section>`).join('')}</div>`;
 listeKur();const kap=$('akis'),T=akisTuvali($('akT')),AK=[...kap.children];let k=0;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.55){k=AK.indexOf(e.target);const id=e.target.dataset.id;AK.forEach(a=>a.classList.toggle('on',a===e.target));T.goster(id||'genisleme');if(id)sonKonu=id}}),{root:kap,threshold:[.56]});AK.forEach(a=>io.observe(a));
 const git2=(j,an)=>{const a=AK[Math.max(0,Math.min(AK.length-1,j))];kap.scrollTo({top:a.offsetTop,behavior:an||azHareket()?'instant':'smooth'})};
 $('liste').addEventListener('close',()=>T.dur(false));const durT=()=>T.dur(true);$('tumu').addEventListener('click',durT);cleanup.push(()=>{io.disconnect();$('tumu').removeEventListener('click',durT)});
 kap.querySelector('.ak-g').addEventListener('click',e=>{const b=e.target.closest('button');if(b)git2(AK.findIndex(a=>a.dataset.g===b.dataset.g))});
 if(sonKonu)git2(AK.findIndex(a=>a.dataset.id===sonKonu),true);
 O.tuslar(e=>{if($('liste').open)return 'dur';if(['ArrowDown','ArrowRight','PageDown'].includes(e.key)){git2(k+1);return true}if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key)){git2(k-1);return true}return false});
};
/* sahne motorunun gezgini: düğme ve yazı deste tarafından gösterildiği için yalnızca adım işlevini verir */
let sahneKol=null;
adimGezgini=function(kap,yuzey,yazi,git){let k=0;const d=document.createElement('div');d.className='saklı';d.hidden=true;d.innerHTML=yazi.map(y=>`<div class="dz-k">${y}</div>`).join('');kap.append(d);
 sahneKol={d,N:yazi.length,git(j){if(j!==k){k=j;git(j)}}};return {goster(j){k=j},adim:()=>k,kapat(){d.remove()}}};
section=function(s,i){
 navMark('m');document.body.className='destede';sonKonu=s.id;sahneKol=null;
 const next=S.sections[i+1],z=O.zaman(s),sv=O.sahneVar(s);
 $('app').innerHTML=`<div class="deste" id="ds"><div class="ds-s" id="dsS">${sv?O.sahne(s):`<canvas class="hcv" data-k="${SAHNE[s.id]||'sukun'}" aria-hidden="true"></canvas>`}</div><div class="ds-p" aria-hidden="true"></div>
  <div class="ds-u"><nav class="ds-b" id="dsB" aria-label="Bölümler"></nav><div class="ds-i"><span>${esc(s.baslik)}</span><a href="${yol('')}" id="dsX" aria-label="Akışa dön">Kapat</a></div></div>
  <div class="ds-k" id="dsK"></div>
  <div class="ds-t"><button type="button" id="dsG">Geri</button><span id="dsN" aria-live="off"></span><button type="button" id="dsI">İleri</button></div><p class="vh" id="dsY" aria-live="polite"></p></div>`;
 listeKur();O.sahneAc(s);
 const K=[],ekle=(b,tip,icerik,sa,ek)=>K.push({b,tip,icerik,sa,...ek});
 ekle('Ayet','kapak',`<small>${esc(refOf(s.hero))} · ${esc(s.grup)}</small><h1>${esc(s.baslik)}</h1><p class="hook">${esc(s.kisa)}</p><p>${esc(s.lead)}</p>`,0);
 ekle('Ayet','ayet',`<p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p><p class="tr">«${O.meal(s)}»</p><small>${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</small>${O.ayetVar(s)?`<details class="dig"><summary>Bu konuda geçen ayetler</summary>${O.digerAyetler(s)}</details>`:''}`,0);
 const dan=h=>`<div class="dan"><div>${h}</div></div>`,DA=s.id==='demir'?O.demirAnlati():null;if(DA){ekle('Kelime','metin',dan(DA[0]),0);ekle('Kelime','metin',dan(DA[1]),0)}
 if(sahneKol)[...sahneKol.d.children].forEach((n,k)=>ekle('Anlatım','an',n,k));
 const sonAdim=sahneKol?sahneKol.N-1:0;
 if(DA){ekle('Fayda','metin',dan(DA[2]),sonAdim);ekle('Fayda','metin',dan(DA[3]),sonAdim)}
 if(z)ekle(GAP[s.id].count?'Sayı':'Zaman','zaman',z,sonAdim);
 if(O.modVar(s))ekle('İnceleyin','kaydir',O.modBaslik(s)+O.mod(s),sonAdim,{ilk:()=>O.modAc(s)});
 ekle('Kaynaklar','kaydir',`<h2>Kitaplardan, birebir</h2>${O.alintilar(s).join('')}<h3>Kaynak kitaplar</h3>${O.kaynakca(s)}<p class="vnote">${O.META}</p>`,sonAdim);
 ekle('İtirazlar','kaydir',`<h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s,0)}${DA?`<p class="dan-s">${esc(DA.soru)}</p>`:''}`,sonAdim);
 ekle('Paylaş','kaydir',`${next?`<a class="son" href="${yol(next.id)}"><small>Sıradaki konu</small><b>${esc(next.baslik)}</b><span>${esc(next.kisa)}</span></a>`:`<a class="son" href="${yol('')}"><small>Son konuydu</small><b>Akışa dön</b></a>`}${PAYLAS()}`,sonAdim,{ilk:()=>{paylasInit(s,i);document.querySelectorAll('.pay .rv').forEach(e=>e.classList.add('in'))}});
 const dk=$('dsK');K.forEach(x=>{const e=document.createElement('article');e.className='kt '+x.tip;const ic=document.createElement('div');ic.className='kt-i';typeof x.icerik==='string'?ic.innerHTML=x.icerik:(x.icerik.className='dz-k on',ic.append(x.icerik));e.append(ic);e.inert=true;dk.append(e);x.e=e});
 const B=[...new Set(K.map(x=>x.b))],bE=B.map(b=>{const e=document.createElement('button');e.type='button';e.innerHTML=`<i><u></u></i><span>${esc(b)}</span>`;e.addEventListener('click',()=>git3(K.findIndex(x=>x.b===b)));$('dsB').append(e);return e});
 const ds=$('ds');let k=-1;
 const git3=j=>{if(j<0||j===k)return;if(j>=K.length){next?git(next.id):git('');return}const x=K[j];K.forEach((y,q)=>{y.e.classList.toggle('on',q===j);y.e.inert=q!==j});ds.dataset.tip=x.tip;k=j;window.YAZISIZ=x.tip==='kapak';YER.yaz(s.id,j===K.length-1?0:j);if(x.tip==='ayet')sig();
  if(x.ilk){const f=x.ilk;x.ilk=null;f()}if(sahneKol)sahneKol.git(x.sa);x.e.scrollTop=0;
  bE.forEach((e,q)=>{const n=K.filter(y=>y.b===B[q]),ic=n.indexOf(x),bi=B.indexOf(x.b);e.setAttribute('aria-current',q===bi);e.style.setProperty('--d',q<bi?1:q>bi?0:(ic+1)/n.length)});
  $('dsG').setAttribute('aria-disabled',j===0);$('dsI').textContent=j===K.length-1?(next?'Sıradaki konu':'Akışa dön'):'İleri';$('dsN').textContent=(j+1)+' / '+K.length;$('dsY').textContent=x.tip==='kaydir'?x.b+': '+(x.e.querySelector('h2')||x.e.querySelector('b')).textContent:x.e.textContent.trim();if(j)SFX.pop()};
 $('dsG').addEventListener('click',()=>git3(k-1));$('dsI').addEventListener('click',()=>git3(k+1));const sig=()=>{const x=K.find(y=>y.tip==='ayet');O.sigdir(x.e,[[x.e.querySelector('.ar'),innerWidth<700?20:24],[x.e.querySelector('.tr'),16]])};document.fonts.ready.then(sig);addEventListener('resize',sig);cleanup.push(()=>{removeEventListener('resize',sig);window.YAZISIZ=false});
 git3(Math.min(K.length-1,YER.al(s.id)));
 let bas=null;ds.addEventListener('pointerdown',e=>{bas=e.isPrimary&&!e.target.closest('button,input,a,summary,.ds-u,.ds-t,.modwrap,select,.dig')?{x:e.clientX,y:e.clientY,t:performance.now()}:null});
 ds.addEventListener('pointercancel',()=>{bas=null});
 ds.addEventListener('pointerup',e=>{const b=bas;bas=null;if(!b)return;const dx=e.clientX-b.x,X=Math.abs(dx),Y=Math.abs(e.clientY-b.y);if(X>45&&X>Y*1.5)return git3(k+(dx<0?1:-1));if(K[k].tip==='kaydir'||X>10||Y>10||performance.now()-b.t>400||String(getSelection()))return;git3(k+(e.clientX<innerWidth*.3?-1:1))});
 O.tuslar(e=>{if($('liste').open)return 'dur';if(K[k].tip==='kaydir'&&['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(e.key)&&!e.target.closest('button,a,summary')){const a=e.key==='ArrowUp'||e.key==='PageUp'||(e.key===' '&&e.shiftKey);K[k].e.scrollBy({top:(a?-1:1)*(e.key.startsWith('Arrow')?60:K[k].e.clientHeight*.85),behavior:azHareket()?'auto':'smooth'});return true}if(e.key==='ArrowRight'){git3(k+1);return true}if(e.key==='ArrowLeft'){git3(k-1);return true}if(e.key==='Escape'){git('');return true}
  if(e.key===' '&&K[k].tip!=='kaydir'&&!e.target.closest('button,a,summary')){git3(k+(e.shiftKey?-1:1));return true}return false});
};
demirPage=section;
{const a=about;about=function(){document.body.className='hak';window.YAZISIZ=false;a();listeKur()}}
