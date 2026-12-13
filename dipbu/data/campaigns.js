/*
  Dipbu — kampanya verisi
  Son toplama: 13 Aralık 2026
  Kural: Bitiş tarihi veya koşulu çelişkili olan, ya da bitiş tarihi olmayan kayıtlar eklenmez.

  Kampanya alanları:
    brand   : BRANDS anahtarı
    title   : kampanya açıklaması
    badge   : kartta büyük gösterilen indirim
    pct     : sıralama için en yüksek yüzde (yoksa 0)
    type    : indirim | kupon | kart | taksit | sezon
    perk    : kişiye özel grup (PERK_GROUPS) — varsa sadece o gruptaki kullanıcıya genel listelerde görünür
    src/checked : kampanyaya özel kaynak (yoksa markanınki)
    gen     : ["kadin","erkek","cocuk"] — kimin için
    prod    : ürün grupları (PRODUCTS anahtarları) — mağaza geneli ise ["genel"]
    channel : online | magaza | her_ikisi | uygulama | belirsiz
    start   : başlangıç (sadece yakında başlayacaklar)
    end     : son gün (gün sonuna kadar geçerli)
    code    : kupon kodu (varsa)

  Marka alanı "kind": giyim | ayakkabi | icgiyim | tesettur | taki | spor | kozmetik | coklu
  (mağaza geneli kampanyaların hangi ürün sayfalarında görüneceğini belirler)
  Marka alanı "aff": satış ortaklığı (affiliate) linki — doluysa "Mağazaya git" bunu açar.
*/

window.DATA_UPDATED = "2026-12-13";

window.SITE = {
  name: "Dipbu",
  email: "",        // iletişim e-postası — doldurulunca İletişim ve "Hata bildir" görünür
  ga4: "",          // Google Analytics 4 ölçüm kimliği (G-XXXX) — doldurulunca çerez onayı çıkar
  updateEveryDays: 1, // kampanyalar kaç günde bir yenileniyor (1–7). Otomatik güncelleme sıklığıyla aynı tutulmalı; "eski veri" uyarısı buna göre çıkar
  logos: true       // mağaza logoları (mağazanın kendi site simgesi); false yapılırsa harf kutuları kalır
};

window.PRODUCT_GROUPS = [
  { k:"giyim",    name:"Giyim" },
  { k:"ayakkabi", name:"Ayakkabı & çanta" },
  { k:"icgiyim",  name:"İç giyim & ev" },
  { k:"spor",     name:"Spor" },
  { k:"taki",     name:"Takı & aksesuar" },
  { k:"guzellik", name:"Güzellik" }
];

window.PRODUCTS = [
  { k:"mont",     name:"Mont & kaban",       icon:"🧥", g:"giyim" },
  { k:"triko",    name:"Triko & kazak",      icon:"🧶", g:"giyim" },
  { k:"sweat",    name:"Sweatshirt",         icon:"🎽", g:"giyim" },
  { k:"tisort",   name:"Tişört & polo",      icon:"👕", g:"giyim" },
  { k:"gomlek",   name:"Gömlek",             icon:"👔", g:"giyim" },
  { k:"bluz",     name:"Bluz",               icon:"👚", g:"giyim" },
  { k:"pantolon", name:"Pantolon & jean",    icon:"👖", g:"giyim" },
  { k:"elbise",   name:"Elbise & etek",      icon:"👗", g:"giyim" },
  { k:"ceket",    name:"Ceket & deri ceket", icon:"🥼", g:"giyim" },
  { k:"takim",    name:"Takım elbise",       icon:"🤵", g:"giyim" },
  { k:"tesettur", name:"Tesettür",           icon:"🧕", g:"giyim" },
  { k:"ayakkabi", name:"Ayakkabı",           icon:"👟", g:"ayakkabi" },
  { k:"bot",      name:"Bot & çizme",        icon:"🥾", g:"ayakkabi" },
  { k:"canta",    name:"Çanta",              icon:"👜", g:"ayakkabi" },
  { k:"icgiyim",  name:"İç giyim",           icon:"🩲", g:"icgiyim" },
  { k:"corap",    name:"Çorap",              icon:"🧦", g:"icgiyim" },
  { k:"pijama",   name:"Pijama & ev",        icon:"🛌", g:"icgiyim" },
  { k:"spor",     name:"Spor & eşofman",     icon:"🏃", g:"spor" },
  { k:"taki",     name:"Takı & saat",        icon:"💍", g:"taki" },
  { k:"aksesuar", name:"Aksesuar & kemer",   icon:"🕶️", g:"taki" },
  { k:"kozmetik", name:"Kozmetik & parfüm",  icon:"💄", g:"guzellik" }
];

/* Kişiye özel avantaj grupları ("Sana özel" sekmesi).
   Kampanyada perk:["turkcell"] varsa, o kampanya genel listelerde sadece bu grubu seçen kullanıcıya görünür. */
window.PERK_GROUPS = [
  { k:"banka",  name:"Banka kartım", items:[
    { k:"bonus",      name:"Bonus",       sub:"Garanti BBVA · TEB · ING" },
    { k:"world",      name:"World",       sub:"Yapı Kredi · VakıfBank" },
    { k:"axess",      name:"Axess",       sub:"Akbank" },
    { k:"maximum",    name:"Maximum",     sub:"İş Bankası · DenizBank" },  // DenizBank 6 Aralık 2026'da Bonus'tan Maximum'a geçti
    { k:"paraf",      name:"Paraf",       sub:"Halkbank" },
    { k:"bankkart",   name:"Bankkart",    sub:"Ziraat Bankası" },
    { k:"qnb",        name:"QNB",         sub:"QNB kartları" },
    { k:"mastercard", name:"Masterpass",  sub:"Mastercard" } ] },
  { k:"operator", name:"Operatörüm", items:[
    { k:"turkcell",   name:"Turkcell" },
    { k:"turktelekom",name:"Türk Telekom" },
    { k:"vodafone",   name:"Vodafone" } ] },
  { k:"uyelik", name:"Üyeliklerim", items:[
    { k:"hopi",       name:"Hopi",        sub:"Paracık" },
    { k:"zubizu",     name:"Zubizu" } ] },
  { k:"durum", name:"Öğrenci / meslek", items:[
    { k:"ogrenci",    name:"Öğrenci" },
    { k:"ogretmen",   name:"Öğretmen" } ] }
];

/* BRANDS.sale: mağazanın KENDİ sitesindeki indirimli ürünler sayfası (13 Aralık 2026'da mağaza ana sayfasındaki bağlantıdan doğrulandı).
   Metin ya da { kadin, erkek, cocuk } olabilir. Sezonluk adresler (yıl sonu, sezon indirimi) bozulabilir; güncellemede kontrol edilmeli. */
/* Kart ödülleri: mağazaya değil sektöre verilen banka kampanyaları.
   Seçili kartı olan kullanıcıya "Sana özel"de, o kartın bölümünün en üstünde gösterilir; end tarihinden sonra otomatik gizlenir. */
window.CARD_DEALS = [
  { perk:"bankkart", title:"Yeni yıl alışverişine 3.000 TL'ye varan Jest Lira",
    rule:"Giyim, ayakkabı, kozmetik (ve oyuncak, ev tekstili) mağazalarında tek seferde 5.000 TL ve üzeri her alışverişe 500 TL Jest Lira; kişi başı en fazla 3.000 TL.",
    where:"Bankkart anlaşmalı mağazalar · online dahil", join:"Alışverişten önce Bankkart Mobil'den katıl",
    note:"Sadece bireysel Bankkart kredi kartı (Başak, Business, Jest Ücretsiz hariç). Aynı mağazada günde ilk işlem sayılır. Diğer kampanyalarla birleşmez.",
    start:"2026-12-01", end:"2026-12-31",
    src:"https://www.bankkart.com.tr/kampanyalar/diger-kampanyalar/yeni-yil-alisverislerinize-toplam-3000-tl-jest-lira", checked:"2026-12-13" },
  { perk:"paraf", title:"Giyim, optik ve saat alışverişine 2.000 TL'ye varan ParafPara",
    rule:"Tek seferde 3.000 TL ve üzeri her giyim, optik veya saat alışverişine 200 TL ParafPara; toplam 2.000 TL'ye kadar. Mobil/QR ödemede ek ParafPara var.",
    where:"Yurt içi giyim, optik, saat mağazaları · pazaryeri siteleri hariç", join:"Katılım şartını Paraf Mobil'den kontrol et",
    note:"Paraf, Parafly, ek ve sanal kartlar dahil; Paraf Gençİz, banka kartları, ticari kartlar ve ParafPara ile ödeme hariç. Kişi başı bir kez.",
    start:"2026-12-01", end:"2026-12-31",
    src:"https://haberdijital.com.tr/halkbank-3000-tl-ve-uzeri-alisveris-kampanyasi-2026/", checked:"2026-12-13" }
];

const SRC = "https://indirimkodu.indirim.in/";
const TURKCELL_SRC = "https://www.turkcell.com.tr/kampanyalar/marka-kampanyalari";
const NEWS = "https://www.yeniizmir.com/asil-indirim-simdi-basliyor-unlu-giyim-markalarinin-indirim-takvimi-belli-oldu";

