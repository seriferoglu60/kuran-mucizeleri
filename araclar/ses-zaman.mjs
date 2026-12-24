// Dinleme sırasında kelimeyi izlemek için kelime başlangıç zamanlarını üretir (tasarimlar/ses-zaman.json).
// Kaynak: github.com/cpfair/quran-align, release-2016-11-24 (CC BY 4.0). Zamanlar everyayah.com'daki aynı adlı klasörün kayıtlarına aittir.
// Kullanım: node araclar/ses-zaman.mjs <açılmış veri klasörü>
// Siteye yeni bir ayet eklenirse yeniden çalıştırılır. Kelime sayısı tutmayan ayet yazılmaz, uyarı verilir.
import fs from 'node:fs';import path from 'node:path';
const kok=path.resolve(import.meta.dirname,'..'),veri=process.argv[2];
if(!veri)throw new Error('Kullanım: node araclar/ses-zaman.mjs <veri klasörü>');
const KARI=['Husary_64kbps','Alafasy_128kbps','Minshawy_Murattal_128kbps'];
const S=JSON.parse(fs.readFileSync(path.join(kok,'assets/app-tr.js'),'utf8').split('\n').find(x=>x.startsWith('const S={')).slice(8).replace(/;\s*$/,''));
// durak işaretleri ayrı parça olarak yazılı ama kelime değildir
export const kelime=w=>/[\u0621-\u064a\u0671]/.test(w);
const cikti={};
for(const ad of KARI){const D=new Map(JSON.parse(fs.readFileSync(path.join(veri,ad+'.json'),'utf8')).map(d=>[d.surah+':'+d.ayah,d.segments]));cikti[ad]={};
 for(const [k,a] of Object.entries(S.ayet)){const n=a.ar.split(' ').filter(kelime).length,g=D.get(k);
  if(!g||Math.max(...g.map(x=>x[1]))!==n){console.warn('uyuşmuyor, atlandı:',ad,k);continue}
  // başlangıcı bilinmeyen kelime -1 olur; önceki kelimeyle birlikte işaretlenir
  const z=Array(n).fill(-1);for(const [i,,b] of g)z[i]=b;cikti[ad][k]=z}}
fs.writeFileSync(path.join(kok,'tasarimlar/ses-zaman.json'),JSON.stringify(cikti));
for(const ad of KARI)console.log(ad,Object.keys(cikti[ad]).length,'ayet, zamanı bilinmeyen kelime:',Object.values(cikti[ad]).flat().filter(x=>x<0).length);
