/* ================= ALTERNATİF TASARIMLAR · ORTAK PARÇALAR =================
   Buradaki işlevler sitenin kendi verisini (S, SAHNE_METIN, GAP, MARK) olduğu gibi yerleştirir. Metin eklenmez, değiştirilmez. */
MARK.demir=MARK.demir||'Biz demiri de indirdik'; // ana sitedeki demir sayfasının vurgusu
delete KRESIM.tebbet;delete KRESIM.kevser; // bu sahnelerdeki ışık Peygamber'i temsil eder; küçük resimde etiketi görünmediği için yerine ayetin ilk kelimesi durur
const O=(()=>{
 const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const ar=s=>s.hero.map(k=>esc(S.ayet[k].ar)).join(' ۝ ');
 const meal=s=>markIt(s.hero.map(k=>esc(S.ayet[k].tr)).join(' '),MARK[s.id]);
 // ayetin vurgulanan parçası (yoksa ilk ayetin tamamı)
 const parca=s=>MARK[s.id]||S.ayet[s.hero[0]].tr;
 const alinti=id=>{const q=S.quotes[id];if(!q)return '';const warn=!!q.kisi&&q.aktarim,en=q.dil==='en';
  return `<blockquote class="pq">${warn?'<span class="tag">Kitaplarda aktarılan, ilk kaynağı verilmemiş</span>':''}<p class="t${en?' en':''}"${en?' lang="en"':''}>“${esc((/^[a-zçğıöşü]/.test(q.metin)?'…':'')+q.metin)}”</p>${q.ceviri?`<p class="cev">Çeviri: ${esc(q.ceviri)}</p>`:''}<span class="who">${q.kisi?esc(q.kisi)+' · ':''}${esc(S.kisa[q.kaynak]||q.kaynak)}${bol(q)}, s.\u00a0${esc(q.sayfa)}</span>${qNot(q)}</blockquote>`};
 const hadis=s=>s.hadis?S.hadis.map(h=>`<blockquote class="pq"><span class="tag h">Hadis · kaynağın verdiği referansla</span><p class="t en" lang="en">“${esc(h.metin)}”</p><p class="cev">Çeviri: ${esc(h.ceviri)}</p><span class="who">${esc(h.ref)}</span></blockquote>`):[];
 // demir sayfasının elle yazılmış anlatısı: ana sitedeki kartlar olduğu gibi okunur [Bugün, Kelime, Kanımızdaki demir, sıcaklık]
 const asilDemir=demirPage;let DA=null;
 const demirAnlati=()=>{if(DA)return DA;let h='';const kap={set innerHTML(v){h=v;throw kap}};try{asilDemir(S.sections.find(s=>s.id==='demir'),0,()=>kap)}catch(e){if(e!==kap)throw e}
  const t=document.createElement('template');t.innerHTML=h;const g=t.content.querySelector('#gapN');g.textContent=(+g.dataset.to).toLocaleString('tr-TR');g.removeAttribute('id');t.content.querySelector('.zc .arc').remove();
  DA=[...t.content.querySelectorAll('.hik .adim-kart')].map(e=>e.innerHTML);DA.push(t.content.querySelector('.zc').innerHTML);DA.soru=t.content.querySelector('.meydan p').textContent;return DA};
 const alintilar=s=>s.alintilar.map(alinti).concat(hadis(s)).filter(Boolean);
 // başlıktaki ayetten fazlası (öncesi, sonrası, notu) varsa gösterilmeli
 const ayetVar=s=>!!s.ayetNot||s.ayetler.some(([,ks])=>ks.some(k=>!s.hero.includes(k)));
 const META='Arapça: Uthmani metin. Meal: Türkiye Diyanet Vakfı. İkisi de alquran.cloud üzerinden alındı.';
 const digerAyetler=s=>s.ayetler.map(([t,ks])=>`<details><summary>${esc(t)}</summary><p class="ar" lang="ar" dir="rtl">${ks.map(k=>esc(S.ayet[k].ar)).join(' ۝ ')}</p><p class="tr">${ks.map(k=>(ks.length>1?'<b>'+k.split(':')[1]+'.</b> ':'')+esc(S.ayet[k].tr)).join(' ')}</p></details>`).join('')+(s.ayetNot?`<p class="vnote">${esc(s.ayetNot)}</p>`:'')+`<p class="vnote">${META}</p>`;
 const sorular=(s,acik)=>s.sorular.map(([q,a],j)=>`<details${acik===true||acik===j?' open':''} data-j="${j}"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
 const kaynakca=s=>`<ol class="fn">${s.kaynaklar.map(k=>`<li>${esc(S.kaynak[k])}</li>`).join('')}${ekKaynak(s)}</ol>`,kaynakSay=s=>s.kaynaklar.length+(s.ekKaynak||[]).length;
 const zaman=s=>{const g=GAP[s.id];if(!g)return '';return `<div class="zm"><div class="zm-b"><b>${g.text?esc(g.text):(g.count??(g.to-g.from)).toLocaleString('tr-TR')}</b> <span>${esc(g.unit)}</span></div>
  <div class="zm-c" aria-hidden="true"><i></i><i></i></div><div class="zm-u"><span><b>${esc(g.fromL)}</b>${esc(g.fromS)}</span><span><b>${esc(g.toL)}</b>${esc(g.toS)}</span></div><p>${esc(g.sub)}</p></div>`};
 // görsel anlatım: adımlar her tasarımda dokunarak ilerler
 if(window.DEMIR3D)SCN.demir=(c,W,H,f,t)=>DEMIR3D(c,W,H,f,t);
 const q=id=>S.quotes[id];
 const metin=s=>s.id==='demir'?DEMIR_ASAMA.map(a=>({n:a.n,c:a.c,k:`“${q(a.q).metin}” (${S.kisa[q(a.q).kaynak]}, s.\u00a0${q(a.q).sayfa})`,t:a.t})):SAHNE_METIN[s.id]||null;
 const sahneVar=s=>s.id==='rum'||!!(metin(s)&&(SCN[s.id]||s.id==='demir'));
 const sahne=s=>{if(s.id==='rum')return '<div id="mod" class="rum-yer"></div>';if(!sahneVar(s))return '';const st=metin(s),d=s.id==='demir';
  return `<section class="sahne-wrap ch-sahne" id="sw" aria-label="Görsel anlatım: ${esc(s.baslik)}"><div class="sahne"><canvas id="dc" role="img" aria-label="Temsilî animasyon: ${esc(st.map(x=>x.n).join(', '))}"></canvas>
   <div class="hud"><div class="hud-l"><div class="hud-v" id="hv">${esc(d?st[0].t:st[0].n)}</div><div class="hud-n" id="hn">${d?esc(st[0].n):'1 / '+st.length}</div></div><div class="hud-r"><div class="rail"><div class="rail-f" id="rf"></div><span class="rail-p" id="rp"></span></div></div>${d?'<button type="button" id="ses" hidden><span id="sesw"></span></button>':''}</div></div>
   <div class="d-steps">${st.map((a,k)=>`<div class="d-step"><div class="adim-kart"><div class="ylab">${k+1}. ${esc(a.n)}</div><p>${esc(a.c)}</p><p class="kq">${esc(a.k)}</p></div></div>`).join('')}</div></section>`};
 const sahneAc=s=>{if(s.id==='rum'){MODS.rum($('mod'),s);return}if(!sahneVar(s))return;s.id==='demir'?demirSahne():sahneBaslat(s)};
 // etkileşimli modül: rûm'un haritası zaten görsel anlatımın kendisi, demirin modülü yok, genişleme ana sitede de gizli
 const modVar=s=>!!MODS[s.mod]&&!['rum','genisleme'].includes(s.id);
 const modBaslik=s=>`<h2>${esc(s.modBaslik)}</h2><p class="lede">${esc(s.modAciklama)}</p>`;
 const mod=s=>modVar(s)?'<div class="modwrap" id="mod"></div>':'';
 const modAc=s=>{if(modVar(s))MODS[s.mod]($('mod'),s)};
 // sağ/sol ok: sahne görünüyorsa adım değiştirir (yakala false dönerse sitenin konu geçişi çalışır)
 const tuslar=yakala=>{const f=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,textarea,select'))return;const r=yakala(e);if(r==='dur'){e.stopImmediatePropagation();return}if(r){e.preventDefault();e.stopImmediatePropagation()}};addEventListener('keydown',f,true);cleanup.push(()=>removeEventListener('keydown',f,true))};
 const sahneTus=e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return false;const y=document.querySelector('.dz-yuz,.rs-map');if(!y)return false;const r=y.getBoundingClientRect();if(!r.height||r.bottom<innerHeight*.25||r.top>innerHeight*.75)return false;
  const b=document.querySelector(e.key==='ArrowRight'?'.dz-i':'.dz-g');if(!b||b.textContent==='Okumaya devam')return true;b.click();return true};
 // arama: "yildiz" yazan da "yıldız"ı bulsun
 const duz=x=>x.toLocaleLowerCase('tr').replace(/[ıçğöşüâîû]/g,c=>'icgosuaiu'['ıçğöşüâîû'.indexOf(c)]).replace(/['’‘]/g,'');
 // uzun ayet kutusuna sığana kadar küçülür; sığmazsa kutu kayar ve altta gölge kalır
 const sigdir=(kutu,parca,enaz)=>{if(!kutu.clientHeight)return;parca.forEach(([e])=>{e.style.fontSize=''});let i=0;while(kutu.scrollHeight>kutu.clientHeight+1&&i++<24){let d=0;for(const [e,k] of parca){const f=parseFloat(getComputedStyle(e).fontSize);if(f>k){e.style.fontSize=Math.max(k,f*.95)+'px';d=1}}if(!d)break}kutu.classList.toggle('tasar',kutu.scrollHeight>kutu.clientHeight+4)};
 // bütün konular penceresi (tasarım 2 ve 3): grup = [{ad, konular}]
 const listeHtml=gr=>`<dialog class="tk" id="liste" aria-label="Bütün konular"><div class="li-u"><label><span class="vh">Ara</span><input type="search" id="lq" placeholder="Konu, sure ya da ayet ara" autocomplete="off"></label><button type="button" id="liK">Kapat</button></div><p class="li-0" hidden>Bu aramayla eşleşen bir konu yok.</p><div class="li-g">${gr.map(g=>`<section><h2>${esc(g.ad)}</h2>${g.konular.map(s=>`<a href="${yol(s.id)}" data-t="${esc(duz(s.baslik+' '+s.kisa+' '+refOf(s.hero)))}"><b>${esc(s.baslik)}</b><span>${esc(refOf(s.hero))}</span></a>`).join('')}</section>`).join('')}</div></dialog>`;
 const listeKur=gr=>{const eski=$('liste');if(eski)eski.remove();$('app').insertAdjacentHTML('beforeend',listeHtml(gr));const d=$('liste'),q=$('lq');
  const sur=()=>{const t=duz(q.value.trim());let N=0;d.querySelectorAll('section').forEach(x=>{let n=0;x.querySelectorAll('a').forEach(a=>{a.hidden=!!t&&!a.dataset.t.includes(t);if(!a.hidden)n++});x.hidden=!n;N+=n});d.querySelector('.li-0').hidden=N>0};
  $('tumu').onclick=()=>{q.value='';sur();d.showModal();if(matchMedia('(pointer:fine)').matches)q.focus()};$('liK').onclick=()=>d.close();q.addEventListener('input',sur);q.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();d.close()}});d.addEventListener('click',e=>{if(e.target===d||e.target.closest('a'))d.close()})};
 // ayrıntılı anlatım: her paragrafın sonunda kaynağına giden numara; ayet yalnız S.ayet'teki mealden
 const anlatim=s=>{const a=ANLATIM[s.id];if(!a)return '';
  // numara son kelimeden kopup tek başına alt satıra düşmesin
  const bag=(m,n)=>{const i=n?m.lastIndexOf(' ')+1:m.length;return esc(m.slice(0,i))+(n?`<span class="nb">${esc(m.slice(i))}${n}</span>`:'')};
  const no=ks=>ks&&ks.length?`<span class="ank">${ks.map(k=>`<a href="#ak${k}" data-ak="${k}" aria-label="Kaynak ${k}">${k}</a>`).join('')}</span>`:'';
  return `<section class="blm an" id="anlatim"><h2>Ayrıntılı anlatım</h2>${a.bolumler.map(b=>`<h3>${esc(b.baslik)}</h3>${b.paragraflar.map(p=>`<p>${bag(p.m,no(p.k))}</p>${p.ayet?`<blockquote class="an-a">«${esc(p.parca)}» <small>${esc(refOf([p.ayet]))} · Meal: Türkiye Diyanet Vakfı</small></blockquote>`:''}`).join('')}`).join('')}<details class="an-k" id="anK"><summary>Bu anlatımın kaynakları (${a.kaynaklar.length})</summary><ol>${a.kaynaklar.map((k,i)=>`<li id="ak${i+1}" tabindex="-1">${k.url?`<a href="${esc(k.url)}" target="_blank" rel="noopener noreferrer">${esc(k.ad)}</a>`:esc(k.ad)}</li>`).join('')}</ol></details></section>`};
 const anlatimBagla=s=>{if(ANLATIM[s.id])$('anlatim').addEventListener('click',e=>{const b=e.target.closest('[data-ak]');if(!b)return;e.preventDefault();$('anK').open=true;const l=$('ak'+b.dataset.ak);l.scrollIntoView({block:'center'});l.focus({preventScroll:true})})};
 return {anlatim,anlatimBagla,META,duz,sigdir,listeKur,ayetVar,demirAnlati,AR,ar,meal,parca,alinti,alintilar,digerAyetler,sorular,kaynakca,kaynakSay,zaman,metin,sahneVar,sahne,sahneAc,modVar,modBaslik,mod,modAc,tuslar,sahneTus}
})();

// yeni sayfa açılınca klavye ve ekran okuyucu başlıktan başlasın
{const r=route;let ilk=true;route=function(){r();const h=document.querySelector('#app h1');if(h){h.tabIndex=-1;if(!ilk)h.focus({preventScroll:true})}ilk=false}}
document.querySelector('.atla').addEventListener('click',e=>{e.preventDefault();$('app').focus()});
// tasarımlarda "Dikkatli bakış" etiketi yok, bölümün başlığı var
{const a=about;about=function(){a();const w=document.createTreeWalker($('app'),NodeFilter.SHOW_TEXT);while(w.nextNode())w.currentNode.data=w.currentNode.data.replace('“Dikkatli bakış”','“Sorular ve itirazlar”');
 $('app').querySelector('.pr').insertAdjacentHTML('beforeend','<div><b>Ayrıntılı anlatımlar özettir</b><p>Bu bölümler, altlarında numarayla gösterilen kaynaklardan özetlenerek yazıldı. Numaraya dokununca kaynağa gidilir.</p></div>')}}