window.BRANDS = {
  lcw:        { name:"LC Waikiki",           kind:"giyim",    url:"https://www.lcw.com",                  color:"#1d4ed8", src:SRC+"lc-waikiki-indirim-kodu",   checked:"2026-12-12", sale:{ kadin:"https://www.lcw.com/kampanyalar/kadin-indirimli-urunler-lcw" } },
  koton:      { name:"Koton",                kind:"giyim",    url:"https://www.koton.com",                color:"#111827", src:SRC+"koton-indirim-kodu",        checked:"2026-12-12", sale:"https://www.koton.com/indirim-anasayfa" },
  defacto:    { name:"DeFacto",              kind:"giyim",    url:"https://www.defacto.com.tr",           color:"#0f766e", src:SRC+"defacto-indirim-kodu",      checked:"2026-12-12" },
  mavi:       { name:"Mavi",                 kind:"giyim",    url:"https://www.mavi.com",                 color:"#1e3a8a", src:SRC+"mavi-indirim-kodu",         checked:"2026-12-12" },
  avva:       { name:"AVVA",                 kind:"giyim",    url:"https://www.avva.com.tr",              color:"#7c2d12", src:SRC+"avva-indirim-kodu",         checked:"2026-12-12", sale:"https://www.avva.com.tr/outlet" },
  ramsey:     { name:"Ramsey",               kind:"giyim",    url:"https://www.ramsey.com.tr",            color:"#0c4a6e", src:SRC+"ramsey-indirim-kodu",       checked:"2026-12-13" },
  damattween: { name:"Damat Tween",          kind:"giyim",    url:"https://www.damattween.com",           color:"#312e81", src:SRC+"damat-tween-indirim-kodu",  checked:"2026-12-12", sale:"https://www.damattween.com/dt-online-sale/" },
  tudors:     { name:"Tudors",               kind:"giyim",    url:"https://www.tudors.com",               color:"#14532d", src:SRC+"tudors-indirim-kodu",       checked:"2026-12-12", sale:"https://www.tudors.com/outlet" },
  suvari:     { name:"Süvari",               kind:"giyim",    url:"https://www.suvari.com.tr",            color:"#78350f", src:SRC+"suvari-indirim-kodu",       checked:"2026-12-12" },
  kip:        { name:"Kip",                  kind:"giyim",    url:"https://www.kip.com.tr",               color:"#334155", src:SRC+"kip-indirim-kodu",          checked:"2026-12-11", sale:"https://www.kip.com.tr/collections/indirim" },
  altinyildiz:{ name:"Altınyıldız Classics", kind:"giyim",    url:"https://www.altinyildizclassics.com",  color:"#1f2937", src:SRC+"altinyildiz-indirim-kodu",  checked:"2026-12-12", sale:"https://www.altinyildizclassics.com/outlet-c" },
  pierre:     { name:"Pierre Cardin",        kind:"giyim",    url:"https://www.pierrecardin.com.tr",      color:"#0e7490", src:SRC+"pierre-cardin-indirim-kodu", checked:"2026-12-12" },
  lacoste:    { name:"Lacoste",              kind:"giyim",    url:"https://www.lacoste.com.tr",           color:"#166534", src:SRC+"lacoste-indirim-kodu",      checked:"2026-12-12" },
  nautica:    { name:"Nautica",              kind:"giyim",    url:"https://www.nautica.com.tr",           color:"#1e40af", src:SRC+"nautica-indirim-kodu",      checked:"2026-12-12" },
  gap:        { name:"GAP",                  kind:"giyim",    url:"https://www.gap.com.tr",               color:"#1e3a8a", src:SRC+"gap-indirim-kodu",          checked:"2026-12-13", sale:"https://gap.com.tr/midseason/" },
  ltb:        { name:"LTB",                  kind:"giyim",    url:"https://www.ltbjeans.com",             color:"#0f172a", src:SRC+"ltb-jeans-indirim-kodu",    checked:"2026-12-12" },
  lufian:     { name:"Lufian",               kind:"giyim",    url:"https://www.lufian.com",               color:"#3f3f46", src:SRC+"lufian-indirim-kodu",       checked:"2026-12-12" },
  colins:     { name:"Colin's",              kind:"giyim",    url:"https://www.colins.com.tr",            color:"#b91c1c", src:SRC+"colins-indirim-kodu",       checked:"2026-12-12", sale:"https://www.colins.com.tr/c/indirimdekiler-1284" },
  network:    { name:"Network",              kind:"giyim",    url:"https://www.network.com.tr",           color:"#374151", src:SRC+"network-indirim-kodu",      checked:"2026-12-12", sale:"https://www.network.com.tr/network-outlet-930" },
  ipekyol:    { name:"İpekyol",              kind:"giyim",    url:"https://www.ipekyol.com.tr",           color:"#57534e", src:SRC+"ipekyol-indirim-kodu",      checked:"2026-12-12", sale:"https://www.ipekyol.com.tr/indirim-50" },
  twist:      { name:"Twist",                kind:"giyim",    url:"https://www.twist.com.tr",             color:"#9d174d", src:SRC+"twist-indirim-kodu",        checked:"2026-12-12", sale:"https://www.twist.com.tr/indirim-50" },
  mudo:       { name:"Mudo",                 kind:"giyim",    url:"https://www.mudo.com.tr",              color:"#44403c", src:SRC+"mudo-indirim-kodu",         checked:"2026-12-11", sale:"https://www.mudo.com.tr/outlet-tum-urunler" },
  milla:      { name:"Trendyol Milla",       kind:"giyim",    url:"https://www.trendyol.com/sr?q=trendyol%20milla",             color:"#f97316", src:SRC+"trendyol-milla-indirim-kodu", checked:"2026-12-12" },
  mango:      { name:"Mango",                kind:"giyim",    url:"https://shop.mango.com/tr",            color:"#3f3f46", src:SRC+"mango-indirim-kodu",        checked:"2026-12-12" },
  hm:         { name:"H&M",                  kind:"giyim",    url:"https://www2.hm.com/tr_tr/index.html", color:"#dc2626", src:SRC+"hm-indirim-kodu",           checked:"2026-12-12" },
  beymen:     { name:"Beymen",               kind:"coklu",    url:"https://www.beymen.com",               color:"#0b0b0b", src:SRC+"beymen-indirim-kodu",       checked:"2026-12-12" },
  boyner:     { name:"Boyner",               kind:"coklu",    url:"https://www.boyner.com.tr",            color:"#be123c", src:SRC+"boyner-indirim-kodu",       checked:"2026-12-13", sale:"https://www.boyner.com.tr/outlet-x-c3357225" },
  flo:        { name:"FLO",                  kind:"ayakkabi", url:"https://www.flo.com.tr",               color:"#ea580c", src:SRC+"flo-indirim-kodu",          checked:"2026-12-07" },
  ayakkabidunyasi:{ name:"Ayakkabı Dünyası", kind:"ayakkabi", url:"https://www.ayakkabidunyasi.com.tr",   color:"#b45309", src:SRC+"ayakkabi-dunyasi-indirim-kodu", checked:"2026-12-12" },
  hotic:      { name:"Hotiç",                kind:"ayakkabi", url:"https://www.hotic.com.tr",             color:"#991b1b", src:SRC+"hotic-indirim-kodu",        checked:"2026-12-12" },
  derimod:    { name:"Derimod",              kind:"ayakkabi", url:"https://www.derimod.com.tr",           color:"#713f12", src:SRC+"derimod-indirim-kodu",      checked:"2026-12-13" },
  desa:       { name:"Desa",                 kind:"ayakkabi", url:"https://www.desa.com.tr",              color:"#7f1d1d", src:SRC+"desa-indirim-kodu",         checked:"2026-12-12", sale:"https://www.desa.com.tr/outlet?kategori=2" },
  dsdamat:    { name:"D'S Damat",            kind:"giyim",    url:"https://www.dsdamat.com",              color:"#1e293b", src:TURKCELL_SRC, checked:"2026-12-12", sale:"https://www.dsdamat.com/ds-online-sale/" },
  intersport: { name:"Intersport",           kind:"spor",     url:"https://www.intersport.com.tr",        color:"#1d4ed8", src:SRC+"intersport-indirim-kodu", checked:"2026-12-13", sale:"https://www.intersport.com.tr/indirimli-urunler/" },
  superstep:  { name:"Superstep",            kind:"spor",     url:"https://www.superstep.com.tr",         color:"#111827", src:SRC+"superstep-indirim-kodu", checked:"2026-12-11", sale:"https://www.superstep.com.tr/yil-sonu-indirimi/" },
  penti:      { name:"Penti",                kind:"icgiyim",  url:"https://www.penti.com",                color:"#db2777", src:SRC+"penti-indirim-kodu",        checked:"2026-12-10", sale:"https://www.penti.com/tr/c/indirimdekiler" },
  modanisa:   { name:"Modanisa",             kind:"tesettur", url:"https://www.modanisa.com",             color:"#a21caf", src:SRC+"modanisa-indirim-kodu",     checked:"2026-12-13", sale:"https://www.modanisa.com/outlet-12.list" },
  zara:       { name:"Zara",                 kind:"giyim",    url:"https://www.zara.com/tr/",             color:"#18181b", src:NEWS, checked:"2026-12-07" },
  pullbear:   { name:"Pull&Bear",            kind:"giyim",    url:"https://www.pullandbear.com/tr/",      color:"#4b5563", src:NEWS, checked:"2026-12-07" },
  bershka:    { name:"Bershka",              kind:"giyim",    url:"https://www.bershka.com/tr/",          color:"#525252", src:NEWS, checked:"2026-12-07" },
  stradivarius:{name:"Stradivarius",         kind:"giyim",    url:"https://www.stradivarius.com/tr/",     color:"#78716c", src:NEWS, checked:"2026-12-07" },
  massimo:    { name:"Massimo Dutti",        kind:"giyim",    url:"https://www.massimodutti.com/tr/",     color:"#44403c", src:NEWS, checked:"2026-12-07" },
  oysho:      { name:"Oysho",                kind:"icgiyim",  url:"https://www.oysho.com/tr/",            color:"#9f1239", src:NEWS, checked:"2026-12-07" },
  vs:         { name:"Victoria's Secret",    kind:"icgiyim",  url:"https://www.victoriassecret.com.tr",   color:"#be185d", src:NEWS, checked:"2026-12-07" },
  yargici:    { name:"Yargıcı",              kind:"giyim",    url:"https://www.yargici.com",              color:"#6b4f3a", src:SRC+"yargici-indirim-kodu",      checked:"2026-12-12", sale:"https://www.yargici.com/outlet" },
  oxxo:       { name:"OXXO",                 kind:"giyim",    url:"https://www.oxxo.com.tr",              color:"#1f1f1f", src:SRC+"oxxo-indirim-kodu",         checked:"2026-12-12", sale:"https://www.oxxo.com.tr/tr/super-fiyatlar/" },
  kemaltanca: { name:"Kemal Tanca",          kind:"ayakkabi", url:"https://www.kemaltanca.com.tr",        color:"#8b1d2c", src:SRC+"kemal-tanca-indirim-kodu",  checked:"2026-12-13" },
  converse:   { name:"Converse",             kind:"ayakkabi", url:"https://www.converse.com.tr",          color:"#18181b", src:SRC+"converse-indirim-kodu",     checked:"2026-12-13", sale:"https://www.converse.com.tr/sezon-indirimi/" },
  /* Spor */
  uspolo:     { name:"U.S. Polo Assn.",      kind:"giyim",    url:"https://tr.uspoloassn.com",            color:"#0b2545", src:SRC+"us-polo-assn-indirim-kodu", checked:"2026-12-13", logo:"uspoloassn.com", sale:"https://tr.uspoloassn.com/indirim-festivali/" },
  sportive:   { name:"Sportive",             kind:"spor",     url:"https://www.sportive.com.tr",          color:"#e4002b", src:SRC+"sportive-indirim-kodu",     checked:"2026-12-13" },
  nike:       { name:"Nike",                 kind:"spor",     url:"https://www.nike.com/tr/",             color:"#111111", src:SRC+"nike-indirim-kodu",         checked:"2026-12-12" },
  adidas:     { name:"adidas",               kind:"spor",     url:"https://www.adidas.com.tr",            color:"#27272a", src:SRC+"adidas-indirim-kodu",       checked:"2026-12-13", sale:{ kadin:"https://www.adidas.com.tr/tr/kadin-sezon_sonu_indirimi", erkek:"https://www.adidas.com.tr/tr/erkek-sezon_sonu_indirimi", cocuk:"https://www.adidas.com.tr/tr/cocuk-sezon_sonu_indirimi" } },
  puma:       { name:"Puma",                 kind:"spor",     url:"https://tr.puma.com",                  color:"#b91c1c", src:SRC+"puma-indirim-kodu",         checked:"2026-12-09", sale:"https://tr.puma.com/outlet.html" },
  decathlon:  { name:"Decathlon",            kind:"spor",     url:"https://www.decathlon.com.tr",         color:"#0369a1", src:SRC+"decathlon-indirim-kodu",    checked:"2026-12-13" },
  /* Takı */
  atasay:     { name:"Atasay",               kind:"taki",     url:"https://www.atasay.com",               color:"#8a6d1f", src:SRC+"atasay-indirim-kodu",       checked:"2026-12-13" },
  altinbas:   { name:"Altınbaş",             kind:"taki",     url:"https://www.altinbas.com",             color:"#a16207", src:SRC+"altinbas-indirim-kodu",     checked:"2026-12-13", sale:"https://www.altinbas.com/indirimli-urunler" },
  pandora:    { name:"Pandora",              kind:"taki",     url:"https://tr.pandora.net",               color:"#9d4b6a", src:"https://tr.pandora.net/",       checked:"2026-12-12" },
  /* Tesettür */
  armine:     { name:"Armine",               kind:"tesettur", url:"https://www.armine.com",               color:"#7c3a52", src:SRC+"armine-indirim-kodu",       checked:"2026-12-13", sale:"https://www.armine.com/indirim-firsatlari" },
  aker:       { name:"Aker",                 kind:"tesettur", url:"https://www.aker.com.tr",              color:"#0f5e5a", src:SRC+"aker-indirim-kodu",         checked:"2026-12-11", sale:"https://www.aker.com.tr/indirimli-urunler" },
  /* İç giyim */
  suwen:      { name:"Suwen",                kind:"icgiyim",  url:"https://www.suwen.com.tr",             color:"#b4536a", src:SRC+"suwen-indirim-kodu",        checked:"2026-12-12", sale:"https://www.suwen.com.tr/c/outlet-indirimleri" },
  /* Güzellik */
  rossmann:   { name:"Rossmann",             kind:"kozmetik", url:"https://www.rossmann.com.tr",          color:"#c8102e", src:SRC+"rossmann-indirim-kodu",     checked:"2026-12-12" },
  gratis:     { name:"Gratis",               kind:"kozmetik", url:"https://www.gratis.com",               color:"#c026d3", src:SRC+"gratis-indirim-kodu",       checked:"2026-12-12" },
  flormar:    { name:"Flormar",              kind:"kozmetik", url:"https://www.flormar.com.tr",           color:"#be185d", src:SRC+"flormar-indirim-kodu",      checked:"2026-12-12", sale:"https://www.flormar.com.tr/firsat-urunleri/" }
};

