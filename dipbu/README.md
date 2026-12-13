# Dipbu · Fiyatın dibi bu

Giyim, ayakkabı, iç giyim, spor, takı ve kozmetik mağazalarının güncel kampanyalarını tek ekranda toplayan mobil öncelikli web uygulaması.
Canlı: https://bahadirkus.github.io/dipbu/

## Marka
- Ad: **Dipbu** · slogan: *Fiyatın dibi bu.*
- Renk: `#d6143f` (kırmızı), `#141417` (koyu)
- `assets/logo.svg` (yazı logo, Outfit yazı tipinden vektör; i'nin noktası aşağı ok = fiyatın dibi), `assets/logo-white.svg` (koyu zemin), `assets/favicon.svg` (uygulama simgesi: kırmızı kare, beyaz d + ok)
- PNG: `icon-192/512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png`
- `assets/og-image.png` (1200×630): WhatsApp / Instagram / X'te link önizlemesi

## Otomatik güncelleme
- Kurallar: `UPDATE.md`. Doğrulama: `node tools/validate.js` (hata varsa yayınlanmaz).
- Sıklık: `SITE.updateEveryDays` (1–7) ve zamanlanmış görevin takvimi birlikte değiştirilir.

## Ekranlar
- **Karşılama** (2 adım, ikisinde de "Geç"): kimin için + kart/operatör/üyelik seçimi
- **Keşfet**: takip ettiğin ürünler, kategori kutuları, yeni eklenenler, bitmek üzere olanlar, sezon indirimleri, en yüksek indirimler
- **Kategoriler**: "Ürünler | Mağazalar" seçici. Ürünler: 6 grup, 21 kategori; kutudaki sayı = doğrudan + tüm ürünlerinde indirim yapan mağazalar. Mağazalar (63): türe göre süzme (Giyim, Ayakkabı, Spor, İç giyim, Tesettür, Takı, Kozmetik, Çok markalı)
- **Kuponlar**: kodlu kuponlar (Kopyala / Kopyala ve mağazaya git) + yeni üyeye ve uygulamaya özel indirimler
- **Günün en akıllı alışverişi** (`window.TACTICS`): yalnızca kaynakta birlikte geçerli olduğu açıkça yazan kampanyalar birleştirilir; örnek hesap otomatik, kullanıcının cinsiyetine göre en iyi 3 (mağaza başına bir), içindeki kampanya bitince otomatik gizlenir
- **Sana özel** (Bonus, World, Axess, Maximum, Paraf, Bankkart, QNB, Masterpass, Turkcell, Türk Telekom, Vodafone, Hopi, Zubizu, öğrenci, öğretmen)
- **Favoriler**: Kampanyalar · Mağazalar · Ürünler (takip)
- **İndirim takvimi**: 30 gün; başlayan indirimler, favori mağazaların bitişleri, günlük bitiş özetleri
- **Kampanya detayı**: geri sayım, kupon kopyalama, telefon takvimine hatırlatma, paylaş, mağazaya git
- **Hakkımızda · Gizlilik · Kullanım koşulları**

## Çevrimdışı ve mağaza (store) hazırlığı
- `sw.js`: önce ağ, ağ yoksa son kaydedilen kopya. Güncel veri her zaman ağdan gelir; internet kesilince son görülen kampanyalar açılır.
- `manifest.webmanifest`: kısayollar (Kuponlar, Sana özel, Takvim), kategori, kimlik. Google Play için TWA (Bubblewrap/PWABuilder) ile paketlenebilir.
- Arama Türkçe karakter duyarsızdır (ayakkabi = ayakkabı).

## İndirimli ürünler bağlantısı (`BRANDS.sale`)
- Mağaza sayfasındaki "İndirimli ürünleri gör" düğmesi mağazanın kendi indirim/outlet sayfasını açar (31 mağazada var; olmayanlarda "Mağazanın sitesine git"). Ürün verisi çekilmez.

## Kart ödülleri (`window.CARD_DEALS`)
- Mağazaya değil sektöre verilen banka kampanyaları (ör. "giyimde 5.000 TL'ye 500 TL Jest Lira"). Kartı seçen kullanıcıya Sana özel'de o kartın en üstünde gösterilir; `end` tarihinden sonra kendiliğinden kaybolur. Her ay başı yenilenmeli.

## Kullanıcıyı geri getiren özellikler
- **Ürün takibi**: kategori sayfasında "Takip et" → Keşfet'te en üstte, yeni kampanya sayısıyla
- **Son ziyaretten beri yeni**: veriye yeni giren kampanyalar 3 gün "Yeni" etiketi alır (ilk açılışta hiçbir şey yeni sayılmaz)
- **Hatırlatma**: Google Takvim bağlantısı veya .ics dosyası (iPhone'da data: bağlantısı). Sunucu gerektirmez.

## Ayarlar (`data/campaigns.js` → `window.SITE`)
- `email`: doldurulunca Hakkımızda'da İletişim ve kampanya detayında "Hata bildir" görünür
- `ga4`: Google Analytics 4 kimliği (G-XXXX). Doldurulunca çerez onay çubuğu çıkar; GA yalnızca izinle yüklenir.
  Ölçülen olaylar: `outbound_click` (mağazaya git), `save_campaign`, `favorite_store`, `watch_product`, `reminder_add`, `search`, `share`, `copy_code`
- `logos`: mağaza logoları mağazanın kendi site simgesinden (Google simge hizmeti) yüklenir; alınamaz ya da 32 pikselden küçükse renkli harf kutusu kalır. `false` yapılırsa tamamen kapanır. Marka satırına `logo:"alanadi.com"` yazılarak simge alan adı değiştirilebilir.
- Marka satırına `aff:"https://..."` eklenirse "Mağazaya git" satış ortaklığı linkini açar (`rel="sponsored"`).

## Veri kuralları
- Bitiş tarihi ya da koşulu çelişkili kayıt eklenmez. Bitiş tarihi açıklanmayanlar "Bitiş tarihi açıklanmamış" diye gösterilir (Turkcell, Pandora).
- Her mağazada `checked` tarihi; 4 günden eskiyse mağaza sayfasında uyarı çıkar.
- Sezon indirimleri `start` ile girilir; başladıktan sonra "İndirim başladı" görünür.
- Kampanya anahtarı = marka + başlık özeti. Başlık değişirse kampanya "Yeni" sayılır.

## Kampanya eklemek
`data/campaigns.js` içinde `window.CAMPAIGNS` dizisine:
```js
{ brand:"koton", title:"…", badge:"%30", pct:30, type:"indirim", gen:["kadin","erkek"], prod:["mont"], channel:"online", end:"2026-12-31" }
```
Sonra `window.DATA_UPDATED` ve markanın `checked` tarihini güncelle, `index.html` içindeki `?v=` numarasını artır.

## Dosyalar
`index.html` · `assets/app.js` · `assets/style.css` · `data/campaigns.js` · `manifest.webmanifest` · `assets/icon-*.png`
