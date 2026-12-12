# İndirim Radarı

Giyim ve ayakkabı mağazalarının güncel kampanyalarını tek yerde gösteren, mobil öncelikli web uygulaması.
Canlı: https://bahadirkus.github.io/indirim-radar/

## Ekranlar
- **Karşılama (ilk açılış, 2 adım):** Kimin için (Kadın/Erkek/Çocuk/Hepsi) → kart/operatör/üyelik seçimi. İki adımda da "Geç" var.
- **Alt menü (5 sekme):** Keşfet · Kategoriler · Mağazalar · Sana özel · Favoriler
- **Keşfet:** arama, "Ne almak istiyorsun?" kutuları, sana özel / öğrenci girişleri, bitmek üzere olanlar, yaklaşan sezon indirimleri, en yüksek indirimler, mağazalar
- **Kategori:** doğrudan o üründeki indirimler + mağazanın tamamında indirim yapanlar; zaman filtresi (Bugün biter / 7 gün / Yakında)
- **Mağaza:** tüm kampanyalar, ürüne göre filtre, favori, mağazanın sitesine git
- **Kampanya detayı:** geri sayım, kupon kodu kopyalama, nerede geçerli, kaynak; altta "Kaydet" ve "Mağazaya git"
- **Favoriler:** kaydedilen kampanyalar (WhatsApp vb. ile listeyi paylaş) ve favori mağazalar
- **Arama:** kategori, mağaza ve kampanyalarda; son ve popüler aramalar
- **Profil:** kimin için, kartlar/üyelikler, tercihleri sıfırla

## Tasarım kuralları (araştırmaya dayalı)
- Ana gezinme altta, en fazla 5 sekme, ikon + yazı (başparmak erişimi; Hoober 2013, NN/g)
- Dokunulan her öğe en az 44px, ana düğmeler 48–52px (Apple HIG 44pt, Material 48dp ≈ 9 mm)
- Gövde ve form yazısı 16px (iOS'ta otomatik yakınlaşma olmaz)
- Tanıtım ekranı yok; sadece kişiselleştirme soruları, atlanabilir (NN/g onboarding araştırması)
- Ayrıntılar detay ekranında (aşamalı gösterim); listelerde marka, indirim, başlık, kalan süre
- Ana ekrana eklenebilir (manifest + ikonlar)

## Dosyalar
```
index.html               uygulama kabuğu + alt menü
manifest.webmanifest     ana ekrana ekleme
assets/style.css         mobil öncelikli tasarım
assets/app.js            ekranlar, yönlendirme, geri tuşu, kaydırma konumu
assets/*.png             uygulama ikonları
data/campaigns.js        PRODUCTS, PERK_GROUPS, BRANDS, CAMPAIGNS
```

## Veri kuralları
- Her kampanyada son gün (`end`) var; süresi geçen otomatik gizlenir. Turkcell kampanyalarında operatör bitiş tarihi yayınlamıyor (`end:null`, ekranda belirtiliyor).
- Bitiş tarihi veya koşulu kaynakta çelişkili olan kayıt eklenmez.
- `perk` alanı olan kampanya (kart/operatör/üyelik/öğrenci) genel listelerde sadece o grubu seçen kullanıcıya görünür.
- Tercihler, favoriler ve kayıtlar sadece tarayıcıda (localStorage) saklanır; sunucu tarafı hesap yok.

## Kampanya eklemek
```js
{ brand:"koton", title:"Montlarda %40 indirim", badge:"%40", pct:40,
  type:"indirim", gen:["kadin","erkek"], prod:["mont"], channel:"her_ikisi", end:"2026-12-31" }
```
