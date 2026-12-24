/* ================= SES MOTORU =================
   Seslerin çoğu tarayıcıda üretilir. Üretince inandırıcı olmayanlar (nefes, ateş, kuş, su, yaprak...) serbest lisanslı gerçek
   kayıtlardır: assets/ses, kaynakları assets/ses/KAYNAK.txt. Ezgi yoktur.
   KATMAN (L): sürekli çalan arka plan dokuları. VURUS (V): tek seferlik geçiş ve olay sesleri. AYAR: ölçülmüş ses düzeyleri (olc.mjs yazar).
   SM(c,cik,AYAR,KAYIT): c canlı ya da kayıt alan (Offline) ses bağlamı; KAYIT: yüklenmiş kayıtlar {ad: AudioBuffer}. */
// bir ses hangi kayıtları kullanır (sayfa yalnız konunun gerektirdiklerini indirir)
const SESBAG={yagmurV:['d-yagmur'],gemiV:['gemi'],daralma:['soluma'],kabarcik:['kabarcik'],dipV:['kabarcik'],girdap:[],akis:['su'],sicrama:['sicrama'],buzV:['buz'],cizirti:['yanik'],yaprakV:['yaprak'],otV:['yaprak'],filiz:['yaprak'],gok:['gok'],simsek:['gok'],dalgaV:['dalga'],kusV:['kus'],kalpV:['kalp'],sayfa:['sayfa'],kalem:['kalem'],catirti:['dal'],petek:['dal'],radyoV:['radyo'],gicir:['gicirti'],pompa:['gicirti'],alevV:['ates'],kivilcim:['ates'],
 k:{ruzgar:['d-ruzgar'],dagyeli:['d-ruzgar'],col:['d-ruzgar'],meltem:['d-orman'],dalga:['dalga'],derin:['kabarcik'],nehir:['d-su'],yagmur:['d-yagmur'],gece:['d-gece'],kuslar:['d-kuslar'],alev:['d-ates'],ates:['d-ates'],yaprak:['d-orman'],kamis:['d-orman'],kalp:['kalp'],arsiv:['sayfa'],yazi:['kalem'],buz:['buz']}};
