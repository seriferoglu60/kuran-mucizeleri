# Kur'an Mucizeleri

Etkileşimli sunum: https://seriferoglu60.github.io/kuran-mucizeleri/

Neler değişti, hangi sürüm yayında: [DEGISIKLIKLER.md](DEGISIKLIKLER.md)

## Yapı

- `assets/app-tr.js`, `assets/app-en.js`: metinler ve etkileşimli anlatımlar
- `assets/site.css`: ortak temel görünüm
- `assets/tasarim-*.js`, `assets/tasarim-*.css`: iki dilin sayfaları ("Gökten yere" tasarımı); `app-*.js`, `site.css` ve `tasarimlar/` klasöründen üretilir, elle düzenlenmez
- `tasarimlar/ingilizce.mjs`: tasarımın kendi yazılarının İngilizcesi
- `tasarimlar/anlatim/`: konuların ayrıntılı anlatımı ve kaynakları
- `assets/yazi/`: yazı tipleri (dışarıdan yüklenmez)
- `assets/kart/`: paylaşım önizleme görselleri
- `araclar/`: sayfaları ve görselleri üreten betikler

HTML dosyaları ve `sitemap.xml` elle düzenlenmez. Metin ya da görünüm değişince:

    node araclar/sayfalar.mjs

Bir konunun başlığı, ayeti ya da özeti değiştiyse önizleme görselleri de yenilenir (playwright-core ve Chrome gerekir):

    node araclar/sayfalar.mjs kartlar.json
    node araclar/kartlar.mjs kartlar.json

## Güvenlik

Her sayfadaki içerik güvenlik kuralı (`araclar/sayfalar.mjs` içindeki `CSP`) yalnızca sitenin kendi dosyalarına ve everyayah.com seslerine izin verir. Yeni bir dış kaynak eklenirse önce oraya yazılmalıdır, yoksa tarayıcı engeller.

## Metin kuralı

Ayet ve hadisler yalnızca sağlam, güvenilir kaynaklardan birebir alınır; ezberden yazılmaz ve kaynağı gösterilir.

## Sesler

Animasyon efektleri ve arka plan sesleri tarayıcıda üretilir; üretince inandırıcı olmayanlar `assets/ses` içindeki serbest lisanslı kayıtlardır (kaynakları `assets/ses/KAYNAK.txt`) ve yalnız ses açılınca, konunun gerektirdiği kadarı iner. `tasarimlar/ses/motor.js` sesleri, `sahneler.js` hangi konunun hangi adımında ne çalacağını, `ayar.js` ölçülmüş düzeyleri tutar. Bir ses değişince `node tasarimlar/ses/olc.mjs` düzeyleri yeniden ölçer, ardından `node araclar/sayfalar.mjs` siteyi üretir.
