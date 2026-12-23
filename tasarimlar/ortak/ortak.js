/* ================= ALTERNATİF TASARIMLAR · ORTAK PARÇALAR =================
   Buradaki işlevler sitenin kendi verisini (S, SAHNE_METIN, GAP, MARK) olduğu gibi yerleştirir. Metin eklenmez, değiştirilmez. */
MARK.demir=MARK.demir||'Biz demiri de indirdik'; // ana sitedeki demir sayfasının vurgusu
const O=(()=>{
 const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const ar=s=>s.hero.map(k=>esc(S.ayet[k].ar)).join(' ۝ ');
 const meal=s=>markIt(s.hero.map(k=>esc(S.ayet[k].tr)).join(' '),MARK[s.id]);
 // ayetin vurgulanan parçası (yoksa ilk ayetin tamamı)
 const parca=s=>MARK[s.id]||S.ayet[s.hero[0]].tr;
 const alinti=id=>{const q=S.quotes[id];if(!q)return '';const warn=!!q.kisi&&q.aktarim,en=q.dil==='en';
  return `<blockquote class="pq">${warn?'<span class="tag">Kitaplarda aktarılan, ilk kaynağı verilmemiş</span>':''}<p class="t${en?' en':''}"${en?' lang="en"':''}>“${esc((/^[a-zçğıöşü]/.test(q.metin)?'…':'')+q.metin)}”</p>${q.ceviri?`<p class="cev">Çeviri: ${esc(q.ceviri)}</p>`:''}<span class="who">${q.kisi?esc(q.kisi)+' · ':''}${esc(S.kisa[q.kaynak]||q.kaynak)}${bol(q)}, s. ${esc(q.sayfa)}</span></blockquote>`};
 const hadis=s=>s.hadis?S.hadis.map(h=>`<blockquote class="pq"><span class="tag h">Hadis · kaynağın verdiği referansla</span><p class="t en" lang="en">“${esc(h.metin)}”</p><p class="cev">Çeviri: ${esc(h.ceviri)}</p><span class="who">${esc(h.ref)}</span></blockquote>`):[];
 const DEMIR_EK=['fey-yeraltindan','hic-inzal','fey-hemoglobin','demir-olmadan-karbon-yasam']; // demir sayfasının anlatı içinde geçen alıntıları
 const alintilar=s=>[...s.alintilar,...(s.mod==='demir'?DEMIR_EK:[])].map(alinti).concat(hadis(s)).filter(Boolean);
 const digerAyetler=s=>s.ayetler.map(([t,ks])=>`<details><summary>${esc(t)}</summary><p class="ar" lang="ar" dir="rtl">${ks.map(k=>esc(S.ayet[k].ar)).join(' ۝ ')}</p><p class="tr">${ks.map(k=>(ks.length>1?'<b>'+k.split(':')[1]+'.</b> ':'')+esc(S.ayet[k].tr)).join(' ')}</p></details>`).join('')+(s.ayetNot?`<p class="vnote">${esc(s.ayetNot)}</p>`:'');
 const sorular=(s,acik)=>s.sorular.map(([q,a],j)=>`<details${acik===true||acik===j?' open':''} data-j="${j}"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
 const kaynakca=s=>`<ol class="fn">${s.kaynaklar.map(k=>`<li>${esc(S.kaynak[k])}</li>`).join('')}</ol>`;
 const zaman=s=>{const g=GAP[s.id];if(!g)return '';return `<div class="zm"><div class="zm-b"><b>${g.text?esc(g.text):(g.count??(g.to-g.from)).toLocaleString('tr-TR')}</b> <span>${esc(g.unit)}</span></div>
  <div class="zm-c" aria-hidden="true"><i></i><i></i></div><div class="zm-u"><span><b>${esc(g.fromL)}</b>${esc(g.fromS)}</span><span><b>${esc(g.toL)}</b>${esc(g.toS)}</span></div><p>${esc(g.sub)}</p></div>`};
 // görsel anlatım: adımlar her tasarımda dokunarak ilerler
 if(window.DEMIR3D)SCN.demir=(c,W,H,f,t)=>DEMIR3D(c,W,H,f,t);
 const q=id=>S.quotes[id];
 const metin=s=>s.id==='demir'?DEMIR_ASAMA.map(a=>({n:a.n,c:a.c,k:`“${q(a.q).metin}” (${S.kisa[q(a.q).kaynak]}, s. ${q(a.q).sayfa})`,t:a.t})):SAHNE_METIN[s.id]||null;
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
 const tuslar=yakala=>{const f=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,textarea,select'))return;if(yakala(e)){e.preventDefault();e.stopImmediatePropagation()}};addEventListener('keydown',f,true);cleanup.push(()=>removeEventListener('keydown',f,true))};
 const sahneTus=e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return false;const y=document.querySelector('.dz-yuz,.rs-map');if(!y)return false;const r=y.getBoundingClientRect();if(!r.height||r.bottom<innerHeight*.25||r.top>innerHeight*.75)return false;
  const b=document.querySelector(e.key==='ArrowRight'?'.dz-i':'.dz-g');if(!b||b.textContent==='Okumaya devam')return true;b.click();return true};
 return {AR,ar,meal,parca,alinti,alintilar,digerAyetler,sorular,kaynakca,zaman,metin,sahneVar,sahne,sahneAc,modVar,modBaslik,mod,modAc,tuslar,sahneTus}
})();
