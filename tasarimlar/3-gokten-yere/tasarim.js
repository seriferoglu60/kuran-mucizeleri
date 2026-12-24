/* ================= 3 · GÖKTEN YERE =================
   41 konu bir liste değil, tek bir iniş. Önce temel (mucize nedir, nasıl tartılır), sonra uzaydan atmosfere, yeryüzünden denize, yerin altından geçmişin katmanlarına. */
const KAT=[
 {ad:'Temeller',pal:'gece',ids:['giris','korunmusluk','meydan-okuma','sayisal'],r:{bg:'#121314',pn:'#1E2022',p2:'#2B2E31',ink:'#F2F3F3',so:'#BABFC2',fa:'#8F9599',ac:'#E8D9A8',on:'#1C1700',vz:'#2C2A20'}},
 {ad:'Uzay',pal:'gece',ids:['genisleme','ayrilma','zaman','gul','pulsar','yorunge','yuvarlak','uclar'],r:{bg:'#070A18',pn:'#10152B',p2:'#1B2240',ink:'#F1F3FB',so:'#B5BDD6',fa:'#8790AE',ac:'#FFC46B',on:'#201300',vz:'#2B2414'}},
 {ad:'Atmosfer',pal:'gece',ids:['tavan','geri-donduren','direksiz','yukselme','bulut','ruzgar'],r:{bg:'#123A6B',pn:'#1B4A82',p2:'#285A95',ink:'#F4F9FF',so:'#C5DAF0',fa:'#9FBEDD',ac:'#FFD98A',on:'#1E1600',vz:'#1F4F86'}},
 {ad:'Dağlar',pal:'parsomen',ids:['dag-hareket','dag-kazik'],r:{bg:'#DCE9EC',pn:'#CBDDE1',p2:'#BCD1D6',ink:'#17282D',so:'#41565C',fa:'#5C7076',ac:'#9A4A12',on:'#ffffff',vz:'#F0DFCB'}},
 {ad:'Canlılar',pal:'parsomen',ids:['ari','orumcek','ciftler'],r:{bg:'#E3EBC9',pn:'#D4DFB4',p2:'#C5D2A1',ink:'#1D2A14',so:'#47573A',fa:'#5F6E50',ac:'#A33A1E',on:'#ffffff',vz:'#F2E3BE'}},
 {ad:'İnsan',pal:'parsomen',ids:['meni','embriyo','parmak-izi','uyku','on-lob','aci'],r:{bg:'#EFE7D3',pn:'#E3D8BF',p2:'#D5C8AA',ink:'#2A2318',so:'#5A4E3B',fa:'#6C5F4A',ac:'#8F3F1C',on:'#ffffff',vz:'#F3DFC4'}},
 {ad:'Deniz',pal:'gece',ids:['berzah','sudan','dalga'],r:{bg:'#05324A',pn:'#0A4260',p2:'#125475',ink:'#EEFAFD',so:'#B4D5E0',fa:'#8AB4C3',ac:'#7FE3D0',on:'#00201C',vz:'#0C4B5E'}},
 {ad:'Yerin altı',pal:'gece',ids:['yeralti','petrol','demir'],r:{bg:'#33211A',pn:'#442E24',p2:'#573D30',ink:'#FBF2EA',so:'#D9C3B4',fa:'#B39A8A',ac:'#FFAE6A',on:'#241000',vz:'#54331F'}},
 {ad:'Tarih ve gaybden haberler',pal:'gece',ids:['rum','tebbet','kevser','hiyeroglif','firavun','irem'],r:{bg:'#241A12',pn:'#35281C',p2:'#473727',ink:'#FAF1E0',so:'#D5C3A6',fa:'#AD9A7E',ac:'#EFC46F',on:'#221500',vz:'#45321A'}}];
// iki sürüm var: temeller başta (TEMELBASTA) ya da ilk hâlindeki gibi en altta
const BASTA=typeof TEMELBASTA!=='undefined';if(!BASTA){const t=KAT.shift();t.ids=['meydan-okuma','sayisal','korunmusluk','giris'];KAT.push(t)}
const YOL=KAT.flatMap((k,q)=>k.ids.map(id=>({k,q,s:S.sections.find(s=>s.id===id)}))),yer=id=>YOL.findIndex(y=>y.s.id===id);
const boya=k=>{const d=document.documentElement;d.dataset.palet=k.pal;const m={bg:'bg',panel:'pn',panel2:'p2',ink:'ink',soft:'so',faint:'fa',gold:'ac',green:'ac',sea:'ac',onacc:'on',vz:'vz'};for(const a in m)d.style.setProperty('--'+a,k.r[m[a]])};
const azH=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;let donus=null;

