// Ayrıntılı anlatım dosyalarını denetler: node tasarimlar/anlatim-dene.mjs [konu …]
// Kural: her paragraf kaynaklı; ayet yalnız sitedeki S.ayet'ten; adressiz kaynak yalnız sitenin kendi kitaplarından biri olabilir.
import fs from 'node:fs';import path from 'node:path';
const d=path.join(import.meta.dirname,'anlatim'),S=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'../assets/app-tr.js'),'utf8').split('\n').find(x=>x.startsWith('const S={')).slice(8).replace(/;\s*$/,''));
const sec=process.argv.slice(2),ids=sec.length?sec:S.sections.map(s=>s.id);let kotu=0,yok=[];
for(const id of ids){const f=path.join(d,id+'.json');if(!fs.existsSync(f)){yok.push(id);continue}
 const h=[];let a;try{a=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log(id,'JSON bozuk',e.message);kotu++;continue}
 const kul=new Set();let soz=0;
 a.bolumler.forEach(b=>{if(!b.baslik)h.push('başlıksız bölüm');b.paragraflar.forEach(p=>{soz+=p.m.split(/\s+/).length;(p.k||[]).forEach(k=>{kul.add(k);if(!a.kaynaklar[k-1])h.push('olmayan kaynak '+k)});
  if(!p.k)h.push('k yok: '+p.m.slice(0,40));if(/[\u0600-\u06ff]/.test(p.m))h.push('Arapça metin elle yazılmış');if(/[—–]/.test(p.m))h.push('uzun çizgi: '+p.m.slice(0,40));if(/<|>/.test(p.m))h.push('etiket');
  if(p.ayet&&!(S.ayet[p.ayet]&&S.ayet[p.ayet].tr.includes(p.parca)))h.push('mealde aynen yok: '+p.ayet)})});
 const kis=Object.values(S.kisa);
 a.kaynaklar.forEach((k,i)=>{if(!kul.has(i+1))h.push('kullanılmayan kaynak '+(i+1));if(k.url){if(!/^https:\/\//.test(k.url))h.push('adres https değil')}else if(!kis.some(x=>k.ad.startsWith(x))||!/s\. \d/.test(k.ad))h.push('adressiz kaynak kitap değil ya da sayfasız: '+k.ad)});
 if(!a.kaynaklar.some(k=>k.url))h.push('dış kaynak yok');if(soz<200)h.push('kısa: '+soz);
 if(h.length)kotu++;console.log(id,soz+' kelime',a.kaynaklar.length+' kaynak',h.length?'\n  '+h.join('\n  '):'tamam')}
if(yok.length)console.log('eksik:',yok.join(' '));process.exitCode=kotu?1:0;
