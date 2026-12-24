/* ================= SES MOTORU =================
   Bütün sesler tarayıcıda üretilir: kayıt dosyası, dış kaynak ve ezgi yoktur; doğa ve nesne sesleri taklit edilir.
   KATMAN: sürekli çalan arka plan dokuları. VURUS: tek seferlik geçiş ve olay sesleri. AYAR: ölçülmüş ses düzeyi düzeltmeleri (tasarimlar/ses/olc.mjs yazar).
   SM(c,cik): c canlı ya da kayıt alan (Offline) ses bağlamı olabilir. */
const SM=(c,cik,AYAR={})=>{
 const R=Math.random,ar=(a,b)=>a+R()*(b-a),SR=c.sampleRate;
 /* ---- gürültü örnekleri: bir kez üretilir, sonu başına yumuşakça bağlanır ---- */
 const tampon=(sn,f)=>{const n=SR*sn|0,k=SR*.4|0,x=new Float32Array(n+k);f(x);const b=c.createBuffer(1,n,SR),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=x[i];for(let i=0;i<k;i++){const u=i/k;d[i]=x[i]*Math.sqrt(u)+x[n+i]*Math.sqrt(1-u)}return b};
 const beyaz=tampon(3,x=>{for(let i=0;i<x.length;i++)x[i]=R()*2-1});
 const pembe=tampon(6,x=>{let a=0,b=0,d=0;for(let i=0;i<x.length;i++){const w=R()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;d=.57*d+w*1.0526913;x[i]=(a+b+d+w*.1848)*.22}});
 const kahve=tampon(6,x=>{let a=0;for(let i=0;i<x.length;i++){a=(a+.02*(R()*2-1))/1.02;x[i]=a*3.5}});
 const YANKI=(()=>{const n=SR*2.4|0,b=c.createBuffer(2,n,SR);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const u=i/n;y+=((R()*2-1)-y)*(.75-.6*u);d[i]=y*Math.pow(1-u,3.2)}}return b})();
 /* ---- küçük parçalar ---- */
 const G=(v,o)=>{const g=c.createGain();g.gain.value=v;if(o)g.connect(o);return g};
 const F=(tip,f,q,o)=>{const b=c.createBiquadFilter();b.type=tip;b.frequency.value=f;b.Q.value=q;b.connect(o);return b};
 const P=(x,o)=>{if(!c.createStereoPanner)return o;const p=c.createStereoPanner();p.pan.value=x;p.connect(o);return p};
 const yanki=(o,v)=>{const k=c.createConvolver();k.buffer=YANKI;k.connect(G(v,o));const g=G(1,o);g.connect(k);return g};
 const zarf=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 // sn: tek tonlu ses (f'den f2'ye kayar); gr: süzülmüş gürültü
 const sn=(o,t,f,a,d,v,f2,tip='sine')=>{const s=c.createOscillator(),g=G(0,o);s.type=tip;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+a+d);zarf(g,t,a,v,d);s.connect(g);s.start(t);s.stop(t+a+d+.03)};
 const gr=(o,t,tip,f,q,a,d,v,f2,b=beyaz)=>{const s=c.createBufferSource(),g=G(0,o),k=F(tip,f,q,g);s.buffer=b;s.loop=true;if(f2)k.frequency.setValueAtTime(f,t),k.frequency.exponentialRampToValueAtTime(f2,t+a+d);zarf(g,t,a,v,d);s.connect(k);s.start(t,R()*(b.duration-.1));s.stop(t+a+d+.03)};
 const say=(n,f)=>{for(let i=0;i<n;i++)f(i)};
 // titreyen: çıkışın yüksekliğini hızlı ve düzensiz oynatır (cızırtı, sürtünme)
 const titrek=(o,t,d,hiz,der)=>{const g=G(1-der/2,o),b=c.createBuffer(1,Math.max(2,Math.ceil(d*hiz)+2),SR),s=c.createBufferSource(),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=R()*2-1;s.buffer=b;s.playbackRate.value=hiz/SR;s.loop=true;s.connect(G(der/2,null)).connect(g.gain);s.start(t);s.stop(t+d+.1);return g};
 const dal=(hedef,hz,der,t0=c.currentTime)=>{const s=c.createOscillator();s.frequency.value=hz;s.connect(G(der)).connect(hedef);s.start(t0+0);return s};
 const cam=(o,t,f,d,v)=>[[1,1],[2.76,.45],[5.4,.22],[8.93,.1]].forEach(([k,u])=>{if(f*k<14000)sn(o,t,f*k,.002,d/Math.sqrt(k),v*u)});

 /* ---------------- tek seferlik sesler: (çıkış, başlangıç, perde çarpanı) ---------------- */
 const V={
  /* su */
  damla(o,t,p=1){const f=ar(480,760)*p;sn(o,t,f,.003,.07,.5,f*1.8);sn(o,t+.055,f*1.5,.003,.05,.2,f*2.5)},
  kabarcik(o,t,p=1){let u=0;say(9,()=>{const f=ar(230,620)*p;sn(P(ar(-.5,.5),o),t+u,f,.008,ar(.05,.11),ar(.2,.5),f*1.7);u+=ar(.04,.12)})},
  akis(o,t,p=1){gr(o,t,'bandpass',700*p,.8,.35,.9,.5,1500*p,pembe);say(12,()=>V.damla(P(ar(-.6,.6),G(.35,o)),t+ar(.05,1),p*ar(.8,1.5)))},
  sicrama(o,t,p=1){gr(o,t,'bandpass',900*p,.6,.012,.5,.8,2600*p);gr(o,t+.05,'highpass',2600,.5,.05,.6,.25);say(9,()=>V.damla(P(ar(-.7,.7),G(.4,o)),t+ar(.15,.8),ar(.9,1.7)))},
  dalgaV(o,t,p=1){gr(o,t,'lowpass',420*p,.5,.65,1.2,1,1700*p,pembe);gr(o,t+.55,'highpass',2200,.4,.2,1.1,.22)},
  dipV(o,t,p=1){sn(o,t,150*p,.05,1.1,.5,60*p);gr(o,t,'lowpass',700*p,.8,.08,1.2,.9,130*p,pembe);V.kabarcik(G(.35,o),t+.25,.7*p)},
  sizma(o,t){let u=0;const y=yanki(o,.4);say(8,i=>{V.damla(P(ar(-.6,.6),G(1-i*.09,y)),t+u,1.4-i*.09);u+=.09+i*.025})},
  girdap(o,t){const g=G(.6,o),l=c.createOscillator();l.frequency.setValueAtTime(1.6,t);l.frequency.exponentialRampToValueAtTime(7,t+1.7);l.connect(G(.5)).connect(g.gain);l.start(t);l.stop(t+2);gr(g,t,'bandpass',900,1.4,.4,1.4,1,260,pembe);V.kabarcik(G(.4,o),t+.6,.8)},
  /* hava */
  ruzgarV(o,t,p=1){gr(o,t,'bandpass',330*p,1.6,.55,.9,1,980*p,pembe);gr(o,t+.15,'bandpass',900*p,3,.45,.7,.35,1700*p,pembe)},
  yelV(o,t,p=1){gr(o,t,'bandpass',900*p,1.4,.3,.6,.7,2700*p,pembe)},
  yagmurV(o,t){gr(o,t,'highpass',1800,.4,.35,1.3,.5);say(16,()=>gr(P(ar(-.8,.8),o),t+ar(0,1.4),'bandpass',ar(1800,4200),4,.002,.02,ar(.3,.8)))},
  dolu(o,t){say(24,()=>{const u=t+ar(0,1.2),q=P(ar(-.8,.8),o);gr(q,u,'bandpass',ar(2400,5600),5,.001,.018,ar(.5,1));if(R()<.4)sn(q,u,ar(300,520),.001,.03,.25)})},
  gok(o,t,p=1){gr(o,t,'lowpass',900*p,.4,.04,2.4,1.1,110,kahve);say(6,()=>gr(o,t+ar(.1,1.3),'lowpass',ar(220,520),.6,ar(.03,.12),ar(.3,.8),ar(.5,1.1),90,kahve));gr(o,t,'bandpass',420,.6,.03,1.3,.5,160,pembe)},
  simsek(o,t){say(4,i=>gr(o,t+i*ar(.02,.05),'highpass',ar(1600,3400),.5,.001,ar(.04,.12),.7));V.gok(o,t+.16)},
  nefesV(o,t,p=1){gr(o,t,'bandpass',620*p,1.2,.55,.25,.6,1350*p,pembe);gr(o,t+.95,'bandpass',1050*p,1.1,.12,.75,.55,420*p,pembe)},
  daralma(o,t){say(4,i=>{gr(o,t+i*.42,'bandpass',900,2.2,.13,.08,.6,1900,pembe);gr(o,t+i*.42+.21,'bandpass',1500,2,.03,.13,.4,800,pembe)})},
  ucakV(o,t){gr(o,t,'bandpass',260,.9,.8,1.2,1,700,kahve);sn(F('lowpass',900,.5,o),t,150,.8,1.2,.12,118,'sawtooth');gr(o,t+.2,'highpass',2400,.4,.6,.9,.1)},
  /* gök ve uzay */
  yildizV(o,t,p=1){const y=yanki(o,.8);sn(y,t,1500*p,.01,.7,.22);sn(y,t,2260*p,.01,.45,.1);gr(y,t,'highpass',6000,.5,.01,.25,.06)},
  parilti(o,t,p=1){const y=yanki(o,.6);say(8,()=>sn(P(ar(-.8,.8),y),t+ar(0,.8),ar(1900,4600)*p,.004,ar(.12,.35),ar(.06,.16)))},
  meteor(o,t,p=1){const y=yanki(o,.5);gr(y,t,'bandpass',3600*p,5,.06,.75,.9,420*p);gr(y,t,'highpass',3000,.5,.05,.5,.15);gr(y,t+.7,'lowpass',900,.5,.01,.7,.9,120,kahve)},
  patlama(o,t){const y=yanki(o,.45);gr(y,t,'lowpass',3200,.4,.012,2.4,1.2,90,kahve);sn(o,t,120,.005,1.1,.7,32);gr(y,t,'highpass',1400,.4,.004,.5,.4);say(14,()=>gr(P(ar(-.9,.9),y),t+ar(.25,2),'bandpass',ar(900,4200),3,.002,ar(.03,.12),ar(.1,.3)))},
  cokus(o,t){gr(o,t,'bandpass',180,.8,1,.05,.9,1900,pembe);sn(o,t,70,.95,.06,.3,190);V.patlama(o,t+1)},
  genles(o,t){const y=yanki(o,.5);gr(P(-.7,y),t,'bandpass',240,1,.7,1.1,.7,1200,pembe);gr(P(.7,y),t+.08,'bandpass',220,1,.7,1.1,.7,1000,pembe);sn(P(-.8,y),t,220,.5,1.3,.13,330);sn(P(.8,y),t,220,.5,1.3,.13,150)},
  kalkan(o,t){const y=yanki(o,.4),g=G(.8,y),l=c.createOscillator();l.frequency.value=9;l.connect(G(.25)).connect(g.gain);l.start(t);l.stop(t+1.6);[110,165,221,330].forEach((f,i)=>sn(g,t,f,.12,1.2,.22/(1+i*.5),f*1.06,'triangle'));gr(y,t,'bandpass',2600,4,.02,.4,.3,900)},
  isin(o,t,p=1){const g=titrek(o,t,.9,60,.7);sn(g,t,2300*p,.02,.6,.2,620*p,'triangle');gr(g,t,'highpass',4200,.6,.02,.5,.3);sn(o,t+.28,760*p,.01,.4,.14,1900*p)},
  yorungeV(o,t,p=1){const q=c.createStereoPanner?c.createStereoPanner():G(1);q.connect(o);if(q.pan){q.pan.setValueAtTime(-.9,t);q.pan.linearRampToValueAtTime(.9,t+1.1)}gr(q,t,'bandpass',300*p,2.4,.55,.6,1,430*p,pembe);sn(q,t,130*p,.55,.6,.22,165*p,'triangle')},
  /* ateş ve sıcaklık */
  alevV(o,t,p=1){gr(o,t,'lowpass',260*p,.6,.18,1,1.2,1500*p,pembe);V.kivilcim(G(.8,o),t+.1)},
  kivilcim(o,t){say(16,()=>{const u=t+ar(0,1);gr(P(ar(-.7,.7),o),u,'bandpass',ar(1200,5200),2,.001,ar(.006,.03),ar(.4,1))})},
  cizirti(o,t){gr(titrek(o,t,1.1,45,.9),t,'highpass',3400,.6,.05,.95,.6);V.kivilcim(G(.5,o),t)},
  /* taş, toprak, metal */
  tas(o,t,p=1){gr(titrek(o,t,1,34,.95),t,'bandpass',520*p,.9,.12,.65,1.2,380*p,pembe);sn(o,t+.72,120*p,.003,.18,.7,62);gr(o,t+.72,'lowpass',900*p,.6,.002,.09,.7)},
  tasvur(o,t,p=1){gr(o,t,'bandpass',1500*p,5,.001,.05,1);sn(o,t,260*p,.001,.07,.5,170*p);say(4,()=>gr(P(ar(-.4,.4),o),t+ar(.06,.35),'bandpass',ar(1500,3600),4,.001,.02,ar(.1,.3)))},
  kazma(o,t){[0,.42,.84].forEach(u=>{V.tasvur(o,t+u,ar(.9,1.15));cam(o,t+u,1350,.16,.12)})},
  firca(o,t,p=1){say(4,i=>gr(P(i%2?.35:-.35,o),t+i*.22,'bandpass',(i%2?3900:3000)*p,1.1,.07,.1,.55))},
  kum(o,t){gr(titrek(o,t,1.3,50,.5),t,'bandpass',4300,.8,.25,.95,.6,2600)},
  kazik(o,t){[0,.4,.8].forEach((u,i)=>{sn(o,t+u,(230-i*22),.001,.11,.8,110-i*8);gr(o,t+u,'bandpass',1050-i*90,3,.001,.05,1);cam(o,t+u,900-i*70,.14,.1);gr(o,t+u+.02,'lowpass',500,.6,.005,.13,.5,150,kahve)})},
  metal(o,t,p=1){cam(yanki(o,.35),t,520*p,1.1,.32)},
  demirV(o,t){const y=yanki(o,.4);[0,.34].forEach((u,i)=>{cam(y,t+u,410-i*40,.8,.35);gr(y,t+u,'bandpass',2400,2,.001,.04,.7)})},
  terazi(o,t){cam(yanki(o,.3),t,1850,.5,.14);cam(yanki(o,.3),t+.3,1560,.6,.12)},
  yerV(o,t,p=1){gr(titrek(o,t,1.8,14,.6),t,'lowpass',260*p,.7,.35,1.4,1.5,130,kahve);gr(o,t+.1,'bandpass',340*p,1.2,.3,1.1,.4,190,pembe);say(9,()=>gr(P(ar(-.7,.7),o),t+ar(.3,1.5),'bandpass',ar(500,1700),4,.002,ar(.03,.07),ar(.15,.4)))},
  gicir(o,t,p=1){const f=F('bandpass',900*p,5,F('bandpass',1400*p,1.2,o)),g=titrek(f,t,.8,22,.8);sn(g,t,62*p,.1,.6,1.6,104*p,'sawtooth')},
  buzV(o,t){[0,.09,.31].forEach(u=>gr(o,t+u+ar(0,.02),'bandpass',ar(1900,3200),3,.001,ar(.02,.05),1));sn(yanki(o,.5),t+.02,1100,.002,.35,.22,210);gr(o,t+.35,'lowpass',500,.6,.02,.6,.6,120,kahve)},
  sutun(o,t){gr(titrek(o,t,1,30,.9),t,'bandpass',420,1,.2,.6,1,260,pembe);const y=yanki(o,.6);sn(y,t+.78,105,.002,.4,.8,48);gr(y,t+.78,'lowpass',1100,.5,.002,.16,.9)},
  /* nesneler */
  kapi(o,t,p=1){[0,.27,.54].forEach(u=>{sn(o,t+u,205*p,.001,.09,.9,150*p);sn(o,t+u,430*p,.001,.05,.35);gr(o,t+u,'bandpass',780*p,2.5,.001,.045,.9)})},
  vuruslar(o,t,p=1){say(6,i=>{gr(o,t+i*.19,'bandpass',620*p,1.6,.002,.05,.9);sn(o,t+i*.19,190*p,.002,.05,.5,120*p)})},
  radyoV(o,t){gr(titrek(o,t,1.1,18,.8),t,'bandpass',1900,.8,.06,.95,.5);sn(o,t+.1,2500,.1,.7,.07,780)},
  bip(o,t,p=1){sn(o,t,980*p,.006,.1,.25);sn(o,t+.2,980*p,.006,.1,.25)},
  mors(o,t){[.05,.05,.14,.05,.14].reduce((u,d)=>{sn(o,u,820,.006,d,.26);return u+d+.09},t)},
  saatV(o,t,p=1){say(4,i=>{const f=(i%2?2500:3200)*p;gr(o,t+i*.3,'bandpass',f,7,.001,.022,1);sn(o,t+i*.3,f*.42,.001,.03,.2)})},
  saatYavas(o,t){[0,.32,.72,1.25,2].forEach((u,i)=>{const f=3000-i*330;gr(o,t+u,'bandpass',f,7,.001,.024+i*.006,1);sn(o,t+u,f*.42,.001,.035,.2)})},
  kagitV(o,t){say(13,()=>gr(P(ar(-.4,.4),o),t+ar(0,.6),'bandpass',ar(2400,6500),1.2,.008,ar(.02,.08),ar(.2,.7)))},
  sayfa(o,t){gr(o,t,'bandpass',1500,1,.16,.2,.55,5200);V.kagitV(G(.6,o),t+.06);gr(o,t+.36,'lowpass',900,.6,.004,.07,.5)},
  kalem(o,t){let u=0;say(8,i=>{const d=ar(.05,.12);gr(o,t+u,'bandpass',ar(3200,4700),2.6,.02,d,.7);u+=d+ar(.02,.08)})},
  muhur(o,t){sn(o,t,170,.002,.16,.9,84);gr(o,t,'lowpass',900,.7,.001,.06,.9);V.kagitV(G(.2,o),t+.08)},
  tane(o,t,p=1){say(5,i=>{gr(o,t+i*.13,'bandpass',2100*p,7,.001,.025,1);sn(o,t+i*.13,1150*p,.001,.03,.3)})},
  mercek(o,t){say(5,i=>gr(o,t+i*.09,'bandpass',2600+i*180,8,.001,.016,.9));gr(o,t+.5,'bandpass',700,2,.2,.25,.25,1100,pembe)},
  deklansor(o,t){gr(o,t,'bandpass',3400,1.6,.001,.018,1);gr(o,t+.075,'bandpass',2100,1.6,.001,.03,.9);sn(o,t+.075,240,.001,.04,.3)},
  tarama(o,t){sn(o,t,420,.12,.75,.1,1250,'triangle');gr(o,t,'bandpass',1500,5,.12,.75,.5,4200);sn(o,t+.95,1450,.005,.1,.18)},
  rontgen(o,t){sn(F('lowpass',900,.6,o),t,100,.08,.75,.35,103,'sawtooth');gr(o,t,'bandpass',2600,3,.08,.7,.12);sn(o,t+.95,1100,.005,.16,.22)},
  elektrik(o,t){const g=titrek(o,t,.8,70,1);sn(F('bandpass',1500,.8,g),t,120,.01,.55,1.2,118,'sawtooth');gr(g,t,'highpass',3500,.5,.004,.4,.5)},
  kumas(o,t,p=1){[0,.45].forEach((u,i)=>gr(titrek(P(i?.3:-.3,o),t+u,.5,28,.6),t+u,'bandpass',1500*p,.8,.14,.3,.7,2900*p))},
  sarma(o,t){[0,.3,.6].forEach((u,i)=>gr(P(i-1,o),t+u,'bandpass',900+i*250,1.1,.13,.22,.6,2000+i*300,pembe))},
  perde(o,t){gr(o,t,'lowpass',5200,.7,.06,1.2,.9,140,pembe);sn(o,t+.2,210,.2,.9,.16,120)},
  kopma(o,t){sn(o,t,1250,.001,.16,.35,330,'triangle');gr(o,t,'highpass',2600,.7,.001,.03,.9);say(3,i=>sn(o,t+.1+i*.07,900-i*170,.002,.09,.12,420))},
  ipek(o,t,p=1){[1,1.18,1.42].forEach((k,i)=>{sn(P(i*.3-.3,o),t+i*.17,1050*k*p,.002,.24,.3,1010*k*p,'triangle');gr(o,t+i*.17,'bandpass',3400,3,.001,.02,.3)})},
  pompa(o,t){[0,.75].forEach((u,i)=>{V.gicir(G(.8,o),t+u,i?.85:1.05);sn(o,t+u+.55,110,.003,.18,.8,58);gr(o,t+u+.55,'lowpass',700,.6,.002,.08,.7)})},
  /* canlılar */
  ariV(o,t,p=1){const q=c.createStereoPanner?c.createStereoPanner():G(1);q.connect(o);if(q.pan){q.pan.setValueAtTime(-.8,t);q.pan.linearRampToValueAtTime(.8,t+1.1)}const f=F('bandpass',1000,.7,titrek(q,t,1.2,38,.35));sn(f,t,205*p,.45,.65,.6,242*p,'sawtooth');sn(f,t,412*p,.45,.65,.25,470*p,'sawtooth')},
  ariDans(o,t){say(6,i=>{const f=F('bandpass',1100,.7,P(i%2?.4:-.4,o));sn(f,t+i*.19,255,.02,.12,.8,268,'sawtooth')})},
  petek(o,t){say(7,()=>gr(P(ar(-.4,.4),o),t+ar(0,.8),'bandpass',ar(900,1900),5,.002,ar(.02,.05),ar(.5,1)))},
  balV(o,t){[0,.3,.58].forEach((u,i)=>{const f=210-i*24;sn(o,t+u,f,.03,.2,.55,f*1.45);gr(o,t+u,'lowpass',620,.8,.03,.16,.3,300,pembe)})},
  kusV(o,t,p=1){const y=yanki(o,.25);let u=0;say(4,i=>{const f=ar(2500,3400)*p;sn(y,t+u,f,.012,.05,.28,f*1.32);sn(y,t+u+.06,f*1.3,.006,.05,.22,f*.95);u+=ar(.13,.22)})},
  yaprakV(o,t){say(20,()=>gr(P(ar(-.7,.7),o),t+ar(0,.95),'bandpass',ar(2000,5200),1.3,.008,ar(.02,.07),ar(.2,.65)))},
  otV(o,t){gr(titrek(o,t,1,24,.8),t,'bandpass',2600,.9,.25,.6,.6,3600);V.yaprakV(G(.5,o),t)},
  polen(o,t){gr(o,t,'bandpass',1500,1.2,.25,.5,.35,3600,pembe);say(7,i=>sn(P(ar(-.7,.7),o),t+.15+i*.09,ar(1200,2100),.004,.05,.12))},
  filiz(o,t){V.gicir(G(.35,o),t,1.5);sn(o,t+.45,330,.03,.13,.4,760);V.yaprakV(G(.35,o),t+.4)},
  catirti(o,t,p=1){say(6,()=>gr(P(ar(-.3,.3),o),t+ar(0,.5),'bandpass',ar(1300,2400)*p,6,.001,ar(.015,.04),ar(.5,1)))},
  kalpV(o,t,p=1){[0,.82].forEach(u=>{sn(o,t+u,105*p,.008,.13,1,58);gr(o,t+u,'lowpass',330,.8,.008,.09,.8);sn(o,t+u+.27,125*p,.006,.1,.7,72);gr(o,t+u+.27,'lowpass',420,.8,.006,.07,.5)})},
  tutun(o,t){gr(titrek(o,t,.5,30,.7),t,'bandpass',620,1.1,.06,.28,1,300,pembe);sn(o,t+.24,240,.004,.12,.5,130)},
  kasV(o,t){gr(titrek(o,t,.9,17,.9),t,'bandpass',420,1.3,.2,.6,1.2,760,pembe)},
  atomV(o,t){const y=yanki(o,.25);say(8,i=>sn(P(i%2?.6:-.6,y),t+i*.075,(i%2?1500:1130)*ar(.98,1.02),.002,.05,.2))},
  ciftV(o,t,p=1){[0,.2].forEach((u,i)=>{sn(P(i?.6:-.6,o),t+u,(i?860:690)*p,.004,.14,.35,(i?1000:800)*p);gr(P(i?.6:-.6,o),t+u,'bandpass',1800,3,.001,.02,.4)})},
  /* yağ ve petrol */
  petrolV(o,t){[0,.27,.6].forEach(u=>{const f=ar(120,165);sn(o,t+u,f,.03,.15,.9,f*1.8);gr(o,t+u,'lowpass',480,1.5,.03,.13,.6,240,pembe)})},
  fiskirma(o,t){gr(o,t,'lowpass',420,.6,.3,1.3,1.1,2300,pembe);V.petrolV(o,t);V.petrolV(G(.6,o),t+.7)},
  /* tarih */
  davulV(o,t,p=1){sn(o,t,150*p,.002,.3,1,68*p);gr(o,t,'lowpass',850,.7,.001,.05,.7)},
  nal(o,t){[0,.13,.24,.48,.61,.72,.96,1.09,1.2].forEach((u,i)=>{gr(P(-.6+i*.14,o),t+u,'bandpass',i%3?920:1250,5,.001,.035,1);sn(o,t+u,i%3?210:270,.001,.04,.35)})},
  ordu(o,t){[0,.42,.84].forEach(u=>{V.davulV(o,t+u,.9);say(5,()=>gr(P(ar(-.8,.8),o),t+u+ar(0,.05),'bandpass',ar(500,1100),2,.002,.05,.3))});V.nal(G(.35,o),t+.2)},
  kilicV(o,t){const y=yanki(o,.4);gr(y,t,'bandpass',2600,2.5,.12,.16,.4,6400);cam(y,t+.24,1180,.55,.28);cam(y,t+.27,1530,.45,.16);gr(y,t+.24,'highpass',4000,.6,.001,.05,.5)},
  kalabalikV(o,t){[[430,1],[950,.6],[1750,.28]].forEach(([f,v])=>gr(titrek(o,t,1.7,6,.9),t,'bandpass',f,3.2,.5,1.1,v*1.3,f*.9,pembe))},
  gemiV(o,t){V.gicir(o,t,.75);V.dalgaV(G(.7,o),t+.1)}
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
 const L={
  ruzgar(o){yatak(o,pembe,'bandpass',380,1.1,1,.11,.45,.07,.35);yatak(o,pembe,'bandpass',950,3.5,.3,.17,.7,.09,.3)},
  dagyeli(o){yatak(o,pembe,'bandpass',620,4,1,.09,.6,.06,.4);yatak(o,pembe,'lowpass',500,.5,.35,.13,.4)},
  meltem(o){yatak(o,pembe,'bandpass',1500,.7,.6,.13,.5,.08,.25)},
  col(o){yatak(o,pembe,'bandpass',480,1.8,.9,.08,.5,.05,.4);const g=yatak(o,beyaz,'highpass',4600,.5,.05,.12,.8);return olay(5,10,t=>V.kum(G(.12,o),t))},
  uzay(o){const y=yanki(o,.5);[[82.4,.3],[123.6,.2],[164.8,.12],[247.5,.05]].forEach(([f,v],i)=>{const g=G(1,y);lfo(g.gain,.05+i*.017,.5);osc(f,v,g);osc(f*1.004,v*.8,g)});yatak(o,pembe,'bandpass',420,1,.16,.05,.6,.04,.5);return olay(5,10,t=>sn(P(ar(-.8,.8),y),t,ar(1400,2600),.5,1.8,.02))},
  bosluk(o){const y=yanki(o,.6);yatak(y,pembe,'bandpass',260,1.6,.8,.06,.6,.035,.5);yatak(y,pembe,'bandpass',900,6,.18,.045,.8,.03,.4)},
  gunes(o){yatak(o,kahve,'lowpass',420,.5,1,.19,.3,.11,.3);yatak(o,pembe,'bandpass',300,.8,.7,.23,.4,.13,.35);return olay(2.5,6,t=>gr(o,t,'bandpass',ar(200,420),1,.6,1.4,.5,ar(500,800),pembe))},
  alev(o){const g=G(.7,o);yatak(g,pembe,'lowpass',520,.6,1,3.1,.18,.7,.3);lfo(g.gain,.43,.14);return olay(.05,.42,t=>gr(P(ar(-.6,.6),o),t,'bandpass',ar(1100,4800),2,.001,ar(.006,.03),ar(.2,1.1)))},
  dalga(o){yatak(o,pembe,'lowpass',480,.4,.3,.1,.3);return olay(6.5,8.5,t=>{gr(P(ar(-.3,.3),o),t,'lowpass',380,.4,2.6,4,1.1,1500,pembe);gr(P(ar(-.3,.3),o),t+2.2,'highpass',2100,.3,.7,2.8,.14)},0)},
  derin(o){yatak(o,kahve,'lowpass',300,.8,1.2,.08,.35,.05,.3);yatak(o,pembe,'bandpass',240,2,.8,.06,.5,.045,.35);return olay(4,9,t=>V.kabarcik(P(ar(-.7,.7),G(.12,o)),t,.8))},
  nehir(o){yatak(o,pembe,'bandpass',780,.8,.6,.31,.2,.23,.2);yatak(o,beyaz,'bandpass',2300,.8,.09,.5,.3);return olay(.03,.16,t=>{const f=ar(420,1250);sn(P(ar(-.7,.7),o),t,f,.006,ar(.02,.06),ar(.05,.2),f*ar(1.2,1.8))})},
  yagmur(o){yatak(o,beyaz,'highpass',1500,.4,.2,.15,.2);yatak(o,pembe,'bandpass',700,.6,.35,.1,.25);return olay(.012,.06,t=>gr(P(ar(-.9,.9),o),t,'bandpass',ar(1800,5000),4,.001,ar(.008,.022),ar(.15,.7)))},
  gece(o){yatak(o,pembe,'bandpass',500,.6,.12,.07,.4);const cir=(f,p,hz)=>olay(.95,1.25,t=>say(4,i=>sn(P(p,o),t+i/hz,f,.006,.02,.11)));return cok(cir(4150,-.6,24),cir(3720,.55,20))},
  kuslar(o){yatak(o,pembe,'bandpass',1300,.6,.16,.1,.4);return cok(olay(2.2,5,t=>V.kusV(P(-.6,G(.5,o)),t,ar(.85,1))),olay(3,7,t=>V.kusV(P(.65,G(.3,o)),t,ar(1.05,1.3))))},
  ari(o){[[196,-.5,.8],[221,.5,.7],[247,0,.5]].forEach(([f,p,v],i)=>{const g=G(v,P(p,o)),k=F('bandpass',950,.8,g),s=osc(f,.5,k,'sawtooth');osc(f*2.01,.15,k,'sawtooth');lfo(g.gain,.21+i*.13,v*.5);lfo(g.gain,11+i*3,v*.15);lfo(s.frequency,.37+i*.19,f*.035)});yatak(o,pembe,'bandpass',1500,.7,.1,.1,.3)},
  kalp(o){yatak(o,pembe,'lowpass',420,.8,.22,.9,.35);return olay(.9,.92,t=>{sn(o,t,105,.01,.14,1,58);gr(o,t,'lowpass',340,.8,.01,.09,.7);sn(o,t+.29,122,.008,.11,.6,72);gr(o,t+.29,'lowpass',420,.8,.008,.07,.4)},.2)},
  rahim(o){yatak(o,pembe,'lowpass',360,1,.6,1.15,.45,.1,.2);yatak(o,kahve,'lowpass',240,.6,.8,.09,.3);return olay(.44,.46,t=>{sn(o,t,130,.01,.08,.55,82);gr(o,t,'lowpass',460,.8,.01,.05,.4)},.1)},
  magara(o){const y=yanki(o,1.1);yatak(o,pembe,'bandpass',230,1.4,.45,.07,.5);return olay(1.1,3.6,t=>V.damla(P(ar(-.8,.8),G(.55,y)),t,ar(.8,1.7)))},
  saat(o){let n=0;yatak(o,pembe,'bandpass',500,.6,.07,.1,.3);return olay(1,1.0001,t=>{const f=n++%2?2450:3100;gr(o,t,'bandpass',f,7,.001,.024,.9);sn(o,t,f*.42,.001,.03,.16)},.1)},
  radyo(o){yatak(titrek(o,T0,3600,9,.5),beyaz,'bandpass',1900,.6,.22,.3,.6,.13,.4);return olay(3,7,t=>sn(P(ar(-.5,.5),o),t,ar(1200,2600),.25,ar(.6,1.4),.05,ar(500,2900)))},
  atarca(o){yatak(o,beyaz,'bandpass',1500,.6,.05,.2,.3);return olay(.7,.7001,t=>{gr(o,t,'bandpass',640,1.6,.003,.06,1);sn(o,t,180,.003,.06,.6,120)},.1)},
  manyetik(o){[[98,.3],[147,.16],[196.7,.14],[294,.07]].forEach(([f,v],i)=>{const g=G(1,o);lfo(g.gain,.13+i*.06,.45);osc(f,v,g,'triangle');osc(f*1.012,v*.7,g,'triangle')});return olay(2.5,6,t=>gr(titrek(P(ar(-.8,.8),o),t,1,55,.9),t,'bandpass',ar(1800,3600),3,.2,.6,.12))},
  arsiv(o){yatak(o,pembe,'bandpass',420,.6,.2,.06,.3);return cok(olay(3.5,7.5,t=>V.sayfa(P(ar(-.5,.5),G(.45,o)),t)),olay(2.5,6,t=>V.kagitV(P(ar(-.6,.6),G(.2,o)),t)))},
  yazi(o){yatak(o,pembe,'bandpass',480,.6,.14,.07,.3);return olay(1.6,3.6,t=>V.kalem(P(ar(-.2,.3),G(.5,o)),t))},
  buz(o){yatak(o,pembe,'bandpass',760,2.6,.4,.09,.6,.06,.4);return cok(olay(3.5,8,t=>V.buzV(P(ar(-.7,.7),G(.35,o)),t)),olay(2,5,t=>V.damla(P(ar(-.7,.7),G(.25,o)),t,1.4)))},
  yer(o){yatak(o,kahve,'lowpass',330,.8,1.3,.12,.4,.08,.25);yatak(o,pembe,'bandpass',260,1.4,.5,.16,.5);return olay(3,7,t=>V.yerV(P(ar(-.5,.5),G(.35,o)),t,ar(.8,1.1)))},
  petrol(o){yatak(o,pembe,'lowpass',300,.9,.5,.1,.35);return olay(.5,1.9,t=>{const f=ar(115,210);sn(P(ar(-.5,.5),o),t,f,.025,ar(.08,.17),ar(.4,1),f*1.7);gr(o,t,'lowpass',500,1.4,.025,.1,.3,250,pembe)})},
  yaprak(o){const g=yatak(o,beyaz,'bandpass',3000,.6,.11,.14,.7,.09,.2);yatak(o,pembe,'bandpass',900,.6,.2,.11,.5);return olay(.9,2.8,t=>V.yaprakV(P(ar(-.6,.6),G(.22,o)),t))},
  kivilcimli(o){return olay(.25,1.1,t=>sn(P(ar(-.9,.9),o),t,ar(1700,4300),.004,ar(.06,.2),ar(.1,.35)))},
  zerre(o){yatak(o,pembe,'bandpass',1900,3,.14,.12,.6,.09,.4);return olay(.12,.6,t=>{const f=ar(700,2500);sn(P(ar(-.9,.9),o),t,f,.003,ar(.02,.06),ar(.15,.5),f*1.1)})},
  nefes(o){return olay(3.9,4.3,t=>{gr(o,t,'bandpass',560,1.1,1.2,.4,.8,1150,pembe);gr(o,t+1.9,'bandpass',900,1,.4,1.3,.7,400,pembe)},.1)},
  ucak(o){yatak(o,kahve,'bandpass',300,.6,1,.1,.15);yatak(o,pembe,'bandpass',900,.6,.25,.08,.2);const f=F('lowpass',500,.6,o);osc(116,.09,f,'sawtooth');osc(117.6,.09,f,'sawtooth')},
  lab(o){const f=F('lowpass',620,.6,o);osc(100,.2,f,'sawtooth');osc(200.6,.06,f);yatak(o,pembe,'bandpass',1200,.6,.1,.07,.2);return olay(2.4,2.5,t=>sn(o,t,1080,.006,.07,.1),.4)},
  savas(o){yatak(o,pembe,'bandpass',360,.8,.55,.13,.5,.08,.3);return cok(olay(1.7,1.72,t=>{V.davulV(G(.6,o),t,.85);V.davulV(G(.35,o),t+.42,.85)},.2),olay(5,10,t=>V.nal(P(ar(-.8,.8),G(.22,o)),t)))},
  ates(o){yatak(o,pembe,'lowpass',340,.7,1,.7,.35,.31,.3);yatak(o,kahve,'lowpass',260,.6,.8,.21,.4);return olay(.12,.7,t=>gr(P(ar(-.6,.6),o),t,'bandpass',ar(700,2600),2,.001,ar(.01,.045),ar(.2,.8)))},
  ozel(o){yatak(o,pembe,'bandpass',620,.5,.5,.05,.35)},
  kazi(o){yatak(o,pembe,'bandpass',420,1.2,.4,.08,.5);return cok(olay(2.4,5,t=>V.firca(P(ar(-.4,.4),G(.3,o)),t)),olay(4,9,t=>V.tasvur(P(ar(-.6,.6),G(.35,o)),t)))},
  kamis(o){const g=yatak(o,beyaz,'bandpass',2500,.8,.12,.12,.7,.07,.25);yatak(o,pembe,'lowpass',600,.5,.35,.09,.35);return olay(1.8,4.5,t=>{V.damla(P(ar(-.7,.7),G(.3,o)),t,.8);V.yaprakV(G(.1,o),t+.2)})}
 };

 /* ---------------- sahne dili ----------------
    vurus("gok*.6~.8@.3 damla@.9"): ad, *yükseklik, ~perde, @gecikme */
 const ay=(tur,ad)=>AYAR[tur+ad]??1;
 const vurus=(yazi,t,o)=>{for(const p of yazi.split(' ')){const m=/^([a-zA-Z]+)(?:\*([\d.]+))?(?:~([\d.]+))?(?:@([\d.]+))?$/.exec(p);if(!m||!V[m[1]])throw new Error('Bilinmeyen ses: '+p);V[m[1]](G((+m[2]||1)*ay('v',m[1]),o),t+(+m[4]||0),+m[3]||1)}};
 // arka plan: {katman: yükseklik ya da adım başına yükseklikler}
 const arka=(tarif,k=0)=>{const kap=G(0,cik),once=KAYNAK;KAYNAK=[];const seviye=(v,k)=>Array.isArray(v)?v[Math.min(k,v.length-1)]:v;
  const kat=Object.entries(tarif).map(([ad,v])=>{if(!L[ad])throw new Error('Bilinmeyen katman: '+ad);const g=G(seviye(v,k)*ay('k',ad),kap);return {ad,v,g,plan:L[ad](g)}}),kay=KAYNAK;KAYNAK=once;
  kap.gain.setValueAtTime(.0001,c.currentTime);kap.gain.linearRampToValueAtTime(1,c.currentTime+1.8);let son=c.currentTime+.05;
  return {plan(t){if(t<=son)return;for(const q of kat)if(q.plan)q.plan(son,t);son=t},yetis(){son=Math.max(son,c.currentTime+.05)},
   adim(k){for(const q of kat)q.g.gain.setTargetAtTime(seviye(q.v,k)*ay('k',q.ad),c.currentTime,.7)},
   kapat(){kap.gain.cancelScheduledValues(c.currentTime);kap.gain.setTargetAtTime(0,c.currentTime,.35);setTimeout(()=>{kay.forEach(s=>{try{s.stop()}catch(e){}});kap.disconnect()},2200)}}};
 return {vurus,arka,V,L};
};