/* ---- manzara çizimi: her kat kendi boyunda bir SVG ---- */
const cizim=(()=>{
 const rs=s=>()=>(s=s*16807%2147483647)/2147483647,f=x=>x.toFixed(1);
 const dalgali=(W,y,g,a,R,n=14)=>{let d=`M0 ${f(y)}`;const st=W/n;for(let i=0;i<n;i++){const x=i*st,y1=y+(R()-.5)*a*2;d+=`Q${f(x+st/2)} ${f(y1)} ${f(x+st)} ${f(y+(R()-.5)*a*.5)}`}return d+`V${f(g)}H0Z`};
 const sirt=(W,y,a,R,n)=>{const p=[];let yy=y;for(let i=0;i<=n;i++){yy=y+(R()-.5)*a+(i%2?-a*.55:a*.25);p.push([i*W/n,yy])}return p};
 const kapa=(p,W,H)=>'M'+p.map(q=>f(q[0])+' '+f(q[1])).join('L')+`L${W} ${H}L0 ${H}Z`;
 const yildiz=(W,H,n,R,alt=1)=>{let o='';for(let i=0;i<n;i++){const y=R()*H,k=(1-y/H*alt),r=.5+R()*R()*2;o+=`<circle cx="${f(R()*W)}" cy="${f(y)}" r="${f(r)}" fill="${['#fff','#cfe0ff','#ffe6c0'][i%3]}" opacity="${f(Math.max(0,(.25+R()*.75)*k))}"/>`}return o};
 const bulut=(x,y,w,R,c,o)=>{let s='';const n=9;for(let i=0;i<n;i++){const u=i/(n-1);const h=Math.sin(u*Math.PI)*w*.16+w*.045;s+=`<ellipse cx="${f(x+(u-.5)*w)}" cy="${f(y-h*.5*(0.6+R()*.6))}" rx="${f(w*.11+R()*w*.05)}" ry="${f(h)}"/>`}return `<g fill="${c}" opacity="${o}">${s}<rect x="${f(x-w*.56)}" y="${f(y-w*.05)}" width="${f(w*1.12)}" height="${f(w*.1)}" rx="${f(w*.05)}"/></g>`};
 const CZ=[
 (W,H,R)=>{ // temel: geçme desen, altta uzayın karanlığına karışır
  const k=Math.max(120,W/9);let o=`<rect width="${W}" height="${H}" fill="#17191a"/>`;const y8=(x,y,r,q)=>{let d='';for(let i=0;i<16;i++){const a=i*Math.PI/8+Math.PI/16*0,rr=i%2?r*.765:r;d+=(i?'L':'M')+f(x+Math.cos(a)*rr)+' '+f(y+Math.sin(a)*rr)}return `<path d="${d}Z"/>`};
  let g='';for(let a=0;a*k<W+k;a++)for(let b=0;b*k<H+k;b++){g+=y8(a*k,b*k,k*.5)+y8(a*k,b*k,k*.24)}
  o+=`<g fill="none" stroke="#E8D9A8" stroke-width="1.4" opacity=".11">${g}</g>`;
  if(!BASTA)return `<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241B13"/><stop offset="1" stop-color="#241B13" stop-opacity="0"/></linearGradient>`+o+`<rect width="${W}" height="${H*.3}" fill="url(#tg)"/>`;
  return `<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03040B" stop-opacity="0"/><stop offset="1" stop-color="#03040B"/></linearGradient>`+o+`<rect y="${H*.6}" width="${W}" height="${H*.4+1}" fill="url(#tg)"/>`},
 (W,H,R)=>{ // uzay
  const gx=W*.78,gy=H*.12,gr=Math.min(W*.42,330);let g='';for(let i=0;i<260;i++){const u=Math.pow(R(),.6),a=(i%2)*Math.PI+u*5.2+(R()-.5)*.7,r=u*gr;g+=`<circle cx="${f(Math.cos(a)*r)}" cy="${f(Math.sin(a)*r)}" r="${f(.6+R()*1.7*(1.2-u))}" fill="${u<.25?'#ffe9c4':u<.6?'#c9b8ff':'#8fb6ff'}" opacity="${f(.9-u*.6)}"/>`}
  const sx=W*.16,sy=H*.66;const hal=[.09,.15,.22,.31].map((k,i)=>`<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(Math.max(W,700)*k*1.6)}" ry="${f(Math.max(W,700)*k*.5)}" fill="none" stroke="#fff" stroke-opacity=".17"/>`).join('');
  const ex=W*.5,er=Math.max(W*.95,800);
  return yildiz(W,H,Math.min(300,W*H/5200),R,.6)+`<radialGradient id="gm"><stop offset="0" stop-color="#ffe6bb" stop-opacity=".9"/><stop offset=".25" stop-color="#a58bff" stop-opacity=".32"/><stop offset="1" stop-color="#5a6bff" stop-opacity="0"/></radialGradient><g transform="translate(${f(gx)} ${f(gy)}) rotate(-24) scale(1 .48)"><circle r="${f(gr)}" fill="url(#gm)"/>${g}</g>
   <radialGradient id="nb"><stop offset="0" stop-color="#ff5f7a" stop-opacity=".42"/><stop offset=".6" stop-color="#8a3bd1" stop-opacity=".14"/><stop offset="1" stop-color="#8a3bd1" stop-opacity="0"/></radialGradient><ellipse cx="${f(W*.1)}" cy="${f(H*.37)}" rx="${f(Math.max(W*.4,300))}" ry="260" fill="url(#nb)"/>
   <radialGradient id="gn"><stop offset="0" stop-color="#fff6d8"/><stop offset=".22" stop-color="#ffc35a"/><stop offset=".3" stop-color="#ff9d3a" stop-opacity=".5"/><stop offset="1" stop-color="#ff9d3a" stop-opacity="0"/></radialGradient>${hal}<circle cx="${f(sx)}" cy="${f(sy)}" r="150" fill="url(#gn)"/>`},
 (W,H,R)=>{ // atmosfer
  const r=Math.max(W*1.7,1400);let o=`<radialGradient id="uf" cx=".5" cy=".5" r=".5"><stop offset=".955" stop-color="#7cc4ff" stop-opacity="0"/><stop offset=".975" stop-color="#8fd0ff" stop-opacity=".75"/><stop offset=".985" stop-color="#4d97e0" stop-opacity=".5"/><stop offset="1" stop-color="#3b7fd0" stop-opacity="0"/></radialGradient>`;
  o=''+[0,1,2].map(i=>`<circle cx="${f(W/2)}" cy="${f(r+40+i*70)}" r="${f(r)}" fill="none" stroke="#9ad4ff" stroke-width="${[2,26,60][i]}" stroke-opacity="${[.75,.16,.08][i]}"/>`).join('');
  o+=yildiz(W,H*.22,70,R,1);for(let i=0;i<5;i++){const x=W*(.1+R()*.8),y=H*(.05+R()*.12),l=70+R()*110;o+=`<line x1="${f(x)}" y1="${f(y)}" x2="${f(x-l)}" y2="${f(y-l*.62)}" stroke="#ffd9a0" stroke-width="2" stroke-opacity=".7" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="3" fill="#fff3d8"/>`}
  for(let i=0;i<13;i++){const u=i/12;o+=bulut(W*((i*.37+R()*.2)%1.1),H*(.44+u*.52),Math.min(W*.6,240+R()*330),R,i%3?'#fff':'#dcecf8',(.25+u*.55).toFixed(2))}return o},
 (W,H,R)=>{ // dağlar
  const p1=sirt(W,H*.34,190,R,Math.max(7,Math.round(W/150))),p2=sirt(W,H*.5,210,R,Math.max(6,Math.round(W/190))),p3=sirt(W,H*.68,170,R,Math.max(5,Math.round(W/230)));
  const kar=(p,c,h)=>p.map((q,i)=>i%2&&p[i+1]?(()=>{const a=p[i-1],b=p[i+1],u=h/Math.max(1,(a[1]-q[1])),v=h/Math.max(1,(b[1]-q[1]));const x1=q[0]+(a[0]-q[0])*Math.min(.9,u),x2=q[0]+(b[0]-q[0])*Math.min(.9,v),y=q[1]+h;return `<path d="M${f(q[0])} ${f(q[1])}L${f(x2)} ${f(y)}l${f(-(x2-x1)*.25)} -14l${f(-(x2-x1)*.22)} 18l${f(-(x2-x1)*.25)} -16L${f(x1)} ${f(y)}Z" fill="${c}"/>`})():'').join('');
  const golge=(p,c)=>p.map((q,i)=>i%2&&p[i+1]?`<path d="M${f(q[0])} ${f(q[1])}L${f(p[i+1][0])} ${f(p[i+1][1])}L${f(p[i+1][0]-20)} ${f(p[i+1][1]+260)}L${f(q[0]+12)} ${f(q[1]+230)}Z" fill="${c}"/>`:'').join('');
  return bulut(W*.8,H*.16,Math.min(W*.5,420),R,'#fff',.8)+bulut(W*.2,H*.24,Math.min(W*.5,360),R,'#fff',.7)+`<path d="${kapa(p1,W,H)}" fill="#9FB9C6"/>${golge(p1,'#8AA7B6')}${kar(p1,'#fff',46)}<path d="${kapa(p2,W,H)}" fill="#7A9A9C"/>${golge(p2,'#668888')}${kar(p2,'#F3F9FA',52)}<path d="${kapa(p3,W,H)}" fill="#7F9F6E"/>${golge(p3,'#6F8F61')}<path d="${dalgali(W,H*.88,H,40,R,6)}" fill="#A9C07C"/>`},
 (W,H,R)=>{ // canlılar ve insan
  let o='';const T=[['#A9C07C',0],['#B7CB87',.13],['#C5D694',.3],['#CEDD9F',.48],['#BFD08C',.66],['#AFC27B',.82]];T.forEach(([c,y],i)=>{o+=i?`<path d="${dalgali(W,H*y,H,46,R,5)}" fill="${c}"/>`:`<rect width="${W}" height="${H}" fill="${c}"/>`});
  const agac=(x,y,k,c)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><path d="M-7 0C-4 -40 -5 -70 0 -110C5 -70 4 -40 8 0Z" fill="#6A4A2F"/><circle cx="0" cy="-130" r="46" fill="${c}"/><circle cx="-36" cy="-104" r="34" fill="${c}"/><circle cx="36" cy="-108" r="36" fill="${c}"/><circle cx="12" cy="-160" r="30" fill="${c}"/><path d="M-60 -92C-20 -76 40 -78 68 -98C50 -66 -44 -64 -60 -92Z" fill="#00000018"/></g>`;
  for(let i=0;i<12;i++){const sol=i%2,x=sol?W*(.01+R()*.13):W*(.87+R()*.13),y=H*(.05+i*.078);o+=agac(x,y,(.7+R()*.7).toFixed(2),['#5E8540','#6E954B','#4E7638'][i%3])}
  for(let i=0;i<70;i++){const x=R()*W,y=H*(.04+R()*.95),c=['#fff','#F4C94C','#D9573A','#C98AC2'][i%4];o+=`<g transform="translate(${f(x)} ${f(y)})"><path d="M0 0V9" stroke="#6B8A48" stroke-width="1.5"/>${[0,72,144,216,288].map(a=>`<circle cx="${f(Math.cos(a/57.3)*3.2)}" cy="${f(Math.sin(a/57.3)*3.2)}" r="2.3" fill="${c}"/>`).join('')}<circle r="1.6" fill="#7a5a10"/></g>`}
  // evler (en altta, denize yakın)
  for(let i=0;i<Math.min(9,Math.round(W/150));i++){const w=46+R()*34,x=i*W/Math.min(9,Math.round(W/150))+R()*50,h=34+R()*26,y=H*.955;o+=`<g transform="translate(${f(x)} ${f(y)})"><rect y="${f(-h)}" width="${f(w)}" height="${f(h)}" fill="#F3EAD6"/><path d="M-6 ${f(-h)}L${f(w/2)} ${f(-h-24)}L${f(w+6)} ${f(-h)}Z" fill="#B65B3C"/><rect x="${f(w*.4)}" y="-20" width="11" height="20" fill="#7a5237"/><rect x="${f(w*.14)}" y="${f(-h+9)}" width="9" height="10" fill="#5d7f92"/></g>`}
  return o},
 (W,H,R)=>{ // insan: sade, boş bir düzlük; ayetlerin yanında süs yok
  let o=`<rect width="${W}" height="${H}" fill="#E9DFC6"/>`;for(let i=0;i<16;i++)o+=`<path d="${dalgali(W,H*(.1+i*.057),H*(.1+i*.057),16+i,R,6).split('V')[0]}" fill="none" stroke="#A98F66" stroke-opacity=".3" stroke-width="1.5"/>`;
  return o+`<path d="M0 0H${W}V46C${f(W*.8)} 22 ${f(W*.6)} 80 ${f(W*.42)} 52S${f(W*.14)} 30 0 60Z" fill="#AFC27B"/>`},
 (W,H,R)=>{ // deniz
  let o=`<path d="M0 0H${W}V60C${f(W*.8)} 30 ${f(W*.62)} 96 ${f(W*.45)} 66S${f(W*.15)} 40 0 74Z" fill="#E9DFC6"/><path d="M0 74C${f(W*.15)} 40 ${f(W*.25)} 60 ${f(W*.45)} 66S${f(W*.8)} 30 ${W} 60V92C${f(W*.8)} 66 ${f(W*.62)} 122 ${f(W*.45)} 96S${f(W*.15)} 72 0 104Z" fill="#EBDDB0"/>`;
  for(let i=0;i<4;i++)o+=`<path d="${dalgali(W,116+i*24,H,9,R,Math.round(W/60))}" fill="#7fd0de" fill-opacity="${[.35,.2,.16,.1][i]}"/>`;
  for(let i=0;i<9;i++){const x=W*(R()*1.1-.05),w=30+R()*70;o+=`<path d="M${f(x)} 130L${f(x+w)} 130L${f(x+w*2.4-130)} ${f(H*.62)}L${f(x-190)} ${f(H*.62)}Z" fill="url(#isik)"/>`}
  const balik=(x,y,k,c)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${k} ${Math.abs(k)})" fill="${c}"><path d="M0 0C10 -10 30 -10 42 0C30 10 10 10 0 0Z"/><path d="M4 0L-10 -8L-6 0L-10 8Z"/><circle cx="33" cy="-2" r="1.6" fill="#04202e"/></g>`;
  for(let i=0;i<26;i++)o+=balik(W*R(),H*(.2+R()*.4),(R()<.5?-1:1)*(.5+R()*.7),'#8fd3dc');
  for(let i=0;i<5;i++)o+=`<path d="${dalgali(W,H*(.62+i*.055),H,26,R,5)}" fill="#021726" fill-opacity=".26"/>`;
  for(let i=0;i<60;i++)o+=`<circle cx="${f(R()*W)}" cy="${f(H*(.72+R()*.26))}" r="${f(1+R()*2.2)}" fill="#7fe3d0" opacity="${f(.2+R()*.6)}"/>`;
  return `<linearGradient id="isik" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9fbff" stop-opacity=".22"/><stop offset="1" stop-color="#d9fbff" stop-opacity="0"/></linearGradient>`+o+`<path d="${dalgali(W,H*.965,H,18,R,9)}" fill="#7A5A3C"/>`},
 (W,H,R)=>{ // yerin altı
  let o='';['#7A5A3C','#6B4A33','#8A6546','#5A3D2B','#6F4C35','#4A3225','#3C281E'].forEach((c,i)=>{o+=i?`<path d="${dalgali(W,H*i/7,H,34,R,7)}" fill="${c}"/>`:`<rect width="${W}" height="${H}" fill="${c}"/>`});
  for(let i=0;i<150;i++){const x=R()*W,y=R()*H;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4+R()*15)}" ry="${f(3+R()*8)}" fill="${R()<.5?'#ffffff':'#000'}" opacity=".08" transform="rotate(${f(R()*50-25)} ${f(x)} ${f(y)})"/>`}
  o+=`<path d="M${f(W*.62)} ${f(H*.16)}C${f(W*.74)} ${f(H*.12)} ${f(W*.95)} ${f(H*.13)} ${f(W*1.05)} ${f(H*.17)}V${f(H*.25)}C${f(W*.9)} ${f(H*.28)} ${f(W*.7)} ${f(H*.26)} ${f(W*.62)} ${f(H*.16)}Z" fill="#3f9fc0"/><path d="M${f(W*.66)} ${f(H*.18)}C${f(W*.8)} ${f(H*.16)} ${f(W*.9)} ${f(H*.2)} ${W} ${f(H*.185)}" stroke="#bfeaf5" stroke-width="3" fill="none" opacity=".7"/>`;
  o+=`<path d="M${f(-W*.05)} ${f(H*.45)}C${f(W*.1)} ${f(H*.4)} ${f(W*.3)} ${f(H*.42)} ${f(W*.38)} ${f(H*.5)}C${f(W*.28)} ${f(H*.57)} ${f(W*.08)} ${f(H*.58)} ${f(-W*.05)} ${f(H*.55)}Z" fill="#0d0906"/><path d="M${f(W*.03)} ${f(H*.46)}C${f(W*.14)} ${f(H*.43)} ${f(W*.24)} ${f(H*.45)} ${f(W*.3)} ${f(H*.48)}" stroke="#8a6b4d" stroke-width="3" fill="none" opacity=".6"/>`;
  for(let i=0;i<34;i++){const x=W*(.55+R()*.45),y=H*(.72+R()*.24),k=8+R()*22;o+=`<path d="M${f(x)} ${f(y-k)}L${f(x+k*.8)} ${f(y-k*.2)}L${f(x+k*.4)} ${f(y+k*.7)}L${f(x-k*.6)} ${f(y+k*.5)}L${f(x-k*.8)} ${f(y-k*.4)}Z" fill="#b9583a"/><path d="M${f(x)} ${f(y-k)}L${f(x+k*.8)} ${f(y-k*.2)}L${f(x)} ${f(y)}Z" fill="#f0a27a" opacity=".8"/>`}return o},
 (W,H,R)=>{ // geçmişin katmanları
  let o='';['#3C281E','#4F3A26','#403020','#594229','#463420','#33261A','#241B13'].forEach((c,i)=>{o+=i?`<path d="${dalgali(W,H*i/7,H,22,R,8)}" fill="${c}"/>`:`<rect width="${W}" height="${H}" fill="${c}"/>`});
  const sutun=(x,y,h,d,c='#cbb07f')=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${d})" fill="${c}"><rect x="-13" y="${-h}" width="26" height="${h}"/><rect x="-20" y="${-h-12}" width="40" height="12"/><rect x="-20" y="0" width="40" height="10"/>${[-7,0,7].map(q=>`<rect x="${q-1}" y="${-h}" width="2" height="${h}" fill="#00000030"/>`).join('')}</g>`;
  const kup=(x,y,k,d,c)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${d}) scale(${k})"><path d="M-10 -46H10L8 -36C34 -24 30 14 8 40H-8C-30 14 -34 -24 -8 -36Z" fill="${c}"/><path d="M-26 -8H26M-24 2H24" stroke="#00000040" stroke-width="4"/><path d="M-9 -42C-30 -40 -30 -20 -22 -14M9 -42C30 -40 30 -20 22 -14" stroke="${c}" stroke-width="5" fill="none"/></g>`;
  // sikkeler
  for(let i=0;i<16;i++){const x=W*(.02+R()*.18),y=H*(.05+R()*.05);o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="10" ry="${f(5+R()*5)}" fill="#e4b850" stroke="#8c6718" stroke-width="2"/>`}
  o+=kup(W*.9,H*.2,1.25,18,'#b5653a')+kup(W*.8,H*.22,.9,-64,'#a65a35')+kup(W*.07,H*.36,1,-14,'#b5653a');
  // papirüs rulosu
  o+=`<g transform="translate(${f(W*.86)} ${f(H*.47)}) rotate(-7)"><rect x="-90" y="-44" width="180" height="88" fill="#dcc48d"/><rect x="-102" y="-52" width="20" height="104" rx="10" fill="#bfa267"/><rect x="82" y="-52" width="20" height="104" rx="10" fill="#bfa267"/>${[0,1,2,3].map(i=>`<path d="M-70 ${-26+i*18}h${100+((i*37)%40)}" stroke="#6a4c22" stroke-width="3" stroke-dasharray="9 5 3 6"/>`).join('')}</g>`;
  // piramit kesiti ve lahit
  o+=`<path d="M${f(W*.03)} ${f(H*.75)}L${f(W*.03+130)} ${f(H*.75-170)}L${f(W*.03+260)} ${f(H*.75)}Z" fill="#c29a58"/><path d="M${f(W*.03+130)} ${f(H*.75-170)}L${f(W*.03+260)} ${f(H*.75)}H${f(W*.03+150)}Z" fill="#9a7639"/><rect x="${f(W*.03+96)}" y="${f(H*.75-44)}" width="70" height="26" rx="13" fill="#2a1c0e"/>`;
  // irem sütunları
  for(let i=0;i<7;i++)o+=sutun(W*(.6+i*.065),H*.95,90+R()*90,(R()-.5)*(i%3===1?46:8));
  return o+`<rect x="${f(W*.58)}" y="${f(H*.955)}" width="${f(W*.44)}" height="12" fill="#a98d5c"/>`}];
 const ZEMIN=['none','linear-gradient(#03040B,#0A0F2A 55%,#142452)','linear-gradient(#142452,#1F5597 30%,#5E9FD4 66%,#A9D3E8)','linear-gradient(#A9D3E8,#DDEFF3 60%)','none','none','linear-gradient(#2E8FA8 90px,#0D6285 30%,#053A58 58%,#02131F)','none','none'];
 if(!BASTA){CZ.push(CZ.shift());ZEMIN.push(ZEMIN.shift())}
 return (el,q)=>{const W=el.clientWidth,H=el.clientHeight;el.style.background=ZEMIN[q];el.querySelector('svg').outerHTML=`<svg class="mz" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${CZ[q](W,H,rs(97+(BASTA?(q+KAT.length-1)%KAT.length:q)*31))}</svg>`};
})();

const KATLAR=KAT.map(k=>({ad:k.ad,konular:k.ids.map(id=>S.sections.find(s=>s.id===id))})),listeKur3=()=>O.listeKur(KATLAR);
document.querySelector('.ust .ad').addEventListener('click',()=>{donus=null}); // addan gelince en baştan, Geri ile gelince kaldığı duraktan
home=function(){
 navMark('m');document.body.className='yolda';boya(KAT[0]);
 let n=0;
 const durak=id=>{const s=S.sections.find(x=>x.id===id),r=KRESIM[id],y=n++%2;return `<a class="dur ${y?'sag':'sol'}" id="d-${id}" href="${yol(id)}"><span class="lom">${r?`<img src="${r}" alt="" width="220" height="220">`:`<span class="lom-y" lang="ar">${esc(S.ayet[s.hero[0]].ar.split(' ')[0])}</span>`}</span><span class="dur-y"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></span></a>`};
 // açılış: sitenin mantığı. Ölçüler ve tanım sitenin kendi metninden gelir, yolculuk bundan sonra başlar
 const olcu=['Teoriye dayanmama','Metinde açık atıf','Metinlerin karşılaştırılması'].map(b=>S.olculer.find(o=>o.baslik===b)),bk=S.quotes['tr-bilim-kitabi-degil'];
 const temel=k=>`<div class="bas"><h1>Kur'an mucizeleri</h1><p>Önce temel: mucize nedir, bir iddia nasıl tartılır? Sonra gökten yere inerek ${S.sections.length-k.ids.length} konu.</p><div class="bas-t"><button type="button" id="inT">Temelden başla</button><button type="button" class="ikinci" id="inU">Doğrudan yolculuğa geç</button></div></div>
  <div class="tml" id="tml"><h2>Önce temel</h2><p class="tml-g">${esc(S.sections.find(s=>s.id==='giris').lead.split('. ')[0]+'.')} Bu sitede her konuya şu üç ölçüyle bakılır:</p>
  <ol class="tml-o">${olcu.map(o=>`<li><b>${esc(o.baslik)}</b><span>${esc(o.aciklama)}</span></li>`).join('')}</ol>
  <p class="tml-q">“${esc(bk.metin)}” <small>${esc(S.kisa[bk.kaynak])}, s. ${esc(bk.sayfa)}</small></p>
  <div class="tml-k">${k.ids.map(id=>{const s=S.sections.find(x=>x.id===id);return `<a id="d-${id}" href="${yol(id)}"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></a>`}).join('')}</div>
  <button type="button" class="tml-b" id="inB">Yolculuğa başla: ${esc(KAT[1].ad)}</button></div>`;
 // ilk hâli: açılış uzayda, temeller en altta
 const uzayBas=`<div class="bas"><h1>Kur'an mucizeleri</h1><p>Doğa konuları gökten yere dizildi; tarih, gaybden haberler ve temel konular en altta. Toplam ${S.sections.length} konu.</p><div class="bas-t"><button type="button" id="inB">Yolculuğa başla</button><a href="${yol('giris')}">Önce ölçüler: ${esc(S.sections[0].baslik)}</a></div></div>`;
 $('app').innerHTML=`<div class="yol" id="yol"><svg class="iz" id="iz" aria-hidden="true"><path class="i0"/><path class="i1" pathLength="1"/></svg>${KAT.map((k,q)=>`<section class="kat k${q}${q?'':BASTA?' temel':' ilk'}${k.pal==='gece'?' koyu':''}" id="kat${q}" data-q="${q}" aria-label="${esc(k.ad)}"><svg class="mz"></svg>${!q&&!BASTA?uzayBas:''}${q||!BASTA?`<h2 class="kat-ad">${esc(k.ad)}</h2>${k.ids.map(durak).join('')}`:temel(k)}</section>`).join('')}
 </div><nav class="der" id="der" aria-label="Katmanlar"><button type="button" class="der-s" aria-expanded="false"></button><ol>${KAT.map((k,q)=>`<li><button type="button" data-q="${q}"><span>${esc(k.ad)}</span><i></i></button></li>`).join('')}</ol></nav>`;
 const Y=$('yol'),KE=[...document.querySelectorAll('.kat')],DR=[...document.querySelectorAll('.dur')],i0=document.querySelector('.i0'),i1=document.querySelector('.i1'),der=$('der');let P=[],sonW=0,top=0,q=-1,hazir=false;
 let LUT=null;const kur=()=>{if(!hazir)return;const W=Y.clientWidth;if(W===sonW)return;sonW=W;LUT=null;KE.forEach((e,j)=>cizim(e,j));const r0=Y.getBoundingClientRect();P=[[W/2,$('inB').getBoundingClientRect().bottom-r0.top+14]];DR.forEach(d=>{const r=d.querySelector('.lom').getBoundingClientRect();P.push([r.left+r.width/2-r0.left,r.top+r.height/2-r0.top])});
  let d='M'+P[0];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],m=(a[1]+b[1])/2;d+=`C${a[0]} ${m} ${b[0]} ${m} ${b[0]} ${b[1]}`}
  $('iz').setAttribute('width',W);$('iz').setAttribute('height',Y.scrollHeight);i0.setAttribute('d',d);i1.setAttribute('d',d);top=i1.getTotalLength();kay()};
 // çizginin doluluğu: ekran ortasının denk geldiği noktaya kadar
 const kay=()=>{if(!P.length)return;const y=scrollY+innerHeight*.55-Y.offsetTop;const u=Math.max(0,Math.min(1,yolda(y)));i1.style.strokeDasharray=`${u} 1`;let j=KE.findIndex(e=>{const r=e.getBoundingClientRect();return r.bottom>innerHeight*.5});if(j<0)j=KE.length-1;
  DR.forEach((d,i)=>d.classList.toggle('gec',P[i+1][1]<=y));
  if(j!==q){const ilk=q<0;q=j;boya(KAT[q]);if(ilk)requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('renkli-gec')));SFX.kat(BASTA?q:(q+1)%KAT.length);der.querySelectorAll('li button').forEach((b,i)=>b.setAttribute('aria-current',i===q));der.querySelector('.der-s').textContent=KAT[q].ad;der.classList.toggle('acik-zemin',KAT[q].pal==='parsomen')}};
 const yolda=y=>{if(!LUT||LUT.w!==sonW){LUT=[];const N=300,L=i1.getTotalLength();for(let i=0;i<=N;i++)LUT.push(i1.getPointAtLength(L*i/N).y);LUT.w=sonW}const i=LUT.findIndex(v=>v>=y);return i<0?1:i/(LUT.length-1)};
 let bek=0;const onS=()=>{if(!bek)bek=requestAnimationFrame(()=>{bek=0;kay()})};addEventListener('scroll',onS,{passive:true});const ro=new ResizeObserver(kur);ro.observe(Y);cleanup.push(()=>{removeEventListener('scroll',onS);ro.disconnect();cancelAnimationFrame(bek);document.documentElement.classList.remove('renkli-gec')});
 const inK=j=>KE[j].scrollIntoView({behavior:azH()?'auto':'smooth',block:'start'});
 if(!BASTA)$('inB').addEventListener('click',()=>DR[0].scrollIntoView({behavior:azH()?'auto':'smooth',block:'center'}));else for(const b of ['inB','inU'])$(b).addEventListener('click',()=>inK(1));if(BASTA)$('inT').addEventListener('click',()=>$('tml').scrollIntoView({behavior:azH()?'auto':'smooth',block:'start'}));
 der.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.className==='der-s'){const a=der.classList.toggle('acik');b.setAttribute('aria-expanded',a);return}der.classList.remove('acik');der.querySelector('.der-s').setAttribute('aria-expanded',false);inK(+b.dataset.q)});
 // yazı tipleri hazır olunca bir kez çizilir
 document.fonts.ready.then(()=>{if(!Y.isConnected)return;hazir=true;kur();const d=donus&&$('d-'+donus);if(d)d.scrollIntoView({block:'center',behavior:'instant'})});listeKur3();
};
section=function(s){
 navMark('m');const p=yer(s.id),y=YOL[p],on=YOL[p-1],son=YOL[p+1],z=O.zaman(s),sv=O.sahneVar(s);donus=s.id;document.body.className='durakta '+(y.k.pal==='gece'?'koyu':'acik');boya(y.k);
 const kom=(x,yon)=>x?`<a class="kom ${yon}" href="${yol(x.s.id)}" style="--kb:${x.k.r.bg};--ki:${x.k.r.ink};--ka:${x.k.r.ac}">${KRESIM[x.s.id]?`<img src="${KRESIM[x.s.id]}" alt="" width="96" height="96">`:`<span class="kom-y" lang="ar">${esc(S.ayet[x.s.hero[0]].ar.split(' ')[0])}</span>`}<span><small>${yon==='alt'?'Bir durak aşağı':'Bir durak yukarı'}${x.k!==y.k?' · '+esc(x.k.ad):''}</small><b>${esc(x.s.baslik)}</b></span></a>`:`<a class="kom ${yon}" href="${yol('')}" style="--kb:var(--panel);--ki:var(--ink);--ka:var(--gold)"><span><small>${yon==='alt'?'Yolun sonu':'Yolun başı'}</small><b>Yolculuğa dön</b></span></a>`;
 $('app').innerHTML=`<article class="drk${sv?'':' sahnesiz'}"><div class="drk-u"><a href="${yol('')}">Yolculuğa dön</a><ol class="der-m" aria-label="Bulunduğunuz bölüm: ${esc(y.k.ad)}">${KAT.map((k,q)=>`<li${k===y.k?' class="on"':''}>${k===y.k?esc(k.ad):''}</li>`).join('')}</ol></div>
  <header class="drk-b"><small>${esc(refOf(s.hero))}</small><h1>${esc(s.baslik)}</h1><p class="hook">${esc(s.kisa)}</p></header>
  <section class="ayt"><p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p><p class="tr">«${O.meal(s)}»</p><p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p>${O.ayetVar(s)?`<details class="dig"><summary>Bu konuda geçen ayetler</summary>${O.digerAyetler(s)}</details>`:''}</section>
  ${sv?`<div class="drk-s">${O.sahne(s)}<p class="note">Çizimler temsilîdir.</p></div>`:''}
  <div class="drk-m"><p class="intro">${esc(s.lead)}</p>
   ${s.id==='demir'?`<section class="blm dan">${O.demirAnlati().map(h=>`<div>${h}</div>`).join('')}</section>`:''}
   ${O.anlatim(s)}
   ${z?`<section class="blm">${z}</section>`:''}
   ${O.modVar(s)?`<section class="blm">${O.modBaslik(s)}${O.mod(s)}</section>`:''}
   <section class="blm"><h2>Kitaplardan, birebir</h2>${O.alintilar(s).join('')}<details class="kay"><summary>Kaynak kitaplar (${O.kaynakSay(s)})</summary>${O.kaynakca(s)}</details></section>
   <section class="blm"><h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s,0)}${s.id==='demir'?`<p class="dan-s">${esc(O.demirAnlati().soru)}</p>`:''}</section>${PAYLAS()}</div></article>
  <nav class="koml" aria-label="Komşu duraklar">${kom(on,'ust-d')}${kom(son,'alt')}</nav>`;
 O.anlatimBagla(s);
 listeKur3();paylasInit(s,S.sections.indexOf(s));O.modAc(s);O.sahneAc(s);{const g=document.querySelector('.dz-o');if(g){const b=document.createElement('button');b.type='button';b.className='sesS';b.addEventListener('click',sesAc);g.prepend(b);sesBtn()}}O.tuslar(e=>{if($('liste').open)return 'dur';if(O.sahneTus(e))return true;if(e.key==='ArrowRight'&&son){git(son.s.id);return true}if(e.key==='ArrowLeft'&&on){git(on.s.id);return true}return false});
};
demirPage=section;
{const a=about;about=function(){document.body.className='hak';boya(KAT[0]);a();listeKur3()}}