const sesGerek=(yazilar,tarif)=>[...new Set([...yazilar.flatMap(y=>y.split(' ').filter(Boolean).flatMap(p=>SESBAG[/^[a-zA-Z]+/.exec(p)[0]]||[])),...Object.keys(tarif||{}).flatMap(k=>SESBAG.k[k]||[])])];
const SM=(c,cik,AYAR={},KAYIT={})=>{
 const R=Math.random,ar=(a,b)=>a+R()*(b-a),SR=c.sampleRate;
 /* ---- gürültü örnekleri: bir kez üretilir, sonu başına yumuşakça bağlanır ---- */
 const tampon=(sn,f)=>{const n=SR*sn|0,k=SR*.4|0,x=new Float32Array(n+k);f(x);const b=c.createBuffer(1,n,SR),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=x[i];for(let i=0;i<k;i++){const u=i/k;d[i]=x[i]*Math.sqrt(u)+x[n+i]*Math.sqrt(1-u)}return b};
 const beyaz=tampon(3,x=>{for(let i=0;i<x.length;i++)x[i]=R()*2-1});
 const pembe=tampon(6,x=>{let a=0,b=0,d=0;for(let i=0;i<x.length;i++){const w=R()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;d=.57*d+w*1.0526913;x[i]=(a+b+d+w*.1848)*.22}});
 const kahve=tampon(6,x=>{let a=0;for(let i=0;i<x.length;i++){a=(a+.02*(R()*2-1))/1.02;x[i]=a*3.5}});
 const YANKI=(()=>{const n=SR*2.4|0,b=c.createBuffer(2,n,SR);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const u=i/n;y+=((R()*2-1)-y)*(.75-.6*u);d[i]=y*Math.pow(1-u,3.2)}}return b})();
 const ODA_=(()=>{const n=SR*.45|0,b=c.createBuffer(2,n,SR);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=((R()*2-1)-y)*.4;d[i]=y*Math.pow(1-i/n,3)*(i<SR*.006?0:1)}}return b})();
 /* ---- küçük parçalar ---- */
 const G=(v,o)=>{const g=c.createGain();g.gain.value=v;if(o)g.connect(o);return g};
 const F=(tip,f,q,o)=>{const b=c.createBiquadFilter();b.type=tip;b.frequency.value=f;b.Q.value=q;b.connect(o);return b};
 const P=(x,o)=>{if(!c.createStereoPanner)return o;const p=c.createStereoPanner();p.pan.value=x;p.connect(o);return p};
 const yanki=(o,v)=>{const k=c.createConvolver();k.buffer=YANKI;k.connect(G(v,o));const g=G(1,o);g.connect(k);return g};
 // yükseliş yavaşsa düz, hızlıysa üstel; sönüm -40 dB'ye kadar doğal iner, sonra kapanır (düz üstel iniş sesleri kısa ve kuru gösteriyordu)
 const zarf=(g,t,a,v,d)=>{v=Math.max(.0002,v);g.gain.setValueAtTime(.0001,t);if(a>.03)g.gain.linearRampToValueAtTime(v,t+a);else g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(v*.012,t+a+d*.9);g.gain.linearRampToValueAtTime(0,t+a+d)};
 // sn: tek tonlu ses (f'den f2'ye kayar); gr: süzülmüş gürültü
 const sn=(o,t,f,a,d,v,f2,tip='sine')=>{const s=c.createOscillator(),g=G(0,o);s.type=tip;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+a+d);zarf(g,t,a,v,d);s.connect(g);s.start(t);s.stop(t+a+d+.03)};
 const gr=(o,t,tip,f,q,a,d,v,f2,b=beyaz)=>{const s=c.createBufferSource(),g=G(0,o),k=F(tip,f,q,g);s.buffer=b;s.loop=true;if(f2)k.frequency.setValueAtTime(f,t),k.frequency.exponentialRampToValueAtTime(f2,t+a+d);zarf(g,t,a,v,d);s.connect(k);s.start(t,R()*(b.duration-.1));s.stop(t+a+d+.03)};
 // düzgün kabarıp inen gürültü (nefes, esinti): süzgeç ortada en açık
 const kabar=(o,t,f0,f1,q,d,v,b=pembe,tepe=.45)=>{const s=c.createBufferSource(),g=G(0,o),k=F('bandpass',f0,q,g),x=new Float32Array(33);for(let i=0;i<33;i++){const u=i/32,w=u<tepe?u/tepe*.5:.5+(u-tepe)/(1-tepe)*.5;x[i]=v*Math.sin(Math.PI*w)**2}s.buffer=b;s.loop=true;
  k.frequency.setValueAtTime(f0,t);k.frequency.linearRampToValueAtTime(f1,t+d*tepe);k.frequency.linearRampToValueAtTime(f0*.85,t+d);g.gain.setValueCurveAtTime(x,t,d);s.connect(k);s.start(t,R()*(b.duration-.1));s.stop(t+d+.02)};
 // kanat vızıltısı: perdesi sürekli kaçan testere + aynı hızla kesilen hava
 const viz=(o,t,d,f,v)=>{const g=G(0,o),k=F('lowpass',1500,.5,F('bandpass',620,.5,g)),s=c.createOscillator(),n=c.createBufferSource(),m=G(.5,F('bandpass',1500,.7,G(.9,g))),a=c.createOscillator();s.type='sawtooth';a.type='sawtooth';n.buffer=pembe;n.loop=true;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(v*.8,t+d*.65);g.gain.linearRampToValueAtTime(0,t+d);
  for(let u=0,y=1;u<d;u+=.035){y+=(1-y)*.25+ar(-.035,.035);s.frequency.setValueAtTime(f*y,t+u);a.frequency.setValueAtTime(f*y,t+u)}s.connect(G(.5,k));a.connect(G(.5)).connect(m.gain);n.connect(m);[s,a,n].forEach(x=>{x.start(t);x.stop(t+d+.02)})};
 // ağız ve burundan geçen hava
 const soluk=(o,t,d,F_,v,tepe)=>F_.forEach(([f,q,w])=>kabar(o,t,f,f*1.12,q,d,v*w,beyaz,tepe));
 const say=(n,f)=>{for(let i=0;i<n;i++)f(i)};
 // titreyen: çıkışın yüksekliğini hızlı ve düzensiz oynatır (cızırtı, sürtünme)
 const titrek=(o,t,d,hiz,der)=>{const g=G(1-der/2,o),b=c.createBuffer(1,Math.max(2,Math.ceil(d*hiz)+2),SR),s=c.createBufferSource(),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=R()*2-1;s.buffer=b;s.playbackRate.value=hiz/SR;s.loop=true;s.connect(G(der/2,null)).connect(g.gain);s.start(t);s.stop(t+d+.1);return g};
 const dal=(hedef,hz,der,t0=c.currentTime)=>{const s=c.createOscillator();s.frequency.value=hz;s.connect(G(der)).connect(hedef);s.start(t0+0);return s};
 const cam=(o,t,f,d,v)=>[[1,1],[2.76,.45],[5.4,.22],[8.93,.1]].forEach(([k,u])=>{if(f*k<14000)sn(o,t,f*k,.002,d/Math.sqrt(k),v*u)});

 // kayıttan çal: p perde ve hızı birlikte değiştirir; her çalışta çok az farklıdır
 const cal=(ad,o,t,p=1,v=1)=>{const b=KAYIT[ad];if(!b)return;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=p*ar(.97,1.03);s.connect(G(v,o));s.start(t)};

 /* ---------------- tek seferlik sesler: (çıkış, başlangıç, perde çarpanı) ---------------- */
 const V={
  /* su */
  damla(o,t,p=1){const f=ar(820,1250)*p;gr(o,t,'bandpass',2600,.8,.001,.012,.35);sn(o,t+.012,f,.002,.075,.5,f*1.22);sn(o,t+.1,f*1.35,.002,.045,.16,f*1.6);gr(o,t+.012,'bandpass',f*1.1,6,.002,.06,.4)},
  kabarcik(o,t,p=1){cal('kabarcik',o,t,p)},
  akis(o,t,p=1){cal('su',o,t,p)},
  sicrama(o,t,p=1){cal('sicrama',o,t,p)},
  dalgaV(o,t,p=1){cal('dalga',F('lowpass',2400,.5,o),t,p*.9)},
  dipV(o,t,p=1){sn(o,t,150*p,.05,1.1,.5,60*p);gr(o,t,'lowpass',700*p,.8,.08,1.2,.9,130*p,pembe);V.kabarcik(G(.15,o),t+.25,.7*p)},
  sizma(o,t){let u=0;const y=yanki(o,.4);say(8,i=>{V.damla(P(ar(-.6,.6),G(1-i*.09,y)),t+u,1.4-i*.09);u+=.09+i*.025})},
  girdap(o,t){const g=G(.6,o),l=c.createOscillator();l.frequency.setValueAtTime(2.2,t);l.frequency.linearRampToValueAtTime(8,t+1.9);l.connect(G(.4)).connect(g.gain);l.start(t);l.stop(t+2.1);gr(g,t,'bandpass',820,1.1,.5,1.5,1,300,pembe);let u=.2;say(13,i=>{const f=ar(190,300)+i*9;sn(g,t+u,f,.02,.09,.45,f*1.5);u+=.2-i*.009})},
  /* hava */
  ruzgarV(o,t,p=1){gr(o,t,'bandpass',330*p,1.6,.55,.9,1,980*p,pembe);gr(o,t+.15,'bandpass',900*p,3,.45,.7,.35,1700*p,pembe)},
  yelV(o,t,p=1){gr(o,t,'bandpass',900*p,1.4,.3,.6,.7,2700*p,pembe)},
  yagmurV(o,t,p=1){const g=G(0,o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.7);g.gain.setValueAtTime(1,t+1.3);g.gain.linearRampToValueAtTime(0,t+2.6);cal('d-yagmur',g,t,p)},
  dolu(o,t){kabar(o,t,1500,2200,.5,1.6,.22);say(46,()=>{const u=t+ar(0,1)**.8*1.4,q=P(ar(-.8,.8),o),k=ar(.15,1);gr(q,u,'bandpass',ar(2200,4600),ar(1.5,4),.001,ar(.012,.035),k);})},
  gok(o,t,p=1){cal('gok',o,t,p)},
  simsek(o,t){say(4,i=>gr(o,t+i*ar(.02,.05),'highpass',ar(1000,2200),.5,.012,ar(.05,.14),.22));V.gok(o,t+.16)},
  nefesV(o,t){soluk(o,t,1.05,[[1250,2.2,.5],[2300,3,.45],[3600,2,.15]],.8,.55);soluk(o,t+1.22,1.5,[[620,2.4,1],[1350,3,.5],[2400,3,.12]],.8,.16)},
  daralma(o,t,p=1){cal('soluma',F('lowpass',1500,.5,o),t,p)},
  ucakV(o,t){gr(o,t,'bandpass',260,.9,.8,1.2,1,700,kahve);sn(F('lowpass',900,.5,o),t,150,.8,1.2,.12,118,'sawtooth');gr(o,t+.2,'highpass',2400,.4,.6,.9,.1)},
  /* gök ve uzay */
  yildizV(o,t,p=1){const y=yanki(o,.9);[660,990].forEach((f,i)=>{sn(y,t,f*p,.35,1.1,.16/(i+1));sn(y,t,f*1.005*p,.35,1.1,.12/(i+1))});kabar(y,t,1200*p,2000*p,.8,1.4,.2)},
  parilti(o,t,p=1){const y=yanki(o,.8);kabar(o,t,900*p,1500*p,.7,1.8,.2);[520,695,930,1170].forEach((f,i)=>{sn(P(i*.4-.6,y),t+i*.16,f*p,.5,1.1,.07/(1+i*.3));sn(P(i*.4-.6,y),t+i*.16,f*1.006*p,.5,1.1,.05/(1+i*.3))})},
  meteor(o,t,p=1){const y=yanki(o,.5);gr(y,t,'bandpass',3600*p,5,.06,.75,.9,420*p);gr(y,t,'highpass',3000,.5,.05,.5,.15);gr(y,t+.7,'lowpass',900,.5,.01,.7,.9,120,kahve)},
  patlama(o,t){const y=yanki(o,.45);gr(y,t,'lowpass',3200,.4,.012,2.4,1.2,90,kahve);sn(o,t,120,.005,1.1,.7,32);gr(y,t,'highpass',1400,.4,.004,.5,.4);say(14,()=>gr(P(ar(-.9,.9),y),t+ar(.25,2),'bandpass',ar(900,4200),3,.002,ar(.03,.12),ar(.1,.3)))},
  // akkor bir gök cisminin ağır kabarması
  kor(o,t,p=1){kabar(o,t,170*p,340*p,.6,2.2,1,kahve,.4);kabar(o,t+.1,300*p,620*p,.6,2.1,.55,pembe,.4);[82,123.5].forEach((f,i)=>sn(F('lowpass',500,.5,o),t,f*p,.8,1.3,.2/(i+1),f*p*1.03,'triangle'))},
  cokus(o,t){gr(o,t,'bandpass',180,.8,1,.05,.9,1900,pembe);sn(o,t,70,.95,.06,.3,190);V.patlama(o,t+1)},
  genles(o,t){const y=yanki(o,.5);gr(P(-.7,y),t,'bandpass',240,1,.7,1.1,.7,1200,pembe);gr(P(.7,y),t+.08,'bandpass',220,1,.7,1.1,.7,1000,pembe);sn(P(-.8,y),t,220,.5,1.3,.13,330);sn(P(.8,y),t,220,.5,1.3,.13,150)},
  kalkan(o,t){kabar(titrek(o,t,.6,40,.5),t,2600,1300,1,.55,.45,beyaz,.75);const y=yanki(o,.35),g=F('lowpass',1000,.6,y),u=t+.45;gr(o,u,'lowpass',700,.7,.004,.3,1.1,130,kahve);gr(o,u,'bandpass',1200,.9,.003,.09,.7,500);[92,138.6,184.5,277].forEach((f,i)=>{sn(g,u,f*1.05,.03,1.2,.3/(1+i*.5),f,'triangle');sn(g,u,f*1.064,.03,1.2,.24/(1+i*.5),f*1.012,'triangle')})},
  isin(o,t,p=1){kabar(titrek(o,t,1.4,40,.4),t,1300*p,2200*p,.8,1.3,.5);[392,589,788].forEach((f,i)=>sn(P(i*.5-.5,o),t+.05*i,f*p,.3,.9,.09/(1+i*.4),f*p*1.02))},
  yorungeV(o,t,p=1){const q=c.createStereoPanner?c.createStereoPanner():G(1);q.connect(o);if(q.pan){q.pan.setValueAtTime(-.9,t);q.pan.linearRampToValueAtTime(.9,t+1.1)}gr(q,t,'bandpass',300*p,2.4,.55,.6,1,430*p,pembe);sn(q,t,130*p,.55,.6,.22,165*p,'triangle')},
  /* ateş ve sıcaklık */
  alevV(o,t,p=1){kabar(o,t,260*p,620*p,.6,1.5,.7);cal('ates',o,t+.05,p)},
  kivilcim(o,t,p=1){cal('ates',o,t,p)},
  cizirti(o,t,p=1){cal('yanik',o,t,p)},
  /* taş, toprak, metal */
  tas(o,t,p=1){gr(titrek(o,t,1.5,34,.95),t,'bandpass',480*p,.8,.2,1.4,1.1,360*p,pembe);gr(titrek(o,t,1.5,60,1),t+.05,'bandpass',1300*p,.9,.25,1.2,.45,950*p);say(16,()=>gr(P(ar(-.4,.4),o),t+ar(.05,1.2),'bandpass',ar(700,2200)*p,2,.002,ar(.01,.03),ar(.1,.5)));gr(o,t+1.2,'lowpass',520*p,.6,.006,.12,.4)},
  tasvur(o,t,p=1){gr(o,t,'bandpass',1500*p,5,.001,.05,1);sn(o,t,260*p,.001,.07,.5,170*p);say(4,()=>gr(P(ar(-.4,.4),o),t+ar(.06,.35),'bandpass',ar(1500,3600),4,.001,.02,ar(.1,.3)))},
  kazma(o,t){[0,.42,.84].forEach(u=>{V.tasvur(o,t+u,ar(.9,1.15));cam(o,t+u,1350,.16,.12)})},
  firca(o,t,p=1){say(4,i=>gr(P(i%2?.35:-.35,o),t+i*.22,'bandpass',(i%2?3900:3000)*p,1.1,.07,.1,.55))},
  kum(o,t){gr(titrek(o,t,1.3,50,.5),t,'bandpass',4300,.8,.25,.95,.6,2600)},
  kazik(o,t){[0,.4,.8].forEach((u,i)=>{sn(o,t+u,(230-i*22),.001,.11,.8,110-i*8);gr(o,t+u,'bandpass',1050-i*90,3,.001,.05,1);cam(o,t+u,900-i*70,.14,.1);gr(o,t+u+.02,'lowpass',500,.6,.005,.13,.5,150,kahve)})},
  metal(o,t,p=1){cam(yanki(o,.35),t,520*p,1.1,.32)},
  demirV(o,t){const y=yanki(o,.4);[0,.34].forEach((u,i)=>{cam(y,t+u,410-i*40,.8,.35);gr(y,t+u,'bandpass',2400,2,.001,.04,.7)})},
  terazi(o,t){cam(yanki(o,.3),t,1850,.5,.14);cam(yanki(o,.3),t+.3,1560,.6,.12)},
  yerV(o,t,p=1){gr(titrek(o,t,1.8,14,.6),t,'lowpass',260*p,.7,.35,1.4,1.5,130,kahve);gr(o,t+.1,'bandpass',340*p,1.2,.3,1.1,.4,190,pembe);say(9,()=>gr(P(ar(-.7,.7),o),t+ar(.3,1.5),'bandpass',ar(500,1700),4,.002,ar(.03,.07),ar(.15,.4)))},
  gicir(o,t,p=1){cal('gicirti',o,t,.8*p);cal('gicirti',o,t+.62,.68*p,.6)},
  buzV(o,t,p=1){cal('buz',o,t,p)},
  sutun(o,t){gr(titrek(o,t,1,30,.9),t,'bandpass',420,1,.2,.6,1,260,pembe);const y=yanki(o,.6);sn(y,t+.78,105,.002,.4,.8,48);gr(y,t+.78,'lowpass',1100,.5,.002,.16,.9)},
  /* nesneler */
  kapi(o,t,p=1){[0,.27,.54].forEach(u=>{sn(o,t+u,205*p,.001,.09,.9,150*p);sn(o,t+u,430*p,.001,.05,.35);gr(o,t+u,'bandpass',780*p,2.5,.001,.045,.9)})},
  vuruslar(o,t,p=1){say(6,i=>{gr(o,t+i*.19,'bandpass',620*p,1.6,.002,.05,.9);sn(o,t+i*.19,190*p,.002,.05,.5,120*p)})},
  radyoV(o,t,p=1){cal('radyo',o,t,p)},
  bip(o,t,p=1){sn(o,t,980*p,.006,.1,.25);sn(o,t+.2,980*p,.006,.1,.25)},
  mors(o,t){[.05,.05,.14,.05,.14].reduce((u,d)=>{sn(o,u,820,.006,d,.26);return u+d+.09},t)},
  saatV(o,t,p=1){say(4,i=>{const f=(i%2?2500:3200)*p;gr(o,t+i*.3,'bandpass',f,7,.001,.022,1);sn(o,t+i*.3,f*.42,.001,.03,.2)})},
  saatYavas(o,t){[0,.32,.72,1.25,2].forEach((u,i)=>{const f=3000-i*330;gr(o,t+u,'bandpass',f,7,.001,.024+i*.006,1);sn(o,t+u,f*.42,.001,.035,.2)})},
  kagitV(o,t){say(13,()=>gr(P(ar(-.4,.4),o),t+ar(0,.6),'bandpass',ar(2400,6500),1.2,.008,ar(.02,.08),ar(.2,.7)))},
  sayfa(o,t,p=1){cal('sayfa',o,t,p)},
  kalem(o,t,p=1){cal('kalem',o,t,p)},
  muhur(o,t){sn(o,t,170,.002,.16,.9,84);gr(o,t,'lowpass',900,.7,.001,.06,.9);V.kagitV(G(.2,o),t+.08)},
  tane(o,t,p=1){let u=0;say(5,()=>{const k=ar(.9,1.1)*p;gr(o,t+u,'bandpass',1750*k,4,.001,.03,1);sn(o,t+u,2350*k,.001,.035,.1);sn(o,t+u,520*k,.001,.045,.3,470*k);if(R()<.7)gr(o,t+u+ar(.03,.05),'bandpass',2000*k,4,.001,.02,.35);u+=ar(.13,.19)})},
  mercek(o,t){say(5,i=>gr(o,t+i*.09,'bandpass',2600+i*180,8,.001,.016,.9));gr(o,t+.5,'bandpass',700,2,.2,.25,.25,1100,pembe)},
  deklansor(o,t){gr(o,t,'bandpass',3400,1.6,.001,.018,1);gr(o,t+.075,'bandpass',2100,1.6,.001,.03,.9);sn(o,t+.075,240,.001,.04,.3)},
  tarama(o,t){[330,331.5].forEach(f=>sn(F('lowpass',900,.6,o),t,f,.12,1.35,.14,f*1.5,'triangle'));kabar(titrek(o,t,1.4,28,.7),t,900,1900,1.6,1.4,.3);sn(o,t+1.5,1050,.008,.13,.24)},
  rontgen(o,t){gr(o,t,'bandpass',1500,2,.001,.03,.8);const f=F('lowpass',520,.6,o);[100,200,300].forEach((h,i)=>sn(f,t+.04,h,.22,1.15,[.5,.28,.12][i],h*1.004,i?'sine':'triangle'));kabar(titrek(o,t,1.3,70,.4),t+.05,900,1300,.8,1.2,.2);gr(o,t+1.3,'bandpass',1200,2,.001,.035,.7);gr(o,t+1.3,'lowpass',400,.7,.002,.08,.5)},
  elektrik(o,t){let u=0;say(6,i=>{const h=i%3===0?ar(.14,.26):ar(.03,.07),q=F('lowpass',4200,.5,P(ar(-.5,.5),o));for(let w=0;w<h;w+=ar(.004,.017))gr(q,t+u+w,'bandpass',ar(1500,3400),.8,.0015,ar(.004,.016),ar(.15,1));sn(q,t+u,100,.01,h,.12,104,'triangle');u+=h+ar(.06,.24)})},
  kumas(o,t,p=1){[0,.45].forEach((u,i)=>gr(titrek(P(i?.3:-.3,o),t+u,.5,28,.6),t+u,'bandpass',1500*p,.8,.14,.3,.7,2900*p))},
  sarma(o,t){[0,.3,.6].forEach((u,i)=>gr(P(i-1,o),t+u,'bandpass',900+i*250,1.1,.13,.22,.6,2000+i*300,pembe))},
  perde(o,t){gr(o,t,'lowpass',5200,.7,.06,1.2,.9,140,pembe);sn(o,t+.2,210,.2,.9,.16,120)},
  kopma(o,t,p=1){[1,2.003].forEach((k,i)=>sn(o,t,330*k,.4,.06,.16/(i+1),470*k,'triangle'));gr(o,t+.44,'bandpass',2700,.7,.001,.05,1.3);[1,2.01,3.02].forEach((k,i)=>sn(o,t+.445,240*k,.001,.35/(i+1),.3/(i*1.5+1),205*k,'triangle'));kabar(o,t+.47,900,1500,1,.4,.15)},
  ipek(o,t,p=1){const f=F('lowpass',2400,.5,yanki(o,.35));[1,2.003,3.01].forEach((k,i)=>{const s=c.createOscillator(),g=G(0,f),v=.28/(i*1.7+1);s.frequency.setValueAtTime(410*p*k,t);s.frequency.linearRampToValueAtTime(690*p*k,t+1.2);dal(s.frequency,6.5,4*k,t).stop(t+1.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.5,t+.3);g.gain.linearRampToValueAtTime(v,t+1.1);g.gain.linearRampToValueAtTime(0,t+1.6);s.connect(g);s.start(t);s.stop(t+1.65)});kabar(o,t,1600,2600,1.5,1.4,.12)},
  pompa(o,t){[0,1.05].forEach((u,i)=>{V.gicir(G(.8,o),t+u,i?.8:.9);gr(o,t+u+.85,'lowpass',620,.7,.002,.14,1.1,150,pembe);[310,497,742,1190].forEach((f,j)=>sn(o,t+u+.85,f,.0015,.3/(j+1),.22));gr(o,t+u+.85,'bandpass',1900,1.2,.001,.03,.5);gr(o,t+u+.93,'bandpass',900,1,.03,.18,.25,500,pembe)})},
  /* canlılar */
  ariV(o,t,p=1){o=F('lowpass',1300,.5,o);const q=c.createStereoPanner?c.createStereoPanner():G(1);q.connect(o);if(q.pan){q.pan.setValueAtTime(-.8,t);q.pan.linearRampToValueAtTime(.8,t+1.7)}viz(q,t,1.7,208*p,.8);viz(q,t+.1,1.4,231*p,.35)},
  ariDans(o,t){o=F('lowpass',1300,.5,o);[0,1.05].forEach((u,i)=>{const g=G(.55,P(i?.4:-.4,o)),l=c.createOscillator();l.frequency.value=14;l.connect(G(.45)).connect(g.gain);l.start(t+u);l.stop(t+u+.9);viz(g,t+u,.85,246,1)})},
  petek(o,t,p=1){[0,.22,.5].forEach(u=>cal('dal',o,t+u,p*ar(1.4,1.8),ar(.5,1)))},
  balV(o,t){let u=0;kabar(o,t,240,420,1.1,1.9,.5);say(4,()=>{const f=ar(125,185);sn(o,t+u,f,.14,.24,.4,f*1.35);kabar(titrek(o,t+u,.45,22,.7),t+u,380,700,1.5,.42,.45);u+=ar(.36,.5)})},
  kusV(o,t,p=1){cal('kus',o,t,p)},
  yaprakV(o,t,p=1){cal('yaprak',o,t,p)},
  otV(o,t,p=1){cal('yaprak',o,t,1.15*p);cal('yaprak',o,t+.5,.95*p,.6)},
  polen(o,t){kabar(P(-.5,o),t,700,1700,.8,1.2,.5);kabar(P(.5,o),t+.35,900,2300,.8,1.2,.35);say(18,()=>gr(P(ar(-.8,.8),o),t+ar(.3,1.4),'bandpass',ar(1500,3300),2,.006,ar(.01,.03),ar(.04,.16)))},
  filiz(o,t){say(30,()=>{const u=ar(0,1);gr(P(ar(-.4,.4),o),t+u,'bandpass',ar(320,1000),.9,.012,ar(.03,.09),ar(.1,.4),null,pembe)});cal('yaprak',o,t+.5,1.3,.45)},
  catirti(o,t,p=1){cal('dal',o,t,p);cal('dal',o,t+.3,p*1.15,.5)},
  kalpV(o,t,p=1){cal('kalp',o,t,p)},
  tutun(o,t){gr(titrek(o,t,.5,30,.7),t,'bandpass',620,1.1,.06,.28,1,300,pembe);sn(o,t+.24,240,.004,.12,.5,130)},
  kasV(o,t){gr(titrek(o,t,.9,17,.9),t,'bandpass',420,1.3,.2,.6,1.2,760,pembe)},
  atomV(o,t){const g=F('lowpass',1900,.6,yanki(o,.3));let u=0;say(9,i=>{sn(P(i%2?.6:-.6,g),t+u,(i%2?880:660)*ar(.97,1.03),.008,.11,.2);u+=ar(.07,.15)});sn(g,t,165,.3,1.1,.16,167,'triangle')},
  ciftV(o,t,p=1){const y=yanki(o,.35);[[-.7,247],[.7,440]].forEach(([x,f])=>{const q=c.createStereoPanner?c.createStereoPanner():G(1);q.connect(y);if(q.pan){q.pan.setValueAtTime(x,t);q.pan.linearRampToValueAtTime(0,t+.8)}[1,2].forEach(k=>{const s=c.createOscillator(),g=G(0,q);s.frequency.setValueAtTime(f*k*p,t);s.frequency.linearRampToValueAtTime(330*k*p*(x<0?.998:1.002),t+.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16/k**1.5,t+.25);g.gain.linearRampToValueAtTime(.32/k**1.5,t+.85);g.gain.linearRampToValueAtTime(0,t+2);s.connect(g);s.start(t);s.stop(t+2.05)})});sn(y,t+.78,495*p,.1,1.1,.09)},
  /* yağ ve petrol */
  petrolV(o,t){let u=0;kabar(o,t,260,420,.8,1.7,.25);say(6,()=>{const f=ar(100,170),h=ar(.1,.18);sn(o,t+u,f,.06,h,ar(.4,.8),f*1.8);gr(o,t+u+.05,'bandpass',ar(700,1200),1.6,.006,.05,.6,ar(300,500),pembe);say(3,()=>gr(o,t+u+.06+ar(0,.08),'bandpass',ar(800,1900),2.5,.002,.02,ar(.15,.4)));u+=ar(.17,.34)})},
  fiskirma(o,t){kabar(o,t,420,900,.5,2.4,.6,pembe,.3);gr(o,t,'lowpass',300,.7,.35,1.9,.8,160,kahve);say(85,()=>{const u=ar(.15,2.2);gr(P(ar(-.8,.8),o),t+u,'bandpass',ar(450,2000),1.6,.004,ar(.02,.07),ar(.15,.7)*Math.sin(Math.PI*Math.min(1,(u+.2)/2.5)),null,pembe)})},
  /* tarih */
  davulV(o,t,p=1){sn(o,t,150*p,.002,.3,1,68*p);gr(o,t,'lowpass',850,.7,.001,.05,.7)},
  nal(o,t){[0,.12,.25,.52,.645,.77,1.05,1.17,1.3].forEach((u,i)=>{const q=P(-.6+i*.14,o),k=ar(.7,1)*(i%3===2?1:.75),w=t+u+ar(-.012,.012)+.012;gr(q,w,'lowpass',ar(420,620),.8,.003,.09,1.2*k,170,pembe);sn(q,w,ar(105,135),.003,.08,.6*k,68);gr(q,w,'bandpass',ar(640,900),1.8,.002,.035,.55*k);say(5,()=>gr(q,w+ar(.005,.07),'bandpass',ar(1200,3000),1.5,.002,ar(.01,.03),ar(.1,.35)*k))})},
  ordu(o,t){[0,.42,.84].forEach(u=>{V.davulV(o,t+u,.9);say(5,()=>gr(P(ar(-.8,.8),o),t+u+ar(0,.05),'bandpass',ar(500,1100),2,.002,.05,.3))});V.nal(G(.35,o),t+.2)},
  kilicV(o,t){const y=yanki(o,.3);kabar(y,t,1500,3200,1,.4,.6,beyaz,.7);gr(y,t+.26,'bandpass',2300,1.5,.002,.07,.6);[1730,2590,3870].forEach((f,i)=>sn(y,t+.26,f*ar(.98,1.02),.002,.16/(i*.5+1),.05))},
  gemiV(o,t,p=1){cal('gemi',o,t,p)}
 };

 /* ---------------- sürekli dokular: (çıkış) → {plan(t0,t1)} ---------------- */
 let KAYNAK=[];const T0=c.currentTime;
 const sur=(b,o)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.connect(o);s.start(T0,R()*(b.duration-.1));KAYNAK.push(s);return s};
 const lfo=(hedef,hz,der)=>{KAYNAK.push(dal(hedef,hz,der,c.currentTime))};
 const osc=(f,v,o,tip='sine')=>{const s=c.createOscillator();s.type=tip;s.frequency.value=f;s.connect(G(v,o));s.start(c.currentTime);KAYNAK.push(s);return s};
 // yatak: süzülmüş sürekli gürültü; yavaş iki dalgayla kabarıp alçalır
 const yatak=(o,b,tip,f,q,v,h1,d1,h2=0,d2=0)=>{const g=G(v,o),k=F(tip,f,q,g);sur(b,k);if(h1)lfo(g.gain,h1,v*d1);if(h2)lfo(k.frequency,h2,f*d2);return k};
 // olay: ortalama her "a-b" saniyede bir; plan() bir sonraki zaman aralığını doldurur
 const olay=(a,b,f,ilk)=>{let s=null;return (t0,t1)=>{if(s===null)s=t0+(ilk??ar(0,b));while(s<t1){if(s>=t0-.05)f(Math.max(s,t0));s+=ar(a,b)}}};
 const cok=(...p)=>(a,b)=>p.forEach(f=>f(a,b));
 // kayıttan sürekli doku: sonu başına bindirilir; biraz farklı hızda iki kopya tekrarın duyulmasını engeller
 const DONGU={};
 const dongu=(o,ad,v=1,p=1)=>{const b=KAYIT[ad];if(!b)return;
  const d=DONGU[ad]||(DONGU[ad]=(()=>{const x=b.getChannelData(0),k=b.sampleRate*1.2|0,n=x.length-k,y=c.createBuffer(1,n,b.sampleRate),z=y.getChannelData(0);z.set(x.subarray(0,n));for(let i=0;i<k;i++){const u=i/k;z[i]=x[i]*Math.sqrt(u)+x[n+i]*Math.sqrt(1-u)}return y})());
  [[1,-.45],[.93,.45]].forEach(([h,x])=>{sur(d,G(v*.7,P(x,o))).playbackRate.value=h*p})};
 const L={
  ruzgar(o){dongu(o,'d-ruzgar')},
  dagyeli(o){dongu(o,'d-ruzgar',1,.82)},
  meltem(o){dongu(F('lowpass',1100,.5,o),'d-orman')},
  col(o){dongu(F('lowpass',1400,.5,o),'d-ruzgar',1,.7);return olay(6,11,t=>V.kum(G(.07,o),t))},
  uzay(o){const y=yanki(o,.5);[[82.4,.3],[123.6,.2],[164.8,.12],[247.5,.05]].forEach(([f,v],i)=>{const g=G(1,y);lfo(g.gain,.05+i*.017,.5);osc(f,v,g);osc(f*1.004,v*.8,g)});yatak(o,pembe,'bandpass',420,1,.16,.05,.6,.04,.5);return olay(5,10,t=>sn(P(ar(-.8,.8),y),t,ar(1400,2600),.5,1.8,.02))},
  bosluk(o){const y=yanki(o,.6);yatak(y,pembe,'bandpass',260,1.6,.8,.06,.6,.035,.5);yatak(y,pembe,'bandpass',900,6,.18,.045,.8,.03,.4)},
  gunes(o){yatak(o,kahve,'lowpass',420,.5,1,.19,.3,.11,.3);yatak(o,pembe,'bandpass',300,.8,.7,.23,.4,.13,.35);return olay(2.5,6,t=>gr(o,t,'bandpass',ar(200,420),1,.6,1.4,.5,ar(500,800),pembe))},
  alev(o){dongu(o,'d-ates')},
  dalga(o){yatak(o,pembe,'lowpass',420,.4,.05,.1,.3);return olay(3.4,4.6,t=>cal('dalga',P(ar(-.5,.5),o),t,ar(.72,.9),ar(.7,1)),0)},
  derin(o){yatak(o,kahve,'lowpass',300,.8,1.2,.08,.35,.05,.3);yatak(o,pembe,'bandpass',240,2,.8,.06,.5,.045,.35);return olay(4,9,t=>V.kabarcik(P(ar(-.7,.7),G(.5,o)),t,.7))},
  nehir(o){dongu(o,'d-su',1,.88)},
  yagmur(o){dongu(o,'d-yagmur')},
  gece(o){dongu(o,'d-gece')},
  kuslar(o){dongu(o,'d-kuslar')},
  ari(o){yatak(o,pembe,'lowpass',600,.5,.05,.1,.35);return cok(olay(.5,1.1,t=>viz(P(ar(-.9,.9),F('lowpass',1900,.5,o)),t,ar(1.6,3),ar(180,260),ar(.1,.4))),olay(2.5,5,t=>viz(P(ar(-.6,.6),o),t,ar(1.2,1.8),ar(195,235),.7)))},
  kalp(o){return olay(1.7,1.71,t=>V.kalpV(o,t,.95),.1)},
  rahim(o){yatak(o,pembe,'lowpass',360,1,.6,1.15,.45,.1,.2);yatak(o,kahve,'lowpass',240,.6,.8,.09,.3);return olay(.44,.46,t=>{sn(o,t,130,.01,.08,.55,82);gr(o,t,'lowpass',460,.8,.01,.05,.4)},.1)},
  magara(o){const y=yanki(o,1.1);yatak(o,pembe,'bandpass',230,1.4,.45,.07,.5);return olay(1.1,3.6,t=>V.damla(P(ar(-.8,.8),G(.55,y)),t,ar(.8,1.7)))},
  saat(o){let n=0;yatak(o,pembe,'bandpass',500,.6,.07,.1,.3);return olay(1,1.0001,t=>{const f=n++%2?2450:3100;gr(o,t,'bandpass',f,7,.001,.024,.9);sn(o,t,f*.42,.001,.03,.16)},.1)},
  radyo(o){yatak(titrek(o,T0,3600,7,.4),pembe,'bandpass',1200,.6,.2,.3,.5,.13,.4);return cok(olay(.03,.5,t=>gr(P(ar(-.6,.6),o),t,'bandpass',ar(1100,3200),1.6,.001,ar(.004,.03),ar(.1,.6))),olay(3,7,t=>sn(P(ar(-.5,.5),o),t,ar(600,1200),.4,ar(.8,1.5),.08,ar(400,1400))))},
  atarca(o){yatak(o,pembe,'lowpass',600,.5,.12,.2,.3);return olay(.7,.7001,t=>{gr(o,t,'bandpass',480,1.3,.004,.09,1);sn(o,t,150,.004,.1,.7,95)},.1)},
  manyetik(o){[[98,.3],[147,.16],[196.7,.14],[294,.07]].forEach(([f,v],i)=>{const g=G(1,o);lfo(g.gain,.13+i*.06,.45);osc(f,v,g,'triangle');osc(f*1.012,v*.7,g,'triangle')});return olay(2.5,6,t=>gr(titrek(P(ar(-.8,.8),o),t,1,55,.9),t,'bandpass',ar(1800,3600),3,.2,.6,.12))},
  arsiv(o){yatak(o,pembe,'bandpass',420,.6,.2,.06,.3);return cok(olay(3.5,7.5,t=>V.sayfa(P(ar(-.5,.5),G(.45,o)),t)),olay(2.5,6,t=>V.kagitV(P(ar(-.6,.6),G(.2,o)),t)))},
  yazi(o){yatak(o,pembe,'lowpass',520,.5,.2,.07,.3);return olay(2,4.5,t=>V.kalem(P(ar(-.2,.3),G(.4,o)),t))},
  buz(o){yatak(o,pembe,'bandpass',760,2.6,.4,.09,.6,.06,.4);return cok(olay(3.5,8,t=>V.buzV(P(ar(-.7,.7),G(.35,o)),t)),olay(2,5,t=>V.damla(P(ar(-.7,.7),G(.25,o)),t,1.4)))},
  yer(o){yatak(o,kahve,'lowpass',330,.8,1.3,.12,.4,.08,.25);yatak(o,pembe,'bandpass',260,1.4,.5,.16,.5);return olay(3,7,t=>V.yerV(P(ar(-.5,.5),G(.35,o)),t,ar(.8,1.1)))},
  petrol(o){yatak(o,pembe,'lowpass',300,.9,.5,.1,.35);return olay(.5,1.9,t=>{const f=ar(115,210);sn(P(ar(-.5,.5),o),t,f,.025,ar(.08,.17),ar(.4,1),f*1.7);gr(o,t,'lowpass',500,1.4,.025,.1,.3,250,pembe)})},
  yaprak(o){dongu(o,'d-orman')},
  kivilcimli(o){const y=yanki(o,.9);return olay(.18,.7,t=>{const f=ar(1100,2300);[1,1.503].forEach(k=>sn(P(ar(-.9,.9),y),t,f*k,ar(.12,.3),ar(.5,1),ar(.02,.06)/k))})},
  zerre(o){yatak(o,pembe,'lowpass',520,.5,.03,.12,.5);return olay(.04,.28,t=>{const f=ar(900,2400),q=P(ar(-.9,.9),o);R()<.6?gr(q,t,'bandpass',f*1.3,3,.002,ar(.008,.03),ar(.1,.5)):sn(q,t,f,.005,ar(.03,.09),ar(.03,.12),f*1.05)})},
  nefes(o){return olay(4.2,5.4,t=>{const k=ar(.92,1.1);soluk(o,t,1.5*k,[[1050*k,2.2,.45],[1900*k,3,.3]],.5,.6);soluk(o,t+1.75*k,2*k,[[520*k,2.4,1],[1150*k,3,.35]],.55,.2)},.1)},
  ucak(o){yatak(o,kahve,'bandpass',300,.6,1,.1,.15);yatak(o,pembe,'bandpass',900,.6,.25,.08,.2);const f=F('lowpass',500,.6,o);osc(116,.09,f,'sawtooth');osc(117.6,.09,f,'sawtooth')},
  lab(o){const f=F('lowpass',330,.5,o),g=G(1,f);lfo(g.gain,.17,.2);lfo(g.gain,.41,.12);osc(100,.3,g,'triangle');osc(200.6,.1,g);yatak(o,pembe,'lowpass',700,.5,.4,.07,.25);return olay(2.4,2.5,t=>sn(o,t,880,.012,.09,.09),.4)},
  savas(o){yatak(o,pembe,'bandpass',360,.8,.55,.13,.5,.08,.3);return cok(olay(1.7,1.72,t=>{V.davulV(G(.6,o),t,.85);V.davulV(G(.35,o),t+.42,.85)},.2),olay(5,10,t=>V.nal(P(ar(-.8,.8),G(.22,o)),t)))},
  ates(o){dongu(o,'d-ates',1,.8)},
  ozel(o){yatak(o,pembe,'bandpass',620,.5,.5,.05,.35)},
  kazi(o){yatak(o,pembe,'bandpass',420,1.2,.4,.08,.5);return cok(olay(2.4,5,t=>V.firca(P(ar(-.4,.4),G(.3,o)),t)),olay(4,9,t=>V.tasvur(P(ar(-.6,.6),G(.35,o)),t)))},
  kamis(o){dongu(o,'d-orman',1,1.12);return olay(3,7,t=>V.damla(P(ar(-.7,.7),G(.15,o)),t,.75))}
 };

 /* ---------------- sahne dili ----------------
    vurus("gok*.6~.8@.3 damla@.9"): ad, *yükseklik, ~perde, @gecikme */
 // bütün efektler ortak, küçük bir odadan geçer ve en tiz uçları yumuşar; tek tek kuru tıklama gibi durmazlar
 const oda=c.createConvolver();oda.buffer=ODA_;oda.connect(G(.3,cik));
 const ay=(tur,ad)=>AYAR[tur+ad]??1;
 const vurus=(yazi,t,o)=>{const ev=F('highshelf',4200,.7,o);ev.gain.value=-6;ev.connect(oda);for(const p of yazi.split(' ')){const m=/^([a-zA-Z]+)(?:\*([\d.]+))?(?:~([\d.]+))?(?:@([\d.]+))?$/.exec(p);if(!m||!V[m[1]])throw new Error('Bilinmeyen ses: '+p);V[m[1]](G((+m[2]||1)*ay('v',m[1]),ev),t+(+m[4]||0),+m[3]||1)}};
 // arka plan: {katman: yükseklik ya da adım başına yükseklikler}
 const arka=(tarif,k=0)=>{const yum=F('highshelf',2600,.6,cik),kap=G(0,yum),once=KAYNAK;KAYNAK=[];yum.gain.value=-9;const seviye=(v,k)=>Array.isArray(v)?v[Math.min(k,v.length-1)]:v;
  const kat=Object.entries(tarif).map(([ad,v])=>{if(!L[ad])throw new Error('Bilinmeyen katman: '+ad);const g=G(seviye(v,k)*ay('k',ad),kap);return {ad,v,g,plan:L[ad](g)}}),kay=KAYNAK;KAYNAK=once;
  kap.gain.setValueAtTime(.0001,c.currentTime);kap.gain.linearRampToValueAtTime(1,c.currentTime+1.8);let son=c.currentTime+.05;
  return {plan(t){if(t<=son)return;for(const q of kat)if(q.plan)q.plan(son,t);son=t},yetis(){son=Math.max(son,c.currentTime+.05)},
   adim(k){for(const q of kat)q.g.gain.setTargetAtTime(seviye(q.v,k)*ay('k',q.ad),c.currentTime,.7)},
   kapat(){kap.gain.cancelScheduledValues(c.currentTime);kap.gain.setTargetAtTime(0,c.currentTime,.35);setTimeout(()=>{kay.forEach(s=>{try{s.stop()}catch(e){}});kap.disconnect()},2200)}}};
 return {vurus,arka,V,L};
};
