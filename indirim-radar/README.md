# İndirim Radarı

Türkiye'deki giyim ve ayakkabı markalarının güncel kampanyalarını tek ekranda gösteren site.

- **Ne almak istiyorsun?** 21 ürün grubu (mont, ayakkabı, gömlek, jean…). Ürüne dokununca: o üründe doğrudan indirim yapan mağazalar + mağazanın tamamında indirim yapanlar
- **Mağazalar:** 41 mağaza, her mağazanın kendi sayfası, ürün grubuna göre filtre, favoriler
- **Zamana göre:** bugün / yarın bitenler, 7 gün içinde, bu ay, yakında başlayan sezon indirimleri
- **Kimin için:** Kadın / Erkek / Çocuk (tercih hatırlanır)
- **Sana özel:** ilk girişte (veya Profilim'den) banka kartı, operatör, Hopi/Zubizu, öğrenci/öğretmen seçimi — "Geç" denebilir. Kişiye özel kampanyalar genel listelerde sadece o gruba sahip kullanıcıya görünür; hepsi "Sana özel" sekmesinde gruplu listelenir. Seçimler sadece tarayıcıda (localStorage) saklanır — henüz sunucu tarafı üyelik yok
- Kupon kodu kopyalama, canlı geri sayım, mobilde alt menü
- Her kartta **kaynak bağlantısı ve son kontrol tarihi**

## Dosyalar

```
index.html            sayfa
assets/style.css      tasarım (mobil uyumlu)
assets/app.js         filtreleme, takvim, geri sayım
data/campaigns.js     kampanya verisi (BRANDS + CAMPAIGNS)
```

`index.html` dosyasına çift tıklayınca internet bağlantısı olmadan da açılır (yazı tipi hariç).

## Veri kuralları

- Her kampanyanın bitiş tarihi (`end`) vardır; süresi geçen kampanya otomatik gizlenir.
- Bitiş tarihi veya koşulu kaynakta çelişkili olan kayıt eklenmez.
- `channel` alanı kaynakta açıkça yazmıyorsa `belirsiz` olarak işaretlenir.
- Sezon indirimleri (`type: "sezon"`) haber kaynağına dayanır; marka resmi duyuru yaptığında güncellenmelidir.

## Kampanya eklemek

`data/campaigns.js` içinde `CAMPAIGNS` listesine bir satır ekleyin:

```js
{ brand:"koton", title:"Montlarda %40 indirim", badge:"%40", pct:40,
  type:"indirim", gen:["kadin","erkek"], prod:["mont"], channel:"her_ikisi", end:"2026-12-31" }
```

`prod` ürün grubu anahtarlarıdır (`PRODUCTS` listesi); mağazanın tamamında geçerliyse `["genel"]`.
Yeni marka için önce `BRANDS` içine `name`, `kind`, `url`, `color`, `src`, `checked` ekleyin.

## Sonraki adım

Veri şu an elle toplanıyor. Otomatik güncelleme için: markaların kampanya sayfalarını her gün okuyup `campaigns.js` dosyasını yenileyen bir GitHub Actions işi.
