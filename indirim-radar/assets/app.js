/* İndirim Radarı — mobil uygulama
   Ekranlar: Karşılama (2 adım) · Keşfet · Kategoriler · Kategori · Mağazalar · Mağaza ·
             Sana özel · Favoriler · Arama · Tüm kampanyalar · Kampanya detayı · Profil */
(function () {
  "use strict";

  /* ================= Veri ================= */
  const BRANDS = window.BRANDS || {};
  const RAW = window.CAMPAIGNS || [];
  const PRODUCTS = window.PRODUCTS || [];
  const PMAP = Object.fromEntries(PRODUCTS.map(p => [p.k, p]));
  const PERK_GROUPS = window.PERK_GROUPS || [];
  const PERKS = Object.fromEntries(PERK_GROUPS.flatMap(g => g.items.map(i => [i.k, i])));
  const DAY = 86400000;
  const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const MON_S = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
  const WD = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
  const GENDERS = [["all","Hepsi","👨‍👩‍👧"],["kadin","Kadın","👩"],["erkek","Erkek","👨"],["cocuk","Çocuk","🧒"]];
  const GENDER_LABEL = { all:"Herkes", kadin:"Kadın", erkek:"Erkek", cocuk:"Çocuk" };
  const CH = { online:"Online", magaza:"Mağazada", her_ikisi:"Online ve mağazada", uygulama:"Sadece uygulamada", belirsiz:"Belirtilmemiş" };
  const TYPE = { indirim:"İndirim", kupon:"Kupon kodu", kart:"Kart / üyelik avantajı", taksit:"Taksit (indirim değil)", sezon:"Sezon indirimi" };
  const MONO = { lcw:"LCW", hm:"H&M", colins:"C's", vs:"VS", pullbear:"P&B", altinyildiz:"AY", pierre:"PC", ipekyol:"İY", massimo:"MD", damattween:"DT", ayakkabidunyasi:"AD", milla:"TM", ltb:"LTB", gap:"GAP", flo:"FLO", kip:"KİP", dsdamat:"DS" };
  const HOME_TILES = ["mont","ayakkabi","bot","gomlek","triko","pantolon","elbise"];
  const POPULAR = ["Mont","Bot","Gömlek","Kazak","Jean","Ayakkabı","LC Waikiki","Koton","%50"];
  const KIND_PRODS = {
    coklu: null,
    giyim: PRODUCTS.map(p => p.k).filter(k => k !== "tesettur" && k !== "parfum"),
    ayakkabi: ["ayakkabi","bot","canta","aksesuar"],
    icgiyim: ["icgiyim","corap","pijama","spor"],
    tesettur: ["tesettur","elbise","bluz","pantolon","mont","triko"]
  };
  const SYN = {
    mont:"mont kaban parka dış giyim kışlık", triko:"triko kazak hırka kaşmir yün yelek", ayakkabi:"ayakkabı sneaker spor ayakkabı topuklu",
    bot:"bot çizme", icgiyim:"iç giyim sütyen külot boxer", tisort:"tişört t-shirt tshirt polo atlet", sweat:"sweatshirt sweat hoodie",
    pijama:"pijama ev giyim", spor:"spor eşofman", gomlek:"gömlek", canta:"çanta valiz", ceket:"ceket blazer deri ceket",
    takim:"takım elbise smokin damatlık", elbise:"elbise etek abiye", bluz:"bluz", pantolon:"pantolon jean kot denim", corap:"çorap", aksesuar:"aksesuar kemer gözlük kravat", parfum:"parfüm", tesettur:"tesettür modest"
  };

  /* ================= Kalıcı tercihler (sadece bu cihazda) ================= */
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let favs = new Set(load("ir-fav", []));          // favori mağazalar
  let saved = new Set(load("ir-saved", []));       // kaydedilen kampanyalar
  let gender = load("ir-gender", "all");
  let userPerks = new Set(load("ir-perks", []));
  let onboarded = load("ir-onb", false);
  let recent = load("ir-recent", []);
  let tmpPerks = null;
  let welcomeStep = 1;   // karşılama adımları aynı adreste; geri tuşu tanıtıma dönmesin

  /* ================= Tarih ================= */
  const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const dDiff = (a, b) => Math.round((b - a) / DAY);
  const fDay = d => d.getDate() + " " + MONTHS[d.getMonth()];
  const fLong = d => d.getDate() + " " + MONTHS[d.getMonth()] + " " + WD[d.getDay()];

  function statusOf(c, now, t0) {
    if (c.start) { const s = parseDay(c.start); if (s > t0) return { kind: "soon", startIn: dDiff(t0, s), startDate: s }; }
    if (!c.end) return { kind: "open" };
    const e = parseDay(c.end), eod = new Date(e.getFullYear(), e.getMonth(), e.getDate(), 23, 59, 59);
    if (eod < now) return { kind: "expired" };
    return { kind: "active", daysLeft: dDiff(t0, e), endDate: e, msLeft: eod - now };
  }
  function keyOf(c) {
    let h = 0; const s = c.brand + "|" + c.title;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return c.brand + "-" + (h >>> 0).toString(36);
  }

  let ALL = [], ITEMS = [], BYKEY = {}, CTX = {};
  function refresh() {
    const now = new Date(), t0 = today0();
    CTX = { now, t0 };
    ALL = RAW.map(c => ({ ...c, key: keyOf(c), b: BRANDS[c.brand] || { name: c.brand, color: "#444", kind: "giyim" }, st: statusOf(c, now, t0) }));
    BYKEY = Object.fromEntries(ALL.map(c => [c.key, c]));
    ITEMS = ALL.filter(c => c.st.kind !== "expired");
  }

  /* ================= Yardımcılar ================= */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
  const norm = s => String(s).toLocaleLowerCase("tr-TR");
  const mono = k => MONO[k] || (() => { const n = (BRANDS[k] || {}).name || k; const p = n.split(/\s+/); return (p.length > 1 ? p[0][0] + p[1][0] : n.slice(0, 2)).toLocaleUpperCase("tr-TR"); })();
  const genOK = c => gender === "all" || (c.gen || []).includes(gender);
  const perkOK = c => !c.perk || c.perk.some(p => userPerks.has(p));
  const vis = c => genOK(c) && perkOK(c);                 // genel listelerde görünür mü
  const isLive = c => c.st.kind === "active" || c.st.kind === "open";
  const rank = c => c.st.kind === "active" ? c.st.msLeft : c.st.kind === "open" ? 9e12 : 1e13 + c.st.startIn * DAY;
  const byEnd = (a, b) => rank(a) - rank(b);
  const byPct = (a, b) => (b.pct - a.pct) || byEnd(a, b);
  const brandsOf = l => [...new Set(l.map(c => c.brand))];
  const liveFor = k => ITEMS.filter(c => c.brand === k && isLive(c) && vis(c));
  const specificFor = p => ITEMS.filter(c => isLive(c) && vis(c) && (c.prod || []).includes(p));
  function generalFor(p) {
    return ITEMS.filter(c => {
      if (!isLive(c) || !vis(c)) return false;
      const pr = c.prod || [];
      if (!pr.includes("genel") || pr.includes(p)) return false;
      const allowed = KIND_PRODS[c.b.kind];
      return allowed == null || allowed.includes(p);
    });
  }
  const inTime = (c, t) => t === "today" ? c.st.kind === "active" && c.st.daysLeft === 0
    : t === "week" ? c.st.kind === "active" && c.st.daysLeft <= 7
    : t === "soon" ? c.st.kind === "soon"
    : true;

  /* ================= İkonlar ================= */
  const I = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>'
  };

  /* ================= Bileşenler ================= */
  function appbarRoot(title, extra) {
    return '<header class="appbar"><div class="appbar-in">' +
      (title ? "<h1>" + esc(title) + "</h1>" : '<a class="brandmark" href="#/" aria-label="İndirim Radarı ana sayfa"><span class="bm">%</span><b>İndirim<span>Radarı</span></b></a>') +
      (extra || "") +
      '<a class="icon-btn" href="#/profil" aria-label="Profilim">' + I.user + "</a></div>" +
      '<div class="appbar-sub"><a class="search-pill" href="#/ara">' + I.search + "<span>Mont, bot, mağaza ara…</span></a></div></header>";
  }
  function appbarBack(title, parent, actions) {
    return '<header class="appbar"><div class="appbar-in">' +
      '<button class="icon-btn" data-back="' + esc(parent || "#/") + '" aria-label="Geri">' + I.back + "</button>" +
      "<h1>" + esc(title) + "</h1>" + (actions || "") + "</div></header>";
  }
  function secHead(title, sub, link, linkText) {
    return '<div class="sec-head"><div><h2>' + title + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" +
      (link ? '<a class="sec-link" href="' + link + '">' + (linkText || "Tümü") + "</a>" : "") + "</div>";
  }
  function whenText(c) {
    const s = c.st;
    if (s.kind === "soon") return { t: (s.startIn === 1 ? "Yarın başlıyor" : s.startIn + " gün sonra başlıyor") + " · " + fDay(s.startDate), cls: "start" };
    if (s.kind === "open") return { t: "Bitiş tarihi açıklanmamış", cls: "" };
    if (s.daysLeft === 0) { const h = Math.floor(s.msLeft / 3600000); return { t: "Bugün bitiyor" + (h > 0 ? " · " + h + " saat kaldı" : " · son dakikalar"), cls: "hot" }; }
    if (s.daysLeft === 1) return { t: "Yarın bitiyor", cls: "hot" };
    return { t: s.daysLeft + " gün kaldı · " + fDay(s.endDate), cls: s.daysLeft <= 3 ? "soon" : "" };
  }
  function tagFor(c) {
    if (c.perk && c.perk.length) {
      const mine = c.perk.some(p => userPerks.has(p));
      return '<span class="tag ' + (mine ? "mine" : "perk") + '">' + (mine ? "✓ " : "") + esc(c.perk.map(p => PERKS[p] ? PERKS[p].name : p).join(", ")) + "</span>";
    }
    if (c.st.kind === "active" && c.st.daysLeft === 0) return '<span class="tag last">Son gün</span>';
    if (c.st.kind === "soon") return '<span class="tag start">Yakında</span>';
    if (c.code) return '<span class="tag code">Kod</span>';
    return "";
  }
  function dealRow(c, opts) {
    const o = opts || {}, w = whenText(c);
    return '<a class="deal" href="#/kampanya/' + c.key + '">' +
      (o.noLogo ? "" : '<span class="logo" style="background:' + c.b.color + '">' + esc(mono(c.brand)) + "</span>") +
      '<span class="d-main"><span class="d-brand"><span class="nm">' + esc(c.b.name) + "</span>" + tagFor(c) + "</span>" +
      '<span class="d-title">' + esc(c.title) + "</span>" +
      '<span class="d-when ' + w.cls + '">' + w.t + (o.extra ? " · " + o.extra : "") + "</span></span>" +
      '<span class="d-side"><span class="d-badge">' + esc(c.badge) + "</span>" + I.chev + "</span></a>";
  }
  function dealCard(c) {
    const w = whenText(c);
    return '<a class="dcard" href="#/kampanya/' + c.key + '"><span class="top"><span class="logo sm" style="background:' + c.b.color + '">' + esc(mono(c.brand)) + '</span><span class="nm">' + esc(c.b.name) + "</span>" + tagFor(c) + "</span>" +
      '<span class="bd">' + esc(c.badge) + '</span><span class="tt">' + esc(c.title) + '</span><span class="d-when ' + w.cls + '">' + w.t + "</span></a>";
  }
  const list = (items, opts) => items.length ? '<div class="list">' + items.map(c => dealRow(c, opts)).join("") + "</div>" : "";
  function empty(icon, title, text, btnHref, btnText) {
    return '<div class="empty"><div class="e-ic">' + icon + "</div><b>" + title + "</b><p>" + text + "</p>" + (btnHref ? '<a class="btn" href="' + btnHref + '">' + btnText + "</a>" : "") + "</div>";
  }
  function timeChips(t, base, hrefFor) {
    const tabs = [["all","Tümü"],["today","Bugün biter"],["week","7 gün içinde"],["soon","Yakında"]];
    return tabs.map(([k, l]) => '<a class="chip' + (t === k ? " on" : "") + '" href="' + hrefFor(k) + '">' + l + ' <span class="n">' + base.filter(c => inTime(c, k)).length + "</span></a>").join("");
  }
  function genderSelect() {
    return '<label class="chip-select' + (gender !== "all" ? " on" : "") + '"><span class="sr">Kimin için</span><select data-gender-select>' +
      GENDERS.map(([k, l]) => '<option value="' + k + '"' + (gender === k ? " selected" : "") + ">" + (k === "all" ? "Herkes için" : l) + "</option>").join("") + "</select></label>";
  }
  function perkChips(selected, attr, withCount) {
    return PERK_GROUPS.map(g => '<div class="pgroup"><div class="pg-title">' + esc(g.name) + '</div><div class="pchips">' + g.items.map(i => {
      const n = withCount ? ITEMS.filter(c => isLive(c) && genOK(c) && (c.perk || []).includes(i.k)).length : null;
      return '<button class="pchip' + (selected.has(i.k) ? " on" : "") + '" ' + attr + '="' + i.k + '" aria-pressed="' + selected.has(i.k) + '"><span class="ck"></span><span class="pc-t"><span class="pc-n">' + esc(i.name) + "</span>" +
        (i.sub ? '<span class="pc-s">' + esc(i.sub) + "</span>" : "") + "</span>" + (n != null ? '<span class="pc-c">' + n + "</span>" : "") + "</button>";
    }).join("") + "</div></div>").join("");
  }
  const perkCount = () => ITEMS.filter(c => isLive(c) && genOK(c) && c.perk && c.perk.some(p => userPerks.has(p))).length;

  /* ================= Ekranlar ================= */

  // --- Karşılama: 2 adım, ikisinde de "Geç" ---
  function scrWelcome(step) {
    if (step === 2) {
      tmpPerks = tmpPerks || new Set(userPerks);
      const n = tmpPerks.size;
      return { noTab: true, noBar: true, html:
        '<div class="onb"><div class="onb-top"><button class="icon-btn" data-step="1" aria-label="Geri">' + I.back + '</button><div class="dots" aria-label="Adım 2 / 2"><i></i><i class="on"></i></div><button class="skip" data-finish="skip">Geç</button></div>' +
        '<div class="onb-body"><div class="onb-hero" style="padding-top:0"><h1>Kartın ya da üyeliğin var mı?</h1><p>İşaretlediklerine özel indirimleri ayrıca gösterelim. Seçmek zorunda değilsin, sonra da değiştirebilirsin.</p></div>' +
        '<div style="margin-top:22px">' + perkChips(tmpPerks, "data-tperk", false) + "</div></div>" +
        '<div class="onb-foot"><button class="btn block accent" data-finish="save" id="finish-btn">' + (n ? "Bitir · " + n + " seçili" : "Seçmeden devam et") + "</button><small>Kişisel bilgi ya da kart numarası istemiyoruz. Seçimlerin sadece bu cihazda kalır.</small></div></div>" };
    }
    const brandN = brandsOf(ITEMS).length;
    return { noTab: true, noBar: true, html:
      '<div class="onb"><div class="onb-top"><div class="dots" aria-label="Adım 1 / 2"><i class="on"></i><i></i></div><button class="skip" data-finish="skip">Geç</button></div>' +
      '<div class="onb-body"><div class="onb-hero"><div class="bm">%</div><h1>Giyim indirimleri tek yerde</h1><p>' + brandN + ' mağazanın güncel kampanyaları. Ne almak istediğini seç, nerede indirimde olduğunu gör.</p></div>' +
      '<ul class="onb-points"><li><span>🧥</span>Ürüne göre: mont, bot, gömlek…</li><li><span>⏰</span>Ne zaman bittiği, ne zaman başlayacağı</li><li><span>💳</span>Kartına ve operatörüne özel indirimler</li></ul>' +
      '<div class="onb-q">Kimin için bakıyorsun?</div><div class="options">' +
      GENDERS.map(([k, l, e]) => '<button class="opt' + (gender === k && onboarded ? " on" : "") + '" data-onb-gender="' + k + '"><span class="e">' + e + "</span>" + l + "</button>").join("") +
      "</div></div></div>" };
  }

  // --- Keşfet ---
  function scrHome() {
    const live = ITEMS.filter(c => isLive(c) && vis(c));
    const ending = live.filter(c => c.st.kind === "active" && c.st.daysLeft <= 1).sort(byPct);
    const seen = new Set();
    const top = live.filter(c => c.pct > 0 && !c.perk).sort(byPct).filter(c => seen.has(c.brand) ? false : seen.add(c.brand)).slice(0, 8);
    const soon = ITEMS.filter(c => c.st.kind === "soon" && genOK(c)).sort(byEnd);
    const stores = Object.keys(BRANDS).filter(k => liveFor(k).length).sort((a, b) => (favs.has(b) - favs.has(a)) || (liveFor(b).length - liveFor(a).length)).slice(0, 14);
    const pc = perkCount();

    const tiles = HOME_TILES.map(k => PMAP[k]).filter(Boolean).map(p => {
      const n = brandsOf(specificFor(p.k)).length;
      return '<a class="tile" href="#/urun/' + p.k + '"><span class="ic">' + p.icon + '</span><span class="nm">' + esc(p.name) + "</span>" + (n ? '<span class="ct"><b>' + n + "</b> mağaza</span>" : "") + "</a>";
    }).join("") + '<a class="tile more" href="#/kategoriler"><span class="ic">▦</span><span class="nm">Tümü</span><span class="ct">' + PRODUCTS.length + " kategori</span></a>";

    return { tab: "kesfet", html: appbarRoot("") +
      '<div class="hello"><h2>Ne almak <span>istiyorsun?</span></h2><p>' + live.length + " aktif kampanya · " + (gender !== "all" ? GENDER_LABEL[gender] + " için" : "herkes için") + "</p></div>" +
      '<section class="section" style="margin-top:14px"><div class="tiles">' + tiles + "</div></section>" +
      '<section class="section">' +
        '<a class="banner" href="#/sana-ozel"><span class="b-ic">💳</span><span class="b-tx"><b>' + (userPerks.size ? pc + " kampanya sana özel" : "Kartına ve operatörüne özel") + "</b><span>" + (userPerks.size ? "Seçtiğin kart ve üyeliklerle geçenler" : "Bonus, World, Turkcell, Hopi… Seç, sana geçenleri gör") + "</span></span>" + I.chev + "</a>" +
        '<a class="banner" href="#/sana-ozel?goster=ogrenci"><span class="b-ic">🎓</span><span class="b-tx"><b>Öğrenci ve öğretmen indirimleri</b><span>edu.tr e-postan ya da öğretmen kartınla</span></span>' + I.chev + "</a></section>" +
      (ending.length ? '<section class="section">' + secHead("Kaçırma, bitiyor", ending.length + " kampanya bugün ya da yarın bitiyor", "#/kampanyalar?t=week", "Bu hafta") + '<div class="rail">' + ending.slice(0, 10).map(dealCard).join("") + "</div></section>" : "") +
      (soon.length ? '<section class="section">' + secHead("Yaklaşan büyük indirimler", "Duyurulan sezon indirimi tarihleri") + '<div class="list">' + soon.map(c =>
        '<a class="cal" href="#/kampanya/' + c.key + '"><span class="date"><b>' + c.st.startDate.getDate() + "</b><span>" + MON_S[c.st.startDate.getMonth()] + '</span></span><span class="c-main"><span class="c-nm">' + esc(c.b.name) + '</span><br><span class="c-sub">' + esc(c.badge) + " · " + (c.st.startIn === 1 ? "yarın" : c.st.startIn + " gün sonra") + "</span></span>" + I.chev + "</a>").join("") + "</div></section>" : "") +
      '<section class="section">' + secHead("En yüksek indirimler", "Her mağazanın en yüksek oranlı kampanyası", "#/kampanyalar?s=pct", "Tümü") + list(top) + "</section>" +
      '<section class="section">' + secHead("Mağazalar", "", "#/magazalar", "Tümü") + '<div class="strip">' + stores.map(k =>
        '<a class="schip" href="#/marka/' + k + '"><span class="logo" style="background:' + BRANDS[k].color + '">' + esc(mono(k)) + "<i>" + liveFor(k).length + '</i></span><span class="nm">' + esc(BRANDS[k].name) + "</span></a>").join("") + "</div></section>" +
      '<div class="pad" style="margin-top:22px"><a class="btn block line" href="#/kampanyalar">Tüm kampanyaları gör</a></div>' +
      '<p class="note" style="text-align:center;margin-top:18px">Veriler ' + dataDate() + " tarihinde kontrol edildi.</p>" };
  }

  // --- Kategoriler ---
  function scrCategories() {
    return { tab: "kategoriler", html: appbarRoot("Kategoriler") +
      '<p class="count" style="padding-top:14px">Ürünü seç, o üründe indirim yapan mağazaları gör.</p>' +
      '<div class="tiles big">' + PRODUCTS.map(p => {
        const n = brandsOf(specificFor(p.k)).length;
        return '<a class="tile" href="#/urun/' + p.k + '"><span class="ic">' + p.icon + '</span><span class="nm">' + esc(p.name) + '</span><span class="ct">' + (n ? "<b>" + n + "</b> mağazada" : "mağaza geneli") + "</span></a>";
      }).join("") + "</div>" };
  }

  // --- Kategori detayı ---
  function scrProduct(k, params) {
    const p = PMAP[k]; if (!p) return scrNotFound();
    const t = params.t || "all";
    const specAll = specificFor(k).concat(ITEMS.filter(c => c.st.kind === "soon" && vis(c) && (c.prod || []).includes(k)));
    const spec = specAll.filter(c => inTime(c, t)).sort(byEnd);
    const byBrand = {};
    generalFor(k).filter(c => inTime(c, t)).forEach(c => { (byBrand[c.brand] = byBrand[c.brand] || []).push(c); });
    const gen = Object.values(byBrand).map(l => { l.sort(byPct); return { best: l[0], more: l.length - 1 }; }).sort((a, b) => byPct(a.best, b.best));
    const base = specAll.concat(generalFor(k));
    const href = x => "#/urun/" + k + (x === "all" ? "" : "?t=" + x);
    return { tab: "kategoriler", html: appbarBack(p.name, "#/kategoriler") +
      '<div class="chips">' + timeChips(t, base, href) + '<span class="divider-v"></span>' + genderSelect() + "</div>" +
      '<section class="section" style="margin-top:6px">' + secHead(p.icon + " Doğrudan " + esc(norm(p.name)) + " indirimi", spec.length ? brandsOf(spec).length + " mağaza · " + spec.length + " kampanya" : "") +
        (spec.length ? list(spec) : empty("🔍", "Bu filtrede doğrudan " + esc(norm(p.name)) + " kampanyası yok", "Aşağıda tüm ürünlerinde indirim yapan mağazalara bak; " + esc(norm(p.name)) + " de dahil olabilir.")) + "</section>" +
      (gen.length ? '<section class="section">' + secHead("Mağazanın tamamında indirim", esc(p.name) + " de dahil olabilir · mağaza başına en iyi kampanya") +
        '<div class="list">' + gen.map(r => dealRow(r.best, { extra: r.more ? "+" + r.more + " kampanya" : "" })).join("") + "</div></section>" : "") };
  }

  // --- Mağazalar ---
  function storeRow(k) {
    const live = liveFor(k), soon = ITEMS.filter(c => c.brand === k && c.st.kind === "soon");
    const maxPct = live.reduce((m, c) => Math.max(m, c.pct || 0), 0);
    const anyLive = ITEMS.some(c => c.brand === k && isLive(c) && perkOK(c));
    const sub = live.length ? "<b>" + live.length + "</b> kampanya" + (maxPct ? " · %" + maxPct + "'e kadar" : "")
      : soon.length ? "İndirim " + fDay(soon[0].st.startDate) + "'da başlıyor"
      : anyLive && gender !== "all" ? GENDER_LABEL[gender] + " için kampanya yok" : "Şu an kampanya yok";
    return '<div class="store" data-name="' + esc(norm(BRANDS[k].name)) + '"><a href="#/marka/' + k + '" style="display:contents"><span class="logo" style="background:' + BRANDS[k].color + '">' + esc(mono(k)) + '</span><span class="s-main"><span class="s-nm">' + esc(BRANDS[k].name) + '</span><br><span class="s-sub">' + sub + "</span></span></a>" +
      '<button class="star-btn' + (favs.has(k) ? " on" : "") + '" data-fav="' + k + '" aria-pressed="' + favs.has(k) + '" aria-label="' + esc(BRANDS[k].name) + ' favori">' + I.star + "</button></div>";
  }
  function scrStores() {
    const keys = Object.keys(BRANDS).filter(k => ALL.some(c => c.brand === k)).sort((a, b) => BRANDS[a].name.localeCompare(BRANDS[b].name, "tr"));
    const fav = keys.filter(k => favs.has(k));
    return { tab: "magazalar", html:
      '<header class="appbar"><div class="appbar-in"><h1>Mağazalar</h1><a class="icon-btn" href="#/profil" aria-label="Profilim">' + I.user + "</a></div>" +
      '<div class="appbar-sub"><label class="search-field">' + I.search + '<span class="sr">Mağaza ara</span><input type="search" id="store-filter" placeholder="' + keys.length + ' mağaza içinde ara" autocomplete="off" enterkeyhint="search"></label></div></header>' +
      '<div id="store-list">' +
      (fav.length ? '<div class="group-title">★ Favorilerim</div><div class="list">' + fav.map(storeRow).join("") + "</div>" : "") +
      '<div class="group-title">Tüm mağazalar · A–Z</div><div class="list">' + keys.map(storeRow).join("") + "</div>" +
      '</div><div id="store-empty" hidden>' + empty("🔍", "Mağaza bulunamadı", "Farklı bir yazım dene.") + "</div>" };
  }

  // --- Mağaza detayı ---
  function scrBrand(k, params) {
    const b = BRANDS[k]; if (!b) return scrNotFound();
    const all = ITEMS.filter(c => c.brand === k && vis(c)).sort(byPct);
    const prods = {};
    all.forEach(c => (c.prod || []).forEach(p => { prods[p] = (prods[p] || 0) + 1; }));
    const sel = params.u && (prods[params.u]) ? params.u : "all";
    const shown = sel === "all" ? all : all.filter(c => (c.prod || []).includes(sel));
    const chk = b.checked ? parseDay(b.checked) : null;
    const stale = chk && dDiff(chk, CTX.t0) >= 4;
    const live = all.filter(isLive), maxPct = live.reduce((m, c) => Math.max(m, c.pct || 0), 0);
    const hidden = ITEMS.filter(c => c.brand === k && genOK(c) && !perkOK(c)).length;
    const chipKeys = Object.keys(prods).sort((a, c) => prods[c] - prods[a]);
    return { tab: "magazalar", html: appbarBack(b.name, "#/magazalar",
        '<button class="icon-btn' + (favs.has(k) ? " on" : "") + '" data-fav="' + k + '" aria-pressed="' + favs.has(k) + '" aria-label="Favorilere ekle">' + I.star + "</button>") +
      '<div class="store-head"><span class="logo lg" style="background:' + b.color + '">' + esc(mono(k)) + '</span><div><div class="h-nm">' + esc(b.name) + '</div><div class="h-sub">' +
        (live.length ? live.length + " aktif kampanya" + (maxPct ? " · en yüksek %" + maxPct : "") : "Şu an aktif kampanya yok") + "</div></div></div>" +
      '<div class="pad" style="margin-top:12px"><a class="btn block" href="' + esc(b.url) + '" target="_blank" rel="noopener">Mağazanın sitesine git ' + I.ext + "</a></div>" +
      (stale ? '<div class="warn-box">Bu mağazanın verisi ' + fLong(chk) + " tarihinde kontrol edildi. Satın almadan önce mağazanın sitesinde doğrula.</div>" : "") +
      (chipKeys.length > 1 ? '<div class="chips" style="margin-top:6px"><a class="chip' + (sel === "all" ? " on" : "") + '" href="#/marka/' + k + '">Hepsi <span class="n">' + all.length + "</span></a>" +
        chipKeys.map(p => '<a class="chip' + (sel === p ? " on" : "") + '" href="#/marka/' + k + "?u=" + p + '">' + esc(p === "genel" ? "Mağaza geneli" : PMAP[p] ? PMAP[p].name : p) + ' <span class="n">' + prods[p] + "</span></a>").join("") + "</div>" : '<div style="height:12px"></div>') +
      (shown.length ? list(shown, { noLogo: true }) : empty("🛍️", "Bu filtrede kampanya yok", gender !== "all" ? "“" + GENDER_LABEL[gender] + "” seçili. Profilinden “Herkes” seçersen tüm kampanyaları görürsün." : "")) +
      (hidden ? '<p class="note">Bu mağazanın ' + hidden + ' kart/üyelik kampanyası daha var. <a href="#/sana-ozel">Sana özel</a> sekmesinden kartını seçersen görünür.</p>' : "") };
  }

  // --- Sana özel ---
  function scrPerks(params) {
    const preview = params.goster && PERKS[params.goster] && !userPerks.has(params.goster) ? params.goster : null;
    const order = PERK_GROUPS.flatMap(g => g.items.map(i => i.k));
    const show = order.filter(k => userPerks.has(k) || k === preview);
    const sections = show.map(k => {
      const l = ITEMS.filter(c => isLive(c) && genOK(c) && (c.perk || []).includes(k)).sort((a, b) => (a.type === "taksit") - (b.type === "taksit") || byPct(a, b));
      return '<section class="section">' + secHead(esc(PERKS[k].name) + (PERKS[k].sub ? ' <span class="muted" style="font-size:15px;font-weight:600">' + esc(PERKS[k].sub) + "</span>" : ""), l.length + " kampanya" + (k === preview ? " · önizleme" : "")) +
        (k === preview ? '<div class="pad" style="margin-bottom:10px"><button class="btn block accent" data-perk="' + k + '">' + esc(PERKS[k].name) + " — profilime ekle</button></div>" : "") +
        (l.length ? list(l) : empty("🕊️", "Şu an aktif kampanya yok", "Yeni kampanya geldiğinde burada görünecek.")) + "</section>";
    }).join("");
    const editing = !userPerks.size || params.duzenle === "1";
    const summary = '<div class="sel-card"><div class="sel-top"><b>Seçtiklerin</b><a class="link-btn" href="#/sana-ozel?duzenle=1">Düzenle</a></div><div class="sel-tags">' +
      order.filter(k => userPerks.has(k)).map(k => '<span class="sel-tag">' + esc(PERKS[k].name) + "</span>").join("") + "</div></div>";
    const picker = '<p class="count" style="padding-top:14px">Sahip olduklarına dokun; sadece senin kullanabileceğin kampanyalar listelensin.</p>' +
      '<div style="margin-top:6px">' + perkChips(userPerks, "data-perk", true) + "</div>" +
      (userPerks.size && params.duzenle === "1" ? '<div class="pad" style="margin-top:16px"><a class="btn block" href="#/sana-ozel">Tamam · ' + perkCount() + " kampanyayı gör</a></div>" : "");
    return { tab: "sana", html: appbarRoot("Sana özel") +
      (editing ? picker : summary) +
      (editing && params.duzenle === "1" ? "" : sections) + (sections ? "" : empty("👆", "Yukarıdan seç", "Örneğin <b style=\"display:inline\">Turkcell</b>'e dokun, Turkcell'lilere özel indirimler burada listelensin.")) +
      '<p class="note">Turkcell kampanyalarında operatörün sitesinde bitiş tarihi yazmıyor; mağazada sormanı öneririz. Taksit kampanyaları indirim değil, ödeme kolaylığıdır. Seçimlerin sadece bu cihazda saklanır.</p>' };
  }

  // --- Favoriler ---
  function scrFavs(params) {
    const seg = params.s === "magaza" ? "magaza" : "kampanya";
    const keys = [...saved];
    const liveSaved = keys.map(k => BYKEY[k]).filter(c => c && c.st.kind !== "expired").sort(byEnd);
    const gone = keys.length - liveSaved.length;
    const favStores = Object.keys(BRANDS).filter(k => favs.has(k)).sort((a, b) => BRANDS[a].name.localeCompare(BRANDS[b].name, "tr"));
    const shareBtn = seg === "kampanya" && liveSaved.length ? '<button class="icon-btn" data-share-list aria-label="Listeyi paylaş">' + I.share + "</button>" : "";
    let body;
    if (seg === "kampanya") {
      body = liveSaved.length ? list(liveSaved) +
          '<div class="pad" style="margin-top:14px"><button class="btn block line" data-share-list>' + I.share + " Listeyi paylaş (WhatsApp vb.)</button></div>"
        : empty("♡", "Henüz kayıtlı kampanya yok", "Bir kampanyayı açıp “Kaydet”e dokun; burada toplansın, istersen WhatsApp'tan paylaş.", "#/", "Kampanyalara göz at");
      if (gone) body += '<p class="note">' + gone + ' kaydının süresi doldu. <button class="link-btn" data-clear-gone>Temizle</button></p>';
    } else {
      body = favStores.length ? '<div class="list">' + favStores.map(storeRow).join("") + "</div>"
        : empty("☆", "Favori mağazan yok", "Mağaza sayfasında ★'a dokun; favorilerin Keşfet'te önce görünsün.", "#/magazalar", "Mağazalara git");
    }
    return { tab: "fav", html: appbarRoot("Favoriler", shareBtn) +
      '<div class="chips"><a class="chip' + (seg === "kampanya" ? " on" : "") + '" href="#/favoriler">Kampanyalarım <span class="n">' + liveSaved.length + '</span></a><a class="chip' + (seg === "magaza" ? " on" : "") + '" href="#/favoriler?s=magaza">Mağazalarım <span class="n">' + favStores.length + "</span></a></div>" + body };
  }

  // --- Arama ---
  function searchResults(q) {
    const nq = norm(q.trim());
    if (!nq) {
      return '<div class="section" style="margin-top:14px">' + (recent.length ? secHead("Son aramalar", "", null) + '<div class="chips wrap" style="padding-top:0">' + recent.map(r => '<button class="chip" data-q="' + esc(r) + '">' + esc(r) + "</button>").join("") + '<button class="chip" data-clear-recent>Temizle</button></div>' : "") +
        secHead("Popüler aramalar", "", null) + '<div class="chips wrap" style="padding-top:0">' + POPULAR.map(r => '<button class="chip" data-q="' + esc(r) + '">' + esc(r) + "</button>").join("") + "</div></div>";
    }
    const words = nq.split(/\s+/);
    const pMatch = PRODUCTS.filter(p => words.every(w => norm(p.name + " " + (SYN[p.k] || "")).includes(w)));
    const bMatch = Object.keys(BRANDS).filter(k => ALL.some(c => c.brand === k) && words.every(w => norm(BRANDS[k].name).includes(w)));
    const deals = ITEMS.filter(c => vis(c) && (isLive(c) || c.st.kind === "soon")).filter(c => {
      const hay = norm(c.b.name + " " + c.title + " " + c.badge + " " + (c.code || "") + " " + (c.prod || []).map(p => (PMAP[p] ? PMAP[p].name : "") + " " + (SYN[p] || "")).join(" "));
      return words.every(w => hay.includes(w));
    }).sort(byEnd);
    let h = "";
    if (pMatch.length) h += '<section class="section" style="margin-top:14px">' + secHead("Kategoriler") + '<div class="list">' + pMatch.map(p =>
      '<a class="store" href="#/urun/' + p.k + '"><span class="logo" style="background:#f2f2ee;font-size:24px">' + p.icon + '</span><span class="s-main"><span class="s-nm">' + esc(p.name) + '</span><br><span class="s-sub">' + brandsOf(specificFor(p.k)).length + " mağazada doğrudan indirim</span></span>" + I.chev + "</a>").join("") + "</div></section>";
    if (bMatch.length) h += '<section class="section">' + secHead("Mağazalar") + '<div class="list">' + bMatch.map(storeRow).join("") + "</div></section>";
    h += '<section class="section">' + secHead("Kampanyalar", deals.length + " sonuç") + (deals.length ? list(deals.slice(0, 60)) : empty("🔍", "Kampanya bulunamadı", "Daha kısa ya da farklı bir kelime dene: “mont”, “bot”, “koton”…")) + "</section>";
    return h;
  }
  function scrSearch(params) {
    const q = params.q || "";
    return { noTab: true, html:
      '<header class="appbar"><div class="appbar-in"><button class="icon-btn" data-back="#/" aria-label="Geri">' + I.back + '</button>' +
      '<label class="search-field" style="margin-right:8px">' + I.search + '<span class="sr">Ara</span><input type="search" id="q" value="' + esc(q) + '" placeholder="Mont, bot, mağaza ara…" autocomplete="off" enterkeyhint="search"></label>' +
      '<button class="clear-btn" data-clear-q aria-label="Aramayı temizle"' + (q ? "" : " hidden") + ">×</button></div></header>" +
      '<div id="results">' + searchResults(q) + "</div>", after: () => { const el = document.getElementById("q"); if (el && !q) setTimeout(() => el.focus(), 60); } };
  }

  // --- Tüm kampanyalar ---
  function scrAll(params) {
    const t = params.t || "all", s = params.s === "pct" ? "pct" : "end";
    const base = ITEMS.filter(c => vis(c));
    const l = base.filter(c => inTime(c, t)).sort(s === "pct" ? byPct : byEnd);
    const href = (o) => "#/kampanyalar?" + new URLSearchParams(Object.assign({ t, s }, o)).toString();
    return { tab: "kesfet", html: appbarBack("Tüm kampanyalar", "#/") +
      '<div class="chips">' + timeChips(t, base, x => href({ t: x })) + "</div>" +
      '<div class="chips" style="padding-top:0">' + genderSelect() +
        '<label class="chip-select"><span class="sr">Sırala</span><select data-sort-select><option value="end"' + (s === "end" ? " selected" : "") + '>Bitişi en yakın</option><option value="pct"' + (s === "pct" ? " selected" : "") + ">En yüksek indirim</option></select></label></div>" +
      '<p class="count"><b>' + l.length + "</b> kampanya · " + brandsOf(l).length + " mağaza</p>" +
      (l.length ? list(l) : empty("🔍", "Bu filtrede kampanya yok", "Zaman filtresini “Tümü” yap ya da “Herkes için”i seç.")) };
  }

  // --- Kampanya detayı ---
  function scrDeal(key) {
    const c = BYKEY[key];
    if (!c) return scrNotFound("Bu kampanya artık listede yok.");
    const b = c.b, s = c.st;
    const chkS = c.checked || b.checked, chk = chkS ? parseDay(chkS) : null, src = c.src || b.src;
    let timer;
    if (s.kind === "expired") timer = '<div class="timer"><span class="t-ic">⌛</span><div><b>Süresi doldu</b><span>Son gün ' + fLong(parseDay(c.end)) + "</span></div></div>";
    else if (s.kind === "soon") timer = '<div class="timer start"><span class="t-ic">🗓️</span><div><b>' + (s.startIn === 1 ? "Yarın başlıyor" : s.startIn + " gün sonra başlıyor") + "</b><span>" + fLong(s.startDate) + " · tarih haber kaynağına göre</span></div></div>";
    else if (s.kind === "open") timer = '<div class="timer"><span class="t-ic">⏳</span><div><b>Bitiş tarihi açıklanmamış</b><span>Kampanya sona ermiş olabilir, mağazada sor</span></div></div>';
    else {
      const d = s.daysLeft, h = Math.floor(s.msLeft % DAY / 3600000), hh = Math.floor(s.msLeft / 3600000);
      timer = '<div class="timer' + (d <= 1 ? " hot" : "") + '"><span class="t-ic">⏰</span><div><b>' +
        (d === 0 ? "Bugün bitiyor · " + hh + " saat kaldı" : d === 1 ? "Yarın bitiyor" : d + " gün " + h + " saat kaldı") + "</b><span>Son gün " + fLong(s.endDate) + "</span></div></div>";
    }
    const prodTxt = (c.prod || []).map(p => p === "genel" ? "Mağazanın geneli" : PMAP[p] ? PMAP[p].name : p).join(", ");
    const genTxt = (c.gen || []).length >= 3 ? "Herkes" : (c.gen || []).map(g => GENDER_LABEL[g]).join(", ");
    const isSaved = saved.has(c.key);
    const others = ITEMS.filter(x => x.brand === c.brand && x.key !== c.key && vis(x)).length;
    return { noTab: true, html: appbarBack(b.name, "#/marka/" + c.brand, '<button class="icon-btn" data-share="' + c.key + '" aria-label="Paylaş">' + I.share + "</button>") +
      '<div class="dt"><a class="dt-head" href="#/marka/' + c.brand + '"><span class="logo lg" style="background:' + b.color + '">' + esc(mono(c.brand)) + '</span><span><span class="h-nm">' + esc(b.name) + '</span><br><span class="h-sub">' + TYPE[c.type] + "</span></span></a>" +
      '<div class="dt-badge">' + esc(c.badge) + '</div><h2 class="dt-title">' + esc(c.title) + "</h2></div>" +
      timer +
      '<div class="info">' +
        (c.code ? '<div class="info-row"><span class="k">Kupon kodu</span><span class="code-box"><code>' + esc(c.code) + '</code><button class="copy-btn" data-copy="' + esc(c.code) + '">Kopyala</button></span></div>' : "") +
        (c.perk ? '<div class="info-row"><span class="k">Kimler için</span><span class="v">' + esc(c.perk.map(p => PERKS[p] ? PERKS[p].name + (PERKS[p].sub ? " (" + PERKS[p].sub + ")" : "") : p).join(", ")) + "</span></div>" : "") +
        '<div class="info-row"><span class="k">Nerede geçerli</span><span class="v">' + CH[c.channel] + "</span></div>" +
        '<div class="info-row"><span class="k">Ürün</span><span class="v">' + esc(prodTxt) + "</span></div>" +
        '<div class="info-row"><span class="k">Cinsiyet</span><span class="v">' + esc(genTxt) + "</span></div>" +
      "</div>" +
      '<p class="note">Koşullar ve stok mağazanın sitesinde geçerlidir; satın almadan önce kontrol et. ' + (c.type === "sezon" ? "Tarih haber kaynağına dayanır. " : "") +
        '<a href="' + esc(src) + '" target="_blank" rel="noopener">Kaynak' + (chk ? " · " + fDay(chk) + " kontrol" : "") + "</a></p>" +
      (others ? '<div class="section" style="margin-top:16px"><a class="banner" href="#/marka/' + c.brand + '"><span class="logo" style="background:' + b.color + '">' + esc(mono(c.brand)) + '</span><span class="b-tx"><b>' + esc(b.name) + "'ın diğer kampanyaları</b><span>" + others + " kampanya daha</span></span>" + I.chev + "</a></div>" : "") +
      '<div class="actionbar"><div class="actionbar-in"><button class="btn line' + (isSaved ? " saved" : "") + '" data-save="' + c.key + '" aria-pressed="' + isSaved + '">' + I.heart + (isSaved ? "Kaydedildi" : "Kaydet") + "</button>" +
      '<a class="btn accent" href="' + esc(b.url) + '" target="_blank" rel="noopener">Mağazaya git ' + I.ext + "</a></div></div>" };
  }

  // --- Profil ---
  function scrProfile() {
    return { tab: "", html: appbarBack("Profilim", "#/") +
      '<section class="section" style="margin-top:18px">' + secHead("Kimin için bakıyorsun?", "Listeler buna göre süzülür") + '<div class="options">' +
        GENDERS.map(([k, l, e]) => '<button class="opt' + (gender === k ? " on" : "") + '" data-set-gender="' + k + '" aria-pressed="' + (gender === k) + '"><span class="e">' + e + "</span>" + l + "</button>").join("") + "</div></section>" +
      '<section class="section">' + secHead("Kartlarım ve üyeliklerim", "Seçtiklerine özel kampanyalar görünür") + perkChips(userPerks, "data-perk", false) + "</section>" +
      '<section class="section"><div class="p-card" style="padding:0">' +
        '<a class="p-row" href="#/favoriler"><span>Favorilerim</span>' + I.chev + "</a>" +
        '<a class="p-row" href="#/hosgeldin"><span>Tanıtımı yeniden göster</span>' + I.chev + "</a>" +
        '<button class="p-row danger" data-reset><span id="reset-label">Bu cihazdaki tüm tercihlerimi sil</span></button>' +
      "</div></section>" +
      '<p class="note">Hesap ve giriş henüz yok: tercihlerin, favorilerin ve kayıtların sadece bu cihazın tarayıcısında saklanır. Kampanya verileri ' + dataDate() + " tarihinde kontrol edildi.</p>" };
  }

  function scrNotFound(msg) {
    return { tab: "", html: appbarBack("Bulunamadı", "#/") + empty("🤷", "Sayfa bulunamadı", msg || "Aradığın sayfa yok ya da kaldırılmış.", "#/", "Keşfet'e dön") };
  }
  const dataDate = () => { const d = window.DATA_UPDATED ? parseDay(window.DATA_UPDATED) : null; return d ? fDay(d) + " " + d.getFullYear() : "—"; };

  /* ================= Yönlendirme, geri tuşu, kaydırma konumu ================= */
  const stack = [location.hash || "#/"];
  const scrollPos = {};
  let current = location.hash || "#/";

  function parse(h) {
    const raw = (h || "#/").replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    return { parts: path.split("/").filter(Boolean).map(decodeURIComponent), params: Object.fromEntries(new URLSearchParams(qs || "")) };
  }

  function render(opts) {
    refresh();
    const { parts, params } = parse(location.hash);
    if (!onboarded && !parts.length) { history.replaceState(null, "", "#/hosgeldin"); return render(opts); }
    let r;
    switch (parts[0]) {
      case undefined: r = scrHome(); break;
      case "hosgeldin": r = scrWelcome(welcomeStep); break;
      case "kategoriler": r = scrCategories(); break;
      case "urun": r = scrProduct(parts[1], params); break;
      case "magazalar": r = scrStores(); break;
      case "marka": r = scrBrand(parts[1], params); break;
      case "sana-ozel": r = scrPerks(params); break;
      case "favoriler": r = scrFavs(params); break;
      case "ara": r = scrSearch(params); break;
      case "kampanyalar": r = scrAll(params); break;
      case "kampanya": r = scrDeal(parts[1]); break;
      case "profil": r = scrProfile(); break;
      default: r = scrNotFound();
    }
    const app = document.getElementById("app");
    app.innerHTML = r.html;
    app.classList.toggle("no-tabbar", !!r.noTab);
    const tb = document.getElementById("tabbar");
    tb.classList.toggle("hidden", !!r.noTab);
    tb.querySelectorAll("[data-tab]").forEach(a => { const on = a.dataset.tab === r.tab; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const fb = document.getElementById("fav-badge");
    const nSaved = [...saved].filter(k => BYKEY[k] && BYKEY[k].st.kind !== "expired").length;
    fb.hidden = !nSaved; fb.textContent = nSaved;
    document.getElementById("toast").classList.toggle("high", !!r.noTab);
    if (r.after) r.after();
    if (opts && opts.scroll != null) window.scrollTo(0, opts.scroll);
  }

  window.addEventListener("hashchange", () => {
    const h = location.hash || "#/";
    scrollPos[current] = window.scrollY;
    let back = false;
    if (stack.length > 1 && stack[stack.length - 2] === h) { stack.pop(); back = true; } else stack.push(h);
    if (stack.length > 60) stack.splice(0, stack.length - 60);
    current = h;
    if (h.startsWith("#/hosgeldin")) { welcomeStep = 1; tmpPerks = null; }
    render({ scroll: back && scrollPos[h] != null ? scrollPos[h] : 0 });
  });

  function goBack(parent) {
    if (stack.length > 1) history.back();
    else { stack.length = 0; location.hash = parent || "#/"; }
  }
  function soft() { const y = window.scrollY; render({ scroll: y }); }  // aynı ekranı yenile, konumu koru

  /* ================= Etkileşimler ================= */
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-back],[data-go],[data-step],[data-fav],[data-save],[data-copy],[data-share],[data-share-list],[data-perk],[data-tperk],[data-finish],[data-onb-gender],[data-set-gender],[data-q],[data-clear-q],[data-clear-recent],[data-clear-gone],[data-reset]");
    if (!t) return;
    const d = t.dataset;
    if (d.back !== undefined) { goBack(d.back); return; }
    if (d.go) { location.hash = d.go; return; }
    if (d.step) { welcomeStep = Number(d.step); window.scrollTo(0, 0); soft(); return; }
    if (d.fav) {
      e.preventDefault(); e.stopPropagation();
      const k = d.fav, on = !favs.has(k);
      on ? favs.add(k) : favs.delete(k); save("ir-fav", [...favs]);
      toast(BRANDS[k].name + (on ? " favorilere eklendi" : " favorilerden çıkarıldı")); soft(); return;
    }
    if (d.save) {
      const k = d.save, on = !saved.has(k);
      on ? saved.add(k) : saved.delete(k); save("ir-saved", [...saved]);
      toast(on ? "Kaydedildi · Favoriler'de" : "Kayıttan çıkarıldı"); soft(); return;
    }
    if (d.copy) { copyText(d.copy, () => toast(d.copy + " kopyalandı")); return; }
    if (d.share) { shareDeal(BYKEY[d.share]); return; }
    if (d.shareList !== undefined) { shareList(); return; }
    if (d.perk) {
      const k = d.perk, on = !userPerks.has(k);
      on ? userPerks.add(k) : userPerks.delete(k); save("ir-perks", [...userPerks]);
      toast(PERKS[k].name + (on ? " eklendi" : " çıkarıldı"));
      if (location.hash.includes("goster=" + k) && on) { history.replaceState(null, "", "#/sana-ozel"); stack[stack.length - 1] = "#/sana-ozel"; current = "#/sana-ozel"; }
      soft(); return;
    }
    if (d.tperk) {
      tmpPerks = tmpPerks || new Set(userPerks);
      const k = d.tperk; tmpPerks.has(k) ? tmpPerks.delete(k) : tmpPerks.add(k);
      t.classList.toggle("on", tmpPerks.has(k)); t.setAttribute("aria-pressed", tmpPerks.has(k));
      const fbn = document.getElementById("finish-btn"); if (fbn) fbn.textContent = tmpPerks.size ? "Bitir · " + tmpPerks.size + " seçili" : "Seçmeden devam et";
      return;
    }
    if (d.onbGender) { gender = d.onbGender; save("ir-gender", gender); welcomeStep = 2; render({ scroll: 0 }); return; }
    if (d.finish) {
      if (d.finish === "save" && tmpPerks) { userPerks = tmpPerks; save("ir-perks", [...userPerks]); }
      tmpPerks = null; onboarded = true; save("ir-onb", true);
      welcomeStep = 1; stack.length = 0; location.replace("#/");
      return;
    }
    if (d.setGender) { gender = d.setGender; save("ir-gender", gender); toast("Listeler: " + GENDER_LABEL[gender] + " için"); soft(); return; }
    if (d.q) { const el = document.getElementById("q"); if (el) { el.value = d.q; runSearch(true); } return; }
    if (d.clearQ !== undefined) { const el = document.getElementById("q"); if (el) { el.value = ""; runSearch(false); el.focus(); } return; }
    if (d.clearRecent !== undefined) { recent = []; save("ir-recent", recent); runSearch(false); return; }
    if (d.clearGone !== undefined) { saved = new Set([...saved].filter(k => BYKEY[k] && BYKEY[k].st.kind !== "expired")); save("ir-saved", [...saved]); soft(); return; }
    if (d.reset !== undefined) {
      const lbl = document.getElementById("reset-label");
      if (!t.dataset.armed) { t.dataset.armed = "1"; lbl.textContent = "Emin misin? Silmek için tekrar dokun"; return; }
      ["ir-fav","ir-saved","ir-gender","ir-perks","ir-onb","ir-recent"].forEach(k => { try { localStorage.removeItem(k); } catch (er) {} });
      favs = new Set(); saved = new Set(); gender = "all"; userPerks = new Set(); onboarded = false; recent = [];
      stack.length = 0; location.replace("#/hosgeldin"); return;
    }
  });

  document.addEventListener("change", e => {
    const t = e.target;
    if (t.matches("[data-gender-select]")) { gender = t.value; save("ir-gender", gender); soft(); }
    if (t.matches("[data-sort-select]")) {
      const { params } = parse(location.hash); params.s = t.value;
      history.replaceState(null, "", "#/kampanyalar?" + new URLSearchParams(params).toString()); stack[stack.length - 1] = location.hash; current = location.hash; soft();
    }
  });

  let qTimer;
  function runSearch(commit) {
    const el = document.getElementById("q"); if (!el) return;
    const v = el.value;
    const h = "#/ara" + (v ? "?q=" + encodeURIComponent(v) : "");
    history.replaceState(null, "", h); stack[stack.length - 1] = h; current = h;
    refresh();
    document.getElementById("results").innerHTML = searchResults(v);
    const cb = document.querySelector("[data-clear-q]"); if (cb) cb.hidden = !v;
    if (commit && v.trim().length >= 2) { recent = [v.trim()].concat(recent.filter(r => norm(r) !== norm(v.trim()))).slice(0, 6); save("ir-recent", recent); }
  }
  document.addEventListener("input", e => {
    if (e.target.id === "q") { clearTimeout(qTimer); qTimer = setTimeout(() => runSearch(false), 180); }
    if (e.target.id === "store-filter") {
      const v = norm(e.target.value.trim());
      let shown = 0;
      document.querySelectorAll("#store-list .store").forEach(r => { const ok = !v || r.dataset.name.includes(v); r.hidden = !ok; if (ok) shown++; });
      document.querySelectorAll("#store-list .group-title").forEach(g => g.hidden = !!v);
      document.getElementById("store-empty").hidden = shown > 0;
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id === "q") { e.preventDefault(); runSearch(true); e.target.blur(); }
  });

  /* ================= Paylaşma / kopyalama ================= */
  function copyText(text, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(cb, () => fallback());
    else fallback();
    function fallback() { const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (er) {} ta.remove(); cb(); }
  }
  const siteUrl = () => location.href.split("#")[0];
  function share(title, text, url) {
    if (navigator.share) { navigator.share({ title, text, url }).catch(() => {}); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(text + (url ? "\n" + url : "")), "_blank", "noopener");
  }
  function shareDeal(c) {
    if (!c) return;
    const w = whenText(c).t;
    share(c.b.name + " · " + c.badge, c.b.name + ": " + c.title + " (" + w + ")", siteUrl() + "#/kampanya/" + c.key);
  }
  function shareList() {
    const l = [...saved].map(k => BYKEY[k]).filter(c => c && c.st.kind !== "expired").sort(byEnd);
    if (!l.length) return;
    const text = "İndirim listem:\n" + l.map(c => "• " + c.b.name + " — " + c.badge + " — " + whenText(c).t).join("\n");
    share("İndirim listem", text, siteUrl());
  }

  let toastT;
  function toast(m) { const el = document.getElementById("toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2000); }

  /* ================= Başlat ================= */
  render({ scroll: 0 });
  // Geri sayımları dakikada bir güncelle (yazı yazarken ya da form açıkken dokunma)
  setInterval(() => {
    const a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "SELECT")) return;
    if (/^#\/(hosgeldin|ara)/.test(location.hash)) return;
    soft();
  }, 60000);
})();
