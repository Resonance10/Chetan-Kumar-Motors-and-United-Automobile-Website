/* Shared site behaviour for index.html and products.html.
 *
 * EDIT THE SITE SETTINGS BELOW. Empty strings switch a feature off, so the
 * site never shows a broken link. Fill them in as accounts get created.
 */
window.SITE = {
  url: 'https://resonance10.github.io/Chetan-Kumar-Motors-and-United-Automobile-Website/',
  phones: { ck: '919922324409', ua: '917350912187' },
  people: { ck: 'Bandu Wanjari', ua: 'Saurabh Wanjari' },
  divisions: { ck: 'Chetan Kumar Motors', ua: 'United Automobile' },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Chetan+Kumar+Motors+United+Automobile+Kuhi+Nagpur',
  // Google Business Profile -> "Ask for reviews" -> copy link. Shows a "Read / write reviews" button.
  reviewsUrl: '',
  // Opening hours in IST, by day (0 = Sunday). null = closed.
  hours: { 0: [8.5, 20], 1: [8.5, 20], 2: [8.5, 20], 3: [8.5, 20], 4: [8.5, 20], 5: [8.5, 20], 6: null },
  social: { facebook: '', instagram: '', youtube: '' },
  // Store-front links once marketplace listings are live. Product-level links go in the product master sheet.
  marketplaces: { amazon: '', flipkart: '', indiamart: '' },
  // Analytics: GA4 measurement id (G-XXXXXXX) and/or Cloudflare Web Analytics token.
  analytics: { ga4: '', cloudflare: '' }
};

