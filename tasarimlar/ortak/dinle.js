
/* ================= AYETİ DİNLE =================
   Ses gerçek kâri kayıtlarıdır (everyayah.com); yapay ses yoktur. SESZAMAN: kelime başlangıçları (ms), araclar/ses-zaman.mjs üretir.
   ZAMANI olmayan kâride yalnız okunan ayet işaretlenir. */
const DINLE=(()=>{
 const Y={dinle:'Dinle',duraklat:'Duraklat',devam:'Devam et',yeniden:'Yeniden dene',okuyan:'Okuyan',tekrar:'Tekrarla',yukleniyor:'Yükleniyor',hata:'Ses yüklenemedi. İnternet bağlantınızı denetleyip yeniden deneyin.',kelime:'Bir kelimeye dokunursanız okuma oradan başlar.',git:'Okunan ayete git',kaynak:'Kayıtlar'};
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
  const au=new Audio(),on=new Audio();au.preload='none';on.preload='auto';
  let g=null,ks=[],i=-1,cal=false,tekrar=false,raf=0,hedefKelime=-1,gorunur=true,kls=[],zmn=null,sonK=-1;
  const bas=document.querySelector('.ust'),cb=document.createElement('div');cb.className='cal';cb.hidden=true;
  cb.innerHTML=`<button type="button" class="cal-b"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor"/></svg></button><button type="button" class="cal-a" aria-label="${Y.git}"></button>`;bas.prepend(cb);
  const kb=kok.querySelector('.dl-s').parentElement,durum=document.createElement('p');durum.className='dl-d';durum.setAttribute('role','status');
  const yazi=()=>g.previousElementSibling;
  const serit=()=>{const v=!!g&&i>=0&&!gorunur;cb.hidden=!v;bas.classList.toggle('caliyor',v)};
  const io=new IntersectionObserver(e=>{gorunur=e[e.length-1].isIntersecting;serit()},{rootMargin:'-60px 0px 0px 0px'});
  const ui=et=>{if(!g)return;const b=g.querySelector('.dl-b');b.querySelector('span').textContent=et;b.setAttribute('aria-label',et+': '+refOf(ks));b.querySelector('path').setAttribute('d',cal?PA:PL);g.classList.toggle('caliyor',cal);
   const c=cb.querySelector('.cal-b');c.setAttribute('aria-label',et);c.querySelector('path').setAttribute('d',cal?PA:PL);cb.querySelector('.cal-a').textContent=i>=0?refOf([ks[i]]):'';serit();
   if(navigator.mediaSession)navigator.mediaSession.playbackState=i<0?'none':cal?'playing':'paused'};
  const sil=()=>{kok.querySelectorAll('.kl.on,.ay.on').forEach(e=>e.classList.remove('on'));sonK=-1};
  const dolu=u=>{const c=g&&g.querySelector('.dl-c i');if(c)c.style.width=(u*100).toFixed(1)+'%'};
  const isaretle=()=>{const f=au.duration>0?au.currentTime/au.duration:0;dolu(i<0?0:(i+f)/ks.length);if(!zmn)return;const t=au.currentTime*1000;let j=-1;for(let n=0;n<zmn.length;n++)if(zmn[n]>=0&&zmn[n]<=t)j=n;
   if(j!==sonK){if(kls[sonK])kls[sonK].classList.remove('on');if(kls[j])kls[j].classList.add('on');sonK=j}};
  const don=()=>{isaretle();raf=cal?requestAnimationFrame(don):0};
  const oynat=()=>{const src=au.src;document.dispatchEvent(new CustomEvent('ses-basla',{detail:au}));au.play().then(()=>{if(au.src===src&&cal){durum.textContent='';cancelAnimationFrame(raf);don()}}).catch(e=>{if(e.name==='AbortError'||au.src!==src)return;cal=false;durum.textContent=Y.hata;ui(Y.yeniden)})};
  const ayet=n=>{sil();if(n>=ks.length){if(tekrar)n=0;else{i=-1;cal=false;dolu(0);ui(Y.dinle);return}}
   i=n;const k=ks[i],a=yazi().querySelector(`.ay[data-k="${k}"]`);kls=[...a.querySelectorAll('.kl')];zmn=(SESZAMAN[kari]||{})[k]||null;a.classList.toggle('on',ks.length>1||!zmn);
   au.src=adres(kari,k);if(ks[i+1])on.src=adres(kari,ks[i+1]);
   if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:refOf([k]),artist:KARI.find(x=>x[0]===kari)[1],album:document.querySelector('.ust .ad').textContent});
   if(hedefKelime>0&&zmn&&zmn[hedefKelime]>=0){const t=zmn[hedefKelime]/1000,src=au.src;au.addEventListener('loadedmetadata',()=>{if(au.src===src)au.currentTime=t},{once:true})}hedefKelime=-1;
   durum.textContent='';ui(Y.duraklat);oynat()};
  const sec=y=>{if(g===y)return;if(g){au.pause();sil();dolu(0);cal=false;i=-1;ui(Y.dinle);io.unobserve(g)}g=y;ks=y.querySelector('.dl-b').dataset.ks.split(' ');i=-1;y.append(durum);io.observe(y)};
  const dur=()=>{cal=false;au.pause();ui(Y.devam)};
  const surdur=()=>{cal=true;if(i<0)ayet(0);else if(au.error||au.networkState===3)ayet(i);else{ui(Y.duraklat);oynat()}};
  const degis=()=>cal?dur():surdur();
  const notu=()=>{kb.querySelector('.dl-i').hidden=!SESZAMAN[kari];kok.classList.toggle('kelimeli',!!SESZAMAN[kari])};notu();
  kok.addEventListener('click',e=>{const b=e.target.closest('.dl-b');if(b){sec(b.closest('.dl'));degis();return}
   if(e.target.closest('.dl-t')){tekrar=!tekrar;e.target.closest('.dl-t').setAttribute('aria-pressed',tekrar);return}
   // kelimeye dokununca oradan okur; metin seçiliyorsa karışmaz
   const w=e.target.closest('.kl');if(!w||!SESZAMAN[kari]||String(getSelection()))return;const p=w.closest('.ar'),y=p.nextElementSibling;if(!y||!y.matches('.dl'))return;
   sec(y);const a=w.closest('.ay');hedefKelime=[...a.querySelectorAll('.kl')].indexOf(w);cal=true;ayet(ks.indexOf(a.dataset.k))});
  kb.querySelector('select').addEventListener('change',e=>{kari=e.target.value;try{localStorage.setItem('kari',kari)}catch(x){}notu();if(i<0)return;if(cal)ayet(i);else{au.pause();sil();dolu(0);i=-1;ui(Y.dinle)}});
  cb.querySelector('.cal-b').addEventListener('click',degis);cb.querySelector('.cal-a').addEventListener('click',()=>yazi().scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'}));
  au.addEventListener('ended',()=>{if(cal)ayet(i+1)});au.addEventListener('waiting',()=>{if(cal)durum.textContent=Y.yukleniyor});au.addEventListener('playing',()=>{durum.textContent=''});
  // telefon kulaklığından ya da kilit ekranından durdurulursa düğme de değişsin
  au.addEventListener('pause',()=>{if(cal&&!au.ended&&!au.error&&au.readyState>2)dur()});
  const sus=e=>{if(e.detail!==au&&cal)dur()};document.addEventListener('ses-basla',sus);
  const ms=navigator.mediaSession,MS={play:()=>{if(!cal)surdur()},pause:()=>{if(cal)dur()},previoustrack:()=>{if(i>=0){cal=true;ayet(Math.max(0,i-1))}},nexttrack:()=>{if(i>=0&&i<ks.length-1){cal=true;ayet(i+1)}}};
  if(ms)for(const a in MS)try{ms.setActionHandler(a,MS[a])}catch(e){}
  cleanup.push(()=>{cal=false;cancelAnimationFrame(raf);document.removeEventListener('ses-basla',sus);io.disconnect();au.pause();au.removeAttribute('src');on.removeAttribute('src');cb.remove();bas.classList.remove('caliyor');if(ms){ms.metadata=null;ms.playbackState='none';for(const a in MS)try{ms.setActionHandler(a,null)}catch(e){}}})};
 return {metin,kutu,kucuk,bagla}
})();
// Hakkında: kayıtların ve kelime zamanlarının kaynağı (CC BY 4.0 adın anılmasını ister)
{const a=about;about=function(){a();$('app').querySelector('.pr').insertAdjacentHTML('beforeend','<div><b>Ayetlerin okunuşu</b><p>Ayetleri yapay ses değil, tanınmış kâriler okur. Kayıtlar <a href="https://everyayah.com/" target="_blank" rel="noopener">EveryAyah.com</a> arşivinden çalınır. Okunan kelimeyi gösteren zamanlar <a href="https://github.com/cpfair/quran-align" target="_blank" rel="noopener">quran-align</a> verisidir (cpfair, CC BY 4.0). Zamanlar bilgisayarla çıkarıldığı için işaret bazen az önde ya da geride kalabilir.</p></div>')}}