const K = ["kadin"], E = ["erkek"], C = ["cocuk"], KE = ["kadin","erkek"], ALL = ["kadin","erkek","cocuk"];

window.CAMPAIGNS = [
  /* ===== LC Waikiki ===== */
  { brand:"lcw", title:"Seçili kadın çoraplarında 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:K, prod:["corap"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"lcw", title:"Seçili kadın iç giyim ürünlerinde sepette %20 indirim", badge:"%20", pct:20, type:"indirim", gen:K, prod:["icgiyim"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"lcw", title:"Seçili kadın ve erkek parfümlerinde %40 indirim (750 TL sepet, body sprey hariç)", badge:"%40", pct:40, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lcw", title:"Masterpass Mastercard ile 3.000 TL ve üzeri sepete 500 TL indirim (kupon Masterpass uygulamasından alınır)", badge:"500 TL", pct:0, type:"kart", perk:["mastercard"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },

  /* ===== Koton ===== */
  { brand:"koton", title:"Koton Club ve Zubizu üyelerine 7.500 TL üzeri alışverişte %15 ek indirim", badge:"Ek %15", pct:15, type:"kart", perk:["zubizu"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },

  /* ===== DeFacto ===== */
  { brand:"defacto", title:"Uygulamada 3.500 TL ve üzeri sepete 500 TL indirim", badge:"500 TL", pct:0, type:"kupon", code:"YENİ500", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-22" },
  { brand:"defacto", title:"Uygulamada 2.000 TL ve üzeri sepete 200 TL indirim", badge:"200 TL", pct:0, type:"kupon", code:"YENİ200", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-22" },
  { brand:"defacto", title:"Uygulamada ilk alışverişe 150 TL indirim + ücretsiz kargo", badge:"150 TL", pct:0, type:"kupon", code:"NEW150", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-22" },

  /* ===== Mavi ===== */
  { brand:"mavi", title:"Türk Telekom Prime üyelerine 2.500 TL ve üzeri alışverişte %20 indirim (en fazla 1.000 TL)", badge:"%20", pct:20, type:"kart", perk:["turktelekom"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"mavi", title:"E-bülten kaydına sonraki siparişte %10 indirim", badge:"%10", pct:10, type:"kupon", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },

  /* ===== AVVA ===== */
  { brand:"avva", title:"Yeni Yıl İndirimi: seçili ürünlerde %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"avva", title:"Mobil uygulamada ilk alışverişe %15 indirim", badge:"%15", pct:15, type:"kupon", code:"APP15", gen:E, prod:["genel"], channel:"uygulama", end:"2026-12-22" },

  /* ===== Ramsey ===== */
  { brand:"ramsey", title:"Ramsey Outlet'te %90'a varan indirim (takım elbise, gömlek ve 1.200+ ürün)", badge:"%90'a varan", pct:90, type:"indirim", gen:E, prod:["takim","gomlek","genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Yeni sezon gömleklerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["gomlek"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Yeni sezon pantolonlarda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["pantolon"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Yeni sezon takım elbiselerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["takim"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Yeni sezon ceketlerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["ceket"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Yeni sezon triko ve kazaklarda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["triko"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Yeni sezon tişörtlerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["tisort"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ramsey", title:"Seçili aksesuarlarda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["aksesuar"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"ramsey", title:"Yeni sezon ve basic ürünlerde 2 alana net %40 indirim", badge:"2 alana %40", pct:40, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"ramsey", title:"Online mağazada seçili ürünlerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-26" },

  /* ===== Damat Tween ===== */
  { brand:"damattween", title:"Erkek gömleklerde %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:E, prod:["gomlek"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"damattween", title:"Erkek ceketlerde %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:E, prod:["ceket"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"damattween", title:"Erkek ayakkabılarda %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:E, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"damattween", title:"Smokin ve damatlıkta %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:E, prod:["takim"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"damattween", title:"Erkek aksesuarda %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:E, prod:["aksesuar"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"damattween", title:"Card sahiplerine mağazada yeni sezon ürünlerde %20–40 indirim (online hariç)", badge:"%40'a varan", pct:40, type:"kart", gen:E, prod:["genel"], channel:"magaza", end:"2026-12-22" },

  /* ===== Tudors ===== */
  { brand:"tudors", title:"Kışlık gömleklerde 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["gomlek"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"tudors", title:"Trikoda 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["triko"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"tudors", title:"Sweatshirtlerde 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["sweat"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"tudors", title:"Kışlık ürünlerde 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"tudors", title:"Çok satanlar ve flaş ürünlerde %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-13" },
  { brand:"tudors", title:"2 eşofman altı 999,90 TL", badge:"2'si 999,90 TL", pct:0, type:"indirim", gen:E, prod:["spor"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"tudors", title:"3 polo tişört 999,90 TL", badge:"3'ü 999,90 TL", pct:0, type:"indirim", gen:E, prod:["tisort"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"tudors", title:"3 kemer 499,90 TL", badge:"3'ü 499,90 TL", pct:0, type:"indirim", gen:E, prod:["aksesuar"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"tudors", title:"5 paket 2'li çorap 299,90 TL", badge:"299,90 TL", pct:0, type:"indirim", gen:E, prod:["corap"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"tudors", title:"Kadın gömlek: 3 adet 999,99 TL", badge:"3'ü 999,99 TL", pct:0, type:"indirim", gen:K, prod:["gomlek"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"tudors", title:"Kadın sweatshirt: 2 adet 1.499,90 TL", badge:"2'si 1.499,90 TL", pct:0, type:"indirim", gen:K, prod:["sweat"], channel:"belirsiz", end:"2026-12-26" },

  /* ===== Süvari ===== */
  { brand:"suvari", title:"Erkek sweatshirtlerde %75'e varan indirim", badge:"%75'e varan", pct:75, type:"indirim", gen:E, prod:["sweat"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"suvari", title:"Erkek ceketlerde %75'e varan indirim", badge:"%75'e varan", pct:75, type:"indirim", gen:E, prod:["ceket"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"suvari", title:"Seçili takım elbise, sweatshirt, pantolon ve ayakkabıda 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["takim","sweat","pantolon","ayakkabi"], channel:"belirsiz", end:"2027-01-07" },
  { brand:"suvari", title:"Seçili tişörtlerde 1. ürüne %20, 2. ürüne %40, 3. ürüne %70", badge:"3.'ye %70", pct:70, type:"indirim", gen:E, prod:["tisort"], channel:"online", end:"2026-12-21" },
  { brand:"suvari", title:"Seçili takım elbise + gömlek + kravat seti 5.299 TL", badge:"5.299 TL", pct:0, type:"indirim", gen:E, prod:["takim"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"suvari", title:"2.000 TL ve üzeri ilk alışverişe 200 TL indirim", badge:"200 TL", pct:0, type:"kupon", code:"SVR200", gen:E, prod:["genel"], channel:"online", end:"2026-12-22" },

  /* ===== Kip ===== */
  { brand:"kip", title:"Outlet'te %65'e varan indirim", badge:"%65'e varan", pct:65, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-13" },
  { brand:"kip", title:"Seçili erkek sezon ürünlerinde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"kip", title:"Takım elbise, ceket ve dış giyimde 2 ve üzeri üründe %40", badge:"2 alana %40", pct:40, type:"indirim", gen:E, prod:["takim","ceket","mont"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"kip", title:"Trikoda 2 ve üzeri üründe %40 indirim", badge:"2 alana %40", pct:40, type:"indirim", gen:E, prod:["triko"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"kip", title:"Seçili aksesuarlarda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["aksesuar"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"kip", title:"Yeni sezon seçili ürünlerde 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-21" },

  /* ===== Altınyıldız Classics ===== */
  { brand:"altinyildiz", title:"Festival indirimi: %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"altinyildiz", title:"Yeni yıl sepet fırsatı: %50'ye varan ek indirim", badge:"Ek %50'ye varan", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"altinyildiz", title:"Seçili takım elbiselerde %25 indirim", badge:"%25", pct:25, type:"indirim", gen:E, prod:["takim"], channel:"belirsiz", end:"2026-12-23" },
  { brand:"altinyildiz", title:"Seçili ayakkabılarda sepette %25 indirim", badge:"%25", pct:25, type:"indirim", gen:E, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"altinyildiz", title:"İki pantolon alana birinde %15 indirim", badge:"%15", pct:15, type:"indirim", gen:E, prod:["pantolon"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"altinyildiz", title:"10.000 TL ve üzeri alışverişe 2.000 TL indirim", badge:"2.000 TL", pct:0, type:"kupon", code:"SPT2000", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"altinyildiz", title:"Üniversite öğrencilerine mağazada %15 indirim (edu.tr e-posta ile)", badge:"%15", pct:15, type:"kart", perk:["ogrenci"], gen:E, prod:["genel"], channel:"magaza", end:"2026-12-31" },

  /* ===== Pierre Cardin ===== */
  { brand:"pierre", title:"Yeni Yıl Kampanyası: %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2027-01-02" },
  { brand:"pierre", title:"Yeni Yıl Fırsatları: ayakkabı ve çantada %71'e varan indirim", badge:"%71'e varan", pct:71, type:"indirim", gen:KE, prod:["ayakkabi","canta"], channel:"belirsiz", end:"2027-01-02" },
  { brand:"pierre", title:"Seçili ürünlerde net %50 + 7.500 TL ve üzerine 1.000 TL indirim", badge:"%50 + 1.000 TL", pct:50, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2027-01-02" },
  { brand:"pierre", title:"1.500 TL ve üzeri alışverişe %10 indirim", badge:"%10", pct:10, type:"kupon", code:"AFFYZD10", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },

  /* ===== Lacoste ===== */
  { brand:"lacoste", title:"Seçili gömleklerde %25 indirim", badge:"%25", pct:25, type:"indirim", gen:KE, prod:["gomlek"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili trikolarda %25 indirim", badge:"%25", pct:25, type:"indirim", gen:KE, prod:["triko"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili erkek pantolonlarda %25 indirim", badge:"%25", pct:25, type:"indirim", gen:E, prod:["pantolon"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili kadın polo yakalarda %25 indirim", badge:"%25", pct:25, type:"indirim", gen:K, prod:["tisort"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili kadın etek ve elbiselerde %25 indirim", badge:"%25", pct:25, type:"indirim", gen:K, prod:["elbise"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili kadın sweatshirtlerde %25 indirim", badge:"%25", pct:25, type:"indirim", gen:K, prod:["sweat"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili ayakkabılarda %25 indirim", badge:"%25", pct:25, type:"indirim", gen:ALL, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"lacoste", title:"Seçili çocuk sneakerlarda sepette %20 indirim", badge:"%20", pct:20, type:"indirim", gen:C, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"lacoste", title:"Seçili aksesuarlarda (güneş gözlüğü, küpe) sepette %25 indirim", badge:"%25", pct:25, type:"indirim", gen:KE, prod:["aksesuar"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Nautica ===== */
  { brand:"nautica", title:"Gömlek kategorisinde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["gomlek"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"nautica", title:"Çorap ve boxerda 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:E, prod:["corap","icgiyim"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"nautica", title:"Outlet ürünlerinde sepette %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"nautica", title:"Yeni sezon ürünlerinde %40'a varan kış indirimi", badge:"%40'a varan", pct:40, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2027-01-05" },
  { brand:"nautica", title:"Yılbaşı hediye rehberindeki seçili ürünlerde %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-29" },
  { brand:"nautica", title:"Tüm ürünlerde sepette %10 indirim", badge:"%10", pct:10, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-26" },
  { brand:"nautica", title:"Yeni üyelere ilk alışverişte %15 indirim (indirimsiz 2026 Sonbahar-Kış ürünleri)", badge:"%15", pct:15, type:"kupon", code:"WELCOME15", gen:KE, prod:["genel"], channel:"online", end:"2027-01-31" },

  /* ===== GAP ===== */
  { brand:"gap", title:"Az Öde: 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-20" },
  { brand:"gap", title:"İndirimli ürünlerde %61'e varan indirim (kadın, erkek, çocuk, bebek)", badge:"%61'e varan", pct:61, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"gap", title:"Dış giyimde %20 indirim (online ve mağazalarda)", badge:"%20", pct:20, type:"indirim", gen:ALL, prod:["mont"], channel:"her_ikisi", end:"2026-12-14" },
  { brand:"gap", title:"Tüm ürünlerde 2 ürün alana sepette %22 indirim", badge:"2 alana %22", pct:22, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-20" },
  { brand:"gap", title:"Alt giyim ürünlerinde %20 indirim", badge:"%20", pct:20, type:"indirim", gen:ALL, prod:["pantolon"], channel:"belirsiz", end:"2026-12-27" },
  { brand:"gap", title:"Kampanya sayfasındaki seçili ürünlerde %25 indirim", badge:"%25", pct:25, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },

  /* ===== LTB ===== */
  { brand:"ltb", title:"Serisonu Outlet'te %50–72 indirim (1.100+ ürün)", badge:"%72'ye varan", pct:72, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ltb", title:"Son İndirim sayfasında %50–70 indirim (627 ürün)", badge:"%70'e varan", pct:70, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ltb", title:"Online Exclusive baggy ve skinny jeanlerde %25–45 indirim", badge:"%45'e varan", pct:45, type:"indirim", gen:KE, prod:["pantolon"], channel:"online", end:"2026-12-22" },
  { brand:"ltb", title:"Jean gruplarında %25 indirim (outlet hariç)", badge:"%25", pct:25, type:"indirim", gen:KE, prod:["pantolon"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"ltb", title:"Yeni sezon ürünlerinde net %30 indirim", badge:"%30", pct:30, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"ltb", title:"Kadın ürünlerinde %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Lufian ===== */
  { brand:"lufian", title:"Tüm ürünlerde sepette %20 indirim", badge:"%20", pct:20, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"lufian", title:"Online alışverişte tüm ürünlerde sepette %15 indirim (diğer kampanyalarla birleşmez)", badge:"%15", pct:15, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-31" },

  /* ===== Colin's ===== */
  { brand:"colins", title:"2.000 TL ve üzeri alışverişe 500 TL indirim", badge:"500 TL", pct:0, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-16" },
  { brand:"colins", title:"Gece fırsatı: 22:00–10:00 arası indirimli ürünlerde ek %20", badge:"Ek %20", pct:20, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-23" },
  { brand:"colins", title:"Seçili iç giyim, boxer ve çoraplarda 4 al 3 öde", badge:"4 al 3 öde", pct:25, type:"indirim", gen:KE, prod:["icgiyim","corap"], channel:"online", end:"2026-12-22" },

  /* ===== Network ===== */
  { brand:"network", title:"Outlet: sepette 2 ve üzeri üründe %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-13" },
  { brand:"network", title:"Outlet bluzlarda %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:K, prod:["bluz"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"network", title:"Outlet gömleklerde %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:KE, prod:["gomlek"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"network", title:"Outlet elbiselerde %55'e varan indirim", badge:"%55'e varan", pct:55, type:"indirim", gen:K, prod:["elbise"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"network", title:"Outlet erkek ürünlerinde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"network", title:"Yapı Kredi World kartla seçili Sonbahar-Kış ürünlerinde 2 ve üzeri üründe %45", badge:"%45", pct:45, type:"kart", perk:["world"], code:"NWYKB27KS", gen:KE, prod:["genel"], channel:"her_ikisi", end:"2026-12-17" },

  /* ===== İpekyol ===== */
  { brand:"ipekyol", title:"Seçili ürünlerde %20–50 indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-13" },
  { brand:"ipekyol", title:"Seçili ürünlerde her 6.000 TL'ye 1.500 TL indirim", badge:"1.500 TL", pct:0, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"ipekyol", title:"Outlet'te sepette ek %20 indirim", badge:"Ek %20", pct:20, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },

  /* ===== Twist ===== */
  { brand:"twist", title:"%50'ye varan indirim sayfasındaki ürünler", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-13" },
  { brand:"twist", title:"Yeni sezonda sepette 5.000 TL'ye 1.250 TL, 15.000 TL'ye 5.000 TL indirim", badge:"5.000 TL'ye varan", pct:0, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"twist", title:"Outlet'te sepette ek %20 indirim", badge:"Ek %20", pct:20, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Mudo ===== */
  { brand:"mudo", title:"Erkek giyimde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"mudo", title:"Sonbahar-Kış aksesuarlarında 3 al 2 öde", badge:"3 al 2 öde", pct:33, type:"indirim", gen:KE, prod:["aksesuar"], channel:"belirsiz", end:"2027-01-01" },

  /* ===== Trendyol Milla ===== */
  { brand:"milla", title:"Jean pantolonlarda %25'e varan indirim", badge:"%25'e varan", pct:25, type:"indirim", gen:K, prod:["pantolon"], channel:"online", end:"2026-12-22" },
  { brand:"milla", title:"Bluz ve gömleklerde %15'e varan indirim", badge:"%15'e varan", pct:15, type:"indirim", gen:K, prod:["bluz","gomlek"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"milla", title:"Tesettür (Modest) giyimde %15'e varan indirim", badge:"%15'e varan", pct:15, type:"indirim", gen:K, prod:["tesettur"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"milla", title:"Erkek giyimde (Man) %20'ye varan indirim", badge:"%20'ye varan", pct:20, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"milla", title:"Elbise ve eteklerde %10'a varan indirim", badge:"%10'a varan", pct:10, type:"indirim", gen:K, prod:["elbise"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"milla", title:"Mont ve kabanlarda %5'e varan indirim", badge:"%5'e varan", pct:5, type:"indirim", gen:K, prod:["mont"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"milla", title:"300 TL ve üzeri ilk siparişe 100 TL indirim", badge:"100 TL", pct:0, type:"kupon", code:"SELAM100", gen:KE, prod:["genel"], channel:"online", end:"2026-12-31" },

  /* ===== Mango ===== */
  { brand:"mango", title:"Kadın indirim bölümünde %70'e varan indirim (elbise, pantolon, üst giyim, ayakkabı, çanta)", badge:"%70'e varan", pct:70, type:"indirim", gen:K, prod:["elbise","pantolon","bluz","ayakkabi","canta"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"mango", title:"Promosyonlu ürünlerde ek %10 indirim", badge:"Ek %10", pct:10, type:"kupon", code:"EXTRA10", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-25" },

  /* ===== H&M ===== */
  { brand:"hm", title:"Erkek tişört ve atletlerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["tisort"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"hm", title:"Vodafone müşterilerine 1.700 TL ve üzeri alışverişte 250 TL indirim (H&M uygulaması ve hm.com)", badge:"250 TL", pct:0, type:"kart", perk:["vodafone"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },

  /* ===== Beymen ===== */
  { brand:"beymen", title:"Outlet'te %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-13" },
  { brand:"beymen", title:"Beymen, Academia ve Beymen Collection seçili ürünlerinde 2 ve üzeri üründe %70", badge:"%70", pct:70, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"beymen", title:"Network, Divarese ve George Hogg ürünlerinde %70 indirim", badge:"%70", pct:70, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"beymen", title:"Pal Zileri'de 2 ve üzeri üründe ek %50 indirim", badge:"Ek %50", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"beymen", title:"Eski sezon ürünlerinde 2 üründe ek %20, 3 üründe ek %40", badge:"Ek %40'a varan", pct:40, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2027-01-09" },
  { brand:"beymen", title:"Beymen Club üyelerine 2026 Sonbahar-Kış ürünlerinde %45 indirim", badge:"%45", pct:45, type:"kart", gen:KE, prod:["genel"], channel:"online", end:"2026-12-13" },

  /* ===== Boyner ===== */
  { brand:"boyner", title:"Yılın olayı indirimi: sepette %75'e varan indirim", badge:"%75'e varan", pct:75, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-14" },
  { brand:"boyner", title:"Benetton ve Pierre Cardin ayakkabılarında sepette %75 indirim", badge:"%75", pct:75, type:"indirim", gen:KE, prod:["ayakkabi"], channel:"online", end:"2026-12-20" },
  { brand:"boyner", title:"DeFacto ürünlerinde %70'e varan indirim + 900 TL ve üzeri sepete 300 TL kupon", badge:"%70 + 300 TL", pct:70, type:"kupon", code:"DEFACTO300", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-21" },
  { brand:"boyner", title:"Kozmetik ürünlerinde 2.000 TL ve üzeri alışverişe 750 TL indirim", badge:"750 TL", pct:0, type:"kupon", code:"KOZMO750", gen:KE, prod:["kozmetik"], channel:"online", end:"2026-12-22" },
  { brand:"boyner", title:"Alışverişte %10 indirim kuponu (bazı ürünler hariç)", badge:"%10", pct:10, type:"kupon", code:"AGAC10", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-27" },
  { brand:"boyner", title:"Boyner satıcılı ürünlerde tüm indirimlere ek 200 TL indirim", badge:"Ek 200 TL", pct:0, type:"kupon", code:"BOYNERDEN200", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-14" },
  { brand:"boyner", title:"U.S. Polo Assn. ürünlerinde sepette %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-15" },
  { brand:"boyner", title:"Converse'te %60 indirim + 3.000 TL sepete ek 400 TL", badge:"%60 + 400 TL", pct:60, type:"indirim", gen:ALL, prod:["ayakkabi"], channel:"online", end:"2026-12-19" },
  { brand:"boyner", title:"DKNY, Armani Exchange ve Guess ayakkabı ve çantalarında %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:KE, prod:["ayakkabi","canta"], channel:"online", end:"2026-12-18" },
  { brand:"boyner", title:"Hotiç ürünlerinde sepette %50 indirim", badge:"%50", pct:50, type:"indirim", gen:KE, prod:["ayakkabi","canta"], channel:"online", end:"2026-12-17" },
  { brand:"boyner", title:"D'S Damat'ta %50 indirim + 100 TL kupon", badge:"%50", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-20" },
  { brand:"boyner", title:"Suwen'de sepette %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["icgiyim","pijama"], channel:"online", end:"2026-12-14" },
  { brand:"boyner", title:"Benetton'da 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-15" },
  { brand:"boyner", title:"Network'te 2 ürün alana %45 indirim", badge:"2 alana %45", pct:45, type:"indirim", gen:KE, prod:["genel"], channel:"online", end:"2026-12-21" },
  { brand:"boyner", title:"Kışlık botlarda %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:ALL, prod:["bot"], channel:"online", end:"2026-12-18" },
  { brand:"boyner", title:"Dış giyim kategorisinde %20 indirim", badge:"%20", pct:20, type:"indirim", gen:ALL, prod:["mont"], channel:"online", end:"2026-12-20" },
  { brand:"boyner", title:"GAP dış giyimde %20 indirim", badge:"%20", pct:20, type:"indirim", gen:ALL, prod:["mont"], channel:"online", end:"2026-12-14" },
  { brand:"boyner", title:"Tüm indirimlerde 3.000 TL sepete 500 TL indirim", badge:"500 TL", pct:0, type:"kupon", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-20" },

  /* ===== FLO ===== */
  { brand:"flo", title:"Sepette 2 ve üzeri üründe %50 indirim", badge:"2 alana %50", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"flo", title:"Seçili markalarda 1.000 TL üzeri alışverişe %40 indirim", badge:"%40", pct:40, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"flo", title:"Akbank Mobil üzerinden katılan Akbank müşterilerine 3.000 TL üzerine 500 TL indirim (mağazalarda geçerli değil)", badge:"500 TL", pct:0, type:"kart", perk:["axess"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },

  /* ===== Ayakkabı Dünyası ===== */
  { brand:"ayakkabidunyasi", title:"Dolgu topuklu ayakkabılarda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"ayakkabidunyasi", title:"Kiddo çocuk sneakerlarda %47'ye varan indirim", badge:"%47'ye varan", pct:47, type:"indirim", gen:C, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ayakkabidunyasi", title:"Seçili casual ayakkabılarda %20 indirim", badge:"%20", pct:20, type:"indirim", gen:KE, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"ayakkabidunyasi", title:"Yeni üyelere ilk alışverişte %5 indirim", badge:"%5", pct:5, type:"kupon", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },

  /* ===== Hotiç ===== */
  { brand:"hotic", title:"Sepette net %40 indirim", badge:"%40", pct:40, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-15" },

  /* ===== Derimod ===== */
  { brand:"derimod", title:"Erkek ayakkabıda 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:E, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"derimod", title:"Ayakkabı ve çantada 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:KE, prod:["ayakkabi","canta"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"derimod", title:"Deri ceketlerde 2. ürüne %50 (10.999 TL alt limit, en fazla 2 ürün)", badge:"2.'ye %50", pct:50, type:"indirim", gen:KE, prod:["ceket"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"derimod", title:"Erkek giyimde 4.000 TL ve üzeri alışverişe 2.000 TL indirim", badge:"2.000 TL", pct:0, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"derimod", title:"Kadın giyimde 4.000 TL ve üzeri alışverişe 2.000 TL indirim", badge:"2.000 TL", pct:0, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"derimod", title:"Erkek çanta ve aksesuarda 2. ürüne %30 indirim", badge:"2.'ye %30", pct:30, type:"indirim", gen:E, prod:["canta","aksesuar"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"derimod", title:"Gece kampanyası: ayakkabı ve çantalarda sepette ek %10", badge:"Ek %10", pct:10, type:"indirim", gen:KE, prod:["ayakkabi","canta"], channel:"belirsiz", end:"2026-12-23" },

  /* ===== Desa ===== */
  { brand:"desa", title:"Deri ceket kategorisinde 7.500 TL indirim", badge:"7.500 TL", pct:0, type:"indirim", gen:KE, prod:["ceket"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"desa", title:"Seçili bot, çizme ve ayakkabılarda 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:KE, prod:["bot","ayakkabi"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"desa", title:"Seçili ayakkabı ve çantalarda 1. ürüne %30, 2. ürüne %50", badge:"2.'ye %50", pct:50, type:"indirim", gen:KE, prod:["ayakkabi","canta"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"desa", title:"Seçili deri ceketlerde %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:KE, prod:["ceket"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"desa", title:"American Tourister ve Samsonite seyahat ürünlerinde 2. ürüne %30", badge:"2.'ye %30", pct:30, type:"indirim", gen:KE, prod:["canta"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Penti ===== */
  { brand:"penti", title:"İç giyim, ev giyimi, çorap ve aksesuarda %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:K, prod:["icgiyim","pijama","corap"], channel:"belirsiz", end:"2026-12-13" },
  { brand:"penti", title:"Kaşmir ürünlerde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:K, prod:["triko"], channel:"belirsiz", end:"2026-12-13" },
  { brand:"penti", title:"Çoraplarda 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:ALL, prod:["corap"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"penti", title:"İç giyimde 1 alana 1 bedava", badge:"1 alana 1", pct:50, type:"indirim", gen:K, prod:["icgiyim"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"penti", title:"Pijama takımları 999 TL", badge:"999 TL", pct:0, type:"indirim", gen:K, prod:["pijama"], channel:"belirsiz", end:"2026-12-23" },
  { brand:"penti", title:"Çocuk iç giyim ve aktif giyimde %20 indirim", badge:"%20", pct:20, type:"indirim", gen:C, prod:["icgiyim","spor"], channel:"belirsiz", end:"2026-12-23" },
  { brand:"penti", title:"Yün yeleklerde %25 indirim", badge:"%25", pct:25, type:"indirim", gen:K, prod:["triko"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"penti", title:"2 ürün alana %50 indirim", badge:"2 alana %50", pct:50, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-24" },
  { brand:"penti", title:"Erkek ürünlerinde 1 alana 1 hediye", badge:"1 alana 1", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-23" },
  { brand:"penti", title:"Kadın, erkek ve çocuk ürünlerinde 3 al 2 öde", badge:"3 al 2 öde", pct:33, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Modanisa ===== */
  { brand:"modanisa", title:"Yıl sonu kampanyası: 3.000 TL üzeri alışverişe %30 indirim", badge:"%30", pct:30, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },

  /* ===== Yargıcı ===== */
  { brand:"yargici", title:"Erkek Sonbahar-Kış koleksiyonunda 2 ve üzeri üründe %50 indirim (Premium Essentials ve Homeworks hariç)", badge:"2 alana %50", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-20" },
  { brand:"yargici", title:"Kadın Sonbahar-Kış koleksiyonunda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2027-01-04" },
  { brand:"yargici", title:"Outlet koleksiyonunda %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2027-01-04" },
  { brand:"yargici", title:"Premium Essentials koleksiyonunda %30 indirim", badge:"%30", pct:30, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2027-01-04" },
  { brand:"yargici", title:"Mobil uygulamada ilk alışverişe %10 indirim", badge:"%10", pct:10, type:"kupon", gen:KE, prod:["genel"], channel:"uygulama", end:"2026-12-22" },

  /* ===== OXXO ===== */
  { brand:"oxxo", title:"Alışverişini 5.000 TL'ye tamamla, 500 TL indirim", badge:"500 TL", pct:0, type:"indirim", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"oxxo", title:"E-bülten abonelerine 1.500 TL üzeri alışverişte 150 TL hediye çeki (diğer kampanyalarla birleşmez)", badge:"150 TL", pct:0, type:"kupon", gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Kemal Tanca ===== */
  { brand:"kemaltanca", title:"Yeni sezon ürünlerinde net %75 indirim", badge:"%75", pct:75, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-20" },
  { brand:"kemaltanca", title:"Seçili hasır ayakkabı modellerinde %87 flaş indirim", badge:"%87", pct:87, type:"indirim", gen:KE, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"kemaltanca", title:"Sepette 1. ürüne %40, 2. ürüne %50, 3. ürüne %60 indirim", badge:"3.'ye %60", pct:60, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-20" },
  { brand:"kemaltanca", title:"Seçili Guess kadın botlarında %50 indirim (stokla sınırlı)", badge:"%50", pct:50, type:"indirim", gen:K, prod:["bot"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"kemaltanca", title:"Seçili Gold erkek klasik ayakkabıda %55 indirim", badge:"%55", pct:55, type:"indirim", gen:E, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"kemaltanca", title:"Deri mont kategorisinde %20 indirim", badge:"%20", pct:20, type:"indirim", gen:KE, prod:["mont","ceket"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"kemaltanca", title:"Bir ürün alana ikinci ürün bedava (seçili ürünler)", badge:"1 alana 1", pct:50, type:"indirim", gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },

  /* ===== Converse ===== */
  { brand:"converse", title:"Yeni üyelere ilk alışverişte %10 indirim", badge:"%10", pct:10, type:"kupon", code:"CON10", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"converse", title:"Özel Fiyatlar: seçili ayakkabı, giyim ve aksesuarda %50'ye varan sezon indirimi", badge:"%50'ye varan", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"converse", title:"Sitede sepette %30 indirim", badge:"%30", pct:30, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-26" },
  { brand:"converse", title:"Chuck 70 De Luxe Heel platform botlarda sepette %50 indirim", badge:"%50", pct:50, type:"indirim", gen:K, prod:["bot"], channel:"online", end:"2026-12-22" },
  { brand:"converse", title:"Çocuk koleksiyonunda %40'a varan indirim", badge:"%40'a varan", pct:40, type:"indirim", gen:C, prod:["ayakkabi"], channel:"online", end:"2026-12-26" },

  /* ===== Sportive ===== */
  { brand:"sportive", title:"Uygulamada seçili ürünlerde %15 indirim", badge:"%15", pct:15, type:"kupon", code:"APP15", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-22" },
  { brand:"sportive", title:"Fırsat Çadırı'nda %50'ye varan indirim, ikinci ürüne ek %20 (web sitesi)", badge:"%50 + 2.'ye %20", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-25" },
  { brand:"sportive", title:"%40'a varan indirim kampanyası", badge:"%40'a varan", pct:40, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"sportive", title:"adidas ayakkabı modellerinde %35'e varan indirim", badge:"%35'e varan", pct:35, type:"indirim", gen:ALL, prod:["ayakkabi"], channel:"belirsiz", end:"2026-12-25" },

  /* ===== Nike ===== */
  { brand:"nike", title:"Nike.com/tr Seri Sonu bölümünde ayakkabı, giyim ve ekipmanda %29'a varan indirim", badge:"%29'a varan", pct:29, type:"indirim", gen:ALL, prod:["ayakkabi","spor"], channel:"online", end:"2026-12-22" },

  /* ===== adidas ===== */
  { brand:"adidas", title:"Seçili Samba modellerinde %40 indirim", badge:"%40", pct:40, type:"indirim", gen:ALL, prod:["ayakkabi"], channel:"online", end:"2026-12-18" },
  { brand:"adidas", title:"Sezon sonu: seçili ayakkabı ve giyimde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:ALL, prod:["ayakkabi","spor"], channel:"online", end:"2026-12-22" },
  { brand:"adidas", title:"Ücretsiz üyelikle sitede %10 indirim (alt limit yok)", badge:"%10", pct:10, type:"kupon", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-26" },

  /* ===== Puma ===== */
  { brand:"puma", title:"Kış sezonu ürünlerinde %35'e varan indirim", badge:"%35'e varan", pct:35, type:"indirim", gen:ALL, prod:["spor","ayakkabi","mont"], channel:"belirsiz", end:"2026-12-23" },

  /* ===== Decathlon ===== */
  { brand:"decathlon", title:"İndirimler sayfasında 2.400'ü aşkın üründe %50'ye varan indirim ve seri sonları (mağaza, site ve uygulama)", badge:"%50'ye varan", pct:50, type:"indirim", gen:ALL, prod:["spor","ayakkabi","mont"], channel:"her_ikisi", end:"2026-12-22" },

  /* ===== Atasay ===== */
  { brand:"atasay", title:"İndirimli pırlanta modellerinde %40'a varan indirim", badge:"%40'a varan", pct:40, type:"indirim", gen:KE, prod:["taki"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"atasay", title:"Seçili renkli taşlı pırlanta modellerinde %20 indirim", badge:"%20", pct:20, type:"indirim", gen:KE, prod:["taki"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"atasay", title:"Pırlantalı ürün alana pırlanta gümüş kolye hediye", badge:"Kolye hediye", pct:0, type:"indirim", gen:KE, prod:["taki"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"atasay", title:"Yeni üyelere ilk alışverişte sepette %10 (indirimli ürünler, 22 ayar, alyans, 1 karat üstü tektaş ve erkek ürünleri hariç)", badge:"%10", pct:10, type:"kupon", gen:K, prod:["taki"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Altınbaş ===== */
  { brand:"altinbas", title:"Pırlanta ürünlerinde %40 ve %50 indirim (ürüne göre)", badge:"%50'ye varan", pct:50, type:"indirim", gen:KE, prod:["taki"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"altinbas", title:"Seçili altın ürünlerde %30'a varan indirim (peşin ve tek çekim ödemelerde)", badge:"%30'a varan", pct:30, type:"indirim", gen:KE, prod:["taki"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"altinbas", title:"İnternete özel seçili ürünlerde sepette %15 indirim", badge:"%15", pct:15, type:"indirim", gen:KE, prod:["taki"], channel:"online", end:"2026-12-22" },
  { brand:"altinbas", title:"Yeni üyelere 2.500 TL ve üzeri ilk alışverişte %15 (sadece web sitesi; 22 ayar, gram altın, sarrafiye hariç)", badge:"%15", pct:15, type:"kupon", gen:KE, prod:["taki"], channel:"online", end:"2026-12-31" },
  { brand:"altinbas", title:"Tek seferde 20.000 TL ve üzeri alışverişe gümüş yıldız kolye hediye (stokla sınırlı)", badge:"Kolye hediye", pct:0, type:"indirim", gen:KE, prod:["taki"], channel:"belirsiz", end:"2026-12-31" },

  /* ===== Pandora (resmi site) ===== */
  { brand:"pandora", title:"Pandora Club üyelerine 3 al 2 öde: en ucuz ürün bedava (online ve mağazalarda, sınırlı süre)", badge:"3 al 2 öde", pct:33, type:"indirim", gen:KE, prod:["taki"], channel:"her_ikisi", end:null },

  /* ===== Armine ===== */
  { brand:"armine", title:"Tesettür elbiselerde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["tesettur","elbise"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"armine", title:"Şehrin Ritmi koleksiyonunda sepette %50'ye varan indirim (site ve uygulama)", badge:"%50'ye varan", pct:50, type:"indirim", gen:K, prod:["tesettur"], channel:"online", end:"2026-12-22" },
  { brand:"armine", title:"Premium şallarda %46'ya varan indirim", badge:"%46'ya varan", pct:46, type:"indirim", gen:K, prod:["tesettur","aksesuar"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"armine", title:"Yeni sezonda sepette 5.000 TL'ye 1.000 TL, 10.000 TL'ye 2.500 TL indirim (site ve uygulama)", badge:"2.500 TL'ye varan", pct:0, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"armine", title:"Seçili çantalarda sepette ek %20 indirim", badge:"Ek %20", pct:20, type:"indirim", gen:K, prod:["canta"], channel:"online", end:"2026-12-22" },
  { brand:"armine", title:"Mobil uygulamada ilk alışverişe %5 indirim", badge:"%5", pct:5, type:"kupon", gen:K, prod:["genel"], channel:"uygulama", end:"2026-12-22" },

  /* ===== Aker ===== */
  { brand:"aker", title:"Etiketin Yarısı: seçili ürünlerde %50 indirim, sepette ek %30", badge:"%50 + %30", pct:50, type:"indirim", gen:K, prod:["tesettur"], channel:"online", end:"2026-12-22" },
  { brand:"aker", title:"Eşarp ve şallarda %40 indirim", badge:"%40", pct:40, type:"indirim", gen:K, prod:["tesettur","aksesuar"], channel:"online", end:"2026-12-22" },
  { brand:"aker", title:"%70 indirimli ürünlerde sepette ek %30 indirim", badge:"%70 + %30", pct:70, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"aker", title:"Giyimde 2. ve üzeri ürüne %25 indirim", badge:"2.'ye %25", pct:25, type:"indirim", gen:K, prod:["tesettur"], channel:"online", end:"2026-12-22" },
  { brand:"aker", title:"7.500 TL'ye 1.000 TL, 10.000 TL'ye 2.000 TL indirim", badge:"2.000 TL'ye varan", pct:0, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },

  /* ===== Suwen ===== */
  { brand:"suwen", title:"Yeni üyelere 2.500 TL ve üzeri ilk siparişe 200 TL indirim", badge:"200 TL", pct:0, type:"kupon", code:"SWNILK", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"suwen", title:"Ev giyiminde net %70 indirim", badge:"%70", pct:70, type:"indirim", gen:K, prod:["pijama"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"suwen", title:"Sütyenlerde %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:K, prod:["icgiyim"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"suwen", title:"Outlet'te %61–80 indirim", badge:"%80'e varan", pct:80, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"suwen", title:"3'lü ve 5'li paket külotlarda %45 indirim", badge:"%45", pct:45, type:"indirim", gen:K, prod:["icgiyim"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"suwen", title:"Çoraplarda 3 al 2 öde", badge:"3 al 2 öde", pct:33, type:"indirim", gen:K, prod:["corap"], channel:"belirsiz", end:"2026-12-22" },

  /* ===== Intersport ===== */
  { brand:"intersport", title:"Uygulamada seçili indirimsiz ürünlerde %15 indirim", badge:"%15", pct:15, type:"kupon", code:"APP15", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-22" },
  { brand:"intersport", title:"Uygulamada 1.500 TL ve üzeri alışverişe 250 TL indirim (seçili son kalan ürünler)", badge:"250 TL", pct:0, type:"kupon", code:"APP250", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-26" },
  { brand:"intersport", title:"Seçili spor ürünlerinde 2. ürüne %50 indirim", badge:"2.'ye %50", pct:50, type:"indirim", gen:ALL, prod:["spor","ayakkabi"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"intersport", title:"Yıl sonu kampanyası: seçili ürünlerde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-27" },
  { brand:"intersport", title:"İndirimli ürünlerde sepette %50'ye varan indirim (6.500'ü aşkın ürün)", badge:"%50'ye varan", pct:50, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },

  /* ===== Superstep ===== */
  { brand:"superstep", title:"Uygulamada seçili ürünlerde %15 indirim", badge:"%15", pct:15, type:"kupon", code:"APP15", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-31" },
  { brand:"superstep", title:"Kadın giyimde %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:K, prod:["genel"], channel:"online", end:"2026-12-21" },
  { brand:"superstep", title:"Erkek giyimde %50'ye varan indirim", badge:"%50'ye varan", pct:50, type:"indirim", gen:E, prod:["genel"], channel:"online", end:"2026-12-21" },
  { brand:"superstep", title:"Erkek ayakkabıda %35'e varan indirim", badge:"%35'e varan", pct:35, type:"indirim", gen:E, prod:["ayakkabi"], channel:"online", end:"2026-12-21" },
  { brand:"superstep", title:"Kadın ayakkabıda %30'a varan indirim", badge:"%30'a varan", pct:30, type:"indirim", gen:K, prod:["ayakkabi"], channel:"online", end:"2026-12-21" },
  { brand:"superstep", title:"Seçili Converse ürünlerinde %40'a varan indirim", badge:"%40'a varan", pct:40, type:"indirim", gen:ALL, prod:["ayakkabi"], channel:"online", end:"2026-12-23" },

  /* ===== Rossmann ===== */
  { brand:"rossmann", title:"Rossmann Card ile cilt bakım ürünlerinde %80'e varan indirim", badge:"%80'e varan", pct:80, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"rossmann", title:"Rossmann Card ile parfüm ve deodorantta %70'e varan indirim", badge:"%70'e varan", pct:70, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"rossmann", title:"Rossmann Card ile saç bakım ürünlerinde %76'ya varan indirim", badge:"%76'ya varan", pct:76, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-21" },
  { brand:"rossmann", title:"Rossmann Card ile erkek bakım ürünlerinde %69'a varan indirim", badge:"%69'a varan", pct:69, type:"indirim", gen:E, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-21" },

  /* ===== Gratis ===== */
  { brand:"gratis", title:"Deodorant ürünlerinde %80 indirim", badge:"%80", pct:80, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"gratis", title:"Flormar makyaj ürünlerinde %60 indirim", badge:"%60", pct:60, type:"indirim", gen:K, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"gratis", title:"Golden Rose makyaj ürünlerinde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:K, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"gratis", title:"Kore kozmetik ürünlerinde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"gratis", title:"Yüz ve vücut bakım kremlerinde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"gratis", title:"Tüm duş jellerinde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:KE, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"gratis", title:"L'Oréal ürünlerinde 1.000 TL ve üzerine 250 TL indirim (online)", badge:"250 TL", pct:0, type:"indirim", gen:K, prod:["kozmetik"], channel:"online", end:"2026-12-26" },

  /* ===== Flormar ===== */
  { brand:"flormar", title:"699 TL üzeri online makyaj alışverişinde %60 indirim (oje ve yüz ürünleri hariç)", badge:"%60", pct:60, type:"indirim", gen:K, prod:["kozmetik"], channel:"online", end:"2026-12-16" },
  { brand:"flormar", title:"Vegan etiketli ürünlerde %50 indirim", badge:"%50", pct:50, type:"indirim", gen:K, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"flormar", title:"999 TL ve üzeri alışverişte %30 indirim", badge:"%30", pct:30, type:"indirim", gen:K, prod:["kozmetik"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"flormar", title:"Flormar mağazalarında 1 alana 1 hediye (online geçerli değil)", badge:"1 alana 1", pct:50, type:"indirim", gen:K, prod:["kozmetik"], channel:"magaza", end:"2026-12-26" },

  /* ===================== KİŞİYE ÖZEL (Sana özel sekmesi) ===================== */
  /* --- Bonus (Garanti BBVA) --- */
  { brand:"avva", title:"Garanti BBVA kartlarıyla 10.000 TL harcamaya 800 TL bonus (önce BonusFlaş'tan katılım)", badge:"800 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"defacto", title:"Yeni Garanti BBVA müşterilerine 750 TL indirim kodu", badge:"750 TL", pct:0, type:"kart", perk:["bonus"], code:"DFCT2026", gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"defacto", title:"GarantiPay ile sitede 3.000 TL harcamaya 500 TL bonus", badge:"500 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-25" },
  { brand:"defacto", title:"Bonus Çarşı üzerinden 2.500 TL harcamaya 500 TL bonus", badge:"500 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"lacoste", title:"GarantiPay ile 10.000 TL ve üzeri alışverişe 1.200 TL bonus", badge:"1.200 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:KE, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"nautica", title:"GarantiPay ile ödemelerde 500 TL'ye varan bonus", badge:"500 TL'ye varan bonus", pct:0, type:"kart", perk:["bonus"], gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-26" },
  { brand:"derimod", title:"Garanti BBVA kartlarıyla 7.500 TL'ye 750 TL bonus (BonusFlaş'tan katılım)", badge:"750 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"kip", title:"Bonus kartla 6.500 TL ve üzeri alışverişe 650 TL KİP Bonus", badge:"650 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-25" },
  { brand:"yargici", title:"BonusFlaş'a özel 15.000 TL ve üzeri alışverişe 1.000 TL Yargıcı Bonus", badge:"1.000 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:KE, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"nike", title:"Seçili Nike mağazalarında Bonus kartlara peşin fiyatına 4 taksit (Ticari, Altın Bonus, Bonus Genç, Flexi ve Paracard hariç)", badge:"4 taksit", pct:0, type:"taksit", perk:["bonus"], gen:ALL, prod:["genel"], channel:"magaza", end:"2026-12-31" },
  { brand:"altinbas", title:"World, Bonus ve Paraf kartlarla online alışverişte 3 taksit", badge:"3 taksit", pct:0, type:"taksit", perk:["world","bonus"], gen:KE, prod:["genel"], channel:"online", end:"2026-12-22" },
  /* --- World (Yapı Kredi) --- */
  { brand:"twist", title:"Yapı Kredi World ile 4.500 TL ve üzeri alışverişe 750 TL Twist World Puan", badge:"750 TL puan", pct:0, type:"kart", perk:["world"], gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  { brand:"mango", title:"Yapı Kredi World kartlara peşin fiyatına 6 taksit (sadece Mango mağazaları)", badge:"6 taksit", pct:0, type:"taksit", perk:["world"], gen:KE, prod:["genel"], channel:"magaza", end:"2026-12-31" },
  { brand:"adidas", title:"World kartlara seçili adidas mağazalarında peşin fiyatına 6 taksit (online hariç)", badge:"6 taksit", pct:0, type:"taksit", perk:["world"], gen:ALL, prod:["genel"], channel:"magaza", end:"2026-12-31" },
  /* --- Axess (Akbank) --- */
  { brand:"koton", title:"Axess kartlara 6 aya varan taksit", badge:"6 taksit", pct:0, type:"taksit", perk:["axess"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  { brand:"mavi", title:"Axess kartlara 6 taksit", badge:"6 taksit", pct:0, type:"taksit", perk:["axess"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2027-02-28" },
  { brand:"ayakkabidunyasi", title:"Axess'e özel 6 aya varan taksit", badge:"6 taksit", pct:0, type:"taksit", perk:["axess"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  /* --- Maximum (İş Bankası) --- */
  { brand:"mavi", title:"Mavi mağazalarındaki alışverişlerde 500 TL'ye varan MaxiPuan", badge:"500 TL'ye varan puan", pct:0, type:"kart", perk:["maximum"], gen:ALL, prod:["genel"], channel:"magaza", end:"2026-12-26" },
  { brand:"mavi", title:"Maximum kartlara peşin fiyatına 6 taksit", badge:"6 taksit", pct:0, type:"taksit", perk:["maximum"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2027-02-28" },
  { brand:"uspolo", title:"Seçili kadın elbiselerinde sepette %65'e varan indirim", badge:"%65'e varan", pct:65, type:"indirim", gen:K, prod:["elbise"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"uspolo", title:"Seçili erkek montlarında %65'e varan indirim", badge:"%65'e varan", pct:65, type:"indirim", gen:E, prod:["mont"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"uspolo", title:"Seçili çocuk sweatshirtlerinde %63'e varan indirim", badge:"%63'e varan", pct:63, type:"indirim", gen:C, prod:["sweat"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"uspolo", title:"GIFT an ICON ürünlerinde %60'a varan indirim", badge:"%60'a varan", pct:60, type:"indirim", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-27" },
  { brand:"uspolo", title:"2.500 TL ve üzeri alışverişe 225 TL indirim", badge:"225 TL", pct:0, type:"kupon", code:"IND225TL", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"uspolo", title:"Yeni üyeye ilk alışverişte 2.000 TL üzeri 200 TL indirim (iletişim izni gerekir)", badge:"200 TL", pct:0, type:"kupon", code:"US1890", gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"uspolo", title:"Mobil uygulamada 2.000 TL ve üzeri alışverişe 100 TL indirim", badge:"100 TL", pct:0, type:"kupon", code:"APP100", gen:ALL, prod:["genel"], channel:"uygulama", end:"2026-12-30" },
  { brand:"uspolo", title:"Zubizu üyelerine 3.000 TL ve üzeri alışverişte 300 TL indirim (tüm indirimlerden sonra)", badge:"300 TL", pct:0, type:"kart", perk:["zubizu"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  { brand:"uspolo", title:"BonusFlaş ile 7.000 TL ve üzeri alışverişe 600 TL bonus", badge:"600 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  { brand:"sportive", title:"Maximum kartlara vade farksız 6 taksit", badge:"6 taksit", pct:0, type:"taksit", perk:["maximum"], gen:ALL, prod:["genel"], channel:"belirsiz", end:"2027-02-28" },
  { brand:"decathlon", title:"Maximum, Maximiles ve Privia kartlara 6 taksit (mağaza, site ve uygulama)", badge:"6 taksit", pct:0, type:"taksit", perk:["maximum"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  /* --- QNB --- */
  { brand:"koton", title:"QNB kredi kartıyla peşin fiyatına 6 taksit", badge:"6 taksit", pct:0, type:"taksit", perk:["qnb"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  /* --- Turkcell (Turkcell sitesinde bitiş tarihi yazmıyor) --- */
  { brand:"mavi", title:"Turkcell'lilere özel %20 indirim", badge:"%20", pct:20, type:"kart", perk:["turkcell"], gen:ALL, prod:["genel"], channel:"her_ikisi", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  { brand:"defacto", title:"Turkcell'lilere özel tüm indirimlere ek 500 TL indirim", badge:"Ek 500 TL", pct:0, type:"kart", perk:["turkcell"], gen:ALL, prod:["genel"], channel:"online", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  { brand:"dsdamat", title:"Turkcell'lilere özel D'S Damat mağazalarında %10 indirim", badge:"%10", pct:10, type:"kart", perk:["turkcell"], gen:E, prod:["genel"], channel:"magaza", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  { brand:"dsdamat", title:"Turkcell'lilere özel Ceremony takım elbiselerde %40 indirim", badge:"%40", pct:40, type:"kart", perk:["turkcell"], gen:E, prod:["takim"], channel:"magaza", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  { brand:"flo", title:"Turkcell'lilere özel %15 indirim", badge:"%15", pct:15, type:"kart", perk:["turkcell"], gen:ALL, prod:["genel"], channel:"belirsiz", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  { brand:"intersport", title:"Turkcell'lilere özel 400 TL indirim", badge:"400 TL", pct:0, type:"kart", perk:["turkcell"], gen:ALL, prod:["spor","ayakkabi"], channel:"belirsiz", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  { brand:"superstep", title:"Turkcell'lilere özel 300 TL indirim", badge:"300 TL", pct:0, type:"kart", perk:["turkcell"], gen:ALL, prod:["ayakkabi"], channel:"belirsiz", end:null, src:TURKCELL_SRC, checked:"2026-12-12" },
  /* --- Türk Telekom --- */
  { brand:"lcw", title:"LCW Outlet mağazalarında Türk Telekom abonelerine her 1.500 TL'ye 300 TL indirim", badge:"300 TL", pct:0, type:"kart", perk:["turktelekom"], gen:ALL, prod:["genel"], channel:"magaza", end:"2026-12-31" },
  { brand:"avva", title:"TKPAY ile 5.000 TL ve üzeri alışverişe 500 TL iade (ilk 1.000 kullanım)", badge:"500 TL iade", pct:0, type:"kart", perk:["turktelekom"], gen:E, prod:["genel"], channel:"belirsiz", end:"2026-12-31" },
  /* --- Vodafone --- */
  { brand:"hm", title:"Vodafone FreeZone üyelerine seçili ürünlerde 1.700 TL ve üzeri alışverişte 350 TL indirim", badge:"350 TL", pct:0, type:"kart", perk:["vodafone"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },
  /* --- Hopi --- */
  { brand:"boyner", title:"Hopi ile ödemede 3.000 TL ve üzeri tek faturaya %15 (online ve Boyner Now)", badge:"%15", pct:15, type:"kart", perk:["hopi"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"pierre", title:"Hopi Tıkla Kazan ile %4 Paracık", badge:"%4 Paracık", pct:0, type:"kart", perk:["hopi"], gen:KE, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"hm", title:"Hopi Tıkla Kazan ile web alışverişlerinde %3 Paracık (alt limit yok)", badge:"%3 Paracık", pct:0, type:"kart", perk:["hopi"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"ipekyol", title:"Hopi Tıkla Kazan ile %3 Paracık (İpekyol uygulaması hariç)", badge:"%3 Paracık", pct:0, type:"kart", perk:["hopi"], gen:K, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"mavi", title:"Hopi Tıkla Kazan ile tüm indirimlere ek %2,5 Paracık", badge:"%2,5 Paracık", pct:0, type:"kart", perk:["hopi"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"hotic", title:"Hopi Tıkla Kazan ile %2,5 Paracık (Hotiç uygulaması hariç)", badge:"%2,5 Paracık", pct:0, type:"kart", perk:["hopi"], gen:KE, prod:["genel"], channel:"online", end:"2026-12-31" },
  { brand:"mango", title:"Hopi Tıkla Kazan ile 100 TL ve üzeri alışverişte %2 Paracık", badge:"%2 Paracık", pct:0, type:"kart", perk:["hopi"], gen:KE, prod:["genel"], channel:"online", end:"2026-12-31" },
  /* --- Zubizu --- */
  { brand:"pierre", title:"Zubizu üyelerine 5.000 TL ve üzerinde 500 TL indirim", badge:"500 TL", pct:0, type:"kart", perk:["zubizu"], gen:KE, prod:["genel"], channel:"her_ikisi", end:"2026-12-31" },
  { brand:"converse", title:"BonusFlaş'a özel 500 TL bonus (koşullar BonusFlaş'ta)", badge:"500 TL bonus", pct:0, type:"kart", perk:["bonus"], gen:ALL, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"oxxo", title:"Bonus, World, Maximum ve Axess kartlara vade farksız 2 taksit", badge:"2 taksit", pct:0, type:"taksit", perk:["bonus","world","maximum","axess"], gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  /* --- Öğrenci / öğretmen --- */
  { brand:"converse", title:"Öğrencilere tüm ürünlerde %15 indirim (koşullar destek sayfasında)", badge:"%15", pct:15, type:"kart", perk:["ogrenci"], gen:ALL, prod:["genel"], channel:"online", end:"2026-12-22" },
  { brand:"twist", title:"Twist 101: 30 yaş altı, edu.tr e-postalı üniversite öğrencilerine ilk etiket fiyatından net %20 (WhatsApp kulübüne katılarak)", badge:"%20", pct:20, type:"kart", perk:["ogrenci"], gen:K, prod:["genel"], channel:"belirsiz", end:"2026-12-22" },
  { brand:"altinyildiz", title:"Öğretmen kartıyla 4.000 TL ve üzeri alışverişe mağazada ek %10 (ayda bir kez)", badge:"Ek %10", pct:10, type:"kart", perk:["ogretmen"], gen:E, prod:["genel"], channel:"magaza", end:"2026-12-31" },

  /* ===== Yaklaşan sezon indirimleri (haber: Yeni İzmir, 7 Aralık 2026) ===== */
  { brand:"mango",   title:"Kış sezon sonu indirimi — online 16 Aralık, mağazalarda 17 Aralık", badge:"%30–70", pct:70, type:"sezon", gen:KE, prod:["genel"], channel:"her_ikisi", start:"2026-12-16", end:null },
  { brand:"hm",      title:"Kış sezon sonu indirimi — online 20 Aralık, mağazalarda 21 Aralık", badge:"%30–70", pct:70, type:"sezon", gen:ALL, prod:["genel"], channel:"her_ikisi", start:"2026-12-20", end:null },
  { brand:"zara",    title:"Kış indirimi — online 4 Ocak, mağazalarda 5 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:ALL, prod:["genel"], channel:"her_ikisi", start:"2027-01-04", end:null },
  { brand:"pullbear",title:"Kış indirimi — online 4 Ocak, mağazalarda 5 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:KE, prod:["genel"], channel:"her_ikisi", start:"2027-01-04", end:null },
  { brand:"bershka", title:"Kış indirimi — online 4 Ocak, mağazalarda 5 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:KE, prod:["genel"], channel:"her_ikisi", start:"2027-01-04", end:null },
  { brand:"stradivarius", title:"Kış indirimi — online 4 Ocak, mağazalarda 5 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:K, prod:["genel"], channel:"her_ikisi", start:"2027-01-04", end:null },
  { brand:"massimo", title:"Kış indirimi — online 4 Ocak, mağazalarda 5 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:KE, prod:["genel"], channel:"her_ikisi", start:"2027-01-04", end:null },
  { brand:"oysho",   title:"Kış indirimi — online 4 Ocak, mağazalarda 5 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:K, prod:["genel"], channel:"her_ikisi", start:"2027-01-04", end:null },
  { brand:"vs",      title:"Kış indirimi — online 7 Ocak, mağazalarda 8 Ocak", badge:"%30–70", pct:70, type:"sezon", gen:K, prod:["genel"], channel:"her_ikisi", start:"2027-01-07", end:null }
];

/* ===================== HAFTANIN AKILLI ALIŞVERİŞLERİ =====================
   Kural: Sadece kaynakta birlikte geçerli olduğu AÇIKÇA yazan kampanyalar birleştirilir
   ("ek indirim", "tüm indirimlere ek", "indirimli/promosyonlu ürünlerde ek", tek kampanyada "%X + Y TL").
   steps[].b + steps[].t → CAMPAIGNS içindeki marka + başlık (birebir). Biri biterse taktik otomatik gizlenir.
   calc: base etiket fiyatı → pct sırayla uygulanır → tl.off, sepet tl.min ve üzerindeyse düşülür;
         back: fiyattan düşmeyen geri kazanım (Paracık vb.), ayrı satırda gösterilir.
   perk: varsa taktik sadece o kartı/üyeliği seçen kullanıcıya gösterilir (Sana özel seçimleri). */
window.TACTICS = [
  { id:"altinyildiz-festival", brand:"altinyildiz", gen:["erkek"],
    title:"Festival indirimi + yeni yıl sepet fırsatı", short:"%60'a varan, üstüne sepette ek %50'ye varan",
    steps:[ { b:"altinyildiz", t:"Festival indirimi: %60'a varan indirim", do:"Festival indirimindeki ürünleri seç." },
            { b:"altinyildiz", t:"Yeni yıl sepet fırsatı: %50'ye varan ek indirim", do:"Ek indirim sepette kendiliğinden düşer, kod gerekmez." } ],
    calc:{ base:1000, pct:[60,50] },
    why:"Yeni yıl sepet fırsatı kaynakta “ek indirim” olarak geçiyor; indirimli fiyatın üzerine uygulanıyor.",
    warn:"İki oran da “varan” olduğu için hesap en iyi durumdur; ek indirim oranı ürüne göre değişir." },
  { id:"aker-ozel-fiyat", brand:"aker", gen:["kadin"],
    title:"Özel Fiyatlar: %70 indirimli ürüne sepette ek %30", short:"%70 indirimli ürün, sepette ek %30",
    steps:[ { b:"aker", t:"%70 indirimli ürünlerde sepette ek %30 indirim", do:"“Özel Fiyatlar” bölümündeki %70 indirimli ürünleri sepete ekle; ek %30 sepette düşer." } ],
    calc:{ base:1000, pct:[70,30] },
    why:"Tek kampanya: %70 indirimli ürünlere sepette ek %30 uygulanıyor.",
    warn:"Yalnızca %70 indirim etiketli ürünlerde geçerli; stok sınırlı olabilir." },
  { id:"boyner-ek200", brand:"boyner", gen:["kadin","erkek","cocuk"],
    title:"Yılın olayı indirimi + BOYNERDEN200", short:"%75'e varan, üstüne kodla ek 200 TL",
    steps:[ { b:"boyner", t:"Yılın olayı indirimi: sepette %75'e varan indirim", do:"İndirimdeki ürünleri seç; ürün sayfasında satıcının “Boyner” olduğunu kontrol et." },
            { b:"boyner", t:"Boyner satıcılı ürünlerde tüm indirimlere ek 200 TL indirim", do:"Sepette BOYNERDEN200 kodunu gir." } ],
    calc:{ base:4000, pct:[75], tl:{ off:200, min:0 } },
    why:"BOYNERDEN200 kaynakta “tüm indirimlere ek” olarak geçiyor.",
    warn:"Ek 200 TL yalnızca satıcısı Boyner olan ürünlerde geçerli; pazaryeri satıcılarının ürünleri hariç." },
  { id:"mango-extra10", brand:"mango", gen:["kadin"],
    title:"İndirim bölümü + EXTRA10", short:"%70'e varan, üstüne kodla ek %10",
    steps:[ { b:"mango", t:"Kadın indirim bölümünde %70'e varan indirim (elbise, pantolon, üst giyim, ayakkabı, çanta)", do:"Kadın indirim bölümünden ürünlerini seç." },
            { b:"mango", t:"Promosyonlu ürünlerde ek %10 indirim", do:"Sepette EXTRA10 kodunu gir." } ],
    calc:{ base:1000, pct:[70,10] },
    why:"EXTRA10 kodu kaynakta promosyonlu (indirimli) ürünlerde “ek %10” olarak geçiyor; indirimli fiyatın üzerine uygulanıyor.",
    warn:"Kod sepette düşmezse o ürün kampanya kapsamında değildir." },
  { id:"boyner-defacto300", brand:"boyner", gen:["kadin","erkek","cocuk"],
    title:"Boyner'de DeFacto: %70'e varan + 300 TL kupon", short:"%70'e varan, 900 TL üstüne kodla 300 TL",
    steps:[ { b:"boyner", t:"DeFacto ürünlerinde %70'e varan indirim + 900 TL ve üzeri sepete 300 TL kupon", do:"Boyner'deki DeFacto ürünlerinden en az 900 TL'lik sepet yap, sepette DEFACTO300 kodunu gir." } ],
    calc:{ base:3000, pct:[70], tl:{ off:300, min:900 } },
    why:"Tek kampanya: indirim ve 300 TL kupon birlikte sunuluyor.",
    warn:"900 TL alt limit indirimli sepet tutarına göredir." },
  { id:"pierre-50-1000", brand:"pierre", gen:["kadin","erkek"],
    title:"Net %50 + 7.500 TL'ye 1.000 TL", short:"Seçili ürünlerde net %50, 7.500 TL üstüne 1.000 TL",
    steps:[ { b:"pierre", t:"Seçili ürünlerde net %50 + 7.500 TL ve üzerine 1.000 TL indirim", do:"Net %50 indirimli ürünlerle sepeti 7.500 TL'nin üzerine çıkar; 1.000 TL sepette düşer." } ],
    calc:{ base:15000, pct:[50], tl:{ off:1000, min:7500 } },
    why:"Tek kampanya: net %50 ve 7.500 TL üstüne 1.000 TL birlikte sunuluyor.",
    warn:"1.000 TL için indirimli sepet 7.500 TL ve üzeri olmalı." },
  { id:"defacto-turkcell", brand:"defacto", gen:["kadin","erkek","cocuk"], perk:["turkcell"],
    title:"İndirimli ürünler + Turkcell'e özel ek 500 TL", short:"Sitedeki indirimli fiyatın üstüne Turkcell'le ek 500 TL",
    steps:[ { b:"defacto", t:"Turkcell'lilere özel tüm indirimlere ek 500 TL indirim", do:"Turkcell uygulamasındaki Marka Kampanyaları'ndan DeFacto avantajını al, defacto.com.tr'de indirimli ürünlerle sepet yap ve ödemede uygula." } ],
    calc:{ base:2000, pct:[], tl:{ off:500, min:0 }, baseLabel:"İndirimli sepet tutarı (örnek)" },
    why:"Turkcell'in sayfasında bu avantaj “tüm indirimlere ek” olarak geçiyor; sitedeki indirimli fiyatların üzerine uygulanıyor.",
    warn:"Alt limit ve son kullanma tarihi Turkcell uygulamasında yazar; Turkcell sayfasında bitiş tarihi açıklanmamış. Başka bir kupon koduyla birlikte kullanılamayabilir." },
  { id:"mavi-hopi", brand:"mavi", gen:["kadin","erkek","cocuk"], perk:["hopi"],
    title:"E-bülten %10 + Hopi'den %2,5 Paracık", short:"Bültene kaydol %10, Hopi'den ayrıca %2,5 Paracık geri",
    steps:[ { b:"mavi", t:"E-bülten kaydına sonraki siparişte %10 indirim", do:"mavi.com'da e-bültene kaydol; %10 indirim sonraki siparişinde geçerli." },
            { b:"mavi", t:"Hopi Tıkla Kazan ile tüm indirimlere ek %2,5 Paracık", do:"Siparişi Hopi uygulamasındaki “Tıkla Kazan” ile mavi.com'a girerek ver." } ],
    calc:{ base:1000, pct:[10], back:{ pct:2.5, label:"Hopi Paracık (geri kazanım)" } },
    why:"Hopi Paracık kaynakta “tüm indirimlere ek” olarak geçiyor.",
    warn:"Tutarın tamamını indirim kodu ya da hediye çekiyle ödersen Paracık verilmez." }
];