(function () {
  'use strict';
  var S = window.SITE;

  /* ---------- i18n for the new UI pieces ---------- */
  var I = {
    en: {
      openNow: 'Open now', closesAt: 'closes', closedNow: 'Closed now', opensAt: 'opens',
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'today', tomorrow: 'tomorrow',
      call: 'Call', whatsapp: 'WhatsApp', directions: 'Directions', parts: 'Find Parts',
      callWho: 'Who do you want to call?', ckFor: 'Car, Tractor, JCB, Farm, Tyres', uaFor: '2-Wheeler parts',
      enqTitle: 'Check availability', enqPart: 'Part', enqVehicle: 'Your vehicle (model & year)',
      enqVehiclePh: 'e.g. Splendor Plus 2019', enqQty: 'Quantity', enqPhoto: 'Add a photo of the old part (optional)',
      enqPhotoHint: 'Helps us match the exact part.', enqSend: 'Send on WhatsApp', enqCall: 'Call instead',
      enqCollect: 'No delivery — collect from our shop in Kuhi.', enqPhotoAfter: 'WhatsApp is opening. Attach your photo there using the 📎 button.',
      close: 'Close', copied: 'Copied', reviewsBtn: 'Read & write Google reviews',
      msgHi: 'Hi', msgAsk: 'Is this part available?', msgPart: 'Part', msgVehicle: 'Vehicle', msgQty: 'Qty', msgRef: 'Ref'
    },
    hi: {
      openNow: 'अभी खुला है', closesAt: 'बंद होगा', closedNow: 'अभी बंद है', opensAt: 'खुलेगा',
      days: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], today: 'आज', tomorrow: 'कल',
      call: 'कॉल', whatsapp: 'व्हाट्सएप', directions: 'रास्ता', parts: 'पार्ट्स खोजें',
      callWho: 'किसे कॉल करना है?', ckFor: 'कार, ट्रैक्टर, जेसीबी, कृषि, टायर', uaFor: '2-व्हीलर पार्ट्स',
      enqTitle: 'उपलब्धता पूछें', enqPart: 'पार्ट', enqVehicle: 'आपका वाहन (मॉडल और साल)',
      enqVehiclePh: 'जैसे Splendor Plus 2019', enqQty: 'मात्रा', enqPhoto: 'पुराने पार्ट की फोटो जोड़ें (वैकल्पिक)',
      enqPhotoHint: 'सही पार्ट मिलाने में मदद होती है।', enqSend: 'व्हाट्सएप पर भेजें', enqCall: 'कॉल करें',
      enqCollect: 'डिलीवरी नहीं — कुही दुकान से ले जाएं।', enqPhotoAfter: 'व्हाट्सएप खुल रहा है। 📎 बटन से फोटो जोड़ें।',
      close: 'बंद करें', copied: 'कॉपी हुआ', reviewsBtn: 'Google रिव्यू पढ़ें और लिखें',
      msgHi: 'नमस्ते', msgAsk: 'क्या यह पार्ट उपलब्ध है?', msgPart: 'पार्ट', msgVehicle: 'वाहन', msgQty: 'मात्रा', msgRef: 'संदर्भ'
    },
    mr: {
      openNow: 'आता उघडे आहे', closesAt: 'बंद होईल', closedNow: 'आता बंद आहे', opensAt: 'उघडेल',
      days: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'], today: 'आज', tomorrow: 'उद्या',
      call: 'कॉल', whatsapp: 'व्हॉट्सॲप', directions: 'रस्ता', parts: 'पार्ट्स शोधा',
      callWho: 'कोणाला कॉल करायचा?', ckFor: 'कार, ट्रॅक्टर, जेसीबी, शेती, टायर', uaFor: '2-व्हीलर पार्ट्स',
      enqTitle: 'उपलब्धता विचारा', enqPart: 'पार्ट', enqVehicle: 'तुमचे वाहन (मॉडेल आणि वर्ष)',
      enqVehiclePh: 'उदा. Splendor Plus 2019', enqQty: 'संख्या', enqPhoto: 'जुन्या पार्टचा फोटो जोडा (पर्यायी)',
      enqPhotoHint: 'अचूक पार्ट जुळवण्यास मदत होते.', enqSend: 'व्हॉट्सॲपवर पाठवा', enqCall: 'कॉल करा',
      enqCollect: 'डिलिव्हरी नाही — कुही दुकानातून घेऊन जा.', enqPhotoAfter: 'व्हॉट्सॲप उघडत आहे. 📎 बटणाने फोटो जोडा.',
      close: 'बंद करा', copied: 'कॉपी झाले', reviewsBtn: 'Google रिव्ह्यू वाचा व लिहा',
      msgHi: 'नमस्कार', msgAsk: 'हा पार्ट उपलब्ध आहे का?', msgPart: 'पार्ट', msgVehicle: 'वाहन', msgQty: 'संख्या', msgRef: 'संदर्भ'
    }
  };
  function lang() {
    try { var saved = localStorage.getItem('lang'); if (saved) return saved; } catch (e) { /* storage blocked */ }
    var n = (navigator.language || 'en').toLowerCase(); // same first-visit default as the pages
    return n.indexOf('mr') === 0 ? 'mr' : n.indexOf('hi') === 0 ? 'hi' : 'en';
  }
  function t(k) { var d = I[lang()] || I.en; return d[k] != null ? d[k] : (I.en[k] != null ? I.en[k] : k); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- analytics ---------- */
  function loadAnalytics() {
    var a = S.analytics || {};
    if (a.ga4) {
      var s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(a.ga4);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', a.ga4);
    }
    if (a.cloudflare) {
      var c = document.createElement('script');
      c.defer = true; c.src = 'https://static.cloudflareinsights.com/beacon.min.js';
      c.setAttribute('data-cf-beacon', JSON.stringify({ token: a.cloudflare }));
      document.head.appendChild(c);
    }
  }
  function track(name, params) {
    try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) { /* ignore */ }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) track('click_call', { number: h.slice(4) });
    else if (h.indexOf('wa.me') > -1) track('click_whatsapp', { link: h.split('?')[0] });
    else if (h.indexOf('google.com/maps') > -1) track('click_directions');
    else if (/amazon\.|flipkart\.|indiamart\./.test(h)) track('click_marketplace', { link: h });
  }, true);

  /* ---------- open / closed status (IST) ---------- */
  function istNow() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: day, h: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
  }
  function fmtTime(h) {
    var hr = Math.floor(h), m = Math.round((h - hr) * 60), ap = hr >= 12 ? 'PM' : 'AM';
    var h12 = hr % 12 || 12;
    return h12 + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap;
  }
  function openStatus() {
    var n = istNow(), today = S.hours[n.day];
    if (today && n.h >= today[0] && n.h < today[1]) return { open: true, text: t('openNow') + ' · ' + t('closesAt') + ' ' + fmtTime(today[1]) };
    for (var i = 0; i < 8; i++) {
      var d = (n.day + i) % 7, hrs = S.hours[d];
      if (!hrs) continue;
      if (i === 0 && n.h >= hrs[0]) continue;
      var when = i === 0 ? t('today') : i === 1 ? t('tomorrow') : t('days')[d];
      return { open: false, text: t('closedNow') + ' · ' + t('opensAt') + ' ' + when + ' ' + fmtTime(hrs[0]) };
    }
    return { open: false, text: t('closedNow') };
  }
  function renderOpenStatus() {
    var st = openStatus();
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.className = 'open-status ' + (st.open ? 'is-open' : 'is-closed');
      el.innerHTML = '<span class="os-dot"></span>' + esc(st.text);
    });
  }

  /* ---------- bottom sheet (shared by call chooser + enquiry) ---------- */
  var sheet, sheetBody, lastFocus;
  function ensureSheet() {
    if (sheet) return;
    sheet = document.createElement('div');
    sheet.className = 'sheet-overlay';
    sheet.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><button class="sheet-close" type="button" aria-label="Close"><i class="fas fa-times"></i></button><div class="sheet-body"></div></div>';
    document.body.appendChild(sheet);
    sheetBody = sheet.querySelector('.sheet-body');
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('.sheet-close')) closeSheet(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('show')) closeSheet(); });
  }
  function openSheet(html) {
    ensureSheet();
    lastFocus = document.activeElement;
    sheetBody.innerHTML = html;
    sheet.classList.add('show');
    document.body.classList.add('sheet-open');
    var f = sheet.querySelector('input,button:not(.sheet-close),a'); if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('show');
    document.body.classList.remove('sheet-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function divFor(cat) { return cat === 'twowheeler' || cat === 'ua' ? 'ua' : 'ck'; }
  function waLink(div, text) { return 'https://wa.me/' + S.phones[div] + (text ? '?text=' + encodeURIComponent(text) : ''); }
  function telLink(div) { return 'tel:+' + S.phones[div]; }

  function chooser(kind) {
    var icon = kind === 'call' ? 'fa-phone' : 'fab fa-whatsapp';
    function row(div, sub) {
      var href = kind === 'call' ? telLink(div) : waLink(div, t('msgHi') + ' ' + S.people[div] + ', ');
      return '<a class="chooser-row" href="' + href + '"' + (kind === 'call' ? '' : ' target="_blank" rel="noopener"') + '>' +
        '<i class="' + (kind === 'call' ? 'fas ' : '') + icon + '"></i><span><strong>' + esc(S.divisions[div]) + '</strong>' +
        '<small>' + esc(S.people[div]) + ' · +' + S.phones[div].replace(/^91/, '91 ') + '</small><small>' + esc(sub) + '</small></span></a>';
    }
    openSheet('<h3 class="sheet-title">' + esc(t('callWho')) + '</h3>' + row('ck', t('ckFor')) + row('ua', t('uaFor')) +
      '<p class="sheet-note"><span data-open-status></span></p>');
    renderOpenStatus();
  }

  /* ---------- enquiry sheet ---------- */
  function enquire(p) {
    p = p || {};
    var div = divFor(p.cat);
    var ref = p.id ? 'CKP-' + String(p.id).padStart(4, '0') : '';
    openSheet(
      '<h3 class="sheet-title"><i class="fab fa-whatsapp"></i> ' + esc(t('enqTitle')) + '</h3>' +
      '<form class="enq-form" novalidate>' +
      '<label>' + esc(t('enqPart')) + '<input name="part" value="' + esc(p.name || '') + '" required></label>' +
      '<label>' + esc(t('enqVehicle')) + '<input name="vehicle" value="' + esc(p.vehicle || '') + '" placeholder="' + esc(t('enqVehiclePh')) + '" autocomplete="off"></label>' +
      '<label class="enq-qty">' + esc(t('enqQty')) + '<input name="qty" type="number" min="1" value="1" inputmode="numeric"></label>' +
      '<label class="enq-photo"><i class="fas fa-camera"></i> <span>' + esc(t('enqPhoto')) + '</span><input name="photo" type="file" accept="image/*" capture="environment"><small>' + esc(t('enqPhotoHint')) + '</small><img class="enq-preview" alt="" hidden></label>' +
      '<button class="enq-send" type="submit"><i class="fab fa-whatsapp"></i> ' + esc(t('enqSend')) + '</button>' +
      '<a class="enq-call" href="' + telLink(div) + '"><i class="fas fa-phone"></i> ' + esc(t('enqCall')) + ' · ' + esc(S.people[div]) + '</a>' +
      '<p class="sheet-note"><i class="fas fa-store"></i> ' + esc(t('enqCollect')) + ' <span data-open-status></span> · <a href="' + S.mapsUrl + '" target="_blank" rel="noopener">' + esc(t('directions')) + '</a></p>' +
      '</form>');
    renderOpenStatus();
    var form = sheetBody.querySelector('.enq-form');
    var photo = form.querySelector('input[name=photo]'), prev = form.querySelector('.enq-preview');
    photo.addEventListener('change', function () {
      var f = photo.files && photo.files[0];
      if (f) { prev.src = URL.createObjectURL(f); prev.hidden = false; } else { prev.hidden = true; }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var part = form.part.value.trim(), veh = form.vehicle.value.trim(), qty = form.qty.value || '1';
      if (!part) { form.part.focus(); return; }
      var msg = t('msgHi') + ' ' + S.people[div] + ' (' + S.divisions[div] + '), ' + t('msgAsk') + '\n\n' +
        t('msgPart') + ': ' + part + (veh ? '\n' + t('msgVehicle') + ': ' + veh : '') + '\n' + t('msgQty') + ': ' + qty +
        (ref ? '\n' + t('msgRef') + ': ' + ref : '');
      track('enquiry_send', { part: part, division: div, with_photo: !!(photo.files && photo.files[0]) });
      var file = photo.files && photo.files[0];
      // On Android/iOS the share sheet can send the photo + text straight into WhatsApp.
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: msg }).then(closeSheet).catch(function () {
          window.open(waLink(div, msg), '_blank'); toast(t('enqPhotoAfter'));
        });
        return;
      }
      window.open(waLink(div, msg), '_blank');
      if (file) toast(t('enqPhotoAfter'));
      closeSheet();
    });
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') { window.showToast(msg, 'success'); return; }
    alert(msg);
  }

  /* ---------- mobile bottom action bar ---------- */
  function actionBar() {
    if (document.querySelector('.m-actions')) return;
    var onProducts = !!document.getElementById('productGrid');
    var nav = document.createElement('nav');
    nav.className = 'm-actions';
    nav.setAttribute('aria-label', 'Quick actions');
    nav.innerHTML =
      '<button type="button" data-act="call"><i class="fas fa-phone"></i><span data-si="call"></span></button>' +
      '<button type="button" data-act="wa" class="ma-wa"><i class="fab fa-whatsapp"></i><span data-si="whatsapp"></span></button>' +
      '<a href="' + S.mapsUrl + '" target="_blank" rel="noopener"><i class="fas fa-location-dot"></i><span data-si="directions"></span></a>' +
      (onProducts ? '<button type="button" data-act="search"><i class="fas fa-magnifying-glass"></i><span data-si="parts"></span></button>'
        : '<a href="products.html"><i class="fas fa-magnifying-glass"></i><span data-si="parts"></span></a>');
    document.body.appendChild(nav);
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-act]'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'call') chooser('call');
      else if (act === 'wa') chooser('wa');
      else if (act === 'search') {
        var s = document.getElementById('globalSearch');
        if (s) { s.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { s.focus(); }, 300); }
      }
    });
  }

  /* ---------- config-driven bits: social, reviews, marketplaces ---------- */
  function applyConfigLinks() {
    var soc = S.social || {}, icons = { facebook: 'fa-facebook-f', instagram: 'fa-instagram', youtube: 'fa-youtube' };
    document.querySelectorAll('.footer-social').forEach(function (box) {
      Object.keys(icons).forEach(function (k) {
        if (!soc[k] || box.querySelector('[data-social=' + k + ']')) return;
        var a = document.createElement('a');
        a.href = soc[k]; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', k); a.setAttribute('data-social', k);
        a.innerHTML = '<i class="fab ' + icons[k] + '"></i>';
        box.insertBefore(a, box.firstChild);
      });
    });
    document.querySelectorAll('[data-reviews-link]').forEach(function (a) {
      a.href = S.reviewsUrl || S.mapsUrl;
    });
    var m = S.marketplaces || {}, names = { amazon: 'Amazon', flipkart: 'Flipkart', indiamart: 'IndiaMART' };
    document.querySelectorAll('[data-market-links]').forEach(function (box) {
      var html = Object.keys(names).filter(function (k) { return m[k]; }).map(function (k) {
        return '<a class="mk-btn mk-' + k + '" href="' + esc(m[k]) + '" target="_blank" rel="noopener">' + names[k] + '</a>';
      }).join('');
      box.innerHTML = html;
      var wrap = box.closest('[data-market-wrap]') || box;
      wrap.hidden = !html;
    });
  }

  /* ---------- language for new elements ---------- */
  function applyLang() {
    document.querySelectorAll('[data-si]').forEach(function (el) { el.textContent = t(el.getAttribute('data-si')); });
    document.querySelectorAll('[data-si-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-si-ph')); });
    renderOpenStatus();
  }

  window.Site = {
    t: t, esc: esc, track: track, enquire: enquire, chooser: chooser, divFor: divFor,
    waLink: waLink, telLink: telLink, applyLang: applyLang, openStatus: openStatus, closeSheet: closeSheet,
    addStrings: function (dict) { Object.keys(dict).forEach(function (l) { I[l] = I[l] || {}; Object.keys(dict[l]).forEach(function (k) { I[l][k] = dict[l][k]; }); }); }
  };

  function init() {
    loadAnalytics();
    actionBar();
    applyConfigLinks();
    applyLang();
    setInterval(renderOpenStatus, 60000);
    // keep new UI in sync when a page's own language switcher runs
    if (typeof window.switchLang === 'function' && !window.switchLang.__site) {
      var orig = window.switchLang;
      window.switchLang = function (l) { orig(l); applyLang(); };
      window.switchLang.__site = true;
    }
    if (typeof window.selectLang === 'function' && !window.selectLang.__site) {
      var origSel = window.selectLang;
      window.selectLang = function (l) { origSel(l); applyLang(); };
      window.selectLang.__site = true;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
