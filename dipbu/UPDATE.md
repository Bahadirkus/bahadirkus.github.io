# Dipbu · kampanya güncelleme talimatı

Bu dosya otomatik (zamanlanmış) güncellemenin ve elle güncellemenin kuralıdır. Sadece `data/campaigns.js` değişir; uygulama koduna (`assets/`) dokunulmaz.

## Sıklık
- Sıklık `data/campaigns.js` içindeki `SITE.updateEveryDays` ile zamanlanmış görevin takvimi **aynı** tutulur (1 = her gün, 2 = iki günde bir, 3 = üç günde bir).
- Sitedeki "veriler eski olabilir" uyarısı `updateEveryDays + 1` günü geçince çıkar.

## Adımlar
1. Depoyu güncelle: `git pull --rebase origin main`. Çalışma klasörü: `dipbu/`.
2. `node tools/validate.js` çalıştır, uyarıları not et.
3. **Bitenleri sil:** `end` tarihi bugünden önce olan kampanyaları sil. `type:"sezon"` olup `start` tarihi 14 günden eski ve `end` değeri `null` olanları da sil (sezon indirimi takvimde sonsuza kadar kalmasın).
4. **Mağazaları tek tek güncelle** (`BRANDS[k].src` sayfası, sırayla, aynı siteye art arda çok hızlı istek atmadan):
   - Sayfadaki **şu an geçerli** kampanyaları oku: başlık, oran/tutar, kod (yalnızca sayfada açıkça yazıyorsa), bitiş tarihi, kanal (online/mağaza/uygulama), cinsiyet, ürün grubu, kart/üyelik şartı.
   - Yeni kampanyayı ekle, değişeni güncelle.
   - Sayfa güncelse (sayfanın kendi "son kontrol" tarihi en fazla 2 gün önce) ve bizdeki bir kampanya sayfada artık yoksa onu sil.
   - Sayfa açılamadıysa ya da eski bir kopya geldiyse o mağazaya **dokunma**, `checked` tarihini değiştirme; raporda belirt.
   - Başarılı okunan mağazada `checked` = bugün.
5. **Kart ödülleri (`CARD_DEALS`)**: bitenleri sil. Ayın 1–3'ünde bankaların o ayki giyim/kozmetik sektör kampanyalarını kontrol edip ekle (kaynak adresiyle).
6. **Günün en akıllı alışverişi (`TACTICS`)**: adım başlıkları kampanya başlıklarıyla **birebir** aynı olmalı. Başlığı değişen kampanyanın adım başlığını da güncelle. Kampanyası biten taktiği sil. Yeni taktik yalnızca kaynakta birlikte geçerli olduğu açıkça yazıyorsa ("ek indirim", "tüm indirimlere ek") eklenir.
7. `window.DATA_UPDATED` = bugün (İstanbul saatiyle).
8. `node tools/validate.js` → **hata olmamalı**. Hata varsa düzelt; düzeltilemiyorsa yayınlama.
9. `node --check assets/app.js` (kod değişmediyse zaten geçer).
10. `index.html` içindeki üç `?v=N` değerini 1 artır (tarayıcı önbelleği için).
11. Commit: yazar `Bahadır Kuş <99639247+Bahadirkus@users.noreply.github.com>`, mesaj `Veri YYYY-MM-DD: +X yeni, -Y biten, Z mağaza okunamadı`. Gönder: `git -c push.negotiate=true push origin main`.

## Veri kuralları (değişmez)
- **Uydurma yok.** Oran, tutar, kod ve tarih yalnızca kaynakta yazıyorsa girilir. Kod sayfada gizliyse ("Kodu göster") kod alanı boş bırakılır.
- Başlık kısa ve kendi cümlemizle yazılır; kaynağın metni kopyalanmaz.
- `prod`: belirli ürün grubu yoksa `["genel"]`. `gen`: belli değilse üç cinsiyet. `channel`: belli değilse `"belirsiz"`.
- Birlikte kullanılamayan kampanyalar asla birleştirilmez.
- Sitede kaynak adı gösterilmez; `src` alanları yalnızca güncelleme içindir.

## Rapor
Her çalışmanın sonunda kısa özet: eklenen / silinen / güncellenen kampanya sayısı, okunamayan mağazalar, doğrulama sonucu, yayınlanan commit.
