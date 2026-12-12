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
  const GENDERS = [["all","Hepsi"],["kadin","Kadın"],["erkek","Erkek"],["cocuk","Çocuk"]];
  const CH = { online:"Online", magaza:"Mağazada", her_ikisi:"Online + mağaza", uygulama:"Sadece uygulama", belirsiz:"Kanal belirtilmemiş" };
  const TYPE = { indirim:"İndirim", kupon:"Kupon", kart:"Kart / üyelik", taksit:"Taksit", sezon:"Sezon indirimi" };
  const KIND = [["coklu","Çok markalı mağazalar"],["giyim","Giyim"],["ayakkabi","Ayakkabı & çanta"],["icgiyim","İç giyim"],["tesettur","Tesettür"]];
  const MONO = { lcw:"LCW", hm:"H&M", colins:"C's", vs:"VS", pullbear:"P&B", altinyildiz:"AY", pierre:"PC", ipekyol:"İY", massimo:"MD", damattween:"DT", ayakkabidunyasi:"AD", milla:"TM", ltb:"LTB", gap:"GAP", flo:"FLO", kip:"KİP" };
  // Mağaza geneli kampanyaların hangi ürün sayfalarında listeleneceği
  const KIND_PRODS = {
    coklu: null, // hepsi
    giyim: PRODUCTS.map(p => p.k).filter(k => k !== "tesettur" && k !== "parfum"),
    ayakkabi: ["ayakkabi","bot","canta","aksesuar"],
    icgiyim: ["icgiyim","corap","pijama","spor"],
    tesettur: ["tesettur","elbise","bluz","pantolon","mont","triko"]
  };
  const SYN = {
    mont:"mont kaban parka dış giyim yelek kışlık", triko:"triko kazak hırka kaşmir yün", jean:"jean kot denim", ayakkabi:"ayakkabı sneaker spor ayakkabı topuklu",
    bot:"bot çizme", icgiyim:"iç giyim sütyen külot boxer", tisort:"tişört t-shirt tshirt polo atlet", sweat:"sweatshirt sweat hoodie",
    pijama:"pijama ev giyim", spor:"spor eşofman", gomlek:"gömlek", canta:"çanta valiz sırt çantası", ceket:"ceket blazer deri ceket",
    takim:"takım elbise smokin damatlık", elbise:"elbise etek abiye", bluz:"bluz", pantolon:"pantolon", corap:"çorap", aksesuar:"aksesuar kemer gözlük kravat", parfum:"parfüm", tesettur:"tesettür modest"
  };

  /* ================= Kalıcı tercihler ================= */
  function load(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  let favs = new Set(load("ir-fav", []));
  let gender = load("ir-gender", "all");
  let userPerks = new Set(load("ir-perks", []));
  let onboarded = load("ir-onb", false);

  /* ================= Tarih ================= */
  const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const dDiff = (a, b) => Math.round((b - a) / DAY);
  const fDay = d => d.getDate() + " " + MON_S[d.getMonth()];
  const fLong = d => d.getDate() + " " + MONTHS[d.getMonth()] + " " + WD[d.getDay()];

  function statusOf(c, now, t0) {
    if (c.start) { const s = parseDay(c.start); if (s > t0) return { kind: "soon", startIn: dDiff(t0, s), startDate: s }; }
    if (!c.end) return { kind: "open" };
    const e = parseDay(c.end), eod = new Date(e.getFullYear(), e.getMonth(), e.getDate(), 23, 59, 59);
    if (eod < now) return { kind: "expired" };
    return { kind: "active", daysLeft: dDiff(t0, e), endDate: e, msLeft: eod - now };
  }

  let ITEMS = [], CTX = {};
  function refresh() {
    const now = new Date(), t0 = today0();
    CTX = { now, t0, monthEnd: new Date(t0.getFullYear(), t0.getMonth() + 1, 0) };
    ITEMS = RAW.map((c, i) => ({ ...c, id: i, b: BRANDS[c.brand] || { name: c.brand, color: "#444", kind: "giyim" }, st: statusOf(c, now, t0) }))
      .filter(c => c.st.kind !== "expired");
  }

  /* ================= Yardımcılar ================= */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
  const norm = s => String(s).toLocaleLowerCase("tr-TR");
  const mono = k => MONO[k] || (() => { const n = (BRANDS[k] || {}).name || k; const p = n.split(/\s+/); return (p.length > 1 ? p[0][0] + p[1][0] : n.slice(0, 2)).toLocaleUpperCase("tr-TR"); })();
  const genOK = c => gender === "all" || (c.gen || []).includes(gender);
  const perkOK = c => !c.perk || c.perk.some(p => userPerks.has(p));
  // Genel listelerde: cinsiyet uyar + kişiye özel kampanya ise kullanıcı o gruba sahip
  const gOK = c => genOK(c) && perkOK(c);
  const isLive = c => c.st.kind === "active" || c.st.kind === "open";
  const rank = c => c.st.kind === "active" ? c.st.msLeft : c.st.kind === "open" ? 9e12 : 1e13 + c.st.startIn * DAY;
  const byEnd = (a, b) => rank(a) - rank(b);
  const byPct = (a, b) => (b.pct - a.pct) || byEnd(a, b);
  const liveFor = (brand) => ITEMS.filter(c => c.brand === brand && isLive(c) && gOK(c));

  function specificFor(p) { return ITEMS.filter(c => isLive(c) && gOK(c) && (c.prod || []).includes(p)); }
  function generalFor(p) {
    return ITEMS.filter(c => {
      if (!isLive(c) || !gOK(c)) return false;
      const pr = c.prod || [];
      if (!pr.includes("genel") || pr.includes(p)) return false;
      const allowed = KIND_PRODS[c.b.kind];
      return allowed === null || allowed === undefined || allowed.includes(p);
    });
  }
  const brandsOf = list => [...new Set(list.map(c => c.brand))];

  /* ================= Bileşenler ================= */
  function whenHTML(c) {
    const s = c.st;
    if (s.kind === "soon") return '<div class="when start">' + (s.startIn === 1 ? "Yarın başlıyor" : s.startIn + " gün sonra başlıyor") + "<small>" + fLong(s.startDate) + "</small></div>";
    if (s.kind === "open") return '<div class="when">Devam ediyor<small>Bitiş tarihi açıklanmamış</small></div>';
    if (s.daysLeft === 0) {
      const h = Math.floor(s.msLeft / 3600000), m = Math.floor(s.msLeft % 3600000 / 60000);
      return '<div class="when hot">Bugün bitiyor<small>' + (h > 0 ? h + " saat " + m + " dk kaldı" : m + " dakika kaldı") + "</small></div>";
    }
    if (s.daysLeft === 1) return '<div class="when hot">Yarın bitiyor<small>Son gün ' + fLong(s.endDate) + "</small></div>";
    return '<div class="when' + (s.daysLeft <= 3 ? " soon" : "") + '">' + s.daysLeft + " gün kaldı<small>Son gün " + fDay(s.endDate) + "</small></div>";
  }
  function whenShort(c) {
    const s = c.st;
    if (s.kind === "soon") return { t: fDay(s.startDate) + "'de başlıyor", hot: false };
    if (s.kind === "open") return { t: "Devam ediyor", hot: false };
    if (s.daysLeft === 0) return { t: "Bugün bitiyor", hot: true };
    if (s.daysLeft === 1) return { t: "Yarın bitiyor", hot: true };
    return { t: s.daysLeft + " gün kaldı", hot: false };
  }

  function card(c, opts) {
    const o = opts || {}, b = c.b, s = c.st;
    let flag = "";
    if (s.kind === "active" && s.daysLeft === 0) flag = '<span class="flag">Son gün</span>';
    else if (s.kind === "soon") flag = '<span class="flag start">Yakında</span>';
    else if (c.perk && c.perk.length) flag = '<span class="flag kart">' + (c.perk.some(p => userPerks.has(p)) ? "✓ " : "") + esc(c.perk.map(p => PERKS[p] ? PERKS[p].name : p).join(", ")) + "</span>";
    else if (c.type === "kupon") flag = '<span class="flag kupon">Kupon</span>';
    else if (c.type === "kart") flag = '<span class="flag kart">Üyelik</span>';
    const chkS = c.checked || b.checked, srcU = c.src || b.src;
    const chk = chkS ? parseDay(chkS) : null;
    return '<article class="card">' + flag +
      '<a class="c-top" href="#/marka/' + c.brand + '"><span class="mono sm" style="background:' + b.color + '">' + esc(mono(c.brand)) + '</span><span class="bn">' + esc(b.name) + "</span></a>" +
      '<div class="c-badge' + (c.badge.length > 14 ? " sm" : "") + '">' + esc(c.badge) + "</div>" +
      '<p class="c-title" title="' + esc(c.title) + '">' + esc(c.title) + "</p>" +
      (c.code ? '<div class="c-code">' + esc(c.code) + '<button data-copy="' + esc(c.code) + '">Kopyala</button></div>' : "") +
      '<div class="c-meta"><span><i class="dot ' + c.channel + '"></i>' + CH[c.channel] + '</span><span class="sep">·</span><a href="' + esc(srcU) + '" target="_blank" rel="noopener">' + (c.type === "sezon" ? "Haber kaynağı" : "Kaynak") + (chk ? " · " + fDay(chk) + " kontrol" : "") + "</a></div>" +
      '<div class="c-foot">' + whenHTML(c) + '<a class="go" href="' + esc(b.url) + '" target="_blank" rel="noopener">Mağazaya git →</a></div>' +
      "</article>";
  }

  function row(c, extra) {
    const w = whenShort(c);
    return '<a class="row" href="#/marka/' + c.brand + '"><span class="mono sm" style="background:' + c.b.color + '">' + esc(mono(c.brand)) + "</span>" +
      '<div class="r-main"><div class="r-bn">' + esc(c.b.name) + (extra ? ' <span class="muted" style="font-weight:500;font-size:12px">' + extra + "</span>" : "") + '</div><div class="r-t">' + esc(c.title) + "</div></div>" +
      '<div><div class="r-b">' + esc(c.badge) + '</div><div class="r-w' + (w.hot ? " hot" : "") + '">' + w.t + "</div></div></a>";
  }

  function segGender() {
    return '<div class="seg" role="tablist" aria-label="Kimin için">' + GENDERS.map(([k, l]) => '<button data-gender="' + k + '" class="' + (gender === k ? "on" : "") + '">' + l + "</button>").join("") + "</div>";
  }

  function tiles(list) {
    return '<div class="tiles">' + list.map(p => {
      const n = brandsOf(specificFor(p.k)).length;
      return '<a class="tile' + (n ? "" : " zero") + '" href="#/urun/' + p.k + '"><span class="ic">' + p.icon + '</span><span class="nm">' + esc(p.name) + '</span><span class="ct">' + (n ? "<b>" + n + "</b> mağazada indirim" : "Mağaza genelinde bak") + "</span></a>";
    }).join("") + "</div>";
  }

  function brandStrip() {
    const keys = Object.keys(BRANDS).filter(k => ITEMS.some(c => c.brand === k));
    keys.sort((a, b) => (favs.has(b) - favs.has(a)) || (liveFor(b).length - liveFor(a).length) || BRANDS[a].name.localeCompare(BRANDS[b].name, "tr"));
    return '<div class="strip">' + keys.map(k => {
      const n = liveFor(k).length;
      return '<a class="bchip" href="#/marka/' + k + '"><span class="logo-c" style="background:' + BRANDS[k].color + '">' + esc(mono(k)) + (n ? "<i>" + n + "</i>" : "") + '</span><span class="bn">' + (favs.has(k) ? "★ " : "") + esc(BRANDS[k].name) + "</span></a>";
    }).join("") + "</div>";
  }

  function secHead(title, sub, link, linkText) {
    return '<div class="sec-head"><div><h2>' + title + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" + (link ? '<a class="see-all" href="' + link + '">' + (linkText || "Tümü") + " →</a>" : "") + "</div>";
  }

  /* ================= Sayfalar ================= */
  function pageHome() {
    const live = ITEMS.filter(c => isLive(c) && gOK(c));
    const todayN = live.filter(c => c.st.kind === "active" && c.st.daysLeft === 0).length;
    const ending = live.filter(c => c.st.kind === "active" && c.st.daysLeft <= 1).sort(byPct);
    const top = live.filter(c => c.pct > 0).sort(byPct);
    const seenB = new Set(), topUnique = top.filter(c => (seenB.has(c.brand) ? false : seenB.add(c.brand))).slice(0, 12);
    const soon = ITEMS.filter(c => c.st.kind === "soon" && gOK(c)).sort(byEnd);

    return '<div class="wrap">' +
      '<section class="hero"><h1>Ne almak <span>istiyorsun?</span></h1>' +
      '<p class="hero-sub">Ürünü seç, hangi mağazada indirimde olduğunu ve ne zaman bittiğini gör.</p>' +
      '<div class="hero-meta"><span><b>' + live.length + "</b> aktif kampanya</span><span><b>" + brandsOf(ITEMS).length + '</b> mağaza</span><span class="hot"><b>' + todayN + "</b> kampanya bugün bitiyor</span></div>" +
      '<div class="bar">' + segGender() + "</div></section>" +

      '<section class="section">' + tiles(PRODUCTS) + "</section>" +

      '<section class="section"><div class="banners">' +
        '<a class="banner" href="#/sana-ozel"><span class="b-ic">💳</span><div><b>Kartına ve operatörüne özel</b><span>' +
          (userPerks.size ? perkCount() + " kampanya senin kartların ve üyeliklerinle geçiyor" : "Bonus, World, Turkcell, Hopi… Seç, sadece sana geçenleri gör") + '</span></div><i>→</i></a>' +
        '<a class="banner" href="#/sana-ozel?goster=ogrenci"><span class="b-ic">🎓</span><div><b>Öğrenci ve öğretmen indirimleri</b><span>edu.tr e-postan ya da öğretmen kartınla geçen indirimler</span></div><i>→</i></a>' +
      "</div></section>" +

      '<section class="section">' + secHead("Mağazalar", "Mağazaya dokun, tüm kampanyalarını gör", "#/magazalar", "Tüm mağazalar") + brandStrip() + "</section>" +

      (ending.length ? '<section class="section">' + secHead("Kaçırma: bugün ve yarın bitiyor", ending.length + " kampanya", "#/kampanyalar?t=week", "Bu hafta bitenler") + '<div class="rail">' + ending.slice(0, 14).map(c => card(c)).join("") + "</div></section>" : "") +

      (soon.length ? '<section class="section">' + secHead("Yaklaşan büyük indirimler", "Duyurulan sezon indirimi tarihleri (haber kaynağına göre)") + '<div class="timeline">' + soon.map(c =>
        '<a class="tl" href="#/marka/' + c.brand + '"><div class="date"><b>' + c.st.startDate.getDate() + "</b><span>" + MON_S[c.st.startDate.getMonth()] + '</span></div><div><div class="t-bn">' + esc(c.b.name) + '</div><div class="t-s"><b>' + esc(c.badge) + "</b> · " + (c.st.startIn === 1 ? "yarın" : c.st.startIn + " gün sonra") + "</div></div></a>").join("") + "</div></section>" : "") +

      '<section class="section">' + secHead("En yüksek indirimler", "Her mağazanın en yüksek oranlı kampanyası", "#/kampanyalar?s=pct", "Hepsini sırala") + '<div class="rail">' + topUnique.map(c => card(c)).join("") + "</div></section>" +
      "</div>";
  }

  function pageProducts() {
    return '<div class="wrap"><div class="crumb"><a href="#/">Keşfet</a> / Ürünler</div>' +
      '<div class="page-h"><div class="grow"><h1>Ürünler</h1><p>Almak istediğin ürünü seç; o üründe indirim yapan mağazaları gör.</p></div></div>' +
      '<div class="bar">' + segGender() + "</div>" +
      '<section class="section">' + tiles(PRODUCTS) + "</section></div>";
  }

  let prodSort = "end";
  function pageProduct(k) {
    const p = PMAP[k];
    if (!p) return notFound();
    const spec = specificFor(k).sort(prodSort === "pct" ? byPct : byEnd);
    const gen = generalFor(k);
    // mağaza geneli: marka başına en iyi kampanya
    const byBrand = {};
    gen.forEach(c => { (byBrand[c.brand] = byBrand[c.brand] || []).push(c); });
    const genRows = Object.values(byBrand).map(list => { list.sort(byPct); return { best: list[0], more: list.length - 1 }; })
      .sort((a, b) => byPct(a.best, b.best));
    const nB = brandsOf(spec).length;
    const others = PRODUCTS.filter(x => x.k !== k);

    return '<div class="wrap"><div class="crumb"><a href="#/">Keşfet</a> / <a href="#/urunler">Ürünler</a> / ' + esc(p.name) + "</div>" +
      '<div class="page-h"><span class="ic">' + p.icon + '</span><div class="grow"><h1>' + esc(p.name) + " indirimleri</h1><p>" +
      (nB ? "<b>" + nB + "</b> mağazada doğrudan " + esc(norm(p.name)) + " indirimi var" : "Şu an doğrudan bu ürüne özel kampanya yok") +
      (genRows.length ? " · " + genRows.length + " mağazada tüm ürünlerde indirim" : "") + "</p></div></div>" +
      '<div class="bar">' + segGender() + '<select class="sort" data-psort><option value="end"' + (prodSort === "end" ? " selected" : "") + '>Bitişi en yakın</option><option value="pct"' + (prodSort === "pct" ? " selected" : "") + ">En yüksek indirim</option></select></div>" +

      '<section class="section">' + secHead("Doğrudan " + esc(norm(p.name)) + " indirimi", spec.length + " kampanya") +
      (spec.length ? '<div class="grid">' + spec.map(c => card(c)).join("") + "</div>" : '<div class="empty">Bu filtrede doğrudan ' + esc(norm(p.name)) + " kampanyası yok. Aşağıda tüm ürünlerde indirim yapan mağazalara bak.</div>") + "</section>" +

      (genRows.length ? '<section class="section">' + secHead("Mağazanın tamamında indirim", esc(p.name) + " de dahil olabilir — mağaza başına en iyi kampanya") +
        '<div class="rows">' + genRows.map(r => row(r.best, r.more > 0 ? "+" + r.more + " kampanya daha" : "")).join("") + "</div></section>" : "") +

      '<section class="section">' + secHead("Diğer ürünler") + '<div class="chips" style="flex-wrap:wrap">' + others.map(x => '<a class="chip" style="display:inline-flex;align-items:center" href="#/urun/' + x.k + '">' + x.icon + " " + esc(x.name) + "</a>").join("") + "</div></section></div>";
  }

  let brandProd = "all";
  function pageBrand(k) {
    const b = BRANDS[k];
    if (!b) return notFound();
    const all = ITEMS.filter(c => c.brand === k && gOK(c)).sort(byPct);
    const prods = {};
    all.forEach(c => (c.prod || []).forEach(p => { prods[p] = (prods[p] || 0) + 1; }));
    const list = brandProd === "all" ? all : all.filter(c => (c.prod || []).includes(brandProd));
    const chk = b.checked ? parseDay(b.checked) : null;
    const stale = chk && dDiff(chk, CTX.t0) >= 4;
    const live = all.filter(isLive);
    const maxPct = live.reduce((m, c) => Math.max(m, c.pct || 0), 0);
    const chipList = [["all", "Hepsi", all.length]].concat(Object.keys(prods).sort((a, b2) => prods[b2] - prods[a]).map(p => [p, p === "genel" ? "Mağaza geneli" : (PMAP[p] ? PMAP[p].name : p), prods[p]]));

    return '<div class="wrap"><div class="crumb"><a href="#/">Keşfet</a> / <a href="#/magazalar">Mağazalar</a> / ' + esc(b.name) + "</div>" +
      '<div class="page-h"><span class="mono lg" style="background:' + b.color + '">' + esc(mono(k)) + '</span><div class="grow"><h1>' + esc(b.name) + "</h1><p>" +
      (live.length ? "<b>" + live.length + "</b> aktif kampanya" + (maxPct ? " · en yüksek %" + maxPct : "") : "Şu an aktif kampanya yok") +
      (chk ? ' · <a href="' + esc(b.src) + '" target="_blank" rel="noopener" class="muted">' + fDay(chk) + " kontrol</a>" : "") + "</p></div>" +
      '<button class="btn btn-line' + (favs.has(k) ? " on" : "") + '" data-fav="' + k + '">' + (favs.has(k) ? "★ Favoride" : "☆ Favorile") + "</button>" +
      '<a class="btn" href="' + esc(b.url) + '" target="_blank" rel="noopener">Mağazaya git →</a></div>' +
      (stale ? '<div class="note">Bu mağazanın verisi ' + fLong(chk) + " tarihinde kontrol edildi. Satın almadan önce kampanyayı mağazanın sitesinde doğrula.</div>" : "") +
      '<div class="bar">' + segGender() + "</div>" +
      (chipList.length > 2 ? '<div class="chips" style="margin-top:14px">' + chipList.map(([p, l, n]) => '<button class="chip' + (brandProd === p ? " on" : "") + '" data-bprod="' + p + '">' + esc(l) + '<span class="n">' + n + "</span></button>").join("") + "</div>" : "") +
      '<section class="section" style="margin-top:18px">' + (list.length ? '<div class="grid">' + list.map(c => card(c)).join("") + "</div>" : '<div class="empty">Bu filtrede kampanya yok.</div>') + "</section></div>";
  }

  function pageBrands() {
    const keys = Object.keys(BRANDS).filter(k => ITEMS.some(c => c.brand === k));
    const bc = k => {
      const live = liveFor(k), soon = ITEMS.filter(c => c.brand === k && c.st.kind === "soon");
      const maxPct = live.reduce((m, c) => Math.max(m, c.pct || 0), 0);
      const sub = live.length ? "<b>" + live.length + "</b> kampanya" + (maxPct ? " · %" + maxPct + "'e kadar" : "") : soon.length ? "İndirim " + fDay(soon[0].st.startDate) + "'de başlıyor" : "Bu filtrede kampanya yok";
      return '<a class="bcard" href="#/marka/' + k + '"><span class="mono" style="background:' + BRANDS[k].color + '">' + esc(mono(k)) + '</span><div class="grow"><div class="bn">' + esc(BRANDS[k].name) + '</div><div class="bs">' + sub + "</div></div>" +
        '<button class="star-btn" data-fav="' + k + '" aria-label="Favori" style="border:0;background:none;font-size:20px;color:' + (favs.has(k) ? "#f59e0b" : "#cfcfc9") + '">★</button></a>';
    };
    const sorted = arr => arr.sort((a, b) => (liveFor(b).length - liveFor(a).length) || BRANDS[a].name.localeCompare(BRANDS[b].name, "tr"));
    const favList = sorted(keys.filter(k => favs.has(k)));
    return '<div class="wrap"><div class="crumb"><a href="#/">Keşfet</a> / Mağazalar</div>' +
      '<div class="page-h"><div class="grow"><h1>Mağazalar</h1><p>' + keys.length + " mağaza · ★ ile favorilerine ekle, ana sayfada önce onlar görünsün</p></div></div>" +
      '<div class="bar">' + segGender() + "</div>" +
      (favList.length ? '<div class="kind-title">★ Favorilerim</div><div class="brands-grid">' + favList.map(bc).join("") + "</div>" : "") +
      KIND.map(([kd, label]) => {
        const ks = sorted(keys.filter(k => BRANDS[k].kind === kd));
        return ks.length ? '<div class="kind-title">' + label + " · " + ks.length + '</div><div class="brands-grid">' + ks.map(bc).join("") + "</div>" : "";
      }).join("") + "</div>";
  }

  function pageAll(params) {
    const t = params.t || "all", ty = params.ty || "all", s = params.s || "end", q = (params.q || "").trim();
    const nq = norm(q);
    let base = ITEMS.filter(gOK);
    if (ty !== "all") base = base.filter(c => c.type === ty);
    if (nq) base = base.filter(c => {
      const hay = norm(c.b.name + " " + c.title + " " + c.badge + " " + (c.code || "") + " " + (c.prod || []).map(p => (PMAP[p] ? PMAP[p].name : "") + " " + (SYN[p] || "")).join(" "));
      return nq.split(/\s+/).every(w => hay.includes(w));
    });
    const inT = (c, k) => k === "today" ? c.st.kind === "active" && c.st.daysLeft === 0 : k === "week" ? c.st.kind === "active" && c.st.daysLeft <= 7 : k === "month" ? c.st.kind === "active" && c.st.endDate <= CTX.monthEnd : k === "soon" ? c.st.kind === "soon" : true;
    const tabs = [["all","Tümü"],["today","Bugün bitiyor"],["week","7 gün içinde"],["month","Bu ay"],["soon","Yakında başlıyor"]];
    const types = [["all","Hepsi"],["indirim","İndirim"],["kupon","Kupon kodu"],["kart","Kart / üyelik"]];
    const list = base.filter(c => inT(c, t)).sort(s === "pct" ? byPct : s === "brand" ? (a, b) => a.b.name.localeCompare(b.b.name, "tr") || byEnd(a, b) : byEnd);
    const pMatch = nq ? PRODUCTS.filter(p => norm(p.name + " " + (SYN[p.k] || "")).includes(nq)) : [];
    const bMatch = nq ? Object.keys(BRANDS).filter(k => norm(BRANDS[k].name).includes(nq)) : [];
    const link = (o) => "#/kampanyalar?" + new URLSearchParams(Object.assign({ t, ty, s, q }, o)).toString();

    return '<div class="wrap"><div class="crumb"><a href="#/">Keşfet</a> / Tüm kampanyalar</div>' +
      '<div class="page-h"><div class="grow"><h1>' + (q ? "“" + esc(q) + "” için sonuçlar" : "Tüm kampanyalar") + "</h1>" + (q ? '<p><a class="see-all" href="' + link({ q: "" }) + '">Aramayı temizle ×</a></p>' : "") + "</div></div>" +
      (pMatch.length || bMatch.length ? '<div class="chips" style="margin-top:12px;flex-wrap:wrap">' + pMatch.map(p => '<a class="chip on" style="display:inline-flex;align-items:center" href="#/urun/' + p.k + '">' + p.icon + " " + esc(p.name) + " sayfası →</a>").join("") + bMatch.map(k => '<a class="chip on" style="display:inline-flex;align-items:center" href="#/marka/' + k + '">' + esc(BRANDS[k].name) + " mağazası →</a>").join("") + "</div>" : "") +
      '<div class="chips" style="margin-top:16px">' + tabs.map(([k, l]) => '<a class="chip' + (t === k ? " on" : "") + '" style="display:inline-flex;align-items:center" href="' + link({ t: k }) + '">' + l + '<span class="n">' + base.filter(c => inT(c, k)).length + "</span></a>").join("") + "</div>" +
      '<div class="bar">' + segGender() +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><select class="sort" data-go="ty">' + types.map(([k, l]) => '<option value="' + k + '"' + (ty === k ? " selected" : "") + ">" + (k === "all" ? "Tür: hepsi" : l) + "</option>").join("") + "</select>" +
      '<select class="sort" data-go="s"><option value="end"' + (s === "end" ? " selected" : "") + '>Bitişi en yakın</option><option value="pct"' + (s === "pct" ? " selected" : "") + '>En yüksek indirim</option><option value="brand"' + (s === "brand" ? " selected" : "") + ">Mağaza A–Z</option></select></div></div>" +
      '<div class="count-line"><b>' + list.length + "</b> kampanya · " + brandsOf(list).length + " mağaza</div>" +
      (list.length ? '<div class="grid">' + list.map(c => card(c)).join("") + "</div>" : '<div class="empty">Sonuç yok. Farklı bir kelime dene ya da filtreleri değiştir.</div>') + "</div>";
  }

  function perkCount() {
    return ITEMS.filter(c => isLive(c) && genOK(c) && c.perk && c.perk.some(p => userPerks.has(p))).length;
  }
  function perkChips(selected, attr) {
    return PERK_GROUPS.map(g => '<div class="pgroup"><div class="pg-title">' + esc(g.name) + '</div><div class="pchips">' + g.items.map(i => {
      const n = ITEMS.filter(c => isLive(c) && genOK(c) && (c.perk || []).includes(i.k)).length;
      return '<button class="pchip' + (selected.has(i.k) ? " on" : "") + '" ' + attr + '="' + i.k + '"><span class="pc-n">' + esc(i.name) + "</span>" +
        (i.sub ? '<span class="pc-s">' + esc(i.sub) + "</span>" : "") + (attr === "data-perk" ? '<span class="pc-c">' + n + "</span>" : "") + "</button>";
    }).join("") + "</div></div>").join("");
  }

  function pagePerks(params) {
    const preview = params.goster && PERKS[params.goster] && !userPerks.has(params.goster) ? params.goster : null;
    const order = PERK_GROUPS.flatMap(g => g.items.map(i => i.k));
    const show = order.filter(k => userPerks.has(k) || k === preview);
    const sections = show.map(k => {
      const list = ITEMS.filter(c => isLive(c) && genOK(c) && (c.perk || []).includes(k)).sort((a, b) => (a.type === "taksit") - (b.type === "taksit") || byPct(a, b));
      const head = '<div class="sec-head"><div><h2>' + esc(PERKS[k].name) + (PERKS[k].sub ? ' <span class="muted" style="font-weight:600;font-size:15px">' + esc(PERKS[k].sub) + "</span>" : "") + "</h2><p>" + list.length + " kampanya" + (k === preview ? " · önizleme" : "") + "</p></div>" +
        (k === preview ? '<button class="btn" data-perk="' + k + '">+ Profilime ekle</button>' : "") + "</div>";
      return '<section class="section">' + head + (list.length ? '<div class="grid">' + list.map(c => card(c)).join("") + "</div>" : '<div class="empty">Şu an bu gruba özel aktif kampanya bulamadık.</div>') + "</section>";
    }).join("");
    return '<div class="wrap"><div class="crumb"><a href="#/">Keşfet</a> / Sana özel</div>' +
      '<div class="page-h"><span class="ic">💳</span><div class="grow"><h1>Sana özel indirimler</h1><p>Kartını, operatörünü, üyeliğini seç; sadece senin kullanabileceğin kampanyaları gör. Seçimlerin bu cihazda saklanır.</p></div></div>' +
      '<div class="bar">' + segGender() + "</div>" +
      '<div class="perk-box">' + perkChips(userPerks, "data-perk") + "</div>" +
      (sections || '<div class="empty" style="margin-top:22px">Yukarıdan en az birini seç. Örneğin <b>Turkcell</b>\'e dokun, Turkcell\'lilere özel indirimler burada listelensin.</div>') +
      '<p class="muted" style="font-size:12.5px;margin-top:22px">Turkcell kampanyalarında operatörün sitesinde bitiş tarihi yazmıyor; kampanya sona ermiş olabilir, mağazada sorman iyi olur. Taksit kampanyaları indirim değil, ödeme kolaylığıdır.</p></div>';
  }

  /* ================= Profil (ilk giriş) ================= */
  let tempPerks = null;
  function openProfile() {
    tempPerks = new Set(userPerks);
    const el = document.createElement("div");
    el.className = "modal-bg"; el.id = "profile-modal";
    el.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="pm-t">' +
      '<h2 id="pm-t">Sana özel indirimleri bulalım</h2>' +
      '<p>Hangi kartların ve üyeliklerin var? İşaretlediklerine özel kampanyaları ayrıca göstereceğiz. Hiçbirini seçmek zorunda değilsin.</p>' +
      '<div id="pm-chips">' + perkChips(tempPerks, "data-tperk") + "</div>" +
      '<p class="pm-note">Seçimlerin sadece bu cihazda saklanır; kişisel bilgi ya da kart numarası istemiyoruz.</p>' +
      '<div class="modal-actions"><button class="btn btn-line" data-onb="skip">Geç</button><button class="btn" data-onb="save">Kaydet</button></div></div>';
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";
  }
  function closeProfile(saveIt) {
    const el = document.getElementById("profile-modal");
    if (!el) return;
    if (saveIt && tempPerks) { userPerks = tempPerks; save("ir-perks", [...userPerks]); }
    onboarded = true; save("ir-onb", true);
    el.remove(); document.body.style.overflow = "";
    if (saveIt && userPerks.size) { if (location.hash !== "#/sana-ozel") location.hash = "#/sana-ozel"; else route(true); toast("Profilin kaydedildi"); }
    else route(true);
  }

  function notFound() { return '<div class="wrap"><div class="empty" style="margin-top:40px">Sayfa bulunamadı. <a class="see-all" href="#/">Ana sayfaya dön</a></div></div>'; }

  /* ================= Yönlendirme ================= */
  let lastRoute = "";
  function route(keepScroll) {
    refresh();
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    const params = Object.fromEntries(new URLSearchParams(qs || ""));
    const parts = path.split("/").filter(Boolean);
    let html, nav = "home";
    if (!parts.length) html = pageHome();
    else if (parts[0] === "urunler") { html = pageProducts(); nav = "urunler"; }
    else if (parts[0] === "urun") { html = pageProduct(decodeURIComponent(parts[1] || "")); nav = "urunler"; }
    else if (parts[0] === "magazalar") { html = pageBrands(); nav = "magazalar"; }
    else if (parts[0] === "marka") { html = pageBrand(decodeURIComponent(parts[1] || "")); nav = "magazalar"; }
    else if (parts[0] === "kampanyalar") { html = pageAll(params); nav = "kampanyalar"; }
    else if (parts[0] === "sana-ozel") { html = pagePerks(params); nav = "sana-ozel"; }
    else html = notFound();
    document.getElementById("app").innerHTML = html;
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === nav));
    const qEl = document.getElementById("q");
    if (document.activeElement !== qEl) qEl.value = parts[0] === "kampanyalar" ? (params.q || "") : "";
    if (!keepScroll && h !== lastRoute) window.scrollTo(0, 0);
    lastRoute = h;
  }

  window.addEventListener("hashchange", () => {
    const p = location.hash.split("?")[0];
    if (!p.startsWith("#/marka/")) brandProd = "all";
    route(false);
  });

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-gender],[data-fav],[data-copy],[data-bprod],[data-perk],[data-tperk],[data-onb],[data-profile]");
    if (!t) {
      if (e.target.classList && e.target.classList.contains("modal-bg")) closeProfile(false);
      return;
    }
    if (t.dataset.profile !== undefined) { openProfile(); return; }
    if (t.dataset.onb) { closeProfile(t.dataset.onb === "save"); return; }
    if (t.dataset.tperk) {
      const k = t.dataset.tperk;
      tempPerks.has(k) ? tempPerks.delete(k) : tempPerks.add(k);
      t.classList.toggle("on", tempPerks.has(k)); return;
    }
    if (t.dataset.perk) {
      const k = t.dataset.perk;
      if (userPerks.has(k)) { userPerks.delete(k); toast(PERKS[k].name + " profilinden çıkarıldı"); } else { userPerks.add(k); toast(PERKS[k].name + " profiline eklendi"); }
      save("ir-perks", [...userPerks]); onboarded = true; save("ir-onb", true); route(true); return;
    }
    if (t.dataset.gender) { gender = t.dataset.gender; save("ir-gender", gender); route(true); return; }
    if (t.dataset.fav) {
      e.preventDefault(); e.stopPropagation();
      const k = t.dataset.fav;
      if (favs.has(k)) { favs.delete(k); toast(BRANDS[k].name + " favorilerden çıkarıldı"); } else { favs.add(k); toast(BRANDS[k].name + " favorilere eklendi"); }
      save("ir-fav", [...favs]); route(true); return;
    }
    if (t.dataset.copy) {
      const code = t.dataset.copy, done = () => toast(code + " kopyalandı");
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => fbCopy(code, done)); else fbCopy(code, done);
      return;
    }
    if (t.dataset.bprod) { brandProd = t.dataset.bprod; route(true); }
  });

  document.addEventListener("change", e => {
    const t = e.target;
    if (t.matches("[data-psort]")) { prodSort = t.value; route(true); }
    if (t.matches("[data-go]")) {
      const params = Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));
      params[t.dataset.go] = t.value;
      location.hash = "#/kampanyalar?" + new URLSearchParams(params).toString();
    }
  });

  function fbCopy(text, cb) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); cb(); }

  let qT;
  const qEl = document.getElementById("q");
  qEl.addEventListener("input", () => {
    clearTimeout(qT);
    qT = setTimeout(() => {
      const v = qEl.value.trim();
      const params = location.hash.startsWith("#/kampanyalar") ? Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || "")) : {};
      params.q = v;
      history.replaceState(null, "", "#/kampanyalar?" + new URLSearchParams(params).toString());
      route(true);
    }, 220);
  });
  document.getElementById("search-form").addEventListener("submit", e => { e.preventDefault(); qEl.blur(); });

  let toastT;
  function toast(m) { const el = document.getElementById("toast"); el.textContent = m; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 1800); }

  const up = window.DATA_UPDATED ? parseDay(window.DATA_UPDATED) : null;
  if (up) document.getElementById("updated").textContent = "Veri kontrolü: " + up.getDate() + " " + MONTHS[up.getMonth()] + " " + up.getFullYear() + ".";

  document.addEventListener("keydown", e => { if (e.key === "Escape") closeProfile(false); });

  route(false);
  if (!onboarded) setTimeout(() => { if (!document.getElementById("profile-modal")) openProfile(); }, 700);
  setInterval(() => { if (!document.getElementById("profile-modal")) route(true); }, 60000);
})();
