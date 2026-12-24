
/* ================= AYETİ DİNLE =================
   Ses gerçek kâri kayıtlarıdır (everyayah.com); yapay ses yoktur. SESZAMAN: kelime başlangıçları (ms), araclar/ses-zaman.mjs üretir.
   ZAMANI olmayan kâride yalnız okunan ayet işaretlenir. */
const DINLE=(()=>{
 const Y={dinle:'Dinle',duraklat:'Duraklat',devam:'Devam et',yeniden:'Yeniden dene',okuyan:'Okuyan',tekrar:'Tekrarla',yukleniyor:'Yükleniyor',hata:'Ses yüklenemedi. İnternet bağlantınızı denetleyip yeniden deneyin.',kelime:'Bir kelimeye dokunursanız okuma oradan başlar.',git:'Okunan ayete git',kaynak:'Kayıtlar',izin:'Okumayı sürdürmek için dokunun.',yavas:'Bağlantı yavaş ya da kesik. Düzelince okuma kaldığı yerden sürer.'};
 const KARI=[['Husary_64kbps','Mahmûd Halîl el-Husarî'],['Alafasy_128kbps','Mişârî Râşid el-Afâsî'],['Minshawy_Murattal_128kbps','Muhammed Sıddîk el-Minşâvî'],['Yasser_Ad-Dussary_128kbps','Yâsir ed-Dûserî']];
 const adres=(ka,k)=>`https://everyayah.com/data/${ka}/${k.split(':').map(x=>x.padStart(3,'0')).join('')}.mp3`;
 const harfli=w=>/[\u0621-\u064a\u0671]/.test(w);
 let kari=KARI[0][0];try{const k=localStorage.getItem('kari');if(KARI.some(x=>x[0]===k))kari=k}catch(e){}
 const ok='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',PL='M8 5v14l11-7z',PA='M7 5h3.5v14H7zM13.5 5H17v14h-3.5z';
 // ayet metni: görünen yazı aynıdır, kelimeler işaretlenebilsin diye ayrı ayrı sarılır
 const metin=ks=>ks.map(k=>`<span class="ay" data-k="${k}">${S.ayet[k].ar.split(' ').map(w=>harfli(w)?`<span class="kl">${esc(w)}</span>`:esc(w)).join(' ')}</span>`).join(' ۝ ');
 const dugme=ks=>`<button type="button" class="dl-b" data-ks="${ks.join(' ')}" aria-label="${Y.dinle}: ${esc(refOf(ks))}">${ok}<span>${Y.dinle}</span></button>`;
 const kutu=ks=>`<div class="dl" data-dl><div class="dl-s">${dugme(ks)}<label class="dl-k"><span>${Y.okuyan}</span><select>${KARI.map(([a,b])=>`<option value="${a}"${a===kari?' selected':''}>${esc(b)}</option>`).join('')}</select></label><button type="button" class="dl-t" aria-pressed="false">${Y.tekrar}</button></div><div class="dl-c" aria-hidden="true"><i></i></div><p class="dl-n"><span class="dl-i">${Y.kelime}</span> ${Y.kaynak}: <a href="https://everyayah.com/" target="_blank" rel="noopener">EveryAyah.com</a></p></div>`;
 const kucuk=ks=>`<div class="dl" data-dl>${dugme(ks)}</div>`;
 // kok: .dl kutularını ve hemen önlerindeki ayet metnini (.ar) içeren bölüm
 const bagla=kok=>{
  if(!kok||!kok.querySelector('.dl'))return;
  const au=new Audio(),on=new Audio();au.preload='none';on.preload='auto';
  let g=null,ks=[],i=-1,cal=false,tekrar=false,raf=0,hedefKelime=-1,gorunur=true,kls=[],zmn=null,sonK=-1,rid=0,hedefT=-1,hedefId=0,yukT=0,duyT=0;
  const bas=document.querySelector('.ust'),cb=document.createElement('div');cb.className='cal';cb.hidden=true;
  cb.innerHTML=`<button type="button" class="cal-b" aria-label="${Y.dinle}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PL}" fill="currentColor"/></svg></button><button type="button" class="cal-a" aria-label="${Y.git}"></button>`;if(bas)bas.prepend(cb);
  const dls=kok.querySelector('.dl-s'),kb=dls&&dls.parentElement,durum=document.createElement('p');durum.className='dl-d';durum.setAttribute('role','status');durum.setAttribute('aria-live','polite');durum.setAttribute('aria-atomic','true');if(kb)kb.append(durum);
  const yazi=()=>g&&g.previousElementSibling;
  const duyur=t=>{clearTimeout(duyT);durum.textContent='';if(!t)return;const id=rid;duyT=setTimeout(()=>{if(id===rid)durum.textContent=t},30)};
  const bekle=()=>{clearTimeout(yukT);const id=rid;yukT=setTimeout(()=>{if(id!==rid||!cal||au.readyState>2)return;duyur(Y.yukleniyor);yukT=setTimeout(()=>{if(id===rid&&cal&&au.readyState<3)duyur(Y.yavas)},8000)},400)};
  const onTemiz=()=>{if(on.getAttribute('src')){on.removeAttribute('src');on.load()}};
  const onYukle=()=>{if(!cal||i<0||(navigator.connection&&navigator.connection.saveData))return;const nx=i+1<ks.length?ks[i+1]:(tekrar&&ks.length>1?ks[0]:null);if(!nx)return;const u=adres(kari,nx);if(on.src!==u)on.src=u};
  const serit=()=>{const v=!!g&&i>=0&&!gorunur;cb.hidden=!v;if(bas)bas.classList.toggle('caliyor',v)};
  const io=new IntersectionObserver(e=>{const f=e.filter(x=>x.target===g);if(f.length){gorunur=f[f.length-1].isIntersecting;serit()}},{rootMargin:'-60px 0px 0px 0px'});
  const ms=navigator.mediaSession;
  const meta=()=>{if(!ms||!window.MediaMetadata||i<0||!ks[i])return;const kr=KARI.find(x=>x[0]===kari),ad=document.querySelector('.ust .ad');ms.metadata=new MediaMetadata({title:refOf([ks[i]]),artist:kr?kr[1]:'',album:ad?ad.textContent:''})};
  const konum=()=>{if(!ms||!ms.setPositionState)return;try{if(i<0||!isFinite(au.duration)||!(au.duration>0))ms.setPositionState(null);else ms.setPositionState({duration:au.duration,playbackRate:au.playbackRate||1,position:Math.min(au.currentTime,au.duration)})}catch(e){}};
  const ui=et=>{if(!g)return;const b=g.querySelector('.dl-b'),r=i>=0&&ks[i]?refOf([ks[i]]):'';b.querySelector('span').textContent=et;b.setAttribute('aria-label',et+': '+refOf(ks));b.querySelector('path').setAttribute('d',cal?PA:PL);g.classList.toggle('caliyor',cal);
   const c=cb.querySelector('.cal-b'),ca=cb.querySelector('.cal-a');c.setAttribute('aria-label',et+': '+(r||refOf(ks)));c.querySelector('path').setAttribute('d',cal?PA:PL);ca.textContent=r;ca.setAttribute('aria-label',r?r+', '+Y.git:Y.git);serit();
   if(ms)ms.playbackState=i<0?'none':cal?'playing':'paused'};
  const sil=()=>{kok.querySelectorAll('.kl.on,.ay.on,[aria-current]').forEach(e=>{e.classList.remove('on');e.removeAttribute('aria-current')});sonK=-1};
  const dolu=u=>{const c=g&&g.querySelector('.dl-c i');if(c)c.style.width=(u*100).toFixed(1)+'%'};
  const isaretle=()=>{const d=au.duration,f=isFinite(d)&&d>0?Math.min(1,Math.max(0,au.currentTime/d)):0;dolu(i<0||!ks.length?0:(i+f)/ks.length);if(!zmn)return;const t=au.currentTime*1000;let j=-1;for(let n=0;n<zmn.length;n++)if(zmn[n]>=0&&zmn[n]<=t)j=n;
   if(j!==sonK){if(kls[sonK])kls[sonK].classList.remove('on');if(kls[j])kls[j].classList.add('on');sonK=j}};
  const don=()=>{isaretle();raf=cal?requestAnimationFrame(don):0};
  const atla=()=>{if(hedefT<0||hedefId!==rid||au.readyState<1)return;const d=au.duration,t=isFinite(d)&&d>0?Math.min(hedefT,Math.max(0,d-.05)):hedefT;if(au.seekable&&!au.seekable.length&&au.readyState<3)return;try{au.currentTime=t;if(Math.abs(au.currentTime-t)<.15||au.readyState>=3){hedefT=-1;isaretle();konum()}}catch(e){}};
  const hata=()=>{rid++;hedefT=-1;clearTimeout(yukT);cal=false;cancelAnimationFrame(raf);au.pause();duyur(Y.hata);ui(Y.yeniden);konum()};
  const oynat=()=>{const id=rid,p=au.play();document.dispatchEvent(new CustomEvent('ses-basla',{detail:au}));if(au.readyState<3)bekle();if(p&&p.then)p.then(()=>{if(id===rid&&cal){clearTimeout(yukT);duyur('');cancelAnimationFrame(raf);don();konum()}}).catch(e=>{if(id!==rid||e.name==='AbortError')return;if(e.name==='NotAllowedError'){dur();duyur(Y.izin);return}hata()})};
  const ayet=n=>{if(!g||!ks.length)return;rid++;hedefT=-1;clearTimeout(yukT);sil();if(n>=ks.length){if(tekrar)n=0;else{i=-1;cal=false;cancelAnimationFrame(raf);duyur('');dolu(0);ui(Y.dinle);konum();onTemiz();return}}
   const y=yazi(),k=ks[n],a=y&&y.querySelector(`.ay[data-k="${k}"]`);if(!a){i=-1;cal=false;cancelAnimationFrame(raf);ui(Y.dinle);konum();return}
   i=n;kls=[...a.querySelectorAll('.kl')];zmn=(SESZAMAN[kari]||{})[k]||null;a.classList.toggle('on',ks.length>1||!zmn);a.setAttribute('aria-current','true');
   const u=adres(kari,k),ayni=au.src===u&&!au.error&&(au.readyState>=1||au.networkState===2);
   let h=hedefKelime;hedefKelime=-1;if(h>=0&&zmn)while(h>=0&&zmn[h]<0)h--;const t=h>=0&&zmn&&zmn[h]>=0?zmn[h]/1000:-1;
   if(ayni){if(t>=0){hedefT=t;hedefId=rid;atla()}else if(au.readyState>=1)try{au.currentTime=0}catch(e){}}
   else{if(on.src&&on.src!==u)onTemiz();if(t>=0){hedefT=t;hedefId=rid}au.src=u}
   meta();duyur('');ui(Y.duraklat);isaretle();oynat()};
  const sec=y=>{if(g===y)return;rid++;hedefT=-1;clearTimeout(yukT);duyur('');if(g){cal=false;cancelAnimationFrame(raf);au.pause();onTemiz();sil();dolu(0);i=-1;ui(Y.dinle);konum();io.unobserve(g)}g=y;ks=y.querySelector('.dl-b').dataset.ks.split(' ').filter(Boolean);i=-1;gorunur=true;if(durum.parentElement!==y)y.append(durum);io.observe(y)};
  const dur=()=>{rid++;hedefT=-1;cal=false;cancelAnimationFrame(raf);clearTimeout(yukT);au.pause();duyur('');ui(Y.devam);konum()};
  const surdur=()=>{if(!g)return;cal=true;if(i<0)ayet(0);else if(au.error||au.networkState===3||!au.getAttribute('src'))ayet(i);else{rid++;duyur('');ui(Y.duraklat);oynat()}};
  const degis=()=>cal?dur():surdur();
  const notu=()=>{if(kb){const n=kb.querySelector('.dl-i');if(n)n.hidden=!SESZAMAN[kari]}kok.classList.toggle('kelimeli',!!SESZAMAN[kari])};notu();
  kok.addEventListener('click',e=>{const b=e.target.closest('.dl-b');if(b){sec(b.closest('.dl'));degis();return}
   const tt=e.target.closest('.dl-t');if(tt){tekrar=!tekrar;tt.setAttribute('aria-pressed',String(tekrar));if(cal&&tekrar&&i===ks.length-1)onYukle();return}
   // kelimeye dokununca oradan okur; metin seçiliyorsa karışmaz
   const w=e.target.closest('.kl'),sl=getSelection();if(!w||!SESZAMAN[kari]||(sl&&String(sl)))return;const p=w.closest('.ar'),y=p&&p.nextElementSibling;if(!y||!y.matches('.dl'))return;
   const a=w.closest('.ay'),b2=y.querySelector('.dl-b'),ix=a&&b2&&(SESZAMAN[kari]||{})[a.dataset.k]?b2.dataset.ks.split(' ').indexOf(a.dataset.k):-1;if(ix<0)return;
   sec(y);hedefKelime=[...a.querySelectorAll('.kl')].indexOf(w);cal=true;ayet(ix)});
  if(kb){const sl=kb.querySelector('select');if(sl)sl.addEventListener('change',e=>{kari=e.target.value;try{localStorage.setItem('kari',kari)}catch(x){}notu();onTemiz();if(i<0)return;if(cal)ayet(i);else{rid++;hedefT=-1;clearTimeout(yukT);au.pause();if(au.getAttribute('src')){au.removeAttribute('src');au.load()}sil();dolu(ks.length?i/ks.length:0);duyur('');ui(Y.devam);meta();konum()}})}
  cb.querySelector('.cal-b').addEventListener('click',degis);cb.querySelector('.cal-a').addEventListener('click',()=>{const y=yazi();if(!y)return;(y.querySelector('.ay.on')||y).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});const b=g&&g.querySelector('.dl-b');if(b)b.focus({preventScroll:true})});
  au.addEventListener('loadedmetadata',()=>{atla();konum()});au.addEventListener('canplay',()=>{atla();clearTimeout(yukT);if(cal)duyur('')});au.addEventListener('canplaythrough',onYukle);au.addEventListener('durationchange',konum);au.addEventListener('seeked',()=>{isaretle();konum()});
  au.addEventListener('ended',()=>{if(cal&&au.ended)ayet(i+1)});au.addEventListener('waiting',()=>{if(cal)bekle()});au.addEventListener('playing',()=>{clearTimeout(yukT);duyur('');atla();meta();konum();if(cal){cancelAnimationFrame(raf);don()}});au.addEventListener('error',()=>{if(cal&&au.getAttribute('src'))hata()});
  // telefon kulaklığından ya da kilit ekranından durdurulursa düğme de değişsin
  au.addEventListener('pause',()=>{if(cal&&au.paused&&!au.ended&&!au.error)dur()});
  const sus=e=>{if(e.detail!==au&&cal)dur()};document.addEventListener('ses-basla',sus);
  const gor=()=>{if(!document.hidden&&cal){isaretle();konum()}};document.addEventListener('visibilitychange',gor);
  const MS={play:()=>{if(g&&!cal)surdur()},pause:()=>{if(cal)dur()},stop:()=>{if(g&&i>=0){rid++;hedefT=-1;cal=false;cancelAnimationFrame(raf);clearTimeout(yukT);au.pause();sil();dolu(0);i=-1;duyur('');ui(Y.dinle);konum();onTemiz()}},previoustrack:()=>{if(g&&i>=0){cal=true;ayet(Math.max(0,i-1))}},nexttrack:()=>{if(g&&i>=0&&(i<ks.length-1||tekrar)){cal=true;ayet(i+1)}},seekto:d=>{if(g&&i>=0&&isFinite(au.duration)&&d&&d.seekTime!=null){try{au.currentTime=Math.max(0,Math.min(d.seekTime,au.duration));isaretle();konum()}catch(e){}}}};
  if(ms)for(const a in MS)try{ms.setActionHandler(a,MS[a])}catch(e){}
  cleanup.push(()=>{rid++;hedefT=-1;cal=false;cancelAnimationFrame(raf);clearTimeout(yukT);clearTimeout(duyT);document.removeEventListener('ses-basla',sus);document.removeEventListener('visibilitychange',gor);io.disconnect();au.pause();if(au.getAttribute('src')){au.removeAttribute('src');au.load()}onTemiz();cb.remove();if(bas)bas.classList.remove('caliyor');if(ms){ms.metadata=null;ms.playbackState='none';try{if(ms.setPositionState)ms.setPositionState(null)}catch(e){}for(const a in MS)try{ms.setActionHandler(a,null)}catch(e){}}})};
 return {metin,kutu,kucuk,bagla}
})();
// Hakkında: kayıtların ve kelime zamanlarının kaynağı (CC BY 4.0 adın anılmasını ister)
{const a=about;about=function(){a();$('app').querySelector('.pr').insertAdjacentHTML('beforeend','<div><b>Ayetlerin okunuşu</b><p>Ayetleri yapay ses değil, tanınmış kâriler okur. Kayıtlar <a href="https://everyayah.com/" target="_blank" rel="noopener">EveryAyah.com</a> arşivinden çalınır. Okunan kelimeyi gösteren zamanlar <a href="https://github.com/cpfair/quran-align" target="_blank" rel="noopener">quran-align</a> verisidir (cpfair, CC BY 4.0). Zamanlar bilgisayarla çıkarıldığı için işaret bazen az önde ya da geride kalabilir.</p></div>')}}
