# Kur'an Mucizeleri

Etkileşimli sunum: https://seriferoglu60.github.io/kuran-mucizeleri/

## Yapı

- `assets/app-tr.js`, `assets/app-en.js`: metinler ve etkileşimli anlatımlar
- `assets/site.css`: ortak görünüm
- `assets/kart/`: paylaşım önizleme görselleri
- `araclar/`: sayfaları ve görselleri üreten betikler

HTML dosyaları ve `sitemap.xml` elle düzenlenmez. Metin ya da görünüm değişince:

    node araclar/sayfalar.mjs

Bir konunun başlığı, ayeti ya da özeti değiştiyse önizleme görselleri de yenilenir (playwright-core ve Chrome gerekir):

    node araclar/sayfalar.mjs kartlar.json
    node araclar/kartlar.mjs kartlar.json

## Metin kuralı

Ayet ve hadisler yalnızca sağlam, güvenilir kaynaklardan birebir alınır; ezberden yazılmaz ve kaynağı gösterilir.
