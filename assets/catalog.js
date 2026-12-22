/* Parts catalog for products.html: search, vehicle finder, filters, rendering, URL state.
 * Needs: products.js (global `products`), assets/site.js (window.Site), and the page's PT/curLang.
 */
(function () {
  'use strict';
  var esc = Site.esc;

  Site.addStrings({
    en: {
      stockIn: 'In stock', stockLow: 'Few left', stockAsk: 'Ask availability', priceAsk: 'Price on request', checkAvail: 'Check availability',
      nrTitle: 'Not listed online — but we may still have it', nrDesc: 'Our shop stocks more than this list. Send us the part name or a photo and we will check.',
      nrAsk: 'Ask on WhatsApp', nrReset: 'Clear filters', partsFound: 'parts found', closeMatches: 'showing close spellings',
      prev: 'Prev', next: 'Next', finderTitle: 'Find parts for your vehicle', finderType: 'Vehicle type', finderModel: 'Choose model',
      finderClear: 'Clear', partsWord: 'parts', type2w: '2-Wheeler', typeCar: 'Car / Jeep / Tempo', typeTractor: 'Tractor', typeJcb: 'JCB'
    },
    hi: {
      stockIn: 'स्टॉक में', stockLow: 'कुछ ही बचे', stockAsk: 'उपलब्धता पूछें', priceAsk: 'कीमत पूछें', checkAvail: 'उपलब्धता पूछें',
      nrTitle: 'ऑनलाइन सूची में नहीं — पर दुकान में हो सकता है', nrDesc: 'हमारी दुकान में इस सूची से ज़्यादा पार्ट्स हैं। पार्ट का नाम या फोटो भेजें, हम चेक करेंगे।',
      nrAsk: 'व्हाट्सएप पर पूछें', nrReset: 'फ़िल्टर हटाएं', partsFound: 'पार्ट्स मिले', closeMatches: 'मिलती-जुलती स्पेलिंग',
      prev: 'पिछला', next: 'अगला', finderTitle: 'अपने वाहन के पार्ट्स खोजें', finderType: 'वाहन प्रकार', finderModel: 'मॉडल चुनें',
      finderClear: 'हटाएं', partsWord: 'पार्ट्स', type2w: '2-व्हीलर', typeCar: 'कार / जीप / टेम्पो', typeTractor: 'ट्रैक्टर', typeJcb: 'जेसीबी'
    },
    mr: {
      stockIn: 'स्टॉकमध्ये', stockLow: 'थोडेच उरले', stockAsk: 'उपलब्धता विचारा', priceAsk: 'किंमत विचारा', checkAvail: 'उपलब्धता विचारा',
      nrTitle: 'ऑनलाइन यादीत नाही — पण दुकानात असू शकतो', nrDesc: 'आमच्या दुकानात या यादीपेक्षा जास्त पार्ट्स आहेत. पार्टचे नाव किंवा फोटो पाठवा, आम्ही तपासू.',
      nrAsk: 'व्हॉट्सॲपवर विचारा', nrReset: 'फिल्टर काढा', partsFound: 'पार्ट्स सापडले', closeMatches: 'जवळची स्पेलिंग',
      prev: 'मागील', next: 'पुढील', finderTitle: 'तुमच्या वाहनाचे पार्ट्स शोधा', finderType: 'वाहन प्रकार', finderModel: 'मॉडेल निवडा',
      finderClear: 'काढा', partsWord: 'पार्ट्स', type2w: '2-व्हीलर', typeCar: 'कार / जीप / टेम्पो', typeTractor: 'ट्रॅक्टर', typeJcb: 'जेसीबी'
    }
  });

  /* ---------- Vehicle models shown in the finder (label, type, regex on name + vehicle) ---------- */
  var MODELS = window.VEHICLE_MODELS.map(function (m) {
    return { label: m.label, type: m.type, re: new RegExp(m.re, 'i'), cats: m.cats || null, count: 0 };
  });
  function fits(m, p) { return (!m.cats || m.cats.indexOf(p.cat) > -1) && m.re.test(p._raw); }

  /* ---------- Search normalisation & aliases (spelling + Hindi/Marathi words) ---------- */
  var ALIAS = {
    tire: 'tyre', tires: 'tyre', tyres: 'tyre', break: 'brake', breaks: 'brake', brakes: 'brake', bairing: 'bearing', beering: 'bearing',
    barring: 'bearing', bearings: 'bearing', filtar: 'filter', filters: 'filter', clutches: 'clutch', cluch: 'clutch', shockup: 'shocker',
    shockab: 'shocker', shock: 'shocker', absorber: 'shocker', sprocket: 'sprocket', chains: 'chain', cables: 'cable', bulbs: 'bulb',
    bolts: 'bolt', nuts: 'nut', washers: 'washer', springs: 'spring', gaskets: 'gasket', pistons: 'piston', rings: 'ring', pipes: 'pipe',
    mirrors: 'mirror', handel: 'handle', handal: 'handle', silencer: 'silencer', silenser: 'silencer', mudgard: 'mudguard', mudguards: 'mudguard',
    accelerator: 'accelerator', exelator: 'accelerator', speedometer: 'speedo', meter: 'meter', bike: 'twowheeler', scooter: 'twowheeler',
    motorcycle: 'twowheeler', jeep: 'car', tempo: 'car', johndeere: 'johndeer', deere: 'deer',
    'ब्रेक': 'brake', 'टायर': 'tyre', 'क्लच': 'clutch', 'बेयरिंग': 'bearing', 'बेअरिंग': 'bearing', 'फिल्टर': 'filter', 'चेन': 'chain',
    'बल्ब': 'bulb', 'केबल': 'cable', 'पट्टी': 'patti', 'स्प्रिंग': 'spring', 'बोल्ट': 'bolt', 'नट': 'nut', 'वॉशर': 'washer', 'सीट': 'seat',
    'हॉर्न': 'horn', 'मिरर': 'mirror', 'आईना': 'mirror', 'शॉकर': 'shocker', 'पिस्टन': 'piston', 'गैसकेट': 'gasket', 'गॅस्केट': 'gasket',
    'पंप': 'pump', 'पाइप': 'pipe', 'पाईप': 'pipe', 'बुश': 'bush', 'रबर': 'rubber', 'लाइट': 'light', 'लाईट': 'light', 'इंडिकेटर': 'indicator',
    'ट्रैक्टर': 'tractor', 'ट्रॅक्टर': 'tractor', 'स्प्लेंडर': 'splendor', 'एक्टिवा': 'activa', 'अ‍ॅक्टिव्हा': 'activa', 'ऍक्टिव्हा': 'activa',
    'बोलेरो': 'bolero', 'स्वराज': 'swaraj', 'सोनालिका': 'sonalika', 'महिंद्रा': 'mahindra', 'जेसीबी': 'jcb', 'गियर': 'gear', 'गिअर': 'gear',
    'शाफ्ट': 'shaft', 'पैडल': 'pedal', 'पेडल': 'pedal', 'हैंडल': 'handle', 'हँडल': 'handle', 'लीवर': 'lever', 'लिव्हर': 'lever',
    'मडगार्ड': 'mudguard', 'साइलेंसर': 'silencer', 'सायलेन्सर': 'silencer', 'स्पार्क': 'spark', 'प्लग': 'plug', 'तेल': 'oil', 'ऑइल': 'oil',
    'बैटरी': 'battery', 'बॅटरी': 'battery', 'कार': 'car', 'बाइक': 'twowheeler', 'गाडी': 'car'
  };
  var CAT_WORDS = {
    car: 'car jeep tempo pickup 4 wheeler fourwheeler', tractor: 'tractor', farm: 'farm implement krishi agriculture',
    tyre: 'tyre tube', jcb: 'jcb earthmover', twowheeler: 'twowheeler 2 wheeler bike scooter motorcycle', general: 'hardware general'
  };
  function norm(s) {
    return String(s || '').toLowerCase().replace(/["'`.,()\[\]{}\-_/\\&+*#:;|!?]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // The same part is written several ways in the stock list ("Shock Up" / "Shocker", "HL" / "Head Light", "Acc" / "Accelerator").
  // Both the catalogue text and the customer's query go through this, so any spelling finds all of them.
  function canon(s) {
    return norm(s)
      .replace(/\bshock(er)? ?(up|ups|ab|abs|absorbers?|absorver|er|ers)?\b/g, 'shocker')
      .replace(/\bhead ?lights?\b|\bhl\b/g, 'headlight')
      .replace(/\bacc\b(?! \d)/g, 'accelerator')
      .replace(/\bjohn ?deere?\b/g, 'johndeer')
      .replace(/\bacitva\b/g, 'activa');
  }
  function queryTokens(q) {
    q = canon(q).replace(/\b2 ?wheeler\b/g, 'twowheeler').replace(/\b4 ?wheeler\b/g, 'car');
    return q.split(' ').filter(Boolean).map(function (w) { return ALIAS[w] || w; });
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  /* ---------- Index products once ---------- */
  // `products` is a top-level const from products.js (not a window property; window.products is the #products section)
  var ALL = typeof products !== 'undefined' && Array.isArray(products) ? products : [];
  ALL.forEach(function (p) {
    p.vehicle = p.vehicle || '';
    p._name = canon(p.name);
    p._veh = canon(p.vehicle);
    p._h = p._name + ' ' + p._veh + ' ' + (CAT_WORDS[p.cat] || p.cat);
    p._raw = p.name + ' ' + p.vehicle;
    p._words = null; // built lazily for fuzzy search
    p.ref = 'CKP-' + String(p.id).padStart(4, '0');
    MODELS.forEach(function (m) { if (fits(m, p)) m.count++; });
  });
  var MODELS_SHOWN = MODELS.filter(function (m) { return m.count > 0; });

  /* ---------- State ---------- */
  var st = { cat: 'all', div: 'all', q: '', model: '', type: '', sort: 'default', page: 1, list: false, fuzzy: false };
  var PAGE_SIZE = 60;

  function L(key, fallback) {
    try { var d = PT[curLang]; if (d && d[key]) return d[key]; } catch (e) { /* PT not ready */ }
    var s = Site.t(key); return s !== key ? s : (fallback || key);
  }
  function catLabel(c) {
    var k = { car: 'catCar', tractor: 'catTractor', farm: 'catFarm', tyre: 'catTyre', jcb: 'catJCB', twowheeler: 'cat2W', general: 'catGeneral' }[c];
    var en = { car: 'Car Parts', tractor: 'Tractor Parts', farm: 'Farm Implements', tyre: 'Tyres', jcb: 'JCB Parts', twowheeler: '2-Wheeler Parts', general: 'General Hardware' }[c];
    return k ? L(k, en) : c;
  }
  function icon(c) {
    return { car: 'fa-car', tractor: 'fa-tractor', farm: 'fa-seedling', tyre: 'fa-circle', jcb: 'fa-hard-hat', twowheeler: 'fa-motorcycle', general: 'fa-toolbox' }[c] || 'fa-cog';
  }

  /* ---------- Filtering & ranking ---------- */
  function baseSet() {
    var d = ALL;
    if (st.div === 'ck') d = d.filter(function (p) { return p.cat !== 'twowheeler'; });
    else if (st.div === 'ua') d = d.filter(function (p) { return p.cat === 'twowheeler'; });
    if (st.cat !== 'all') d = d.filter(function (p) { return p.cat === st.cat; });
    if (st.model) {
      var m = MODELS.filter(function (x) { return x.label === st.model; })[0];
      if (m) d = d.filter(function (p) { return fits(m, p); });
    }
    return d;
  }
  function score(p, toks) {
    var s = 0;
    if (p._name.indexOf(toks[0]) === 0) s += 30;
    toks.forEach(function (t) {
      if ((' ' + p._name + ' ').indexOf(' ' + t + ' ') > -1) s += 10;
      else if (p._name.indexOf(t) > -1) s += 5;
      else if (p._veh.indexOf(t) > -1) s += 3;
    });
    return s - p.name.length / 100;
  }
  function search(d) {
    st.fuzzy = false;
    if (!st.q) return d;
    var refM = st.q.trim().match(/^ckp\s*-?\s*0*(\d+)$/i);
    if (refM) { var id = parseInt(refM[1], 10); return d.filter(function (p) { return p.id === id; }); }
    var toks = queryTokens(st.q);
    if (!toks.length) return d;
    var hits = d.filter(function (p) { return toks.every(function (t) { return p._h.indexOf(t) > -1; }); });
    if (hits.length < 3) {
      // close-spelling fallback: each token must match exactly or be within 1–2 letters of a word
      var fuzzy = d.filter(function (p) {
        if (!p._words) p._words = p._h.split(' ');
        return toks.every(function (t) {
          if (p._h.indexOf(t) > -1) return true;
          if (t.length < 4) return false;
          var max = t.length >= 7 ? 2 : 1;
          return p._words.some(function (w) { return w.length >= 3 && lev(t, w, max) <= max; });
        });
      });
      if (fuzzy.length > hits.length) { st.fuzzy = hits.length === 0; hits = fuzzy; }
    }
    if (st.sort === 'default') {
      hits = hits.map(function (p) { return [score(p, toks), p]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; });
    }
    return hits;
  }
  // Opening order with no search: parts with a known vehicle first, loose hardware last.
  function rank(p) { return (p.cat === 'general' ? 2 : 0) + (p.vehicle ? 0 : 1); }
  function results() {
    var d = search(baseSet());
    if (st.sort === 'default' && !st.q) d = d.slice().sort(function (a, b) { return rank(a) - rank(b) || a.id - b.id; });
    if (st.sort === 'name') d = d.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (st.sort === 'name-desc') d = d.slice().sort(function (a, b) { return b.name.localeCompare(a.name); });
    return d;
  }

  /* ---------- Rendering ---------- */
  function highlight(text) {
    var safe = esc(text);
    if (!st.q || st.fuzzy) return safe;
    var toks = queryTokens(st.q).concat(norm(st.q).split(' ')).filter(function (t) { return t.length > 1 && /^[a-z0-9]+$/.test(t); });
    if (!toks.length) return safe;
    var re = new RegExp('(' + toks.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }
  function stockBadge(p) {
    if (p.stock === 'in') return '<span class="pc-stock in-stock"><span class="dot"></span> ' + esc(L('stockIn', 'In stock')) + '</span>';
    if (p.stock === 'low') return '<span class="pc-stock low-stock"><span class="dot"></span> ' + esc(L('stockLow', 'Few left')) + '</span>';
    return '<span class="pc-stock ask"><span class="dot"></span> ' + esc(L('stockAsk', 'Ask availability')) + '</span>';
  }
  function card(p) {
    var div = Site.divFor(p.cat);
    var veh = p.vehicle ? '<p class="pc-cat"><i class="fas fa-car-side"></i> ' + highlight(p.vehicle) + '</p>' : '';
    var price = p.mrp ? '<span class="pc-price"><i class="fas fa-rupee-sign"></i> ' + esc(p.mrp) + ' <small>MRP</small></span>'
      : '<span class="pc-price"><i class="fas fa-tag"></i> ' + esc(L('priceAsk', 'Price on request')) + '</span>';
    var mk = '';
    if (p.amazon || p.flipkart) {
      mk = '<div class="pc-market">' + (p.amazon ? '<a class="mk-btn mk-amazon" href="' + esc(p.amazon) + '" target="_blank" rel="noopener">Amazon</a>' : '') +
        (p.flipkart ? '<a class="mk-btn mk-flipkart" href="' + esc(p.flipkart) + '" target="_blank" rel="noopener">Flipkart</a>' : '') + '</div>';
    }
    return '<article class="product-card" data-id="' + p.id + '"><div class="pc-img"><div class="pc-img-glow"></div><i class="fas ' + icon(p.cat) + ' pc-img-fallback"></i>' +
      '<span class="pc-tag">' + esc(catLabel(p.cat)) + '</span>' + stockBadge(p) + '</div>' +
      '<div class="pc-body"><h4>' + highlight(p.name) + '</h4>' + veh +
      '<div class="pc-meta"><button type="button" class="pc-partno pc-partno-btn" data-act="copy" title="Copy reference">#' + p.ref + '</button></div>' + price +
      '<div class="pc-actions"><button type="button" class="pc-enq" data-act="enq"><i class="fab fa-whatsapp"></i> ' + esc(L('checkAvail', 'Check availability')) + '</button>' +
      '<a class="pc-call" href="' + Site.telLink(div) + '" aria-label="' + esc(Site.t('call')) + '"><i class="fas fa-phone"></i></a></div>' + mk + '</div></article>';
  }
  function noResults() {
    var q = st.q || st.model || '';
    return '<div class="no-results-box"><i class="fas fa-magnifying-glass big"></i><h3>' + esc(L('nrTitle', 'Not listed online — but we may still have it')) + '</h3>' +
      '<p>' + esc(L('nrDesc', 'Our shop stocks more than this list. Send us the part name or a photo and we will check.')) + '</p>' +
      '<div class="nr-actions"><button type="button" class="btn-wa" data-act="ask"><i class="fab fa-whatsapp"></i> ' + esc(L('nrAsk', 'Ask on WhatsApp')) + (q ? ': “' + esc(q) + '”' : '') + '</button>' +
      '<button type="button" class="btn-ghost" data-act="reset"><i class="fas fa-rotate-left"></i> ' + esc(L('nrReset', 'Clear filters')) + '</button></div></div>';
  }
  function renderBar(total) {
    var bar = document.getElementById('resultsBar'); if (!bar) return;
    var chips = [];
    if (st.q) chips.push(['q', '“' + st.q + '”']);
    if (st.model) chips.push(['model', st.model]);
    if (st.cat !== 'all') chips.push(['cat', catLabel(st.cat)]);
    if (st.div !== 'all') chips.push(['div', st.div === 'ua' ? 'United Automobile' : 'Chetan Kumar Motors']);
    bar.innerHTML = '<span><strong>' + total.toLocaleString('en-IN') + '</strong> ' + esc(L('partsFound', 'parts found')) +
      (st.fuzzy ? ' <span class="fuzzy-note">· ' + esc(L('closeMatches', 'showing close spellings')) + '</span>' : '') + '</span>' +
      '<span class="active-filters">' + chips.map(function (c) {
        return '<button type="button" class="af-chip" data-clear="' + c[0] + '">' + esc(c[1]) + ' <i class="fas fa-times"></i></button>';
      }).join('') + '</span>';
  }
  function renderPagination(total, pages) {
    var el = document.getElementById('pagination'); if (!el) return;
    if (pages <= 1) { el.innerHTML = ''; return; }
    var from = (st.page - 1) * PAGE_SIZE + 1, to = Math.min(st.page * PAGE_SIZE, total);
    el.innerHTML = '<button class="page-btn" data-page="' + (st.page - 1) + '"' + (st.page <= 1 ? ' disabled' : '') + '><i class="fas fa-chevron-left"></i> ' + esc(L('prev', 'Prev')) + '</button>' +
      '<span class="page-info">' + from + '–' + to + ' / ' + total.toLocaleString('en-IN') + '</span>' +
      '<button class="page-btn" data-page="' + (st.page + 1) + '"' + (st.page >= pages ? ' disabled' : '') + '>' + esc(L('next', 'Next')) + ' <i class="fas fa-chevron-right"></i></button>';
  }
  var lastResults = [];
  function render(keepPage) {
    if (!keepPage) st.page = 1;
    lastResults = results();
    var pages = Math.max(1, Math.ceil(lastResults.length / PAGE_SIZE));
    if (st.page > pages) st.page = pages;
    var items = lastResults.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
    var grid = document.getElementById('productGrid');
    grid.className = 'product-grid' + (st.list ? ' list-view' : '');
    grid.innerHTML = items.length ? items.map(card).join('') : noResults();
    renderBar(lastResults.length);
    renderPagination(lastResults.length, pages);
    syncControls();
    writeHash();
  }

  /* ---------- Controls ---------- */
  function syncControls() {
    var cf = document.getElementById('catFilter'); if (cf) cf.value = st.cat;
    var sf = document.getElementById('sortFilter'); if (sf) sf.value = st.sort;
    var gs = document.getElementById('globalSearch'); if (gs && document.activeElement !== gs && gs.value !== st.q) gs.value = st.q;
    document.querySelectorAll('.cat-chip').forEach(function (c) { c.classList.toggle('active', c.dataset.cat === st.cat); });
    document.querySelectorAll('.div-dropdown-menu a').forEach(function (a) { a.classList.toggle('dd-active', a.dataset.div === st.div); });
    document.querySelectorAll('.cat-chip, #catFilter option').forEach(function (el) {
      var c = el.dataset ? (el.dataset.cat || el.value) : el.value;
      if (!c || c === 'all') { el.style.display = ''; return; }
      var ok = st.div === 'ck' ? c !== 'twowheeler' : st.div === 'ua' ? c === 'twowheeler' : true;
      el.style.display = ok ? '' : 'none';
    });
    var ft = document.getElementById('finderType'), fm = document.getElementById('finderModel'), fc = document.getElementById('finderClear');
    if (ft) {
      ft.value = st.type;
      fillModels();
      fm.value = st.model;
      fc.hidden = !st.model && !st.type;
    }
    updateHeading();
  }
  function fillModels() {
    var fm = document.getElementById('finderModel'); if (!fm) return;
    var list = MODELS_SHOWN.filter(function (m) { return !st.type || m.type === st.type; });
    var key = st.type + '|' + curLangSafe();
    if (fm.dataset.key === key) return;
    fm.dataset.key = key;
    fm.innerHTML = '<option value="">' + esc(L('finderModel', 'Choose model')) + '</option>' +
      list.map(function (m) { return '<option value="' + esc(m.label) + '">' + esc(m.label) + ' (' + m.count + ')</option>'; }).join('');
  }
  function curLangSafe() { try { return curLang; } catch (e) { return 'en'; } }
  function updateHeading() {
    var h = document.getElementById('productHeading'); if (!h) return;
    h.textContent = st.model ? st.model + ' — ' + L('partsWord', 'parts') : (st.cat === 'all' ? L('catAll', 'All Parts') : catLabel(st.cat));
  }

  /* ---------- URL hash state: #q=..&model=..&cat=..&div=..&page=.. (old #car / #search= links still work) ---------- */
  var writingHash = false;
  function writeHash() {
    var parts = [];
    if (st.q) parts.push('q=' + encodeURIComponent(st.q));
    if (st.model) parts.push('model=' + encodeURIComponent(st.model));
    if (st.cat !== 'all') parts.push('cat=' + st.cat);
    if (st.div !== 'all') parts.push('div=' + st.div);
    if (st.page > 1) parts.push('page=' + st.page);
    var h = parts.length ? '#' + parts.join('&') : '';
    if (h !== location.hash && !(h === '' && (location.hash === '' || location.hash === '#products'))) {
      writingHash = true;
      history.replaceState(null, '', location.pathname + location.search + (h || '#products'));
      setTimeout(function () { writingHash = false; }, 0);
    }
  }
  function readHash() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    var cats = ['all', 'car', 'tractor', 'farm', 'tyre', 'jcb', 'twowheeler', 'general'];
    if (!h || h === 'products' || h === 'contact') return false;
    if (cats.indexOf(h) > -1) {
      st.cat = h; st.div = h === 'twowheeler' ? 'ua' : h === 'all' ? 'all' : 'ck'; return true;
    }
    var o = {};
    location.hash.slice(1).split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); });
    if (o.search) o.q = o.search;
    if (!o.q && !o.model && !o.cat && !o.div && !o.page) return false;
    st.q = o.q || ''; st.model = o.model || ''; st.cat = cats.indexOf(o.cat) > -1 ? o.cat : 'all';
    st.div = o.div === 'ck' || o.div === 'ua' ? o.div : 'all'; st.page = parseInt(o.page, 10) || 1;
    var m = MODELS.filter(function (x) { return x.label === st.model; })[0];
    st.type = m ? m.type : '';
    return true;
  }

  /* ---------- Public functions used by inline handlers in products.html ---------- */
  var debounce;
  window.handleGlobalSearch = function (v) {
    clearTimeout(debounce);
    debounce = setTimeout(function () { st.q = v.trim(); render(); if (st.q) Site.track('search', { search_term: st.q }); }, 220);
  };
  window.filterCategory = function (c) { st.cat = c; render(); };
  window.applyFilters = function () {
    st.cat = document.getElementById('catFilter').value; st.sort = document.getElementById('sortFilter').value; render();
  };
  window.toggleView = function (mode) {
    st.list = mode === 'list';
    document.querySelectorAll('.view-toggle button').forEach(function (b, i) { b.classList.toggle('active', (i === 0) !== st.list); });
    render(true);
  };
  window.switchDivision = function (div) {
    st.div = div; st.cat = 'all'; st.q = ''; st.model = ''; st.type = ''; st.sort = 'default';
    render();
    var mm = document.getElementById('mobileMenu'); if (mm) mm.classList.remove('open');
    var hb = document.getElementById('hamburger'); if (hb) hb.classList.remove('open');
    var ov = document.getElementById('mobileOverlay'); if (ov) ov.classList.remove('show');
    document.body.style.overflow = '';
    document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  window.goToPage = function (n) {
    st.page = parseInt(n, 10) || 1; render(true);
    document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  window.refreshDisplay = function () { var fm = document.getElementById('finderModel'); if (fm) fm.dataset.key = ''; render(true); };
  window.updateHeading = updateHeading;
  window.Catalog = { updateHeading: updateHeading, render: render, state: st, models: MODELS_SHOWN };

  /* ---------- Event delegation ---------- */
  document.addEventListener('click', function (e) {
    var cardEl = e.target.closest('.product-card[data-id]');
    var act = e.target.closest('[data-act]');
    if (cardEl && act) {
      var p = ALL.filter(function (x) { return x.id === +cardEl.dataset.id; })[0]; if (!p) return;
      var a = act.getAttribute('data-act');
      if (a === 'enq') { Site.enquire({ name: p.name, vehicle: p.vehicle || (st.model || ''), cat: p.cat, id: p.id }); }
      else if (a === 'copy') {
        var txt = p.ref + ' — ' + p.name + (p.vehicle ? ' (' + p.vehicle + ')' : '');
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { if (window.showToast) showToast(Site.t('copied') + ': ' + p.ref, 'success'); });
      }
      return;
    }
    if (act && act.getAttribute('data-act') === 'ask') {
      Site.enquire({ name: st.q || '', vehicle: st.model || '', cat: st.div === 'ua' || st.cat === 'twowheeler' || (MODELS.filter(function (m) { return m.label === st.model; })[0] || {}).type === 'twowheeler' ? 'twowheeler' : 'car' });
      return;
    }
    if (act && act.getAttribute('data-act') === 'reset') { st.q = ''; st.model = ''; st.type = ''; st.cat = 'all'; st.div = 'all'; render(); return; }
    var clr = e.target.closest('[data-clear]');
    if (clr) {
      var k = clr.getAttribute('data-clear');
      if (k === 'q') st.q = ''; else if (k === 'model') { st.model = ''; } else if (k === 'cat') st.cat = 'all'; else if (k === 'div') st.div = 'all';
      render(); return;
    }
    var pg = e.target.closest('#pagination [data-page]');
    if (pg && !pg.disabled) window.goToPage(pg.getAttribute('data-page'));
  });

  function initFinder() {
    var ft = document.getElementById('finderType'), fm = document.getElementById('finderModel'), fc = document.getElementById('finderClear');
    if (!ft) return;
    ft.addEventListener('change', function () { st.type = ft.value; st.model = ''; fillModels(); render(); });
    fm.addEventListener('change', function () {
      st.model = fm.value;
      if (st.model) {
        var m = MODELS.filter(function (x) { return x.label === st.model; })[0];
        if (m) st.type = m.type;
        st.cat = 'all'; st.div = 'all';
        Site.track('vehicle_filter', { model: st.model });
      }
      render();
    });
    fc.addEventListener('click', function () { st.model = ''; st.type = ''; render(); });
  }

  window.addEventListener('hashchange', function () { if (writingHash) return; if (readHash()) render(true); });

  // keyboard: "/" focuses search
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) {
      var s = document.getElementById('globalSearch'); if (s) { e.preventDefault(); s.focus(); }
    }
  });

  initFinder();
  readHash();
  render(true);
})();
