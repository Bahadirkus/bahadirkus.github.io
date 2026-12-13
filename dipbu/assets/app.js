/* Dipbu — mobil uygulama
   Ekranlar: Karşılama (2 adım) · Keşfet · Kategoriler · Kategori · Mağazalar · Mağaza · Sana özel ·
             Favoriler · Arama · Tüm kampanyalar · Kampanya detayı · İndirim takvimi · Profil ·
             Hakkımızda · Gizlilik · Kullanım koşulları
   Geri getiren özellikler: ürün takibi, "son ziyaretten beri yeni", takvim + telefon takvimine hatırlatma */
(function () {
  "use strict";

  /* ================= Veri ================= */
  const SITE = Object.assign({ name: "Dipbu", email: "", ga4: "", logos: true, updateEveryDays: 1 }, window.SITE || {});
  const EVERY = Math.min(7, Math.max(1, parseInt(SITE.updateEveryDays, 10) || 1));
  const BRANDS = window.BRANDS || {};
  const RAW = window.CAMPAIGNS || [];
  const PRODUCTS = window.PRODUCTS || [];
  const PGROUPS = window.PRODUCT_GROUPS || [];
  const PMAP = Object.fromEntries(PRODUCTS.map(p => [p.k, p]));
  const PERK_GROUPS = window.PERK_GROUPS || [];
  const PERKS = Object.fromEntries(PERK_GROUPS.flatMap(g => g.items.map(i => [i.k, i])));
  const CARD_DEALS = window.CARD_DEALS || [];
  const DAY = 86400000;
  const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const MON_S = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
  const WD = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
  const GENDERS = [["all","Hepsi","👨‍👩‍👧"],["kadin","Kadın","👩"],["erkek","Erkek","👨"],["cocuk","Çocuk","🧒"]];
  const GENDER_LABEL = { all:"Herkes", kadin:"Kadın", erkek:"Erkek", cocuk:"Çocuk" };
  const CH = { online:"Online", magaza:"Mağazada", her_ikisi:"Online ve mağazada", uygulama:"Sadece uygulamada", belirsiz:"Belirtilmemiş" };
  const TYPE = { indirim:"İndirim", kupon:"Kupon kodu", kart:"Kart / üyelik avantajı", taksit:"Taksit (indirim değil)", sezon:"Sezon indirimi" };
  const MONO = { lcw:"LCW", uspolo:"USP", hm:"H&M", colins:"C's", vs:"VS", pullbear:"P&B", altinyildiz:"AY", pierre:"PC", ipekyol:"İY", massimo:"MD", damattween:"DT",
    ayakkabidunyasi:"AD", milla:"TM", ltb:"LTB", gap:"GAP", flo:"FLO", kip:"KİP", dsdamat:"DS", adidas:"adi", nike:"NK", puma:"PU", decathlon:"DEC",
    altinbas:"AB", atasay:"AT", pandora:"PA", gratis:"GR", flormar:"FM", yargici:"YG" };
  const HOME_TILES = ["mont","ayakkabi","bot","triko","pantolon","taki","kozmetik"];
  const POPULAR = ["Mont","Bot","Kazak","Jean","Ayakkabı","Takı","Parfüm","Koton","%50"];
  const NON_APPAREL = ["tesettur","taki","kozmetik"];
  const KIND_LABEL = { giyim:"Giyim", ayakkabi:"Ayakkabı", spor:"Spor", icgiyim:"İç giyim", tesettur:"Tesettür", taki:"Takı", kozmetik:"Kozmetik", coklu:"Çok markalı" };
  const KIND_PRODS = {
    coklu: null,
    giyim: PRODUCTS.map(p => p.k).filter(k => !NON_APPAREL.includes(k)),
    ayakkabi: ["ayakkabi","bot","canta","aksesuar"],
    icgiyim: ["icgiyim","corap","pijama","spor"],
    tesettur: ["tesettur","elbise","bluz","pantolon","mont","triko"],
    spor: ["spor","ayakkabi","mont","tisort","sweat","pantolon","corap","canta"],
    taki: ["taki"],
    kozmetik: ["kozmetik"]
  };
  const SYN = {
    mont:"mont kaban parka dış giyim kışlık", triko:"triko kazak hırka kaşmir yün yelek", ayakkabi:"ayakkabı sneaker spor ayakkabı topuklu",
    bot:"bot çizme", icgiyim:"iç giyim sütyen külot boxer", tisort:"tişört t-shirt tshirt polo atlet", sweat:"sweatshirt sweat hoodie",
    pijama:"pijama ev giyim", spor:"spor eşofman koşu fitness outdoor", gomlek:"gömlek", canta:"çanta valiz", ceket:"ceket blazer deri ceket",
    takim:"takım elbise smokin damatlık", elbise:"elbise etek abiye", bluz:"bluz", pantolon:"pantolon jean kot denim", corap:"çorap",
    aksesuar:"aksesuar kemer gözlük kravat şal eşarp", tesettur:"tesettür modest şal eşarp ferace tunik",
    taki:"takı mücevher pırlanta altın gümüş kolye küpe yüzük bileklik bilezik saat kol saati",
    kozmetik:"kozmetik makyaj ruj fondöten maskara cilt bakım krem deodorant duş jeli parfüm koku saç bakım"
  };

  /* ================= Kalıcı tercihler (sadece bu cihazda) ================= */
  const LS_KEYS = ["ir-fav","ir-saved","ir-gender","ir-perks","ir-onb","ir-recent","ir-watch","ir-seen","ir-hint","ir-consent"];
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let favs = new Set(load("ir-fav", []));          // favori mağazalar
  let saved = new Set(load("ir-saved", []));       // kaydedilen kampanyalar
  let watch = new Set(load("ir-watch", []));       // takip edilen ürünler
  let gender = load("ir-gender", "all");
  let userPerks = new Set(load("ir-perks", []));
  let onboarded = load("ir-onb", false);
  let recent = load("ir-recent", []);
  let seen = load("ir-seen", null);                // kampanya anahtarı → ilk görüldüğü an (ms); 0 = kurulumda vardı
  let tmpPerks = null;
  let welcomeStep = 1;   // karşılama adımları aynı adreste; geri tuşu tanıtıma dönmesin

  /* ================= Tarih ================= */
  const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const dDiff = (a, b) => Math.round((b - a) / DAY);
  const fDay = d => d.getDate() + " " + MONTHS[d.getMonth()];
  const fLong = d => d.getDate() + " " + MONTHS[d.getMonth()] + " " + WD[d.getDay()];
  const isoDay = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  function statusOf(c, now, t0) {
    if (c.start) {
      const s = parseDay(c.start);
      if (s > t0) return { kind: "soon", startIn: dDiff(t0, s), startDate: s };
      if (!c.end) return { kind: "open", started: s };           // sezon indirimi başladı, bitişi açıklanmadı
    }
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
    ALL = RAW.map(c => ({ ...c, key: keyOf(c), b: BRANDS[c.brand] || { name: c.brand, color: "#444", kind: "giyim", url: "#" }, st: statusOf(c, now, t0) }));
    BYKEY = Object.fromEntries(ALL.map(c => [c.key, c]));
    ITEMS = ALL.filter(c => c.st.kind !== "expired");
  }

  // "Yeni" takibi: ilk açılışta her şey görülmüş sayılır; sonraki açılışlarda listeye yeni girenler 3 gün "Yeni" etiketi alır
  function trackSeen() {
    const now = Date.now();
    let changed = false;
    if (!seen || typeof seen !== "object") { seen = {}; ALL.forEach(c => { seen[c.key] = 0; }); changed = true; }
    else {
      ALL.forEach(c => { if (!(c.key in seen)) { seen[c.key] = now; changed = true; } });
      Object.keys(seen).forEach(k => { if (!BYKEY[k]) { delete seen[k]; changed = true; } });
    }
    if (changed) save("ir-seen", seen);
  }
  const isNew = c => !!seen && seen[c.key] > 0 && Date.now() - seen[c.key] < 3 * DAY;

  /* ================= Yardımcılar ================= */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
  const TRMAP = { "ı":"i","ş":"s","ğ":"g","ü":"u","ö":"o","ç":"c","â":"a","î":"i","û":"u" };
  const norm = s => String(s).toLocaleLowerCase("tr-TR").replace(/[ışğüöçâîû]/g, ch => TRMAP[ch]).replace(/['’`]/g, "");
  /* Mağaza logosu: mağazanın kendi site simgesi (Google simge hizmeti). Yüklenemez ya da çok küçükse renkli harf kutusu kalır. */
  const logoState = {};   // alan adı → "ok" | "bad"
  const logoDomain = k => { const b = BRANDS[k]; if (!b) return ""; if (b.logo) return b.logo; try { return new URL(b.url).hostname.replace(/^(www2?|shop|tr)\./, ""); } catch (e) { return ""; } };
  function logoOpen(k, cls) {
    const b = BRANDS[k] || { color: "#444" }, d = SITE.logos ? logoDomain(k) : "", st = logoState[d];
    const img = d && st !== "bad" ? '<img class="lg-img" src="https://www.google.com/s2/favicons?domain=' + encodeURIComponent(d) + '&amp;sz=128" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-d="' + esc(d) + '">' : "";
    return '<span class="logo' + (cls || "") + (st === "ok" ? " has-img" : "") + '" style="background:' + b.color + '">' + esc(mono(k)) + img;
  }
  document.addEventListener("load", e => {
    const t = e.target; if (!t.classList || !t.classList.contains("lg-img")) return;
    if (t.naturalWidth < 32) { logoState[t.dataset.d] = "bad"; t.remove(); } else { logoState[t.dataset.d] = "ok"; t.parentNode.classList.add("has-img"); }
  }, true);
  document.addEventListener("error", e => { const t = e.target; if (t.classList && t.classList.contains("lg-img")) { logoState[t.dataset.d] = "bad"; t.remove(); } }, true);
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
    : t === "new" ? isNew(c)
    : true;
  const outUrl = c => (c && (c.aff || (c.b && c.b.aff) || (c.b && c.b.url))) || "#";
  const brandUrl = k => BRANDS[k].aff || BRANDS[k].url;
  const relOut = aff => aff ? "noopener sponsored" : "noopener";
  const watchedLive = k => brandsOf(specificFor(k)).length;                     // doğrudan o üründe indirim yapan mağaza
  const catBrands = k => brandsOf(specificFor(k).concat(generalFor(k))).length;  // + tüm ürünlerinde indirim yapanlar
  const newIn = list => list.filter(isNew).length;

  /* ================= Haftanın akıllı alışverişleri ================= */
  const TACTICS_RAW = window.TACTICS || [];
  const tl = n => Math.round(n).toLocaleString("tr-TR") + " TL";
  function tacticsAll() {
    return TACTICS_RAW.map(t => {
      const steps = t.steps.map(x => Object.assign({}, x, { c: BYKEY[keyOf({ brand: x.b, title: x.t })] }));
      if (steps.some(x => !x.c || !isLive(x.c))) return null;            // biri bittiyse taktik yok
      if (gender !== "all" && !t.gen.includes(gender)) return null;
      if (t.perk && !t.perk.some(p => userPerks.has(p))) return null;    // kart/üyelik taktiği yalnız sahibine
      const k = t.calc; let price = k.base; const lines = [{ l: k.baseLabel || "Etiket fiyatı", v: price }];
      k.pct.forEach((pc, i) => { price *= 1 - pc / 100; lines.push({ l: (i ? "Sepette ek %" : "İndirim %") + pc + (i ? "" : " (en fazla)"), v: price }); });
      if (k.tl && price >= k.tl.min) { price -= k.tl.off; lines.push({ l: "Ek " + tl(k.tl.off) + " indirim", v: price }); }
      const back = k.back ? price * k.back.pct / 100 : 0;
      if (back) lines.push({ l: k.back.label + " +%" + String(k.back.pct).replace(".", ","), v: back, back: true });
      const pctOnly = 1 - k.pct.reduce((m, pc) => m * (1 - pc / 100), 1);
      const ends = steps.filter(x => x.c.st.kind === "active").map(x => x.c.st);
      const soonest = ends.sort((a, b2) => a.msLeft - b2.msLeft)[0] || null;
      return Object.assign({}, t, { steps, lines, price, back, total: 1 - (price - back) / k.base, pctOnly, soonest, code: (steps.find(x => x.c.code) || {}).c ? steps.find(x => x.c.code).c.code : "", b: BRANDS[t.brand], first: steps[0].c });
    }).filter(Boolean).sort((a, b2) => (b2.total - a.total) || (b2.pctOnly - a.pctOnly));
  }
  // En iyi 3: önce her mağazadan bir öneri; 3'e tamamlanmazsa aynı mağazanın ikinci önerisi de girer
  function topTactics() {
    const all = tacticsAll(), seenB = new Set(), out = all.filter(t => seenB.has(t.brand) ? false : seenB.add(t.brand)).slice(0, 3);
    all.forEach(t => { if (out.length < 3 && !out.includes(t)) out.push(t); });
    return out.sort((a, b2) => b2.total - a.total);
  }
  const pctTxt = t => "En fazla %" + Math.round(t.total * 100);
  const perkTag = t => t.perk ? '<span class="tag mine">✓ ' + esc(t.perk.map(p => PERKS[p] ? PERKS[p].name : p).join(", ")) + "</span>" : "";
  function tacticRow(t, i) {   // sıralı liste: 1 en iyisi; üç öneri de kaydırmadan görünür
    const w = tacticWhen(t);
    return '<a class="trow' + (i === 0 ? " best" : "") + '" href="#/taktik/' + t.id + '"><span class="rank">' + (i + 1) + '</span><span class="tr-main"><span class="tr-top"><span class="nm">' + esc(t.b.name) + "</span>" +
      (i === 0 ? '<span class="tag best">Günün en iyisi</span>' : "") + perkTag(t) + (t.code ? '<span class="tag code">Kod</span>' : "") + '</span><span class="tr-tt">' + esc(t.short) + "</span>" +
      '<span class="tr-ex">' + tl(t.calc.base) + " → <b>" + tl(t.price - t.back) + '</b> · <span class="d-when ' + w.cls + '">' + w.t + '</span></span></span><span class="tr-side"><span class="tr-pct">' + pctTxt(t) + "</span>" + I.chev + "</span></a>";
  }
  function tacticWhen(t) {
    const s = t.soonest; if (!s) return { t: "Bitiş tarihi açıklanmamış", cls: "" };
    if (s.daysLeft === 0) return { t: "Bugün bitiyor", cls: "hot" };
    if (s.daysLeft === 1) return { t: "Yarın bitiyor", cls: "hot" };
    return { t: s.daysLeft + " gün geçerli · son gün " + fDay(s.endDate), cls: s.daysLeft <= 3 ? "soon" : "" };
  }
  function tacticCard(t) {
    const w = tacticWhen(t);
    return '<a class="dcard tcard" href="#/taktik/' + t.id + '"><span class="top">' + logoOpen(t.brand, " sm") + '</span><span class="nm">' + esc(t.b.name) + "</span>" +
      (t.code ? '<span class="tag code">Kod</span>' : "") + '</span><span class="bd">' + pctTxt(t) + '</span><span class="tt">' + esc(t.short) + "</span>" +
      '<span class="t-ex">' + tl(t.calc.base) + " → <b>" + tl(t.price) + '</b></span><span class="d-when ' + w.cls + '">' + w.t + "</span></a>";
  }

  /* ================= Ölçüm (Google Analytics yalnızca izinle) ================= */
  function track(name, params) { try { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (e) {} }
  function loadAnalytics() {
    if (!SITE.ga4 || window.gtag) return;
    const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(SITE.ga4);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date()); window.gtag("config", SITE.ga4, { anonymize_ip: true });
  }
  function consentBar() {
    if (!SITE.ga4) return;
    const c = load("ir-consent", null);
    if (c === "yes") { loadAnalytics(); return; }
    if (c === "no") return;
    const el = document.createElement("div");
    el.className = "consent"; el.id = "consent";
    el.innerHTML = '<p>Siteyi geliştirmek için anonim kullanım istatistiği (Google Analytics çerezleri) kullanmak istiyoruz. <a href="#/gizlilik">Ayrıntılar</a></p><div class="consent-b"><button class="btn line" data-consent="no">Reddet</button><button class="btn" data-consent="yes">İzin ver</button></div>';
    document.body.appendChild(el);
  }

  /* ================= İkonlar ================= */
  const I = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>'
  };

  /* ================= Bileşenler ================= */
  function appbarRoot(title, extra) {
    return '<header class="appbar"><div class="appbar-in">' +
      (title ? "<h1>" + esc(title) + "</h1>" : '<a class="brandmark" href="#/" aria-label="Dipbu ana sayfa"><img class="wm" src="assets/logo.svg" alt="Dipbu" width="76" height="28"></a>') +
      (extra || "") +
      (title && title !== "Kategoriler" ? '<a class="icon-btn" href="#/ara" aria-label="Ara">' + I.search + "</a>" : "") +
      '<a class="icon-btn" href="#/profil" aria-label="Profilim">' + I.user + "</a></div>" +
      (title && title !== "Kategoriler" ? "" : '<div class="appbar-sub"><a class="search-pill" href="#/ara">' + I.search + "<span>Mont, bot, takı, mağaza ara…</span></a></div>") + "</header>";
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
    if (s.kind === "open") return s.started ? { t: "Başladı · " + fDay(s.started), cls: "start" } : { t: "Bitiş tarihi açıklanmamış", cls: "" };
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
    if (c.st.kind === "open" && c.st.started) return '<span class="tag start">Başladı</span>';
    if (isNew(c)) return '<span class="tag new">Yeni</span>';
    if (c.code) return '<span class="tag code">Kod</span>';
    return "";
  }
  function dealRow(c, opts) {
    const o = opts || {}, w = whenText(c);
    return '<a class="deal" href="#/kampanya/' + c.key + '">' +
      (o.noLogo ? "" : logoOpen(c.brand, "") + "</span>") +
      '<span class="d-main">' + (o.noLogo ? (tagFor(c) ? '<span class="d-brand">' + tagFor(c) + "</span>" : "") : '<span class="d-brand"><span class="nm">' + esc(c.b.name) + "</span>" + tagFor(c) + "</span>") +
      '<span class="d-title">' + esc(c.title) + "</span>" +
      '<span class="d-when ' + w.cls + '">' + w.t + (o.extra ? " · " + o.extra : "") + "</span></span>" +
      '<span class="d-side"><span class="d-badge">' + esc(c.badge) + "</span>" + I.chev + "</span></a>";
  }
  function dealCard(c) {
    const w = whenText(c);
    return '<a class="dcard" href="#/kampanya/' + c.key + '"><span class="top">' + logoOpen(c.brand, " sm") + '</span><span class="nm">' + esc(c.b.name) + "</span>" + tagFor(c) + "</span>" +
      '<span class="bd">' + esc(c.badge) + '</span><span class="tt">' + esc(c.title) + '</span><span class="d-when ' + w.cls + '">' + w.t + "</span></a>";
  }
  const list = (items, opts) => items.length ? '<div class="list">' + items.map(c => dealRow(c, opts)).join("") + "</div>" : "";
  function empty(icon, title, text, btnHref, btnText) {
    return '<div class="empty"><div class="e-ic">' + icon + "</div><b>" + title + "</b><p>" + text + "</p>" + (btnHref ? '<a class="btn" href="' + btnHref + '">' + btnText + "</a>" : "") + "</div>";
  }
  function timeChips(t, base, hrefFor) {
    const tabs = [["all","Tümü"],["today","Bugün biter"],["week","7 gün içinde"],["soon","Yakında"],["new","Yeni"]];
    return tabs.map(([k, l]) => {
      const n = base.filter(c => inTime(c, k)).length;
      if (k === "new" && !n && t !== "new") return "";
      return '<a class="chip' + (t === k ? " on" : "") + '" href="' + hrefFor(k) + '">' + l + ' <span class="n">' + n + "</span></a>";
    }).join("");
  }
  function genderSelect() {
    return '<label class="chip-select' + (gender !== "all" ? " on" : "") + '"><span class="sr">Kimin için</span><select data-gender-select>' +
      GENDERS.map(([k, l]) => '<option value="' + k + '"' + (gender === k ? " selected" : "") + ">" + (k === "all" ? "Herkes için" : l) + "</option>").join("") + "</select></label>";
  }
  function perkChips(selected, attr, withCount) {
    return PERK_GROUPS.map(g => '<div class="pgroup"><div class="pg-title">' + esc(g.name) + '</div><div class="pchips">' + g.items.map(i => {
      const n = withCount ? ITEMS.filter(c => isLive(c) && genOK(c) && (c.perk || []).includes(i.k)).length + dealsFor(i.k).length : null;
      return '<button class="pchip' + (selected.has(i.k) ? " on" : "") + '" ' + attr + '="' + i.k + '" aria-pressed="' + selected.has(i.k) + '"><span class="ck"></span><span class="pc-t"><span class="pc-n">' + esc(i.name) + "</span>" +
        (i.sub || n != null ? '<span class="pc-s">' + esc(i.sub || "") + (n != null ? '<span class="pc-k">' + (n ? "<b>" + n + " kampanya</b>" : "şu an yok") + "</span>" : "") + "</span>" : "") + "</span></button>";
    }).join("") + "</div></div>").join("");
  }
  const perkCount = () => ITEMS.filter(c => isLive(c) && genOK(c) && c.perk && c.perk.some(p => userPerks.has(p))).length;
  function tile(p) {
    const n = catBrands(p.k);
    return '<a class="tile' + (watch.has(p.k) ? " watched" : "") + '" href="#/urun/' + p.k + '"><span class="ic">' + p.icon + '</span><span class="nm">' + esc(p.name) + "</span>" +
      '<span class="ct">' + (n ? "<b>" + n + "</b> mağaza" : "şu an yok") + "</span>" + (watch.has(p.k) ? '<i class="w-dot" aria-label="Takipte"></i>' : "") + "</a>";
  }
  function watchRow(k) {
    const p = PMAP[k]; if (!p) return "";
    const spec = specificFor(k), n = catBrands(k), d = brandsOf(spec).length, nn = newIn(spec.concat(generalFor(k)));
    return '<div class="store"><a href="#/urun/' + k + '" style="display:contents"><span class="logo" style="background:#f2f2ee;font-size:24px">' + p.icon + '</span><span class="s-main"><span class="s-nm">' + esc(p.name) +
      (nn ? ' <span class="tag new">' + nn + " yeni</span>" : "") + '</span><br><span class="s-sub">' + (n ? "<b>" + n + "</b> mağazada indirim" + (d ? " · " + d + " doğrudan" : "") : "Şu an kampanya yok") + "</span></span></a>" +
      '<button class="star-btn bell on" data-watch="' + k + '" aria-pressed="true" aria-label="' + esc(p.name) + ' takibini bırak">' + I.bell + "</button></div>";
  }
  function footerLinks() {
    return '<div class="foot-brand"><img src="assets/logo.svg" alt="Dipbu" width="60" height="22"><span>Fiyatın dibi bu.</span></div><nav class="foot-links" aria-label="Site bilgileri"><a href="#/hakkinda">Hakkımızda</a><a href="#/gizlilik">Gizlilik</a><a href="#/kosullar">Kullanım koşulları</a></nav>';
  }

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
      '<div class="onb-body"><div class="onb-hero"><img class="bm" src="assets/favicon.svg" alt="" width="64" height="64"><h1>Giyimden takıya, indirimler tek yerde</h1><p>' + brandN + ' mağazanın güncel kampanyaları. Ne almak istediğini seç, nerede indirimde olduğunu gör.</p></div>' +
      '<ul class="onb-points"><li><span>🧥</span>Ürüne göre: mont, bot, takı, parfüm…</li><li><span>📅</span>Ne zaman bitiyor, ne zaman başlıyor; takvimine hatırlatma</li><li><span>💳</span>Kartına ve operatörüne özel indirimler</li></ul>' +
      '<div class="onb-q">Kimin için bakıyorsun?</div><div class="options">' +
      GENDERS.map(([k, l, e]) => '<button class="opt' + (gender === k && onboarded ? " on" : "") + '" data-onb-gender="' + k + '"><span class="e">' + e + "</span>" + l + "</button>").join("") +
      "</div></div></div>" };
  }

  // --- Keşfet ---
  const dataAge = () => window.DATA_UPDATED ? Math.round((today0() - parseDay(window.DATA_UPDATED)) / 864e5) : 0;
  const freshText = () => { const a = dataAge(); return a <= 0 ? "bugün güncellendi" : a === 1 ? "dün güncellendi" : a + " gün önce güncellendi"; };
  function scrHome() {
    const live = ITEMS.filter(c => isLive(c) && vis(c));
    const ending = live.filter(c => c.st.kind === "active" && c.st.daysLeft <= 1).sort((a, b) => (favs.has(b.brand) - favs.has(a.brand)) || byPct(a, b));
    const todayN = live.filter(c => c.st.kind === "active" && c.st.daysLeft === 0).length;
    const fresh = live.filter(isNew).sort((a, b) => (favs.has(b.brand) - favs.has(a.brand)) || byPct(a, b));
    const seenB = new Set();
    const top = live.filter(c => c.pct > 0 && !c.perk && c.type !== "sezon").sort(byPct).filter(c => seenB.has(c.brand) ? false : seenB.add(c.brand)).slice(0, 8);
    const season = ITEMS.filter(c => c.type === "sezon" && genOK(c) && (c.st.kind === "soon" || (c.st.kind === "open" && c.st.started))).sort((a, b) => {
      const da = a.st.kind === "soon" ? a.st.startDate : a.st.started, db = b.st.kind === "soon" ? b.st.startDate : b.st.started; return da - db; });
    const stores = Object.keys(BRANDS).filter(k => liveFor(k).length).sort((a, b) => (favs.has(b) - favs.has(a)) || (liveFor(b).length - liveFor(a).length)).slice(0, 14);
    const pc = perkCount(), udeals = [...userPerks].reduce((n, k) => n + dealsFor(k).length, 0);
    const favNew = fresh.filter(c => favs.has(c.brand)).length;
    const watchList = [...watch].filter(k => PMAP[k]);
    const tiles = HOME_TILES.map(k => PMAP[k]).filter(Boolean).map(p => tile(p)).join("") +
      '<a class="tile more" href="#/kategoriler"><span class="ic">▦</span><span class="nm">Tümü</span><span class="ct">' + PRODUCTS.length + " kategori</span></a>";
    const tactics = topTactics();
    const quick = '<div class="chips quick">' +
      (tactics.length ? '<a class="chip" href="#/taktikler">🧠 Günün en akıllı alışverişi</a>' : "") +
      '<a class="chip" href="#/takvim">📅 İndirim takvimi</a>' +
      '<a class="chip" href="#/kuponlar">🏷️ Kupon kodları <span class="n">' + ITEMS.filter(c => c.code && isLive(c) && genOK(c)).length + "</span></a>" +
      (todayN ? '<a class="chip" href="#/kampanyalar?t=today">⏰ Bugün bitenler <span class="n">' + todayN + "</span></a>" : "") +
      (fresh.length ? '<a class="chip" href="#/kampanyalar?t=new">✨ Yeni <span class="n">' + fresh.length + "</span></a>" : "") + "</div>";
    const seasonRow = c => {
      const st = c.st.kind === "soon", d = st ? c.st.startDate : c.st.started;
      return '<a class="cal" href="#/kampanya/' + c.key + '"><span class="date' + (st ? "" : " live") + '"><b>' + d.getDate() + "</b><span>" + MON_S[d.getMonth()] + '</span></span><span class="c-main"><span class="c-nm">' + esc(c.b.name) +
        '</span><br><span class="c-sub">' + esc(c.badge) + " · " + (st ? (c.st.startIn === 1 ? "yarın başlıyor" : c.st.startIn + " gün sonra") : "indirim başladı") + "</span></span>" + I.chev + "</a>";
    };

    function seasonGroups(l) {   // aynı gün başlayan sezon indirimlerini tek satırda topla
      const m = new Map();
      l.forEach(c => { const d = c.st.kind === "soon" ? c.st.startDate : c.st.started, k = c.st.kind + isoDay(d); if (!m.has(k)) m.set(k, []); m.get(k).push(c); });
      return [...m.values()];
    }
    function seasonGroupRow(g) {
      const c = g[0], st = c.st.kind === "soon", d = st ? c.st.startDate : c.st.started;
      const names = g.map(x => x.b.name);
      return '<a class="cal" href="#/takvim"><span class="date' + (st ? "" : " live") + '"><b>' + d.getDate() + "</b><span>" + MON_S[d.getMonth()] + '</span></span><span class="c-main"><span class="c-nm">' + esc(names.slice(0, 3).join(", ")) + (names.length > 3 ? " +" + (names.length - 3) : "") +
        '</span><br><span class="c-sub">' + g.length + " mağaza · " + (st ? (c.st.startIn === 1 ? "yarın başlıyor" : c.st.startIn + " gün sonra") : "indirim başladı") + "</span></span>" + I.chev + "</a>";
    }

    return { tab: "kesfet", html: appbarRoot("") +
      '<div class="hello"><h2>Ne almak <span>istiyorsun?</span></h2><p>' + live.length + " aktif kampanya · " + brandsOf(live).length + " mağaza · " + freshText() +
        (favNew ? ' · <b class="hl">favori mağazalarında ' + favNew + " yeni</b>" : fresh.length ? ' · <b class="hl">son ziyaretinden beri ' + fresh.length + " yeni</b>" : "") + "</p></div>" +
      (dataAge() > EVERY + 1 ? '<div class="warn-box">Kampanyalar en son ' + dataDate() + " tarihinde kontrol edildi. Bazıları bitmiş olabilir; satın almadan önce mağazada doğrula.</div>" : "") +
      quick +
      (watchList.length ? '<section class="section" style="margin-top:12px">' + secHead("Takip ettiklerin", "Her açışta önce bunlar", "#/favoriler?s=urun", "Düzenle") + '<div class="list">' + watchList.map(watchRow).join("") + "</div></section>" : "") +
      '<section class="section" style="margin-top:' + (watchList.length ? "26px" : "6px") + '"><div class="tiles">' + tiles + "</div></section>" +
      (tactics.length ? '<section class="section">' + secHead("Günün en akıllı alışverişi", (tactics.length < 2 ? "Bugün birlikte geçerli kampanyalarla en çok kazandıran" : "1. sıradaki bugün en çok kazandıran · " + (tactics.length - 1) + " alternatif daha"), "#/taktikler", "Nasıl?") + '<div class="list">' + tactics.map(tacticRow).join("") + "</div></section>" : "") +
      (!watchList.length && !load("ir-hint", false) ? '<div class="hint"><span class="b-ic">🔔</span><span class="b-tx"><b>Aradığın ürünü takip et</b><span>Bir kategoriyi açıp “Takip et”e dokun; her girişte en üstte, yenileriyle birlikte görünsün.</span></span><button class="hint-x" data-hide-hint aria-label="İpucunu kapat">×</button></div>' : "") +
      '<section class="section">' +
        '<a class="banner" href="#/sana-ozel"><span class="b-ic">💳</span><span class="b-tx"><b>' + (userPerks.size ? (pc ? pc + " kampanya" : "") + (pc && udeals ? " + " : "") + (udeals ? udeals + " kart ödülü" : "") + (pc || udeals ? " sana özel" : "Sana özel kampanyalar") : "Kartına ve operatörüne özel") + "</b><span>" + (userPerks.size ? "Seçtiğin kart ve üyeliklerle geçenler" : "Banka kartı, Turkcell, Hopi, öğrenci… Seç, sana geçenleri gör") + "</span></span>" + I.chev + "</a>" +
        "</section>" +
      (fresh.length ? '<section class="section">' + secHead("Yeni eklenenler", "Son ziyaretinden beri listeye girenler", "#/kampanyalar?t=new", "Tümü") + '<div class="rail">' + fresh.slice(0, 10).map(dealCard).join("") + "</div></section>" : "") +
      (ending.length ? '<section class="section">' + secHead("Kaçırma, bitiyor", ending.length + " kampanya bugün ya da yarın bitiyor", "#/kampanyalar?t=week", "Bu hafta") + '<div class="rail">' + ending.slice(0, 10).map(dealCard).join("") + "</div></section>" : "") +
      (season.length ? '<section class="section">' + secHead("Sezon indirimleri", "Duyurulan başlangıç tarihleri", "#/takvim", "Takvim") + '<div class="list">' + seasonGroups(season).map(g => g.length === 1 ? seasonRow(g[0]) : seasonGroupRow(g)).join("") + "</div></section>" : "") +
      '<section class="section">' + secHead("En yüksek indirimler", "Her mağazanın en yüksek oranlı kampanyası", "#/kampanyalar?s=pct", "Tümü") + list(top) + "</section>" +
      '<section class="section">' + secHead("Mağazalar", "", "#/magazalar", "Tümü") + '<div class="strip">' + stores.map(k =>
        '<a class="schip" href="#/marka/' + k + '">' + logoOpen(k, "") + "<i>" + liveFor(k).length + '</i></span><span class="nm">' + esc(BRANDS[k].name) + "</span></a>").join("") + "</div></section>" +
      '<div class="btn-row" style="margin-top:22px"><a class="btn line" href="#/kampanyalar">Tüm kampanyalar</a><a class="btn line" href="#/takvim">' + I.cal + "Takvim</a></div>" +
      '<p class="note" style="text-align:center;margin-top:18px">Veriler ' + dataDate() + " tarihinde kontrol edildi. Satın almadan önce mağazada doğrula.</p>" + footerLinks() };
  }

  // --- Kategoriler (gruplu) ---
  function scrCategories() {
    const groups = PGROUPS.map(g => {
      const ps = PRODUCTS.filter(p => p.g === g.k);
      return ps.length ? '<div class="group-title">' + esc(g.name) + '</div><div class="tiles big">' + ps.map(p => tile(p)).join("") + "</div>" : "";
    }).join("");
    return { tab: "kategoriler", html: appbarRoot("Kategoriler") +
      browseSeg("urun") + '<p class="count">Ürünü seç, o üründe indirim yapan mağazaları gör. 🔔 ile takip ettiklerin Keşfet\'te en üstte çıkar.</p>' + groups };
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
    const w = watch.has(k);
    const lower = norm(p.name);
    return { tab: "kategoriler", html: appbarBack(p.name, "#/kategoriler",
        '<button class="watch-btn' + (w ? " on" : "") + '" data-watch="' + k + '" aria-pressed="' + w + '">' + I.bell + "<span>" + (w ? "Takipte" : "Takip et") + "</span></button>") +
      '<div class="chips">' + timeChips(t, base, href) + '<span class="divider-v"></span>' + genderSelect() + "</div>" +
      '<section class="section" style="margin-top:6px">' + secHead(p.icon + " Doğrudan " + esc(lower) + " indirimi", spec.length ? brandsOf(spec).length + " mağaza · " + spec.length + " kampanya" : "") +
        (spec.length ? list(spec) : empty("🔍", "Bu filtrede doğrudan " + esc(lower) + " kampanyası yok", "Aşağıda tüm ürünlerinde indirim yapan mağazalara bak; " + esc(lower) + " de dahil olabilir.")) + "</section>" +
      (gen.length ? '<section class="section">' + secHead("Mağazanın tamamında indirim", esc(p.name) + " de dahil olabilir · mağaza başına en iyi kampanya") +
        '<div class="list">' + gen.map(r => dealRow(r.best, { extra: r.more ? "+" + r.more + " kampanya" : "" })).join("") + "</div></section>" : "") };
  }

  // --- Mağazalar ---
  function storeRow(k) {
    const live = liveFor(k), soon = ITEMS.filter(c => c.brand === k && c.st.kind === "soon");
    const maxPct = live.reduce((m, c) => Math.max(m, c.pct || 0), 0);
    const anyLive = ITEMS.some(c => c.brand === k && isLive(c) && perkOK(c));
    const nn = newIn(live);
    const sub = live.length ? "<b>" + live.length + "</b> kampanya" + (maxPct ? " · %" + maxPct + "'e kadar" : "")
      : soon.length ? "İndirim başlıyor: " + fDay(soon[0].st.startDate)
      : anyLive && gender !== "all" ? GENDER_LABEL[gender] + " için kampanya yok" : "Şu an kampanya yok";
    return '<div class="store" data-name="' + esc(norm(BRANDS[k].name)) + '"><a href="#/marka/' + k + '" style="display:contents">' + logoOpen(k, "") + '</span><span class="s-main"><span class="s-nm">' + esc(BRANDS[k].name) +
      (nn ? ' <span class="tag new">' + nn + " yeni</span>" : "") + '</span><br><span class="s-sub">' + sub + "</span></span></a>" +
      '<button class="star-btn' + (favs.has(k) ? " on" : "") + '" data-fav="' + k + '" aria-pressed="' + favs.has(k) + '" aria-label="' + esc(BRANDS[k].name) + ' favori">' + I.star + "</button></div>";
  }
  function browseSeg(on) {
    return '<div class="seg" role="tablist" aria-label="Göz at"><a class="seg-b' + (on === "urun" ? " on" : "") + '" role="tab" aria-selected="' + (on === "urun") + '" href="#/kategoriler">Ürünler</a>' +
      '<a class="seg-b' + (on === "magaza" ? " on" : "") + '" role="tab" aria-selected="' + (on === "magaza") + '" href="#/magazalar">Mağazalar</a></div>';
  }
  const hasDeal = k => liveFor(k).length > 0 || ITEMS.some(c => c.brand === k && c.st.kind === "soon");
  function scrStores(params) {
    const allKeys = Object.keys(BRANDS).filter(k => ALL.some(c => c.brand === k)).sort((a, b) => BRANDS[a].name.localeCompare(BRANDS[b].name, "tr"));
    const kinds = Object.keys(KIND_LABEL).filter(t => allKeys.some(k => BRANDS[k].kind === t));
    const t = kinds.includes(params.t) ? params.t : "all";
    const keys = t === "all" ? allKeys : allKeys.filter(k => BRANDS[k].kind === t);
    const fav = keys.filter(k => favs.has(k));
    return { tab: "kategoriler", html:
      '<header class="appbar"><div class="appbar-in"><h1>Kategoriler</h1><a class="icon-btn" href="#/profil" aria-label="Profilim">' + I.user + "</a></div>" +
      '<div class="appbar-sub"><label class="search-field">' + I.search + '<span class="sr">Mağaza ara</span><input type="search" id="store-filter" placeholder="' + allKeys.length + ' mağaza içinde ara" autocomplete="off" enterkeyhint="search"></label></div></header>' +
      browseSeg("magaza") +
      '<div class="chips" style="padding-top:2px">' + [["all", "Hepsi", allKeys.length]].concat(kinds.map(k => [k, KIND_LABEL[k], allKeys.filter(x => BRANDS[x].kind === k).length])).map(([k, l, n]) =>
        '<a class="chip' + (t === k ? " on" : "") + '" href="#/magazalar' + (k === "all" ? "" : "?t=" + k) + '">' + l + ' <span class="n">' + n + "</span></a>").join("") + "</div>" +
      '<div id="store-list">' +
      (fav.length ? '<div class="group-title">★ Favorilerim</div><div class="list">' + fav.map(storeRow).join("") + "</div>" : "") +
      '<div class="group-title">' + (t === "all" ? "İndirimdeki mağazalar" : KIND_LABEL[t]) + " · A–Z</div><div class=\"list\">" + keys.filter(hasDeal).map(storeRow).join("") + "</div>" +
      (keys.some(k => !hasDeal(k)) ? '<div class="group-title">Şu an kampanyası olmayanlar</div><div class="list dim">' + keys.filter(k => !hasDeal(k)).map(storeRow).join("") + "</div>" : "") +
      '</div><div id="store-empty" hidden>' + empty("🔍", "Mağaza bulunamadı", "Farklı bir yazım dene.") + "</div>" };
  }

  // --- Mağaza detayı ---
  // Mağazanın kendi indirimli ürünler sayfası (varsa). Cinsiyete göre ayrılmışsa seçili cinsiyetinki.
  function saleUrl(k) {
    const v = BRANDS[k] && BRANDS[k].sale;
    if (!v) return "";
    return typeof v === "string" ? v : (gender !== "all" && v[gender]) || "";
  }
  function scrBrand(k, params) {
    const b = BRANDS[k]; if (!b) return scrNotFound();
    const all = ITEMS.filter(c => c.brand === k && vis(c)).sort(byPct);
    const prods = {};
    all.forEach(c => (c.prod || []).forEach(p => { prods[p] = (prods[p] || 0) + 1; }));
    const sel = params.u && (prods[params.u]) ? params.u : "all";
    const shown = sel === "all" ? all : all.filter(c => (c.prod || []).includes(sel));
    const chk = b.checked ? parseDay(b.checked) : null;
    const stale = chk && dDiff(chk, CTX.t0) >= EVERY + 3;
    const live = all.filter(isLive), maxPct = live.reduce((m, c) => Math.max(m, c.pct || 0), 0);
    const hidden = ITEMS.filter(c => c.brand === k && genOK(c) && !perkOK(c)).length;
    const chipKeys = Object.keys(prods).sort((a, c) => prods[c] - prods[a]);
    return { tab: "kategoriler", html: appbarBack(b.name, "#/magazalar",
        '<button class="icon-btn' + (favs.has(k) ? " on" : "") + '" data-fav="' + k + '" aria-pressed="' + favs.has(k) + '" aria-label="Favorilere ekle">' + I.star + "</button>") +
      '<div class="store-head">' + logoOpen(k, " lg") + '</span><div><div class="h-nm">' + esc(b.name) + '</div><div class="h-sub">' +
        (live.length ? live.length + " aktif kampanya" + (maxPct ? " · en yüksek %" + maxPct : "") : "Şu an aktif kampanya yok") + "</div></div></div>" +
      (saleUrl(k) ? '<div class="pad" style="margin-top:12px"><a class="btn block accent" href="' + esc(saleUrl(k)) + '" target="_blank" rel="noopener" data-out="' + k + '" data-sale="1">İndirimli ürünleri gör ' + I.ext + '</a><p class="sale-sub">Mağazanın kendi sayfasında açılır · <a href="' + esc(brandUrl(k)) + '" target="_blank" rel="' + relOut(b.aff) + '" data-out="' + k + '">ana sayfası</a></p></div>'
        : '<div class="pad" style="margin-top:12px"><a class="btn block" href="' + esc(brandUrl(k)) + '" target="_blank" rel="' + relOut(b.aff) + '" data-out="' + k + '">Mağazanın sitesine git ' + I.ext + "</a></div>") +
      (stale ? '<div class="warn-box">Bu mağazanın verisi ' + fLong(chk) + " tarihinde kontrol edildi. Satın almadan önce mağazanın sitesinde doğrula.</div>" : "") +
      (chipKeys.length > 1 ? '<div class="chips" style="margin-top:6px"><a class="chip' + (sel === "all" ? " on" : "") + '" href="#/marka/' + k + '">Hepsi <span class="n">' + all.length + "</span></a>" +
        chipKeys.map(p => '<a class="chip' + (sel === p ? " on" : "") + '" href="#/marka/' + k + "?u=" + p + '">' + esc(p === "genel" ? "Mağaza geneli" : PMAP[p] ? PMAP[p].name : p) + ' <span class="n">' + prods[p] + "</span></a>").join("") + "</div>" : '<div style="height:12px"></div>') +
      (shown.length ? list(shown, { noLogo: true }) : empty("🛍️", "Bu filtrede kampanya yok", gender !== "all" ? "“" + GENDER_LABEL[gender] + "” seçili. Profilinden “Herkes” seçersen tüm kampanyaları görürsün." : "")) +
      (hidden ? '<p class="note">Bu mağazanın ' + hidden + ' kart/üyelik kampanyası daha var. <a href="#/sana-ozel">Sana özel</a> sekmesinden kartını seçersen görünür.</p>' : "") };
  }

  // --- Sana özel ---
  // Kart ödülleri (sektör kampanyaları): yalnızca başlamış ve bitmemiş olanlar
  function dealsFor(k) {
    const t0 = today0();
    return CARD_DEALS.filter(d => d.perk === k && parseDay(d.start) <= t0 && parseDay(d.end) >= t0);
  }
  function cardDealBox(d) {
    const e = parseDay(d.end), left = Math.round((e - today0()) / 864e5);
    return '<div class="cdeal"><div class="cd-top"><span class="cd-tag">Kart ödülü · tüm mağazalar</span><span class="cd-when' + (left <= 3 ? " hot" : "") + '">' +
      (left === 0 ? "Bugün bitiyor" : left + " gün kaldı · " + e.getDate() + " " + MONTHS[e.getMonth()]) + "</span></div>" +
      "<b>" + esc(d.title) + "</b><p>" + esc(d.rule) + "</p>" +
      '<ul><li>📍 ' + esc(d.where) + "</li><li>✅ " + esc(d.join) + "</li></ul>" +
      '<p class="cd-note">' + esc(d.note) + '</p></div>';
  }
  function scrPerks(params) {
    const preview = params.goster && PERKS[params.goster] && !userPerks.has(params.goster) ? params.goster : null;
    const order = PERK_GROUPS.flatMap(g => g.items.map(i => i.k));
    const show = order.filter(k => userPerks.has(k) || k === preview);
    const sections = show.map(k => {
      const l = ITEMS.filter(c => isLive(c) && genOK(c) && (c.perk || []).includes(k)).sort((a, b) => (a.type === "taksit") - (b.type === "taksit") || byPct(a, b));
      const deals = dealsFor(k);
      return '<section class="section">' + secHead(esc(PERKS[k].name) + (PERKS[k].sub ? ' <span class="muted" style="font-size:15px;font-weight:600">' + esc(PERKS[k].sub) + "</span>" : ""), (l.length ? l.length + " mağaza kampanyası" : deals.length ? "" : "0 kampanya") + (deals.length ? (l.length ? " + " : "") + deals.length + " kart ödülü" : "") + (k === preview ? " · önizleme" : "")) +
        (k === preview ? '<div class="pad" style="margin-bottom:10px"><button class="btn block accent" data-perk="' + k + '">' + esc(PERKS[k].name) + " — profilime ekle</button></div>" : "") +
        deals.map(cardDealBox).join("") +
        (l.length ? list(l) : deals.length ? '<p class="note" style="margin-top:10px">Bu karta özel mağaza kampanyası şu an yok; yukarıdaki ödül, mağazanın kendi indirimiyle birlikte de kazanılabilir.</p>'
          : empty("🕊️", "Şu an aktif kampanya yok", "Yeni kampanya geldiğinde burada görünecek.")) + "</section>";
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
      '<p class="note">DenizBank kredi kartları 6 Aralık 2026 itibarıyla Maximum programında; DenizBank kartın varsa Maximum seçeneğini işaretle. Turkcell kampanyalarında operatörün sitesinde bitiş tarihi yazmıyor; mağazada sormanı öneririz. Taksit kampanyaları indirim değil, ödeme kolaylığıdır. Seçimlerin sadece bu cihazda saklanır.</p>' };
  }

  // --- Favoriler: Kampanyalarım · Mağazalarım · Ürünlerim ---
  function scrFavs(params) {
    const seg = params.s === "magaza" ? "magaza" : params.s === "urun" ? "urun" : "kampanya";
    const keys = [...saved];
    const liveSaved = keys.map(k => BYKEY[k]).filter(c => c && c.st.kind !== "expired").sort(byEnd);
    const gone = keys.length - liveSaved.length;
    const favStores = Object.keys(BRANDS).filter(k => favs.has(k)).sort((a, b) => BRANDS[a].name.localeCompare(BRANDS[b].name, "tr"));
    const watchList = [...watch].filter(k => PMAP[k]);
    const shareBtn = seg === "kampanya" && liveSaved.length ? '<button class="icon-btn" data-share-list aria-label="Listeyi paylaş">' + I.share + "</button>" : "";
    let body;
    if (seg === "kampanya") {
      body = liveSaved.length ? list(liveSaved) +
          '<div class="pad" style="margin-top:14px"><button class="btn block line" data-share-list>' + I.share + " Listeyi paylaş (WhatsApp vb.)</button></div>"
        : empty("♡", "Henüz kayıtlı kampanya yok", "Bir kampanyayı açıp “Kaydet”e dokun; burada toplansın, istersen WhatsApp'tan paylaş.", "#/", "Kampanyalara göz at");
      if (gone) body += '<p class="note">' + gone + ' kaydının süresi doldu. <button class="link-btn" data-clear-gone>Temizle</button></p>';
    } else if (seg === "magaza") {
      body = favStores.length ? '<div class="list">' + favStores.map(storeRow).join("") + "</div>"
        : empty("☆", "Favori mağazan yok", "Mağaza sayfasında ★'a dokun; favorilerinin yeni kampanyaları Keşfet'te önce görünsün.", "#/magazalar", "Mağazalara git");
    } else {
      body = watchList.length ? '<div class="list">' + watchList.map(watchRow).join("") + "</div>"
        : empty("🔔", "Takip ettiğin ürün yok", "Bir kategoriyi açıp “Takip et”e dokun; Keşfet'te en üstte, yenileriyle birlikte görünsün.", "#/kategoriler", "Kategorilere git");
    }
    const seg3 = [["kampanya","Kampanyalar",liveSaved.length,"#/favoriler"],["magaza","Mağazalar",favStores.length,"#/favoriler?s=magaza"],["urun","Ürünler",watchList.length,"#/favoriler?s=urun"]];
    return { tab: "fav", html: appbarRoot("Favoriler", shareBtn) +
      '<div class="chips">' + seg3.map(([k, l, n, h]) => '<a class="chip' + (seg === k ? " on" : "") + '" href="' + h + '">' + l + ' <span class="n">' + n + "</span></a>").join("") + "</div>" + body };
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
      '<a class="store" href="#/urun/' + p.k + '"><span class="logo" style="background:#f2f2ee;font-size:24px">' + p.icon + '</span><span class="s-main"><span class="s-nm">' + esc(p.name) + '</span><br><span class="s-sub">' + catBrands(p.k) + " mağazada indirim</span></span>" + I.chev + "</a>").join("") + "</div></section>";
    if (bMatch.length) h += '<section class="section">' + secHead("Mağazalar") + '<div class="list">' + bMatch.map(storeRow).join("") + "</div></section>";
    h += '<section class="section">' + secHead("Kampanyalar", deals.length + " sonuç") + (deals.length ? list(deals.slice(0, 60)) : empty("🔍", "Kampanya bulunamadı", "Daha kısa ya da farklı bir kelime dene: “mont”, “bot”, “koton”…")) + "</section>";
    return h;
  }
  function scrSearch(params) {
    const q = params.q || "";
    return { noTab: true, html:
      '<header class="appbar"><div class="appbar-in"><button class="icon-btn" data-back="#/" aria-label="Geri">' + I.back + '</button>' +
      '<label class="search-field" style="margin-right:8px">' + I.search + '<span class="sr">Ara</span><input type="search" id="q" value="' + esc(q) + '" placeholder="Mont, bot, takı, mağaza ara…" autocomplete="off" enterkeyhint="search"></label>' +
      '<button class="clear-btn" data-clear-q aria-label="Aramayı temizle"' + (q ? "" : " hidden") + ">×</button></div></header>" +
      '<div id="results">' + searchResults(q) + "</div>", after: () => { const el = document.getElementById("q"); if (el && !q) setTimeout(() => el.focus(), 60); } };
  }

  // --- Kuponlar ---
  const WELCOME_RE = /ilk (alışveriş|sipariş)|yeni üye|uygulamada|uygulamaya özel|üyelikle/i;
  function couponCard(c) {
    const w = whenText(c), aff = c.aff || c.b.aff;
    return '<div class="coupon"><a class="cp-top" href="#/kampanya/' + c.key + '">' + logoOpen(c.brand, " sm") + '</span><span class="cp-nm">' + esc(c.b.name) + "</span>" + tagFor(c) +
      '<span class="cp-bd">' + esc(c.badge) + "</span></a>" +
      '<p class="cp-tt">' + esc(c.title) + "</p>" +
      '<div class="cp-code"><code>' + esc(c.code) + '</code><button class="copy-btn" data-copy="' + esc(c.code) + '">Kopyala</button></div>' +
      '<a class="btn block accent" href="' + esc(outUrl(c)) + '" target="_blank" rel="' + relOut(aff) + '" data-copygo="' + esc(c.code) + '" data-out="' + c.brand + '" data-ck="' + c.key + '">Kopyala ve mağazaya git ' + I.ext + "</a>" +
      '<span class="cp-when d-when ' + w.cls + '">' + w.t + " · " + CH[c.channel] + "</span></div>";
  }
  function scrCoupons() {
    const codes = ITEMS.filter(c => c.code && isLive(c) && genOK(c)).sort((a, b) => (favs.has(b.brand) - favs.has(a.brand)) || byEnd(a, b));
    const welcome = ITEMS.filter(c => !c.code && isLive(c) && vis(c) && (c.type === "kupon" || WELCOME_RE.test(c.title))).sort((a, b) => (favs.has(b.brand) - favs.has(a.brand)) || byEnd(a, b));
    return { tab: "kuponlar", html: appbarRoot("Kuponlar") +
      (topTactics().length ? '<div class="section" style="margin-top:14px"><a class="banner" href="#/taktikler"><span class="b-ic">🧠</span><span class="b-tx"><b>Kodu indirimle birleştir</b><span>Günün en akıllı alışverişi: birlikte geçerli kampanyalar</span></span>' + I.chev + "</a></div>" : "") +
      '<p class="count" style="padding-top:14px"><b>' + codes.length + "</b> kupon kodu · " + brandsOf(codes).length + " mağaza. Kodu kopyala, mağazanın sepetindeki “indirim kodu” alanına yapıştır.</p>" +
      '<section class="section" style="margin-top:6px">' + secHead("Kod ile indirim", "Bitişi en yakın olan önce · favori mağazaların en üstte") +
        (codes.length ? '<div class="coupons">' + codes.map(couponCard).join("") + "</div>" : empty("🏷️", "Şu an geçerli kod yok", "Yeni kod geldiğinde burada görünecek.")) + "</section>" +
      (welcome.length ? '<section class="section">' + secHead("Yeni üyeye ve uygulamaya özel", "Kod gerekmez; üye olunca ya da uygulamada otomatik uygulanır") + list(welcome) + "</section>" : "") +
      '<p class="note">Türkiye\'de mağazaların çoğu indirimi kod istemeden sepette otomatik uygular; bu yüzden kod sayısı sınırlıdır. Kullanım koşulu ve alt limit mağazaya göre değişir.</p>' };
  }

  // --- Haftanın akıllı alışverişleri ---
  function scrTactics() {
    const l = topTactics(), t0 = CTX.t0, t6 = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + 6);
    return { tab: "kesfet", html: appbarBack("Akıllı alışveriş", "#/") +
      '<div class="hello"><h2>Günün <span>en akıllı alışverişi</span></h2><p>' + fLong(t0) + " · " + (gender !== "all" ? GENDER_LABEL[gender] + " için" : "herkes için") + "</p></div>" +
      (l.length ? '<div class="list" style="margin-top:14px">' + l.map(tacticRow).join("") + "</div>" : empty("🧠", "Bugün uygun öneri yok", "Birlikte geçerli kampanya bulunca burada göstereceğiz.")) +
      (!userPerks.size ? '<div class="section" style="margin-top:14px"><a class="banner" href="#/sana-ozel"><span class="b-ic">💳</span><span class="b-tx"><b>Turkcell, Hopi, kart avantajını da kat</b><span>Seçersen, birlikte geçerli olanlar önerilere eklenir</span></span>' + I.chev + "</a></div>" : "") +
      '<div class="why" style="margin-top:18px"><b>Nasıl seçiyoruz?</b>Yalnızca koşullarında birlikte geçerli olduğu açıkça yazan kampanyaları birleştiriyoruz (“ek indirim”, “tüm indirimlere ek” gibi). Birlikte kullanılıp kullanılamadığı belli olmayan kampanyaları asla birleştirmiyoruz. İçindeki bir kampanya bittiğinde taktik listeden kalkar. Sıralama örnek sepetteki toplam indirime göredir; 1. öneri en çok kazandıranıdır. Sana özel bölümünde seçtiğin kart ve üyeliklerden (Turkcell, Hopi…) yalnızca koşullarında “tüm indirimlere ek” yazanlar önerilere girer.</div>' +
      '<p class="note">Hesaplar örnektir ve “varan” oranların en iyi durumunu gösterir; son tutarı mağazanın sepeti belirler.</p>' };
  }
  function scrTactic(id) {
    const t = tacticsAll().find(x => x.id === id);
    if (!t) return scrNotFound("Bu öneri artık geçerli değil; içindeki kampanyalardan biri bitmiş olabilir.");
    const w = tacticWhen(t), aff = t.b.aff;
    track("tactic_view", { id: t.id });
    return { noTab: true, html: appbarBack("Akıllı alışveriş", "#/taktikler") +
      '<div class="dt"><a class="dt-head" href="#/marka/' + t.brand + '">' + logoOpen(t.brand, " lg") + '</span><span><span class="h-nm">' + esc(t.b.name) + '</span><br><span class="h-sub">' + t.steps.length + " adımlık taktik</span> " + perkTag(t) + "</span></a>" +
      '<div class="dt-badge">' + pctTxt(t) + '</div><h2 class="dt-title">' + esc(t.title) + "</h2></div>" +
      '<div class="calc"><div class="calc-h">Örnek hesap</div>' + (() => {
        const pr = t.lines.filter(x => !x.back), bk = t.lines.find(x => x.back);
        return pr.map((x, i) => '<div class="calc-row' + (i === pr.length - 1 ? " fin" : "") + '"><span>' + esc(i === pr.length - 1 ? (pr.length > 1 ? x.l + " → ödeyeceğin" : "Ödeyeceğin") : x.l) + "</span><b>" + tl(x.v) + "</b></div>").join("") +
          (bk ? '<div class="calc-row back"><span>' + esc(bk.l) + "</span><b>+" + tl(bk.v) + '</b></div><div class="calc-row"><span>Net maliyet</span><b>' + tl(t.price - t.back) + "</b></div>" : "");
      })() + "</div>" +
      '<section class="section">' + secHead("Nasıl yapılır?", w.t) + '<ol class="steps">' + t.steps.map((x, i) =>
        '<li class="step"><span class="step-n">' + (i + 1) + '</span><div class="step-b"><p>' + esc(x.do) + "</p>" +
        (x.c.code ? '<div class="cp-code"><code>' + esc(x.c.code) + '</code><button class="copy-btn" data-copy="' + esc(x.c.code) + '">Kopyala</button></div>' : "") +
        '<a class="step-c" href="#/kampanya/' + x.c.key + '">' + esc(x.c.badge) + " · " + esc(x.c.title) + " · " + whenText(x.c).t + "</a></div></li>").join("") + "</ol></section>" +
      '<div class="why"><b>✓ Neden birlikte geçerli?</b>' + esc(t.why) + "</div>" +
      '<p class="note">' + esc(t.warn) + " Hesap örnektir ve “varan” oranların en iyi durumunu gösterir; son tutarı mağazanın sepeti belirler. Kampanyalar mağaza tarafından değiştirilebilir.</p>" +
      '<div class="actionbar"><div class="actionbar-in">' + (t.code ? '<button class="btn line" data-copy="' + esc(t.code) + '">Kodu kopyala</button>' : "") +
      '<a class="btn accent" href="' + esc(outUrl(t.first)) + '" target="_blank" rel="' + relOut(aff) + '"' + (t.code ? ' data-copygo="' + esc(t.code) + '"' : "") + ' data-out="' + t.brand + '" data-ck="' + t.id + '">Mağazaya git ' + I.ext + "</a></div></div>" };
  }

  // --- Tüm kampanyalar (ve "şu gün bitenler") ---
  function scrAll(params) {
    if (params.gun && /^\d{4}-\d\d-\d\d$/.test(params.gun)) {
      const d = parseDay(params.gun);
      const l = ITEMS.filter(c => vis(c) && c.st.kind === "active" && sameDay(c.st.endDate, d)).sort((a, b) => (favs.has(b.brand) - favs.has(a.brand)) || byPct(a, b));
      return { tab: "kesfet", html: appbarBack(fDay(d) + " bitenler", "#/takvim") +
        '<p class="count" style="padding-top:14px"><b>' + l.length + "</b> kampanyanın son günü " + fLong(d) + ". Favori mağazaların önce.</p>" +
        (l.length ? list(l) : empty("🗓️", "Bu güne biten kampanya yok", "", "#/takvim", "Takvime dön")) };
    }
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

  // --- İndirim takvimi ---
  function scrCalendar() {
    const t0 = CTX.t0;
    const started = ITEMS.filter(c => c.type === "sezon" && genOK(c) && c.st.kind === "open" && c.st.started).sort((a, b) => a.st.started - b.st.started);
    let out = "";
    let shown = 0;
    for (let i = 0; i <= 30; i++) {
      const d = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i);
      const starts = ITEMS.filter(c => c.st.kind === "soon" && genOK(c) && sameDay(c.st.startDate, d));
      const ends = ITEMS.filter(c => c.st.kind === "active" && vis(c) && sameDay(c.st.endDate, d));
      if (!starts.length && !ends.length) continue;
      shown++;
      const favEnds = ends.filter(c => favs.has(c.brand) || saved.has(c.key)).sort(byPct);
      const rest = ends.filter(c => !favs.has(c.brand) && !saved.has(c.key));
      const restBrands = brandsOf(rest);
      const label = i === 0 ? "Bugün" : i === 1 ? "Yarın" : WD[d.getDay()];
      out += '<section class="day"><div class="day-head"><span class="dh-d"><b>' + d.getDate() + "</b>" + MON_S[d.getMonth()] + '</span><span class="dh-t"><b>' + label + "</b>" + (i > 1 ? "" : " · " + fDay(d)) + "</span></div><div class=\"list\">" +
        starts.map(c => '<div class="ev"><a class="ev-main" href="#/kampanya/' + c.key + '">' + logoOpen(c.brand, " sm") + '</span><span class="ev-tx"><b>' + esc(c.b.name) + ' indirimi başlıyor</b><span>' + esc(c.badge) + " · " + esc(c.title) + "</span></span></a>" +
          '<button class="star-btn bell" data-remind="' + c.key + '" aria-label="' + esc(c.b.name) + ' için hatırlatma kur">' + I.bell + "</button></div>").join("") +
        favEnds.map(c => dealRow(c, { extra: favs.has(c.brand) ? "★ favori" : "kayıtlı" })).join("") +
        (rest.length ? '<a class="ev ev-more" href="#/kampanyalar?gun=' + isoDay(d) + '"><span class="stack">' + restBrands.slice(0, 3).map(k => logoOpen(k, " sm") + "</span>").join("") + '</span><span class="ev-tx"><b>' +
          rest.length + " kampanya bitiyor</b><span>" + esc(restBrands.slice(0, 3).map(k => BRANDS[k].name).join(", ")) + (restBrands.length > 3 ? " ve " + (restBrands.length - 3) + " mağaza daha" : "") + "</span></span>" + I.chev + "</a>" : "") +
        "</div></section>";
    }
    return { tab: "kesfet", html: appbarBack("İndirim takvimi", "#/") +
      '<p class="count" style="padding-top:14px">Önümüzdeki 30 gün: hangi indirim ne zaman başlıyor, hangisi ne zaman bitiyor. 🔔 ile telefonunun takvimine hatırlatma ekle.</p>' +
      (started.length ? '<section class="section" style="margin-top:8px">' + secHead("Şu an süren sezon indirimleri", "") + list(started) + "</section>" : "") +
      (shown ? '<div style="margin-top:16px">' + out + "</div>" : empty("🗓️", "Önümüzdeki günlerde kayıtlı tarih yok", "Yeni tarih açıklandığında burada görünecek.")) +
      '<p class="note">Sezon indirimi tarihleri markaların duyurularına ve haberlere dayanır; mağaza değiştirebilir. Favori mağazalarının ve kaydettiğin kampanyaların bitişleri tek tek gösterilir.</p>' };
  }

  // --- Kampanya detayı ---
  function remindInfo(c) {
    const s = c.st;
    if (s.kind === "soon") return { date: s.startDate, hour: 9, title: c.b.name + " indirimi bugün başlıyor", label: "Başlayınca hatırlat", when: fLong(s.startDate) + " sabah 09:00" };
    if (s.kind === "active" && s.daysLeft >= 1) return { date: s.endDate, hour: 10, title: c.b.name + ": kampanyanın son günü", label: "Bitmeden hatırlat", when: "son gün, " + fLong(s.endDate) + " saat 10:00" };
    if (s.kind === "active" && s.daysLeft === 0 && new Date().getHours() < 17) return { date: s.endDate, hour: 18, title: c.b.name + ": kampanya bu gece bitiyor", label: "Akşam hatırlat (18:00)", when: "bugün saat 18:00" };
    return null;
  }
  function scrDeal(key) {
    const c = BYKEY[key];
    if (!c) return scrNotFound("Bu kampanya artık listede yok.");
    const b = c.b, s = c.st;
    const chkS = c.checked || b.checked, chk = chkS ? parseDay(chkS) : null, src = c.src || b.src;
    let timer;
    if (s.kind === "expired") timer = '<div class="timer"><span class="t-ic">⌛</span><div><b>Süresi doldu</b><span>Son gün ' + fLong(parseDay(c.end)) + "</span></div></div>";
    else if (s.kind === "soon") timer = '<div class="timer start"><span class="t-ic">🗓️</span><div><b>' + (s.startIn === 1 ? "Yarın başlıyor" : s.startIn + " gün sonra başlıyor") + "</b><span>" + fLong(s.startDate) + " · tarih haber kaynağına göre</span></div></div>";
    else if (s.kind === "open" && s.started) timer = '<div class="timer start"><span class="t-ic">🛍️</span><div><b>İndirim başladı</b><span>' + fLong(s.started) + " başladı · bitiş tarihi açıklanmadı</span></div></div>";
    else if (s.kind === "open") timer = '<div class="timer"><span class="t-ic">⏳</span><div><b>Bitiş tarihi açıklanmamış</b><span>Kampanya sona ermiş olabilir, mağazada sor</span></div></div>';
    else {
      const d = s.daysLeft, h = Math.floor(s.msLeft % DAY / 3600000), hh = Math.floor(s.msLeft / 3600000);
      timer = '<div class="timer' + (d <= 1 ? " hot" : "") + '"><span class="t-ic">⏰</span><div><b>' +
        (d === 0 ? "Bugün bitiyor · " + hh + " saat kaldı" : d === 1 ? "Yarın bitiyor" : d + " gün " + h + " saat kaldı") + "</b><span>Son gün " + fLong(s.endDate) + "</span></div></div>";
    }
    const r = remindInfo(c);
    const prodTxt = (c.prod || []).map(p => p === "genel" ? "Mağazanın geneli" : PMAP[p] ? PMAP[p].name : p).join(", ");
    const genTxt = (c.gen || []).length >= 3 ? "Herkes" : (c.gen || []).map(g => GENDER_LABEL[g]).join(", ");
    const isSaved = saved.has(c.key);
    const others = ITEMS.filter(x => x.brand === c.brand && x.key !== c.key && vis(x)).length;
    const aff = c.aff || b.aff;
    const toSale = !aff && !c.code && c.type === "indirim" && (c.prod || []).includes("genel") && c.channel !== "magaza" && isLive(c) && !!saleUrl(c.brand);
    const report = SITE.email ? ' · <a href="mailto:' + esc(SITE.email) + "?subject=" + encodeURIComponent("Hata bildirimi: " + b.name) + "&body=" + encodeURIComponent(c.title + "\n" + siteUrl() + "#/kampanya/" + c.key + "\n\nSorun: ") + '">Hata bildir</a>' : "";
    return { noTab: true, html: appbarBack(b.name, "#/marka/" + c.brand, '<button class="icon-btn" data-share="' + c.key + '" aria-label="Paylaş">' + I.share + "</button>") +
      '<div class="dt"><a class="dt-head" href="#/marka/' + c.brand + '">' + logoOpen(c.brand, " lg") + '</span><span><span class="h-nm">' + esc(b.name) + '</span><br><span class="h-sub">' + TYPE[c.type] + "</span></span></a>" +
      '<div class="dt-badge">' + esc(c.badge) + '</div><h2 class="dt-title">' + esc(c.title) + "</h2></div>" +
      timer +
      (r ? '<div class="pad" style="margin-top:10px"><button class="btn block line remind" data-remind="' + c.key + '">' + I.bell + esc(r.label) + "</button></div>" : "") +
      '<div class="info">' +
        (c.code ? '<div class="info-row"><span class="k">Kupon kodu</span><span class="code-box"><code>' + esc(c.code) + '</code><button class="copy-btn" data-copy="' + esc(c.code) + '">Kopyala</button></span></div>' : "") +
        (c.perk ? '<div class="info-row"><span class="k">Kimler için</span><span class="v">' + esc(c.perk.map(p => PERKS[p] ? PERKS[p].name + (PERKS[p].sub ? " (" + PERKS[p].sub + ")" : "") : p).join(", ")) + "</span></div>" : "") +
        '<div class="info-row"><span class="k">Nerede geçerli</span><span class="v">' + CH[c.channel] + "</span></div>" +
        '<div class="info-row"><span class="k">Ürün</span><span class="v">' + esc(prodTxt) + "</span></div>" +
        '<div class="info-row"><span class="k">Cinsiyet</span><span class="v">' + esc(genTxt) + "</span></div>" +
      "</div>" +
      '<p class="note">Koşullar ve stok mağazanın sitesinde geçerlidir; satın almadan önce kontrol et. ' + (c.type === "sezon" ? "Başlangıç tarihi duyurulara dayanır; değişebilir. " : "") +
        (chk ? "Son kontrol: " + fDay(chk) + ". " : "") + report + "</p>" +
      (others ? '<div class="section" style="margin-top:16px"><a class="banner" href="#/marka/' + c.brand + '">' + logoOpen(c.brand, "") + '</span><span class="b-tx"><b>Diğer ' + esc(b.name) + " kampanyaları</b><span>" + others + " kampanya daha</span></span>" + I.chev + "</a></div>" : "") +
      '<div class="actionbar"><div class="actionbar-in"><button class="btn line' + (isSaved ? " saved" : "") + '" data-save="' + c.key + '" aria-pressed="' + isSaved + '">' + I.heart + (isSaved ? "Kaydedildi" : "Kaydet") + "</button>" +
      '<a class="btn accent" href="' + esc(toSale ? saleUrl(c.brand) : outUrl(c)) + '" target="_blank" rel="' + relOut(aff) + '" data-out="' + c.brand + '" data-ck="' + c.key + '">' + (toSale ? "İndirimli ürünleri gör " : "Mağazaya git ") + I.ext + "</a></div></div>" };
  }

  // --- Profil ---
  function scrProfile() {
    return { tab: "", html: appbarBack("Profilim", "#/") +
      '<section class="section" style="margin-top:18px">' + secHead("Kimin için bakıyorsun?", "Listeler buna göre süzülür") + '<div class="options">' +
        GENDERS.map(([k, l, e]) => '<button class="opt' + (gender === k ? " on" : "") + '" data-set-gender="' + k + '" aria-pressed="' + (gender === k) + '"><span class="e">' + e + "</span>" + l + "</button>").join("") + "</div></section>" +
      '<section class="section">' + secHead("Kartlarım ve üyeliklerim", "Seçtiklerine özel kampanyalar görünür") + perkChips(userPerks, "data-perk", false) + "</section>" +
      '<section class="section"><div class="p-card" style="padding:0">' +
        '<a class="p-row" href="#/favoriler"><span>Favorilerim</span>' + I.chev + "</a>" +
        '<a class="p-row" href="#/favoriler?s=urun"><span>Takip ettiğim ürünler</span>' + I.chev + "</a>" +
        '<a class="p-row" href="#/takvim"><span>İndirim takvimi</span>' + I.chev + "</a>" +
        '<a class="p-row" href="#/hosgeldin"><span>Tanıtımı yeniden göster</span>' + I.chev + "</a>" +
      "</div></section>" +
      '<section class="section"><div class="p-card" style="padding:0">' +
        '<a class="p-row" href="#/hakkinda"><span>Hakkımızda' + (SITE.email ? " ve iletişim" : "") + "</span>" + I.chev + "</a>" +
        '<a class="p-row" href="#/gizlilik"><span>Gizlilik ve çerezler</span>' + I.chev + "</a>" +
        '<a class="p-row" href="#/kosullar"><span>Kullanım koşulları</span>' + I.chev + "</a>" +
        '<button class="p-row danger" data-reset><span id="reset-label">Bu cihazdaki tüm tercihlerimi sil</span></button>' +
      "</div></section>" +
      '<p class="note">Hesap ve giriş yok: tercihlerin, favorilerin ve kayıtların sadece bu cihazın tarayıcısında saklanır. Kampanya verileri ' + dataDate() + " tarihinde kontrol edildi.</p>" };
  }

  // --- Bilgi sayfaları ---
  function scrInfo(page) {
    const upd = "13 Aralık 2026";
    const pages = {
      hakkinda: ["Hakkımızda",
        "<h3>Dipbu nedir?</h3><p>Giyim, ayakkabı, iç giyim, spor, takı ve kozmetik mağazalarının güncel kampanyalarını tek yerde toplayan bağımsız bir rehberdir. Ürün satmıyoruz; “Mağazaya git” seni mağazanın kendi sitesine götürür.</p>" +
        "<h3>Veriler nereden geliyor?</h3><p>Kampanyalar mağazaların, bankaların ve operatörlerin kamuya açık duyurularından derlenir. Her kampanyanın altında son kontrol tarihi yazar. Bitiş tarihi ya da koşulu çelişkili olan kayıtları listeye almayız.</p>" +
        "<h3>Doğruluk</h3><p>Mağazalar kampanyaları önceden haber vermeden değiştirebilir ya da bitirebilir. Fiyat, stok ve koşullar için son söz mağazanındır; satın almadan önce mağazanın sitesinde ya da mağazada kontrol et.</p>" +
        "<h3>Nasıl para kazanıyoruz?</h3><p>Bazı mağaza bağlantıları satış ortaklığı (affiliate) bağlantısı olabilir. Bu bağlantıdan alışveriş yaparsan mağaza bize küçük bir komisyon ödeyebilir; senin ödediğin fiyat değişmez. Hangi kampanyanın listeleneceğine ya da sıralamaya komisyon karar vermez.</p>" +
        "<h3>Markalar ve logolar</h3><p>Sitede geçen marka adları ve logoları sahiplerine aittir; yalnızca mağazayı tanımanı kolaylaştırmak için gösterilir. Logolar mağazaların kendi sitelerindeki simgelerden otomatik alınır; alınamazsa renkli harf kutusu görünür. Dipbu listelenen markalarla resmi bir bağa sahip değildir. Logosunun kaldırılmasını isteyen marka bize ulaşırsa kaldırırız.</p>" +
        (SITE.email ? '<h3>İletişim</h3><p>Öneri, hata bildirimi ya da kampanya eklemek için: <a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a></p>" : "")],
      gizlilik: ["Gizlilik ve çerezler",
        "<p>Son güncelleme: " + upd + "</p>" +
        "<h3>Kişisel veri istemiyoruz</h3><p>Sitede hesap ya da giriş yoktur. Adını, telefonunu, e-postanı ya da kart numaranı istemiyoruz.</p>" +
        "<h3>Tercihlerin cihazında kalır</h3><p>Seçtiğin cinsiyet filtresi, kart ve üyelik seçimlerin, favori mağazaların, kaydettiğin kampanyalar, takip ettiğin ürünler ve son aramaların yalnızca senin cihazındaki tarayıcı hafızasında (localStorage) saklanır; sunucumuza gönderilmez. Profil sayfasındaki “Bu cihazdaki tüm tercihlerimi sil” ile hepsini silebilirsin. Kart seçimi yalnızca “Bonus kartım var” gibi bir işarettir; kart bilgisi değildir.</p>" +
        "<h3>Çerezler</h3><p>" + (SITE.ga4 ? "Yalnızca izin verirsen, siteyi geliştirmek için Google Analytics ile anonim kullanım istatistikleri (hangi sayfaların açıldığı, mağaza bağlantılarına kaç kez tıklandığı gibi) toplanır ve bunun için Google çerezleri kullanılır. İzin vermezsen bu çerezler yüklenmez. Kararını değiştirmek için Profil'den tercihlerini silebilirsin." : "Kendi çerezimizi kullanmıyoruz ve reklam ya da analiz amaçlı takip yapmıyoruz.") + "</p>" +
        (SITE.logos ? "<h3>Mağaza logoları</h3><p>Mağaza logoları Google'ın site simgesi hizmeti üzerinden yüklenir. Bu sırada tarayıcın, her internet isteğinde olduğu gibi, Google'a IP adresi gibi teknik bilgileri iletir; kimliğini ya da tercihlerini göndermeyiz.</p>" : "") +
        "<h3>Barındırma</h3><p>Site GitHub Pages üzerinde yayınlanır. GitHub, güvenlik amacıyla ziyaretçilerin IP adresi gibi teknik kayıtlarını tutabilir; bu kayıtlar GitHub'ın gizlilik bildirimine tabidir.</p>" +
        "<h3>Başka sitelere geçiş</h3><p>“Mağazaya git” bağlantısıyla başka bir siteye geçtiğinde o sitenin gizlilik politikası geçerli olur.</p>" +
        "<h3>Takvim hatırlatmaları</h3><p>“Hatırlat” düğmesi, kampanya tarihini senin takvim uygulamana ekler. Hatırlatma senin takviminde tutulur; biz göremeyiz.</p>" +
        (SITE.email ? '<h3>İletişim</h3><p><a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a></p>" : "")],
      kosullar: ["Kullanım koşulları",
        "<p>Son güncelleme: " + upd + "</p>" +
        "<h3>Bilgilendirme amaçlıdır</h3><p>Dipbu'daki kampanya bilgileri bilgilendirme amaçlıdır ve kamuya açık kaynaklardan derlenir. Kampanyaların süresi, kapsamı, fiyatları ve stokları mağazalar tarafından belirlenir ve değişebilir.</p>" +
        "<h3>Garanti yoktur</h3><p>Bilgilerin doğru ve güncel olması için özen gösteririz, ancak eksiksiz ya da hatasız olduğunu garanti etmeyiz. Kupon kodlarının çalışması, kampanyanın mağazanın tüm şubelerinde geçerli olması ya da ürünün stokta bulunması garanti edilmez.</p>" +
        "<h3>Alışveriş mağaza ile yapılır</h3><p>Satın alma, iade, değişim ve teslimat dahil tüm işlemler ilgili mağaza ile senin aranda gerçekleşir. Bu işlemlerden doğan uyuşmazlıklarda taraf değiliz.</p>" +
        "<h3>Değişiklikler</h3><p>Bu koşulları ve siteyi önceden haber vermeden güncelleyebiliriz. Güncel metin her zaman bu sayfadadır.</p>"]
    };
    const p = pages[page]; if (!p) return scrNotFound();
    return { tab: "", html: appbarBack(p[0], "#/profil") + '<article class="legal">' + p[1] + "</article>" + footerLinks() };
  }

  function scrNotFound(msg) {
    return { tab: "", html: appbarBack("Bulunamadı", "#/") + empty("🤷", "Sayfa bulunamadı", msg || "Aradığın sayfa yok ya da kaldırılmış.", "#/", "Keşfet'e dön") };
  }
  const dataDate = () => { const d = window.DATA_UPDATED ? parseDay(window.DATA_UPDATED) : null; return d ? fDay(d) + " " + d.getFullYear() : "—"; };

  /* ================= Hatırlatma (telefon takvimi) ================= */
  const p2 = n => String(n).padStart(2, "0");
  const icsLocal = (d, h, m) => d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + "T" + p2(h) + p2(m) + "00";
  const icsEsc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  function icsFor(c, r) {
    const url = siteUrl() + "#/kampanya/" + c.key, n = new Date();
    const stamp = n.getUTCFullYear() + p2(n.getUTCMonth() + 1) + p2(n.getUTCDate()) + "T" + p2(n.getUTCHours()) + p2(n.getUTCMinutes()) + p2(n.getUTCSeconds()) + "Z";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dipbu//TR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
      "UID:" + c.key + "-" + isoDay(r.date) + "@dipbu", "DTSTAMP:" + stamp,
      "DTSTART:" + icsLocal(r.date, r.hour, 0), "DTEND:" + icsLocal(r.date, r.hour, 30),
      "SUMMARY:" + icsEsc(r.title + " · " + c.badge), "DESCRIPTION:" + icsEsc(c.title + "\n" + url), "URL:" + url,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(r.title), "TRIGGER:-PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }
  function gcalFor(c, r) {
    const url = siteUrl() + "#/kampanya/" + c.key;
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(r.title + " · " + c.badge) +
      "&dates=" + icsLocal(r.date, r.hour, 0) + "/" + icsLocal(r.date, r.hour, 30) + "&ctz=Europe/Istanbul&details=" + encodeURIComponent(c.title + "\n" + url);
  }
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const inApp = () => /FBAN|FBAV|Instagram|TikTok|musical_ly|Bytedance|Line\/|Snapchat|Twitter/i.test(navigator.userAgent);
  function downloadICS(c, r) {
    const ics = icsFor(c, r), name = "indirim-" + c.brand + "-" + isoDay(r.date) + ".ics";
    if (isIOS()) {   // iPhone: Safari takvim dosyasını doğrudan "Takvime ekle" ekranında açar
      const a = document.createElement("a"); a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics); a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove(); return;
    }
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  let lastFocus = null;
  function openSheet(html) {
    closeSheet(true);
    lastFocus = document.activeElement;
    const el = document.createElement("div");
    el.className = "sheet-wrap"; el.id = "sheet";
    el.innerHTML = '<div class="sheet-back" data-close-sheet></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t"><div class="sheet-grab"></div>' + html + "</div>";
    document.body.appendChild(el);
    document.body.classList.add("sheet-open");
    requestAnimationFrame(() => { el.classList.add("open"); const f = el.querySelector("button,a"); if (f) f.focus(); });
  }
  function closeSheet(instant) {
    const el = document.getElementById("sheet"); if (!el) return;
    document.body.classList.remove("sheet-open");
    if (instant) el.remove(); else { el.classList.remove("open"); setTimeout(() => el.remove(), 200); }
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  function remindSheet(c) {
    const r = remindInfo(c); if (!r) return;
    openSheet('<h2 id="sheet-t">' + I.bell + esc(r.label) + "</h2><p>" + esc(c.b.name) + " · " + esc(c.badge) + "<br>Hatırlatma: <b>" + esc(r.when) + "</b></p>" +
      '<a class="btn block" href="' + esc(gcalFor(c, r)) + '" target="_blank" rel="noopener" data-gcal="' + c.key + '">Google Takvim\'e ekle</a>' +
      '<button class="btn block line" data-ics="' + c.key + '">' + (isIOS() ? "iPhone takvimine ekle" : "Telefon takvimine ekle (.ics)") + "</button>" +
      (inApp() ? '<p class="sheet-warn">Instagram, TikTok gibi uygulamaların içindeki tarayıcıda telefon takvimi açılmayabilir. Google Takvim\'i kullan ya da sayfayı Safari/Chrome\'da aç.</p>' : "") +
      '<button class="btn block ghost" data-close-sheet>Vazgeç</button><small>Hatırlatma senin takviminde tutulur; biz göremeyiz.</small>');
  }

  /* ================= Yönlendirme, geri tuşu, kaydırma konumu ================= */
  const stack = [location.hash || "#/"];
  const scrollPos = {};
  let current = location.hash || "#/";

  function parse(h) {
    const raw = (h || "#/").replace(/^#/, "") || "/";
    const [path, qs] = raw.split("?");
    return { parts: path.split("/").filter(Boolean).map(s => { try { return decodeURIComponent(s); } catch (e) { return s; } }), params: Object.fromEntries(new URLSearchParams(qs || "")) };
  }

  const TITLES = { kategoriler:"Kategoriler", magazalar:"Mağazalar", kuponlar:"İndirim kodları ve kuponlar", taktikler:"Günün en akıllı alışverişi", taktik:"Akıllı alışveriş", "sana-ozel":"Sana özel", favoriler:"Favoriler", ara:"Ara", kampanyalar:"Tüm kampanyalar", takvim:"İndirim takvimi", profil:"Profilim", hakkinda:"Hakkımızda", gizlilik:"Gizlilik", kosullar:"Kullanım koşulları" };
  function render(opts) {
    refresh();
    const { parts, params } = parse(location.hash);
    if (!onboarded && !parts.length) { history.replaceState(null, "", "#/hosgeldin"); return render(opts); }
    let r, title = "";
    switch (parts[0]) {
      case undefined: r = scrHome(); break;
      case "hosgeldin": r = scrWelcome(welcomeStep); break;
      case "kategoriler": r = scrCategories(); break;
      case "urun": r = scrProduct(parts[1], params); if (PMAP[parts[1]]) title = PMAP[parts[1]].name + " indirimleri"; break;
      case "magazalar": r = scrStores(params); break;
      case "kuponlar": r = scrCoupons(); break;
      case "taktikler": r = scrTactics(); break;
      case "taktik": r = scrTactic(parts[1]); break;
      case "marka": r = scrBrand(parts[1], params); if (BRANDS[parts[1]]) title = BRANDS[parts[1]].name + " indirimleri ve kampanyaları"; break;
      case "sana-ozel": r = scrPerks(params); break;
      case "favoriler": r = scrFavs(params); break;
      case "ara": r = scrSearch(params); break;
      case "kampanyalar": r = scrAll(params); break;
      case "takvim": r = scrCalendar(); break;
      case "kampanya": r = scrDeal(parts[1]); if (BYKEY[parts[1]]) title = BYKEY[parts[1]].b.name + ": " + BYKEY[parts[1]].badge; break;
      case "profil": r = scrProfile(); break;
      case "hakkinda": case "gizlilik": case "kosullar": r = scrInfo(parts[0]); break;
      default: r = scrNotFound();
    }
    document.title = (title || TITLES[parts[0]] || "Giyim, ayakkabı ve takı indirimleri tek yerde") + " · Dipbu";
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
    const cb = document.getElementById("consent"); if (cb) cb.classList.toggle("high", !!r.noTab);
    if (r.after) r.after();
    app.querySelectorAll(".chips").forEach(row => { const on = row.querySelector(".chip.on"); if (on && on.offsetLeft + on.offsetWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - 16; });
    if (opts && opts.scroll != null) window.scrollTo(0, opts.scroll);
  }

  window.addEventListener("hashchange", () => {
    closeSheet(true);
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
  const SEL = "[data-back],[data-go],[data-step],[data-fav],[data-save],[data-copy],[data-share],[data-share-list],[data-perk],[data-tperk],[data-finish],[data-onb-gender],[data-set-gender],[data-q],[data-clear-q],[data-clear-recent],[data-clear-gone],[data-reset],[data-watch],[data-remind],[data-ics],[data-gcal],[data-close-sheet],[data-hide-hint],[data-consent],[data-out]";
  document.addEventListener("click", e => {
    const t = e.target.closest(SEL);
    if (!t) return;
    const d = t.dataset;
    if (d.out !== undefined) {   // bağlantı normal açılır (yeni sekme); önce kodu panoya kopyala
      if (d.copygo) { copyText(d.copygo, () => {}); toast(d.copygo + " kopyalandı · mağaza açılıyor"); track("copy_code", { code: d.copygo, brand: d.out }); }
      track("outbound_click", { brand: d.out, campaign: d.ck || "" }); return;
    }
    if (d.closeSheet !== undefined) { closeSheet(); return; }
    if (d.gcal) { track("reminder_add", { method: "google", campaign: d.gcal }); toast("Google Takvim açılıyor…"); setTimeout(() => closeSheet(), 300); return; }
    if (d.ics) { const c = BYKEY[d.ics], r = c && remindInfo(c); if (r) { downloadICS(c, r); track("reminder_add", { method: "ics", campaign: d.ics }); toast("Takvim dosyası hazırlandı"); } closeSheet(); return; }
    if (d.remind) { const c = BYKEY[d.remind]; if (c) remindSheet(c); return; }
    if (d.back !== undefined) { goBack(d.back); return; }
    if (d.go) { location.hash = d.go; return; }
    if (d.step) { welcomeStep = Number(d.step); window.scrollTo(0, 0); soft(); return; }
    if (d.consent) {
      save("ir-consent", d.consent); const cb = document.getElementById("consent"); if (cb) cb.remove();
      if (d.consent === "yes") loadAnalytics(); return;
    }
    if (d.hideHint !== undefined) { save("ir-hint", true); soft(); return; }
    if (d.fav) {
      e.preventDefault(); e.stopPropagation();
      const k = d.fav, on = !favs.has(k);
      on ? favs.add(k) : favs.delete(k); save("ir-fav", [...favs]);
      track(on ? "favorite_store" : "unfavorite_store", { brand: k });
      toast(BRANDS[k].name + (on ? " favorilere eklendi" : " favorilerden çıkarıldı")); soft(); return;
    }
    if (d.watch) {
      e.preventDefault(); e.stopPropagation();
      const k = d.watch, on = !watch.has(k);
      on ? watch.add(k) : watch.delete(k); save("ir-watch", [...watch]);
      track(on ? "watch_product" : "unwatch_product", { product: k });
      toast(PMAP[k].name + (on ? " takipte · Keşfet'te en üstte" : " takipten çıkarıldı")); soft(); return;
    }
    if (d.save) {
      const k = d.save, on = !saved.has(k);
      on ? saved.add(k) : saved.delete(k); save("ir-saved", [...saved]);
      track(on ? "save_campaign" : "unsave_campaign", { campaign: k });
      toast(on ? "Kaydedildi · Favoriler'de" : "Kayıttan çıkarıldı"); soft(); return;
    }
    if (d.copy) { copyText(d.copy, () => toast(d.copy + " kopyalandı")); track("copy_code", { code: d.copy }); return; }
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
      LS_KEYS.forEach(k => { try { localStorage.removeItem(k); } catch (er) {} });
      favs = new Set(); saved = new Set(); watch = new Set(); gender = "all"; userPerks = new Set(); onboarded = false; recent = []; seen = null; trackSeen();
      stack.length = 0; location.replace("#/hosgeldin"); return;
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.getElementById("sheet")) { closeSheet(); return; }
    if (e.key === "Enter" && e.target.id === "q") { e.preventDefault(); runSearch(true); e.target.blur(); }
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
    if (commit && v.trim().length >= 2) { recent = [v.trim()].concat(recent.filter(r => norm(r) !== norm(v.trim()))).slice(0, 6); save("ir-recent", recent); track("search", { search_term: v.trim() }); }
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
    track("share", { content_type: "campaign", item_id: c.key });
    share(c.b.name + " · " + c.badge, c.b.name + ": " + c.title + " (" + w + ") · Dipbu'da gördüm", siteUrl() + "#/kampanya/" + c.key);
  }
  function shareList() {
    const l = [...saved].map(k => BYKEY[k]).filter(c => c && c.st.kind !== "expired").sort(byEnd);
    if (!l.length) return;
    const text = "İndirim listem:\n" + l.map(c => "• " + c.b.name + " — " + c.badge + " — " + whenText(c).t).join("\n");
    track("share", { content_type: "list" });
    share("Dipbu · indirim listem", text, siteUrl());
  }

  let toastT;
  window.addEventListener("offline", () => toast("İnternet yok · son kaydedilen kampanyalar gösteriliyor"));
  function toast(m) { const el = document.getElementById("toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2200); }

  /* ================= Başlat ================= */
  refresh();
  trackSeen();
  render({ scroll: 0 });
  consentBar();
  // Geri sayımları dakikada bir güncelle (yazı yazarken, form ya da pencere açıkken dokunma)
  setInterval(() => {
    const a = document.activeElement;
    if (a && (a.tagName === "INPUT" || a.tagName === "SELECT")) return;
    if (document.getElementById("sheet")) return;
    if (/^#\/(hosgeldin|ara)/.test(location.hash)) return;
    soft();
  }, 60000);
})();
