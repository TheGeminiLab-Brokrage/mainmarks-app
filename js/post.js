/* ------------------------------------------------------------------
   Main Marks — the WhatsApp post (build 90), the second way an offer
   leaves the app, beside the offer PDF.

   Muhanad, 2026-10-03: "take Ayyam and Qomor as a reference and do like
   them". So this is the Ayyam post (CCR Development App, js/post.js),
   which was itself transcribed from CCR's sales team's own posts:

     picture  ONE tall image: the whole Moray master plan on top, the
              clinic's building lit and the clinic pinned; under it the
              clinic on its floor drawing, in orange, with the facts and a
              key plan beside it. No price on the picture: prices change,
              and a picture is forwarded for weeks.
     caption  the offer headline · ✨ Moray Wellness ✨ · 📍E125 · size ·
              floor and building · price before (struck) and after the
              discount · down payment · quarterly instalment · about how
              much a month · how long the offer runs. In the language the
              app is in (build 92, Muhanad: "English or Arabic depends on
              the language used in the app"), the picture's words too.

   WHY A POST AND NOT ONLY THE PDF (playbook 01, 5b): in a broker group a
   PDF reads as a formal offer nobody opens; a picture with a formatted
   caption reads as a listing and is forwarded.

   RULES IT KEEPS
   - Every figure comes from MM.plans.schedule on the plan chosen in step 4,
     the same schedule the screen and the PDF use. Nothing is typed.
   - No example post from Main Marks yet: the WORDING is Ayyam's sales-team
     wording, re-used for a clinic. Main Marks may want their own.
   - While config `post.sample` is on, the caption opens with a SAMPLE line
     and the picture is stamped, exactly like the PDF: the down payment is
     worked on an ASSUMED basis (terms.downOn) Main Marks has not confirmed.
   - Maintenance, delivery, fees: not supplied, so never printed.
   - No link into the app: a public site hands a broker group every price.
   - The picture is drawn from the CLEAN drawing: it never shows which
     units are sold or on hold.
   - The salesperson's name and number are optional, remembered only on
     this device.

     MM.post.caption(o)   -> text            (throws: fail closed)
     MM.post.picture(o)   -> Promise<Blob>   (JPEG)
     MM.post.canPicture(project, unit) -> true if the unit has a drawing
     MM.post.open(o)      the post sheet
   ------------------------------------------------------------------ */
(function (root) {
  'use strict';
  var MM = root.MM || (root.MM = {});
  var V = (root.CONFIG && CONFIG.build) || '0';

  function money(v) { return Math.round(v).toLocaleString('en-US'); }
  function pctOf(f) { return String(Math.round(f * 1000) / 10); }
  /* "10%" inside Arabic shows as "%10": wrap it in a left-to-right isolate,
     as Qomor's post does (js/post.js iso()). Built from code points: a typed
     escape can land in the file as the raw character. */
  var LRI = String.fromCharCode(0x2066), PDI = String.fromCharCode(0x2069);
  function isoPct(f) { return LRI + pctOf(f) + '%' + PDI; }
  /* a plan's down payment as its parts: [0.1], or a split one [0.025, 0.025] (2026-11-05) */
  function downParts(pl) { return [pl.down].concat((pl.milestones || []).filter(function (m) { return m.down; }).map(function (m) { return m.pct; })); }

  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FLOOR_AR = { street: 'مستوى الطريق', ground: 'الدور الأرضي', first: 'الدور الأول', second: 'الدور الثاني',
    third: 'الدور الثالث', fourth: 'الدور الرابع', fifth: 'الدور الخامس' };
  var FLOOR_EN = { street: 'Street level', ground: 'Ground floor', first: '1st floor', second: '2nd floor',
    third: '3rd floor', fourth: '4th floor', fifth: '5th floor' };
  var USE_AR = { Clinic: 'عيادة', Admin: 'مكتب إداري', Commercial: 'محل تجاري' };
  var USE_EN = { Clinic: 'Clinic', Admin: 'Office', Commercial: 'Shop' };

  /* "Building E" -> "E": the letter the drawings print */
  function bLetter(name, u) { return String(name || u.building || '').replace(/^Building\s*/i, ''); }

  var TEXT = {
    en: {
      sample: '⚠️ SAMPLE — plan terms not yet confirmed by Main Marks',
      headline: function (s, pl) {
        var d = pctOf(s.discountPct);
        if (s.cash) return '🔥 ' + d + '% off · cash 🔥';
        var down = pl.down ? downParts(pl).map(function (f) { return pctOf(f) + '%'; }).join(' + ') + ' down' : 'No down payment';
        return '🔥 ' + (s.discount ? d + '% off · ' : '') + down + ' · ' + pl.years + ' years to pay 🔥';
      },
      size: function (u) { return '🔷 ' + (USE_EN[u.type] || u.type) + ' · ' + money(u.area) + ' m²'; },
      where: function (u, b) { return '🔷 ' + (FLOOR_EN[u.fid] || u.floor) + ' · Building ' + b; },
      before: function (v) { return '👈 Price before discount ~' + v + '~'; },
      after: function (v) { return '👈 *Price after discount EGP ' + v + '* 🔥'; },
      price: function (v) { return '👈 *Price EGP ' + v + '* 🔥'; },
      cash: '👈 *One payment, in cash* 🔥',
      down: function (v) { return '👈 *Down payment EGP ' + v + '* 🔥'; },
      down2: function (v) { return '👈 *Then EGP ' + v + ' after 3 months* 🔥'; },
      noDown: '👈 *No down payment* 🔥',
      quarter: function (v) { return '👈 *Every 3 months EGP ' + v + '* 🔥'; },
      monthly: function (v) { return '👈 That is about EGP ' + v + ' a month'; },
      until: function (d) { return '⏳ Offer valid until ' + d.getDate() + ' ' + MONTHS_EN[d.getMonth()] + ' ' + d.getFullYear(); },
      contact: function (name, phone) { return '📞 ' + [name, phone].filter(Boolean).join(' · '); }
    },
    ar: {
      sample: '⚠️ عينة — شروط نظام السداد لم تؤكدها Main Marks بعد',
      headline: function (s, pl) {
        if (s.cash) return '🔥خصم ' + isoPct(s.discountPct) + ' للدفع النقدي🔥';
        var yrs = pl.years + (pl.years <= 10 ? ' سنوات' : ' سنة');
        var down = pl.down ? 'بمقدم ' + downParts(pl).map(isoPct).join(' + ') : 'بدون مقدم';
        return '🔥' + (s.discount ? 'خصم ' + isoPct(s.discountPct) + ' و' : '') + 'تقسيط على ' + yrs + ' ' + down + '🔥';
      },
      size: function (u) { return '🔷 ' + (USE_AR[u.type] || u.type) + ' ' + money(u.area) + ' م²'; },
      where: function (u, b) { return '🔷 ' + (FLOOR_AR[u.fid] || u.floor) + ' · مبنى ' + b; },
      before: function (v) { return '👈السعر قبل الخصم ~' + v + '~'; },
      after: function (v) { return '👈*السعر بعد الخصم ' + v + '*🔥'; },
      price: function (v) { return '👈*السعر ' + v + '*🔥'; },
      cash: '👈*الدفع نقداً دفعة واحدة*🔥',
      down: function (v) { return '👈*مقدم ' + v + '*🔥'; },
      down2: function (v) { return '👈*وبعد 3 أشهر ' + v + '*🔥'; },
      noDown: '👈*بدون مقدم*🔥',
      quarter: function (v) { return '👈*قسط كل 3 أشهر ' + v + '*🔥'; },
      monthly: function (v) { return '👈أي نحو ' + v + ' شهرياً'; },
      until: function (d) { return '⏳ العرض ساري حتى ' + d.getDate() + ' ' + MONTHS_AR[d.getMonth()] + ' ' + d.getFullYear(); },
      contact: function (name, phone) { return '📞 للتواصل: ' + [name, phone].filter(Boolean).join(' · '); }
    }
  };

  /* BUILD 155: the single post's words in Main Marks' own layout (caption below). The orange square opens
     every line; the line's name is its card's ("Commercial units", "Premium offices with view"...). */
  var SQ = '🟧 ';
  var LINE_AR = { 'Commercial units': 'الوحدات التجارية', 'Administrative units': 'الوحدات الإدارية', 'Premium offices with view': 'مكاتب بإطلالة مميزة',
    'Clinical units': 'الوحدات الطبية', 'Serviced apartments': 'الشقق الفندقية' };
  var NEW = {
    en: {
      line: function (n) { return String(n).toUpperCase(); },
      size: function (u) { return (USE_EN[u.type] || u.type) + ' · ' + money(u.area) + ' m²'; },
      where: function (u, b) { return (FLOOR_EN[u.fid] || u.floor) + ' · Building ' + b; },
      plan: function (s, pl) {
        if (s.cash) return pctOf(s.discountPct) + '% off · cash';
        return (s.discount ? pctOf(s.discountPct) + '% off · ' : '') +
          (pl.down ? downParts(pl).map(function (f) { return pctOf(f) + '%'; }).join(' + ') + ' down' : 'No down payment') + ' · ' + pl.years + ' years to pay';
      },
      before: function (v) { return 'Price before discount ~' + v + '~'; },
      after: function (v) { return '*Price after discount EGP ' + v + '*'; },
      price: function (v) { return '*Price EGP ' + v + '*'; },
      cash: 'One payment, in cash',
      down: function (v) { return 'Down payment EGP ' + v; },
      down2: function (v) { return 'Then EGP ' + v + ' after 3 months'; },
      noDown: 'No down payment',
      quarter: function (v) { return 'Every 3 months EGP ' + v; },
      monthly: function (v) { return 'About EGP ' + v + ' a month'; }
    },
    ar: {
      line: function (n) { return LINE_AR[n] || n; },
      size: function (u) { return (USE_AR[u.type] || u.type) + ' ' + money(u.area) + ' م²'; },
      where: function (u, b) { return (FLOOR_AR[u.fid] || u.floor) + ' · مبنى ' + b; },
      plan: function (s, pl) {
        if (s.cash) return 'خصم ' + isoPct(s.discountPct) + ' للدفع النقدي';
        var yrs = pl.years + (pl.years <= 10 ? ' سنوات' : ' سنة');
        return (s.discount ? 'خصم ' + isoPct(s.discountPct) + ' و' : '') + 'تقسيط على ' + yrs + ' ' + (pl.down ? 'بمقدم ' + downParts(pl).map(isoPct).join(' + ') : 'بدون مقدم');
      },
      before: function (v) { return 'السعر قبل الخصم ~' + v + '~'; },
      after: function (v) { return '*السعر بعد الخصم ' + v + '*'; },
      price: function (v) { return '*السعر ' + v + '*'; },
      cash: 'الدفع نقداً دفعة واحدة',
      down: function (v) { return 'مقدم ' + v; },
      down2: function (v) { return 'وبعد 3 أشهر ' + v; },
      noDown: 'بدون مقدم',
      quarter: function (v) { return 'قسط كل 3 أشهر ' + v; },
      monthly: function (v) { return 'أي نحو ' + v + ' شهرياً'; }
    }
  };

  /* o: { project, line, unit, plan, buildingName, lang, agent:{name,phone}|null, date }
     The schedule is worked HERE from the plan, the way the PDF works it,
     so a caller cannot hand in a stale one. */
  /* build 198 (Muhanad, 2026-11-25: "arabic should be written RTL"). WhatsApp sets a message's direction
     from its first letter, and an Arabic post opens on the unit code (E212, Latin): the whole post could
     show left to right. An invisible right-to-left mark (U+200F, built from its code point) opens every
     non-empty line of an Arabic post, so each line reads and aligns right to left. English is untouched. */
  var RLM = String.fromCharCode(0x200F);
  function rtlLines(lines, lang) { return lang === 'en' ? lines : lines.map(function (l) { return l ? RLM + l : l; }); }

  function caption(o) {
    var p = o.project, u = o.unit, pl = o.plan, T = TEXT[o.lang === 'en' ? 'en' : 'ar'];
    if (!u || !u.sellable) throw new Error('this unit is not available, so it cannot be posted');
    var when = o.date || new Date();
    var ok = MM.plans.applicable(p.plans, u.type, when).some(function (x) { return x.id === pl.id; });
    if (!ok) throw new Error('the plan ' + pl.label + ' is not offered on this unit today');
    var s = MM.plans.schedule({ listPrice: u.listPrice, discount: pl.discount || 0, plan: pl, terms: p.terms || {}, from: when });
    if (!s) throw new Error('no schedule could be worked for this plan');
    if (s.broken) throw new Error('the schedule does not add up: ' + s.broken.join('; '));

    var lines = [];
    if (p.post && p.post.sample) lines.push(T.sample, '');
    /* BUILD 155: MAIN MARKS' OWN LAYOUT (their design notes of 11 Nov 2026, page "Whatsa App"): the code,
       the line's name in capitals, then the unit and the plan, then the money, each after an orange square,
       no fire. The figures are the schedule's, as before. */
    var N = NEW[o.lang === 'en' ? 'en' : 'ar'];
    var sub = (o.line && ((o.line.card && o.line.card.sub) || o.line.name)) || p.name;
    lines.push(u.code);
    lines.push(N.line(sub));
    lines.push('');
    lines.push(SQ + N.size(u));
    lines.push(SQ + N.where(u, bLetter(o.buildingName, u)));
    lines.push(SQ + N.plan(s, pl));
    lines.push('');
    if (s.discount) { lines.push(SQ + N.before(money(s.list))); lines.push(SQ + N.after(money(s.payable))); }
    else lines.push(SQ + N.price(money(s.payable)));
    if (s.cash) lines.push(SQ + N.cash);
    else {
      lines.push(SQ + (s.down ? N.down(money(s.down)) : N.noDown));
      /* the second part of a split down payment (2026-11-05) */
      s.milestones.filter(function (m) { return m.down; }).forEach(function (m) { lines.push(SQ + N.down2(money(m.amount))); });
      lines.push(SQ + N.quarter(money(s.each)));
      /* "about": the posts quote a month, Main Marks bills a quarter */
      var inst = Math.max(s.each, s.lastInstalment || 0);
      lines.push(SQ + N.monthly(money(Math.ceil(inst / (s.everyMonths || 3)))));
    }
    if (pl.until) lines.push('', T.until(new Date(pl.until + 'T12:00:00')));
    if (o.agent && (o.agent.name || o.agent.phone)) {
      lines.push('', T.contact((o.agent.name || '').trim(), (o.agent.phone || '').trim()));
    }
    return rtlLines(lines, o.lang).join('\n');
  }

  /* ================================================================ picture */

  var imgs = {};
  function loadImage(src, soon) {
    if (!imgs[src]) {
      imgs[src] = new Promise(function (ok, fail) {
        var im = new Image();
        /* build 222: a picture the agent is waiting for goes ahead of the page's other pictures */
        if (soon) im.fetchPriority = 'high';
        im.onload = function () { ok(im); };
        im.onerror = function () { delete imgs[src]; fail(new Error('Could not load ' + src)); };
        im.src = src + '?v=' + V;
      });
    }
    return imgs[src];
  }

  /* the drawing, the cut and the traced outline: all three, or no picture */
  /* 2026-11-04: the PDF's own question (js/pdf.js can(): in scope, a line with its CI, the drawing, the
     outline, its place on the master plan; not a unit whose drawing prints another size) */
  function canPicture(p, u) {
    var a = (p.offer && p.offer.art) || {};
    return !!(u && MM.pdf && MM.pdf.can(p, u) && a.master &&
      p.plates && p.plates[u.building] && p.plates[u.building][u.fid]);
  }

  /* the Ayyam pin (CCR js/units.js mapPin): a teardrop, its TIP on the spot */
  var PIN_D = 'M12 1.2C6.92 1.2 2.8 5.32 2.8 10.4c0 2.6 1.36 5.72 3.2 8.86' +
    ' 1.85 3.15 4.12 6.2 5.36 7.8a.8.8 0 0 0 1.28 0c1.24-1.6 3.51-4.65 5.36-7.8' +
    ' 1.84-3.14 3.2-6.26 3.2-8.86 0-5.08-4.12-9.2-9.2-9.2z';
  function pin(ctx, x, y, h, colour) {
    if (!root.Path2D) return;
    var k = h / 34;
    ctx.save();
    ctx.translate(x - 12 * k, y - 27.6 * k);
    ctx.scale(k, k);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 5 / k; ctx.shadowOffsetY = 2.5 / k;
    var body = new root.Path2D(PIN_D);
    ctx.fillStyle = colour; ctx.fill(body);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.3; ctx.stroke(body);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(12, 10.4, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function poly(ctx, pts) {
    ctx.beginPath();
    pts.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    ctx.closePath();
  }

  /* THE LINE'S CI, as its PDF wears it (js/pdf.js THEMES, 2026-11-04): the unit's code in the primary, the
     unit and its building in the accent, the line's own logo. A unit with no line offer has no picture
     (canPicture), so the Wellness colours below are only ever a fallback. */
  var WELLNESS = { primary: '#095569', accent: '#FA6126', text: '#191819', grey: '#5B6670', rule: '#DCE3E6' };
  function palette(p, u) {
    var L = MM.pdf && MM.pdf.lineOffer(p, u), C = L && MM.pdf.themes[L.brand];
    return C ? { primary: C.primary, accent: C.accent, text: C.text, grey: C.grey, rule: C.rule } : WELLNESS;
  }
  /* build 196: a line may set its own logo for the WhatsApp picture (config `logoPost`); otherwise the PDF page's */
  function logoOf(p, u) { var L = MM.pdf && MM.pdf.lineOffer(p, u); return (L && (L.logoPost || L.logoPage)) || null; }
  /* '#FA6126', 0.42 -> 'rgba(250,97,38,0.42)' */
  function tint(hex, a) {
    var v = parseInt(String(hex).slice(1), 16);
    return 'rgba(' + (v >> 16 & 255) + ',' + (v >> 8 & 255) + ',' + (v & 255) + ',' + a + ')';
  }
  /* a point on the unit's own floor drawing, carried onto the master plan: into the building's box there
     (MM.pdf.onMaster: through its cut on the floor the fit was measured on, or its own floor's fit), then
     scaled to the picture */
  function masterPoint(p, building, fid, box, ms) {
    var m = MM.pdf.onMaster(p, building, fid);
    return function (x, y) {
      return [(m[0] + (x - box[0]) * (m[2] - m[0]) / (box[2] - box[0])) * ms, (m[1] + (y - box[1]) * (m[3] - m[1]) / (box[3] - box[1])) * ms];
    };
  }

  var PIC = {
    en: { building: function (b) { return 'BUILDING ' + b; }, use: function (u) { return (USE_EN[u.type] || u.type).toUpperCase(); },
          area: function (u) { return money(u.area) + ' m²'; }, where: function (u, b) { return (FLOOR_EN[u.fid] || u.floor) + ' · Building ' + b; },
          sample: 'SAMPLE · terms to be confirmed',
          /* build 155: the row under the logo (Main Marks' layout) */
          mark1: '1ST MARK /', mark2: 'NEW CAIRO', street: 'NORTH 90',
          /* build 131, options on more than one floor (pictureFloors) */
          floorTag: function (f) { return (FLOOR_EN[f] || f).toUpperCase(); },
          floorName: function (u) { return FLOOR_EN[u.fid] || u.floor; },
          floors: function (fids, b) { return fids.map(function (f) { return FLOOR_EN[f] || f; }).join(' and ') + ' · Building ' + b; },
          buildings: function (bs) { return 'Buildings ' + bs.join(' and '); } },
    ar: { building: function (b) { return 'مبنى ' + b; }, use: function (u) { return USE_AR[u.type] || u.type; },
          area: function (u) { return money(u.area) + ' متر مربع'; }   /* the posts' word; a canvas puts ² on the wrong side in Arabic */, where: function (u, b) { return (FLOOR_AR[u.fid] || u.floor) + ' · مبنى ' + b; },
          sample: 'عينة · الشروط قيد التأكيد',
          mark1: '1ST MARK /', mark2: 'NEW CAIRO', street: 'التسعين الشمالي',   /* build 197: the slogan lockup stays English (his word) */
          floorTag: function (f) { return FLOOR_AR[f] || f; },
          floorName: function (u) { return FLOOR_AR[u.fid] || u.floor; },
          floors: function (fids, b) { return fids.map(function (f) { return FLOOR_AR[f] || f; }).join(' و') + ' · مبنى ' + b; },
          buildings: function (bs) { return 'المباني ' + bs.join(' و'); } }
  };

  /* o: { project, unit, buildingName, lang } -> Promise<Blob> */
  function picture(o) {
    var p = o.project, u = o.unit, W8 = PIC[o.lang === 'ar' ? 'ar' : 'en'], AR_PIC = o.lang === 'ar';
    if (!canPicture(p, u)) return Promise.reject(new Error('Unit ' + u.code + ' has no drawing yet'));
    var a = p.offer.art, box = p.plates[u.building][u.fid], shape = p.unitShapes[u.code], logoSrc = logoOf(p, u);
    var C = palette(p, u), PRIMARY = C.primary, ACCENT = C.accent, TEXT = C.text, GREY = C.grey, RULE = C.rule;
    var fontsReady = root.document && document.fonts && document.fonts.load
      ? Promise.all(['600 100px Manrope', '500 30px Manrope', '700 22px Manrope', '600 30px "IBM Plex Sans Arabic"', '500 30px "IBM Plex Sans Arabic"']
          .map(function (f) { return document.fonts.load(f, AR_PIC ? 'عيادة' : 'A'); })).catch(function () {})
      : Promise.resolve();
    return Promise.all([loadImage(a.master, true), loadImage(a.plates[u.building][u.fid], true), loadImage(a.floors[u.fid], true),
      logoSrc ? loadImage(logoSrc, true) : Promise.resolve(null), fontsReady])
      .then(function (g) {
        var master = g[0], plate = g[1], plan = g[2], logo = g[3];
        var W = 1200, F = '"Manrope", "IBM Plex Sans Arabic", "Segoe UI", Arial, sans-serif';
        var letter = bLetter(o.buildingName, u);
        /* BUILD 155: MAIN MARKS' OWN LAYOUT (their design notes of 11 Nov 2026, page "Whatsa App"): the line's
           logo centred on top; a row between two rules, 1ST MARK / NEW CAIRO and NORTH 90; the unit on its
           floor, across the picture; the unit's facts; then the master plan with its building framed. The
           facts, the outline and the frame come from the same places as before (config, the traced shapes,
           the measured fit), so nothing is placed by eye. */
        var PAD = 56, IW = W - 2 * PAD;
        var bw = box[2] - box[0], bh = box[3] - box[1];
        var DW = IW, DH = Math.round(DW * bh / bw);
        if (DH > 860) { DH = 860; DW = Math.round(DH * bw / bh); }
        var lgh = logo ? Math.min(84, 330 * logo.naturalHeight / logo.naturalWidth) : 0;
        var lgw = logo ? lgh * logo.naturalWidth / logo.naturalHeight : 0;
        var MW = Math.round(IW * 0.86), ms = MW / master.naturalWidth, MH = Math.round(master.naturalHeight * ms);
        var yHead = PAD + (logo ? lgh + 36 : 0), HEADH = 116, yPlate = yHead + HEADH + 44;
        var yText = yPlate + DH + 56, yRule = yText + 262, yMaster = yRule + 48;
        var H = yMaster + MH + PAD;
        var cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        var ctx = cv.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        /* Arabic words read right to left; the drawing itself is never mirrored */
        if (AR_PIC && 'direction' in ctx) ctx.direction = 'rtl';
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);

        /* the logo, centred */
        if (logo) ctx.drawImage(logo, (W - lgw) / 2, PAD, lgw, lgh);

        /* the row: two rules, the project's mark on one side, the street on the other */
        ctx.fillStyle = TEXT; ctx.fillRect(PAD, yHead, IW, 2); ctx.fillRect(PAD, yHead + HEADH, IW, 2);
        ctx.font = (AR_PIC ? '600 27px ' : '600 25px ') + F; ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.fillText(W8.mark1, PAD, yHead + 50);
        ctx.fillText(W8.mark2, PAD, yHead + 86);
        ctx.textAlign = 'right';
        ctx.fillText(W8.street, W - PAD, yHead + 68);
        ctx.textAlign = 'left';

        /* the unit on its floor */
        var dx = Math.round((W - DW) / 2);
        ctx.drawImage(plate, dx, yPlate, DW, DH);
        ctx.strokeStyle = RULE; ctx.lineWidth = 2; ctx.strokeRect(dx, yPlate, DW, DH);
        var pts = shape.map(function (q) { return [dx + (q[0] - box[0]) / bw * DW, yPlate + (q[1] - box[1]) / bh * DH]; });
        poly(ctx, pts); ctx.fillStyle = tint(ACCENT, 0.42); ctx.fill();
        poly(ctx, pts); ctx.strokeStyle = ACCENT; ctx.lineWidth = 4; ctx.stroke();

        /* the facts */
        var lx = PAD, y = yText;
        ctx.fillStyle = GREY; ctx.font = (AR_PIC ? '600 26px ' : '700 22px ') + F;
        if ('letterSpacing' in ctx && !AR_PIC) ctx.letterSpacing = '4px';   /* Arabic is never letterspaced */
        ctx.fillText(W8.use(u), lx, y + 22);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
        ctx.fillStyle = PRIMARY; ctx.font = '600 104px ' + F;
        ctx.fillText(u.code, lx - 4, y + 128);
        ctx.fillStyle = TEXT; ctx.font = '500 40px ' + F;
        ctx.fillText(W8.area(u), lx, y + 190);
        ctx.fillStyle = GREY; ctx.font = '500 30px ' + F;
        ctx.fillText(W8.where(u, letter), lx, y + 238);
        ctx.fillStyle = RULE; ctx.fillRect(PAD, yRule, IW, 2);

        /* the master plan, its building framed and the unit pinned (the measured fit, config masterFromFloor) */
        var mx0 = Math.round((W - MW) / 2);
        ctx.drawImage(master, mx0, yMaster, MW, MH);
        var toM0 = masterPoint(p, u.building, u.fid, box, ms);
        var toM = function (x, yy) { var q = toM0(x, yy); return [mx0 + q[0], yMaster + q[1]]; };
        var e0 = toM(box[0], box[1]), e1 = toM(box[2], box[3]);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.fillRect(mx0, yMaster, MW, e0[1] - yMaster);
        ctx.fillRect(mx0, e1[1], MW, yMaster + MH - e1[1]);
        ctx.fillRect(mx0, e0[1], e0[0] - mx0, e1[1] - e0[1]);
        ctx.fillRect(e1[0], e0[1], mx0 + MW - e1[0], e1[1] - e0[1]);
        ctx.strokeStyle = ACCENT; ctx.lineWidth = 5;
        ctx.strokeRect(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1]);
        /* the building's tag, above its frame where there is room, otherwise beside it */
        var tag = W8.building(letter);
        ctx.font = '700 22px ' + F;
        var tw = ctx.measureText(tag).width + 28, tx = e0[0], ty = e0[1] - 48;
        if (ty < yMaster - 6) { ty = e0[1] + 6; tx = e1[0] + 12; if (tx + tw > W - 8) tx = e0[0] - tw - 12; }
        if (tx + tw > W - 8) tx = W - 8 - tw;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(tx, ty, tw, 38, 4); else ctx.rect(tx, ty, tw, 38);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillText(tag, tx + 14, ty + 20);
        var cx = shape.reduce(function (s, q) { return s + q[0]; }, 0) / shape.length;
        var cy = shape.reduce(function (s, q) { return s + q[1]; }, 0) / shape.length;
        var pm = toM(cx, cy);
        pin(ctx, pm[0], pm[1], 56, ACCENT);
        ctx.textBaseline = 'alphabetic';

        if (p.post && p.post.sample) {
          /* the PDF's warning, on the picture itself: a caption can be deleted */
          ctx.font = '700 22px ' + F;
          var label = W8.sample;
          var sw = ctx.measureText(label).width + 32;
          ctx.fillStyle = ACCENT;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(16, 16, sw, 40, 20); else ctx.rect(16, 16, sw, 40);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.fillText(label, 32, 37);
        }
        return new Promise(function (ok, fail) {
          cv.toBlob(function (b) { b ? ok(b) : fail(new Error('Could not make the picture.')); }, 'image/jpeg', 0.9);
        });
      });
  }

  /* ============================================== several options (build 96)

     "Send these options" (Muhanad, 2026-10-03, after a mock-up he approved):
     the cards Find a unit answers with — the answer, the best value, the
     stretch — leave as ONE post, so the advice reaches the broker and the
     dearer unit is in front of the client with its exact extra cost.

       picture  the master plan with the building lit; under it the floor
                drawing with every option in orange. The numbers sit just
                OUTSIDE the drawing, level with their unit: on the unit they
                covered the drawing's own code and size. Options on more than
                one floor (build 131): each floor's drawing, side by side, and
                the list under them (pictureFloors). Text alone only when an
                option has no traced drawing at all.
       caption  what the options share (floor, plan) once on top; then each
                option: code, size, why it is there, price, instalment.

     Rules kept from the single post: every figure from MM.plans.schedule;
     no price on the picture; SAMPLE while config says so; fail closed.
     Filters only (the By unit tab) carry no plan: the price alone. */
  var KEYCAP = ['1', '2', '3', '4'].map(function (d) { return d + String.fromCharCode(0xFE0F, 0x20E3); });
  var OPT = {
    en: {
      head: function (n) { return '🔥 ' + n + ' options for your client 🔥'; },
      where: function (f, b) { return '🔷 ' + f + ' · Building ' + b; },
      planLine: function (s, pl) {
        if (s.cash) return '💰 ' + pctOf(s.discountPct) + '% off · cash';
        return '💰 ' + (s.discount ? pctOf(s.discountPct) + '% off · ' : '') + (pl.down ? downParts(pl).map(function (f) { return pctOf(f) + '%'; }).join(' + ') + ' down' : 'No down payment') + ' · ' + pl.years + ' years to pay';
      },
      unit: function (i, u) { return KEYCAP[i] + ' 📍*' + u.code + '* · ' + (USE_EN[u.type] || u.type) + ' ' + money(u.area) + ' m²'; },
      role: { fit: '✅ Fits the budget', cheapest: '✅ Lowest price', value: '✅ Lowest price per m²', lower: '✅ Lower price', stretch: '⬆️ A step up' },
      twins: function (c) { return ' (also ' + c.join(', ') + ')'; },
      stepQ: function (m2, v) { return ': ' + m2 + ' m² more for EGP ' + v + ' more every 3 months'; },
      stepC: function (m2, v) { return ': ' + m2 + ' m² more for EGP ' + v + ' more'; },
      stepM: function (m2) { return ': ' + m2 + ' m² more'; },
      price: function (v) { return '👈 Price EGP ' + v; },
      before: function (v) { return '👈 Price before discount ~' + v + '~'; },
      after: function (v) { return '👈 Price after discount EGP ' + v; },
      cash: '👈 *One payment, in cash*',
      down: function (v) { return '👈 Down payment EGP ' + v; },
      down2: function (v) { return '👈 Then EGP ' + v + ' after 3 months'; },
      quarter: function (v, m) { return '👈 *Every 3 months EGP ' + v + '* (about ' + m + ' a month)'; },
      picRole: { fit: 'Fits the budget', cheapest: 'Lowest price', value: 'Lowest price per m²', lower: 'Lower price', stretch: 'A step up in size' },
      picHead: function (n, u) { return n + ' ' + (USE_EN[u.type] || u.type).toUpperCase() + ' OPTIONS'; }
    },
    ar: {
      head: function (n) { return '🔥 ' + n + ' اختيارات لعميلك 🔥'; },
      where: function (f, b) { return '🔷 ' + f + ' · مبنى ' + b; },
      planLine: function (s, pl) {
        if (s.cash) return '💰 خصم ' + isoPct(s.discountPct) + ' للدفع النقدي';
        return '💰 ' + (s.discount ? 'خصم ' + isoPct(s.discountPct) + ' و' : '') + 'تقسيط على ' + pl.years + (pl.years <= 10 ? ' سنوات ' : ' سنة ') + (pl.down ? 'بمقدم ' + downParts(pl).map(isoPct).join(' + ') : 'بدون مقدم');
      },
      unit: function (i, u) { return KEYCAP[i] + ' 📍*' + u.code + '* · ' + (USE_AR[u.type] || u.type) + ' ' + money(u.area) + ' م²'; },
      role: { fit: '✅ الأنسب للميزانية', cheapest: '✅ أقل سعر', value: '✅ أقل سعر للمتر', lower: '✅ سعر أقل', stretch: '⬆️ فوق الميزانية بقليل' },
      twins: function (c) { return ' (ومثلها ' + c.join(' و') + ')'; },
      stepQ: function (m2, v) { return ': مساحة أكبر بـ ' + m2 + ' م² بزيادة ' + v + ' كل 3 أشهر'; },
      stepC: function (m2, v) { return ': مساحة أكبر بـ ' + m2 + ' م² بزيادة ' + v; },
      stepM: function (m2) { return ': مساحة أكبر بـ ' + m2 + ' م²'; },
      price: function (v) { return '👈 السعر ' + v; },
      before: function (v) { return '👈 السعر قبل الخصم ~' + v + '~'; },
      after: function (v) { return '👈 السعر بعد الخصم ' + v; },
      cash: '👈 *الدفع نقداً دفعة واحدة*',
      down: function (v) { return '👈 مقدم ' + v; },
      down2: function (v) { return '👈 وبعد 3 أشهر ' + v; },
      quarter: function (v, m) { return '👈 *قسط كل 3 أشهر ' + v + '* (نحو ' + m + ' شهرياً)'; },
      picRole: { fit: 'الأنسب للميزانية', cheapest: 'أقل سعر', value: 'أقل سعر للمتر', lower: 'سعر أقل', stretch: 'مساحة أكبر' },
      /* several of them: the plural */
      picHead: function (n, u) { return n + ' اختيارات · ' + ({ Clinic: 'عيادات', Admin: 'مكاتب إدارية', Commercial: 'محلات تجارية' }[u.type] || u.type); }
    }
  };
  /* "Lowest price per m²" is a thin claim when the gap is a few pounds
     (E125 beats E124 by EGP 33 a metre): under 1% apart, and cheaper in
     total, the broker is told the plain thing — it costs less. */
  var THIN = 0.01;
  function roleOf(x, first) {
    if (x.role !== 'value') return x.role;
    var a = x.unit.listPrice / x.unit.area, b = first.unit.listPrice / first.unit.area;
    return (b - a) / b < THIN && x.unit.listPrice < first.unit.listPrice ? 'lower' : 'value';
  }
  /* build 131: two options side by side on a floor (E219 and E218) put their numbers on the same spot
     beside the drawing, one over the other. Numbers on the same side are kept `min` apart, top to
     bottom, each moved down only as far as it must. list: [{ x, y, n }] -> the same list */
  function apart(list, min) {
    var sides = {};
    list.forEach(function (v) { (sides[v.x] = sides[v.x] || []).push(v); });
    Object.keys(sides).forEach(function (k) {
      var s = sides[k].sort(function (a, b) { return a.y - b.y || a.n - b.n; });
      for (var i = 1; i < s.length; i++) if (s[i].y - s[i - 1].y < min) s[i].y = s[i - 1].y + min;
    });
    return list;
  }
  function samePlace(opts) {
    return opts.every(function (x) { return x.unit.fid === opts[0].unit.fid && x.unit.building === opts[0].unit.building; });
  }

  /* o: { project, line, options:[{unit, plan|null, role, buildingName}], all:[units], lang, agent, date } */
  function captionOptions(o) {
    var p = o.project, L = o.lang === 'en' ? 'en' : 'ar', X = OPT[L], T = TEXT[L], opts = o.options || [];
    var FL = L === 'en' ? FLOOR_EN : FLOOR_AR, when = o.date || new Date();
    if (opts.length < 2 || opts.length > KEYCAP.length) throw new Error('a post of options needs two to four units');
    var S = opts.map(function (x) {
      var u = x.unit, pl = x.plan;
      if (!u || !u.sellable) throw new Error('unit ' + (u && u.code) + ' is not available, so it cannot be posted');
      if (!pl) return null;
      if (!MM.plans.applicable(p.plans, u.type, when).some(function (q) { return q.id === pl.id; })) {
        throw new Error('the plan ' + pl.label + ' is not offered on ' + u.code + ' today');
      }
      var s = MM.plans.schedule({ listPrice: u.listPrice, discount: pl.discount || 0, plan: pl, terms: p.terms || {}, from: when });
      if (!s) throw new Error('no schedule could be worked for ' + u.code);
      if (s.broken) throw new Error('the schedule of ' + u.code + ' does not add up: ' + s.broken.join('; '));
      return s;
    });
    var planned = S.every(Boolean);
    if (!planned && S.some(Boolean)) throw new Error('some options have a plan and some do not');
    var onePlan = planned && opts.every(function (x) { return x.plan.id === opts[0].plan.id; });
    var onePlace = samePlace(opts);
    var codes = opts.map(function (x) { return x.unit.code; });

    var lines = [];
    if (p.post && p.post.sample) lines.push(T.sample, '');
    lines.push(X.head(opts.length));
    lines.push('✨ ' + ((o.line && o.line.name) || p.name) + ' ✨');
    if (onePlace) lines.push(X.where(FL[opts[0].unit.fid] || opts[0].unit.floor, bLetter(opts[0].buildingName, opts[0].unit)));
    if (onePlan) lines.push(X.planLine(S[0], opts[0].plan));
    opts.forEach(function (x, i) {
      var u = x.unit, s = S[i], u0 = opts[0].unit, role = X.role[roleOf(x, opts[0])];
      if (x.role === 'stretch') {
        var m2 = money(u.area - u0.area);
        role += !planned ? X.stepC(m2, money(u.listPrice - u0.listPrice))
          : !onePlan ? X.stepM(m2)
          : s.cash ? X.stepC(m2, money(s.payable - S[0].payable)) : X.stepQ(m2, money(s.each - S[0].each));
      } else {
        /* identical units still for sale: the broker's backups */
        var tw = (o.all || []).filter(function (y) {
          return y.sellable && codes.indexOf(y.code) < 0 && y.listPrice === u.listPrice && y.area === u.area && y.fid === u.fid && y.building === u.building;
        }).map(function (y) { return y.code; });
        if (tw.length) role += X.twins(tw);
      }
      lines.push('', X.unit(i, u), role);
      if (!onePlace) lines.push(X.where(FL[u.fid] || u.floor, bLetter(x.buildingName, u)));
      if (!s) { lines.push(X.price(money(u.listPrice))); return; }
      if (!onePlan) lines.push(X.planLine(s, x.plan));
      if (s.discount) lines.push(X.before(money(s.list)), X.after(money(s.payable))); else lines.push(X.price(money(s.payable)));
      if (s.cash) lines.push(X.cash);
      else {
        if (s.down) lines.push(X.down(money(s.down)));
        s.milestones.filter(function (m) { return m.down; }).forEach(function (m) { lines.push(X.down2(money(m.amount))); });
        lines.push(X.quarter(money(s.each), money(Math.ceil(Math.max(s.each, s.lastInstalment || 0) / (s.everyMonths || 3)))));
      }
    });
    var until = planned ? opts.map(function (x) { return x.plan.until; }).filter(Boolean).sort()[0] : null;
    if (until) lines.push('', T.until(new Date(until + 'T12:00:00')));
    if (o.agent && (o.agent.name || o.agent.phone)) {
      lines.push('', T.contact((o.agent.name || '').trim(), (o.agent.phone || '').trim()));
    }
    return rtlLines(lines, L).join('\n');
  }

  /* a picture needs every option traced on its own floor drawing; one floor or several (build 131) */
  function canPictureOptions(p, opts) {
    return !!(opts && opts.length > 1 && opts.every(function (x) { return canPicture(p, x.unit); }));
  }

  /* a wide cut (the street level under HA) leaves the list no room beside it: the several-floor layout */
  function floorsLayout(p, opts) {
    var b0 = p.plates[opts[0].unit.building][opts[0].unit.fid];
    return !samePlace(opts) || 860 * (b0[2] - b0[0]) / (b0[3] - b0[1]) > 1200 - 2 * 44 - 40 - 460;
  }

  /* BUILD 222, THE FIRST PICTURE ON A PHONE WAS SLOW (11 to 27 s from a fresh browser, seen 29 Nov 2026):
     its files, about 1 MB, were only asked for when the post sheet opened. The unit page now fetches them as
     soon as a unit or Find a unit's cards are on the screen, so they are mostly there at the send. The same
     list the two pictures below load. Nothing is drawn here, a failure is silent (the sheet tries again),
     and a phone set to save data is left alone. */
  function savingData() { var nav = root.navigator; return !!(nav && nav.connection && nav.connection.saveData); }
  /* the two every post of a line shares (the master plan, also in the PDF, and the line's logo): as soon as
     the unit page has its list */
  function warmShared(p, u) {
    if (savingData() || !u || !canPicture(p, u)) return;
    [p.offer.art.master, logoOf(p, u)].forEach(function (src) { if (src) loadImage(src).catch(function () {}); });
  }
  function warm(p, opts) {
    var a;
    if (savingData()) return;
    if (!p || !opts || !opts.length || !(opts.length > 1 ? canPictureOptions(p, opts) : canPicture(p, opts[0].unit))) return;
    a = p.offer.art;
    var u0 = opts[0].unit, list = [a.master, logoOf(p, u0)];
    opts.forEach(function (x) { list.push(a.plates[x.unit.building][x.unit.fid]); });
    if (opts.length === 1 || !floorsLayout(p, opts)) list.push(a.floors[u0.fid]);
    list.forEach(function (src) { if (src) loadImage(src).catch(function () {}); });
  }

  /* o: { project, options, lang } -> Promise<Blob> */
  function pictureOptions(o) {
    var p = o.project, opts = o.options, AR_PIC = o.lang === 'ar', L = AR_PIC ? 'ar' : 'en', W8 = PIC[L], X = OPT[L];
    if (!canPictureOptions(p, opts)) return Promise.reject(new Error('One of these units has no traced drawing'));
    /* 2026-11-04: such a post puts the drawing across the picture and the list under it */
    if (floorsLayout(p, opts)) return pictureFloors(o);
    var u0 = opts[0].unit, a = p.offer.art, box = p.plates[u0.building][u0.fid], logoSrc = logoOf(p, u0);
    var C = palette(p, u0), PRIMARY = C.primary, ACCENT = C.accent, TEXT = C.text, GREY = C.grey, RULE = C.rule;
    var fontsReady = root.document && document.fonts && document.fonts.load
      ? Promise.all(['600 100px Manrope', '500 30px Manrope', '700 22px Manrope', '600 30px "IBM Plex Sans Arabic"', '500 30px "IBM Plex Sans Arabic"']
          .map(function (f) { return document.fonts.load(f, AR_PIC ? 'عيادة' : 'A'); })).catch(function () {})
      : Promise.resolve();
    return Promise.all([loadImage(a.master, true), loadImage(a.plates[u0.building][u0.fid], true), loadImage(a.floors[u0.fid], true),
      logoSrc ? loadImage(logoSrc, true) : Promise.resolve(null), fontsReady])
      .then(function (g) {
        var master = g[0], plate = g[1], plan = g[2], logo = g[3];
        var W = 1200, F = '"Manrope", "IBM Plex Sans Arabic", "Segoe UI", Arial, sans-serif';
        var letter = bLetter(opts[0].buildingName, u0);
        var ms = W / master.naturalWidth, MH = Math.round(master.naturalHeight * ms);
        var bw = box[2] - box[0], bh = box[3] - box[1];
        var PAD = 44, GAP = 40, DH = 860, DW = Math.round(DH * bw / bh);
        var H = MH + PAD + DH + PAD;
        var cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        var ctx = cv.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        if (AR_PIC && 'direction' in ctx) ctx.direction = 'rtl';
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        ctx.drawImage(master, 0, 0, W, MH);

        /* the building lit on the whole master plan, one pin on it */
        /* build 126: the fit is measured on one floor's drawing (R.floor). A point on another floor's
           drawing is first carried into that floor's cut of the same building. */
        var toM = masterPoint(p, u0.building, u0.fid, box, ms);
        var e0 = toM(box[0], box[1]), e1 = toM(box[2], box[3]);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.fillRect(0, 0, W, e0[1]);
        ctx.fillRect(0, e1[1], W, MH - e1[1]);
        ctx.fillRect(0, e0[1], e0[0], e1[1] - e0[1]);
        ctx.fillRect(e1[0], e0[1], W - e1[0], e1[1] - e0[1]);
        ctx.strokeStyle = ACCENT; ctx.lineWidth = 5;
        ctx.strokeRect(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1]);
        var tag = W8.building(letter);
        ctx.font = '700 22px ' + F;
        var tw = ctx.measureText(tag).width + 28, tx = e0[0] - tw - 12, ty = e0[1] + 6;
        if (tx < 12) tx = e1[0] + 12;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(tx, ty, tw, 38, 19); else ctx.rect(tx, ty, tw, 38);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillText(tag, tx + 14, ty + 20);
        pin(ctx, (e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2, 64, ACCENT);
        ctx.fillStyle = RULE; ctx.fillRect(0, MH, W, 2);

        function badge(x, y, r, n) {
          ctx.save();
          if ('direction' in ctx) ctx.direction = 'ltr';
          ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r / 7; ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.font = '700 ' + Math.round(r * 1.15) + 'px ' + F;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(n), x, y + r * 0.06);
          ctx.restore();
        }

        /* the floor drawing (right): every option in orange, its number beside it */
        var top = MH + PAD, dx = W - PAD - DW;
        ctx.drawImage(plate, dx, top, DW, DH);
        ctx.strokeStyle = RULE; ctx.lineWidth = 2; ctx.strokeRect(dx, top, DW, DH);
        var nums = [];
        opts.forEach(function (x, i) {
          var shape = p.unitShapes[x.unit.code];
          var pts = shape.map(function (q) { return [dx + (q[0] - box[0]) / bw * DW, top + (q[1] - box[1]) / bh * DH]; });
          poly(ctx, pts); ctx.fillStyle = tint(ACCENT, 0.42); ctx.fill();
          poly(ctx, pts); ctx.strokeStyle = ACCENT; ctx.lineWidth = 4; ctx.stroke();
          var cx = shape.reduce(function (s, q) { return s + q[0]; }, 0) / shape.length;
          var cy = shape.reduce(function (s, q) { return s + q[1]; }, 0) / shape.length;
          nums.push({ x: cx < (box[0] + box[2]) / 2 ? dx - 21 : dx + DW + 21, y: top + (cy - box[1]) / bh * DH, n: i + 1 });
        });
        apart(nums, 40).forEach(function (q) { badge(q.x, q.y, 17, q.n); });

        /* the left column: the logo, what they share, one row per option, the key plan */
        var lx = PAD, lw = dx - GAP - PAD, y = top;
        if (logo) {
          var lgw = Math.min(lw, 300), lgh = lgw * logo.naturalHeight / logo.naturalWidth;
          ctx.drawImage(logo, lx, y, lgw, lgh);
          y += lgh + 50;
        }
        ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
        ctx.fillStyle = GREY; ctx.font = (AR_PIC ? '600 26px ' : '700 22px ') + F;
        if ('letterSpacing' in ctx && !AR_PIC) ctx.letterSpacing = '4px';
        ctx.fillText(X.picHead(opts.length, u0), lx, y + 22);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
        ctx.font = '500 30px ' + F;
        ctx.fillText(W8.where(u0, letter), lx, y + 66);
        y += 104;
        var ROW = 132;
        opts.forEach(function (x, i) {
          ctx.fillStyle = RULE; ctx.fillRect(lx, y, lw, 2);
          badge(lx + 30, y + ROW / 2 + 1, 30, i + 1);
          ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
          ctx.save();
          if ('direction' in ctx) ctx.direction = 'ltr';
          ctx.fillStyle = PRIMARY; ctx.font = '600 62px ' + F;
          ctx.fillText(x.unit.code, lx + 82, y + 66);
          var cw = ctx.measureText(x.unit.code).width;
          ctx.restore();
          ctx.fillStyle = TEXT; ctx.font = '500 34px ' + F;
          ctx.fillText(W8.area(x.unit), lx + 82 + cw + 22, y + 64);
          ctx.fillStyle = GREY; ctx.font = (AR_PIC ? '600 ' : '500 ') + '28px ' + F;
          ctx.fillText(X.picRole[roleOf(x, opts[0])], lx + 82, y + 108);
          y += ROW;
        });
        ctx.fillStyle = RULE; ctx.fillRect(lx, y, lw, 2);
        y += 36;
        var kh = top + DH - y, kw = kh * plan.naturalWidth / plan.naturalHeight;
        if (kw > lw) { kw = lw; kh = kw * plan.naturalHeight / plan.naturalWidth; }
        if (kh >= 150) {
          var ky = top + DH - kh, ks = kw / plan.naturalWidth;
          ctx.drawImage(plan, lx, ky, kw, kh);
          ctx.strokeStyle = ACCENT; ctx.lineWidth = 3.5;
          ctx.strokeRect(lx + box[0] * ks, ky + box[1] * ks, bw * ks, bh * ks);
        }

        if (p.post && p.post.sample) {
          ctx.font = '700 22px ' + F;
          var label = W8.sample, sw = ctx.measureText(label).width + 32;
          ctx.fillStyle = ACCENT;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(16, 16, sw, 40, 20); else ctx.rect(16, 16, sw, 40);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(label, 32, 37);
        }
        return new Promise(function (ok, fail) {
          cv.toBlob(function (b) { b ? ok(b) : fail(new Error('Could not make the picture.')); }, 'image/jpeg', 0.9);
        });
      });
  }

  /* ---- OPTIONS ON MORE THAN ONE FLOOR (build 131) ----------------------
     Muhanad, 2026-10-09: "when i tried to send 3 options while a search with budget there was no image".
     A budget search mixes floors: on Moray Wellness every clinic for sale is in Building E, 7 on the 1st
     floor and 20 on the 2nd, so the best fit and the step up are often a floor apart, and the picture
     above (one floor) was dropped. Here: the master plan with the building lit; each floor's drawing,
     side by side and named, every option numbered on its own floor; the list under them, each row
     saying its floor. The one-floor picture above is unchanged. */
  var FLOOR_ORDER = ['street', 'ground', 'first', 'second', 'third', 'fourth', 'fifth'];
  function placesOf(opts) {
    var out = [];
    opts.forEach(function (x, i) {
      var u = x.unit, g = out.filter(function (q) { return q.building === u.building && q.fid === u.fid; })[0];
      if (!g) { g = { building: u.building, fid: u.fid, buildingName: x.buildingName, items: [] }; out.push(g); }
      g.items.push({ x: x, n: i + 1 });
    });
    return out.sort(function (a, b) {
      return String(a.building).localeCompare(String(b.building)) || FLOOR_ORDER.indexOf(a.fid) - FLOOR_ORDER.indexOf(b.fid);
    });
  }
  function pictureFloors(o) {
    var p = o.project, opts = o.options, AR_PIC = o.lang === 'ar', L = AR_PIC ? 'ar' : 'en', W8 = PIC[L], X = OPT[L];
    var u0 = opts[0].unit, a = p.offer.art, places = placesOf(opts), logoSrc = logoOf(p, u0);
    var C = palette(p, u0), PRIMARY = C.primary, ACCENT = C.accent, TEXT = C.text, GREY = C.grey, RULE = C.rule;
    var oneBuilding = places.every(function (q) { return q.building === places[0].building; });
    var fontsReady = root.document && document.fonts && document.fonts.load
      ? Promise.all(['600 100px Manrope', '500 30px Manrope', '700 22px Manrope', '600 30px "IBM Plex Sans Arabic"', '500 30px "IBM Plex Sans Arabic"']
          .map(function (f) { return document.fonts.load(f, AR_PIC ? 'عيادة' : 'A'); })).catch(function () {})
      : Promise.resolve();
    var loads = [loadImage(a.master, true), logoSrc ? loadImage(logoSrc, true) : Promise.resolve(null), fontsReady];
    places.forEach(function (q) { loads.push(loadImage(a.plates[q.building][q.fid], true)); });
    return Promise.all(loads).then(function (g) {
      var master = g[0], logo = g[1];
      places.forEach(function (q, i) { q.img = g[3 + i]; q.box = p.plates[q.building][q.fid]; q.letter = bLetter(q.buildingName, { building: q.building }); });
      var W = 1200, F = '"Manrope", "IBM Plex Sans Arabic", "Segoe UI", Arial, sans-serif';
      var PAD = 44, GAP = 90, EDGE = 40, TAGH = 62, ROW = 132;
      var ms = W / master.naturalWidth, MH = Math.round(master.naturalHeight * ms);
      /* the drawings a little smaller than the one-floor picture's 860, so the picture stays a phone's
         length; smaller still only if they would not fit across. GAP leaves room for a number on
         either side of the line between two drawings; EDGE for the numbers on the outer sides. */
      var ratio = function (q) { return (q.box[2] - q.box[0]) / (q.box[3] - q.box[1]); };
      var sumR = places.reduce(function (s, q) { return s + ratio(q); }, 0);
      var DH = Math.min(760, Math.floor((W - 2 * PAD - 2 * EDGE - GAP * (places.length - 1)) / sumR));
      places.forEach(function (q) { q.dw = Math.round(DH * ratio(q)); });
      var rowW = places.reduce(function (s, q) { return s + q.dw; }, 0) + GAP * (places.length - 1);
      var lgw = logo ? 300 : 0, lgh = logo ? Math.round(lgw * logo.naturalHeight / logo.naturalWidth) : 0;
      var HEADH = Math.max(lgh, 96);
      var top = MH + PAD, listTop = top + TAGH + DH + PAD;
      var H = listTop + 2 + PAD + HEADH + 30 + opts.length * ROW + 2 + PAD;
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      if (AR_PIC && 'direction' in ctx) ctx.direction = 'rtl';
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(master, 0, 0, W, MH);

      /* each building lit on the master plan through the measured fit, the rest veiled, one pin each */
      var lit = {};
      places.forEach(function (q) {
        if (lit[q.building]) return;
        var box = q.box, toM = masterPoint(p, q.building, q.fid, box, ms);
        lit[q.building] = { e0: toM(box[0], box[1]), e1: toM(box[2], box[3]), letter: q.letter };
      });
      var keys = Object.keys(lit);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.rect(0, 0, W, MH);
      keys.forEach(function (k) { var r = lit[k]; ctx.rect(r.e0[0], r.e0[1], r.e1[0] - r.e0[0], r.e1[1] - r.e0[1]); });
      ctx.fill('evenodd');
      keys.forEach(function (k) {
        var r = lit[k], e0 = r.e0, e1 = r.e1;
        ctx.strokeStyle = ACCENT; ctx.lineWidth = 5;
        ctx.strokeRect(e0[0], e0[1], e1[0] - e0[0], e1[1] - e0[1]);
        var tag = W8.building(r.letter);
        ctx.font = '700 22px ' + F;
        var tw = ctx.measureText(tag).width + 28, tx = e0[0] - tw - 12, ty = e0[1] + 6;
        if (tx < 12) tx = e1[0] + 12;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(tx, ty, tw, 38, 19); else ctx.rect(tx, ty, tw, 38);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillText(tag, tx + 14, ty + 20);
        pin(ctx, (e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2, 64, ACCENT);
      });
      ctx.fillStyle = RULE; ctx.fillRect(0, MH, W, 2);

      function badge(x, y, r, n) {
        ctx.save();
        if ('direction' in ctx) ctx.direction = 'ltr';
        ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r / 7; ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 ' + Math.round(r * 1.15) + 'px ' + F;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(n), x, y + r * 0.06);
        ctx.restore();
      }
      function pill(text, cx, y) {
        ctx.font = (AR_PIC ? '600 24px ' : '700 22px ') + F;
        if ('letterSpacing' in ctx && !AR_PIC) ctx.letterSpacing = '3px';
        var w = ctx.measureText(text).width + 36;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - w / 2, y, w, 40, 20); else ctx.rect(cx - w / 2, y, w, 40);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, cx, y + 21);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
        ctx.textAlign = 'left';
      }

      /* the floors, side by side in floor order, each named above its drawing */
      var dx = Math.round((W - rowW) / 2);
      places.forEach(function (q) {
        var box = q.box, bw = box[2] - box[0], bh = box[3] - box[1], dtop = top + TAGH;
        var name = W8.floorTag(q.fid) + (oneBuilding ? '' : ' · ' + W8.building(q.letter));
        pill(name, dx + q.dw / 2, top + 6);
        ctx.drawImage(q.img, dx, dtop, q.dw, DH);
        ctx.strokeStyle = RULE; ctx.lineWidth = 2; ctx.strokeRect(dx, dtop, q.dw, DH);
        var nums = [];
        q.items.forEach(function (it) {
          var shape = p.unitShapes[it.x.unit.code];
          var pts = shape.map(function (s) { return [dx + (s[0] - box[0]) / bw * q.dw, dtop + (s[1] - box[1]) / bh * DH]; });
          poly(ctx, pts); ctx.fillStyle = tint(ACCENT, 0.42); ctx.fill();
          poly(ctx, pts); ctx.strokeStyle = ACCENT; ctx.lineWidth = 4; ctx.stroke();
          var cx = shape.reduce(function (s, v) { return s + v[0]; }, 0) / shape.length;
          var cy = shape.reduce(function (s, v) { return s + v[1]; }, 0) / shape.length;
          nums.push({ x: cx < (box[0] + box[2]) / 2 ? dx - 21 : dx + q.dw + 21, y: dtop + (cy - box[1]) / bh * DH, n: it.n });
        });
        apart(nums, 40).forEach(function (v) { badge(v.x, v.y, 17, v.n); });
        dx += q.dw + GAP;
      });

      /* under them: the logo, what they share, one row per option with its floor */
      var lx = PAD, lw = W - 2 * PAD, y = listTop;
      ctx.fillStyle = RULE; ctx.fillRect(0, y, W, 2);
      y += 2 + PAD;
      if (logo) ctx.drawImage(logo, lx, y + (HEADH - lgh) / 2, lgw, lgh);
      var hx = lx + (logo ? lgw + 44 : 0);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.fillStyle = GREY; ctx.font = (AR_PIC ? '600 26px ' : '700 22px ') + F;
      if ('letterSpacing' in ctx && !AR_PIC) ctx.letterSpacing = '4px';
      ctx.fillText(X.picHead(opts.length, u0), hx, y + HEADH / 2 - 8);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.font = '500 30px ' + F;
      ctx.fillText(oneBuilding ? W8.floors(places.map(function (q) { return q.fid; }), places[0].letter) : W8.buildings(keys.map(function (k) { return lit[k].letter; })),
        hx, y + HEADH / 2 + 34);
      y += HEADH + 30;
      opts.forEach(function (x, i) {
        var u = x.unit, place = places.filter(function (q) { return q.building === u.building && q.fid === u.fid; })[0];
        ctx.fillStyle = RULE; ctx.fillRect(lx, y, lw, 2);
        badge(lx + 30, y + ROW / 2 + 1, 30, i + 1);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.save();
        if ('direction' in ctx) ctx.direction = 'ltr';
        ctx.fillStyle = PRIMARY; ctx.font = '600 62px ' + F;
        ctx.fillText(u.code, lx + 82, y + 66);
        var cw = ctx.measureText(u.code).width;
        ctx.restore();
        ctx.fillStyle = TEXT; ctx.font = '500 34px ' + F;
        ctx.fillText(W8.area(u), lx + 82 + cw + 22, y + 64);
        ctx.fillStyle = GREY; ctx.font = (AR_PIC ? '600 ' : '500 ') + '28px ' + F;
        ctx.fillText(X.picRole[roleOf(x, opts[0])] + ' · ' + (oneBuilding ? W8.floorName(u) : W8.where(u, place.letter)), lx + 82, y + 108);
        y += ROW;
      });
      ctx.fillStyle = RULE; ctx.fillRect(lx, y, lw, 2);

      if (p.post && p.post.sample) {
        ctx.font = '700 22px ' + F;
        var label = W8.sample, sw = ctx.measureText(label).width + 32;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(16, 16, sw, 40, 20); else ctx.rect(16, 16, sw, 40);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(label, 32, 37);
      }
      return new Promise(function (ok, fail) {
        cv.toBlob(function (b) { b ? ok(b) : fail(new Error('Could not make the picture.')); }, 'image/jpeg', 0.9);
      });
    });
  }

  /* ================================================================ sheet */

  var AGENT_KEY = 'mm.agent';
  function readAgent(fallbackName) {
    var a = null;
    try { a = JSON.parse(localStorage.getItem(AGENT_KEY) || 'null'); } catch (e) { a = null; }
    return a || { on: false, name: fallbackName || '', phone: '' };
  }
  function saveAgent(a) { try { localStorage.setItem(AGENT_KEY, JSON.stringify(a)); } catch (e) { /* not remembered */ } }

  /* o: { project, line, unit, plan, buildingName, who, session, kit:{handheld, canShare, shareOrTimeOut, saveFile}, demo }
     build 96: or, in place of unit + plan, options:[{unit, plan|null, role, buildingName}] and all:[units] */
  function open(o) {
    var el = MM.el, t = MM.t, kit = o.kit;
    var many = !!(o.options && o.options.length > 1);
    var codes = many ? o.options.map(function (x) { return x.unit.code; }) : [o.unit.code];
    var hasPic = many ? canPictureOptions(o.project, o.options) : canPicture(o.project, o.unit);
    var lang = MM.lang === 'ar' ? 'ar' : 'en';           /* the app's language (js/i18n.js) */
    var agent = readAgent((o.session && o.session.name) || '');
    var file = null, fileUrl = null;

    var box = el('div', 'q q-who q-post');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'qPostH');
    var dim = el('div', 'q-who-dim');
    var card = el('div', 'q-who-card q-post-card');
    var head = el('div', 'q-post-head');
    var hl = el('div');
    hl.appendChild(el('p', 'q-k', o.who && o.who.audience === 'broker' && o.who.company
      ? t('WhatsApp post') + ' · ' + o.who.company : t('WhatsApp post') + ' · ' + t('General broadcast')));
    var h = el('h3', null, many ? t('{n} options', { n: codes.length }) + ' · ' + codes.join(', ') : t('Clinic {code}', { code: o.unit.code })); h.id = 'qPostH';
    if (!many && o.unit.type !== 'Clinic') h.textContent = o.unit.code;
    hl.appendChild(h);
    head.appendChild(hl);
    var x = el('button', 'q-post-x', '×'); x.type = 'button'; x.setAttribute('aria-label', t('Close'));
    head.appendChild(x);
    card.appendChild(head);

    var shot = el('div', 'q-post-shot');
    card.appendChild(shot);

    var agentRow = el('label', 'q-post-check');
    var agentOn = el('input'); agentOn.type = 'checkbox'; agentOn.checked = !!agent.on;
    agentRow.appendChild(agentOn); agentRow.appendChild(el('span', null, t('Add my name and number')));
    card.appendChild(agentRow);
    var agentBox = el('div', 'q-post-agent');
    var nameIn = el('input', 'q-select'); nameIn.type = 'text'; nameIn.placeholder = t('Your name'); nameIn.value = agent.name || ''; nameIn.autocomplete = 'name';
    var phoneIn = el('input', 'q-select'); phoneIn.type = 'tel'; phoneIn.placeholder = t('Your mobile number'); phoneIn.value = agent.phone || ''; phoneIn.autocomplete = 'tel'; phoneIn.dir = 'ltr';
    agentBox.appendChild(nameIn); agentBox.appendChild(phoneIn);
    agentBox.hidden = !agent.on;
    card.appendChild(agentBox);

    var ta = el('textarea', 'q-post-text');
    ta.rows = 13;
    ta.setAttribute('aria-label', t('The post text. You can edit it before sending.'));
    card.appendChild(ta);

    var acts = el('div', 'q-who-acts q-post-acts');
    var copy = el('button', 'q-ghost', t('Copy text')); copy.type = 'button';
    var send = el('button', 'q-cta', t('Send on WhatsApp')); send.type = 'button';
    acts.appendChild(copy); acts.appendChild(send);
    card.appendChild(acts);
    /* build 129: A GENERAL BROADCAST GOES OUT A FEW CHATS AT A TIME, so the same post is sent again and
       again (Muhanad, 2026-10-07). After the first send the button says so and this line counts the
       sends; the store counts them all as ONE broadcast. Not for a post made for one company.
         sends     made from this sheet
         answered  how many of them the store has confirmed
         known     the broadcast's own count, as the store last gave it (sends made earlier today,
                   from this sheet or another phone, are in it) */
    /* build 134 (Muhanad, 2026-10-09): a post made for ONE company says so too, when the store joined it
       to a send made before it (the same unit to the same company within ten minutes is one special
       request, a post or a PDF alike). Only on the store's word: this sheet cannot know by itself whether
       a send was joined. And when the offer has gone both ways, the line says how many of each
       (o.kit.sentWords, js/lineflow.js; `row` is the store's last answer). */
    var isBroadcast = !(o.who && o.who.audience === 'broker'), sends = 0, answered = 0, known = 0, row = null;
    var sentLine = el('p', 'q-post-sent'); sentLine.hidden = true; sentLine.setAttribute('aria-live', 'polite');
    card.appendChild(sentLine);
    function paintSent() {
      var n = Math.max(sends, known + (sends - answered)), words = o.kit && o.kit.sentWords;
      if (!isBroadcast) {
        if (known < 2 || !words) return;
        sentLine.hidden = false;
        sentLine.textContent = words(row, known, false);
        return;
      }
      if (!n) return;
      sentLine.hidden = false;
      sentLine.textContent = words ? words(row, n, true) : n === 1 ? t('Sent once. Counted as one broadcast.') : t('Sent {n} times. Counted as one broadcast.', { n: n });
      send.textContent = t('Send to the next chats');
    }
    var note = el('p', 'q-who-note q-post-note'); note.setAttribute('aria-live', 'polite');
    card.appendChild(note);

    /* build 187: SEND LATER (Muhanad, 2026-11-20). A general broadcast of one unit can be planned for a
       time: the phone buzzes then, and the buzz opens this unit's post sheet again, ready to send
       (js/buzz.js, js/lineflow.js "?buzz="). Nothing is sent or counted now: the offer is counted when
       it actually goes, from the sheet the buzz opens. Only on the real app. */
    if (MM.buzz && MM.buzz.available() && !many && isBroadcast && !o.demo && o.project && o.line) {
      var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
      var hhmm = function (d) { return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
      var laterBtn = el('button', 'q-ghost q-post-later', t('Send later: buzz my phone')); laterBtn.type = 'button';
      var laterBox = el('div', 'q-post-laterbox'); laterBox.hidden = true;
      laterBox.appendChild(el('p', 'q-k', t('When should your phone buzz?')));
      /* build 188: the note sits at the top of the panel, so it is seen as the panel scrolls into view */
      var laterNote = el('p', 'q-who-note q-post-laternote'); laterNote.setAttribute('aria-live', 'polite');
      laterBox.appendChild(laterNote);
      var when = el('div', 'q-post-when');
      var chosen = null, timeIn = null;
      function at(dayAdd, h, m) { var d = new Date(); d.setDate(d.getDate() + dayAdd); d.setHours(h, m, 0, 0); return d; }
      var now0 = new Date();
      var choices = [{ k: 'try', label: t('In 2 minutes'), sub: t('To try it'), d: function () { return new Date(Date.now() + 2 * 60000); } }];
      [[10, 0], [14, 0], [18, 0]].forEach(function (hm) {
        if (at(0, hm[0], hm[1]) - now0 > 5 * 60000) choices.push({ label: t('Today {time}', { time: pad2(hm[0]) + ':00' }), d: function () { return at(0, hm[0], hm[1]); } });
      });
      choices.push({ label: t('Tomorrow {time}', { time: '10:00' }), d: function () { return at(1, 10, 0); } });
      choices.push({ k: 'other', label: t('Another time'), d: function () {
        var v = timeIn && /^(\d{2}):(\d{2})$/.exec(timeIn.value);
        if (!v) return null;
        var d = at(0, +v[1], +v[2]);
        if (d - Date.now() < 60000) d.setDate(d.getDate() + 1);       /* a time already past today = tomorrow */
        return d;
      } });
      choices.forEach(function (c) {
        var b = el('button', 'q-post-chip', c.label); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        if (c.sub) b.title = c.sub;
        b.addEventListener('click', function () {
          chosen = c;
          [].forEach.call(when.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          if (timeIn) timeIn.hidden = c.k !== 'other';
          if (c.k === 'other' && timeIn) timeIn.focus();
        });
        when.appendChild(b);
      });
      laterBox.appendChild(when);
      timeIn = el('input', 'q-select q-post-time'); timeIn.type = 'time'; timeIn.hidden = true; timeIn.setAttribute('aria-label', t('Time'));
      laterBox.appendChild(timeIn);
      var go = el('button', 'q-cta', t('Buzz me then')); go.type = 'button';
      laterBox.appendChild(go);
      card.appendChild(laterBtn);
      card.appendChild(laterBox);

      laterBtn.addEventListener('click', function () {
        laterBox.hidden = !laterBox.hidden;
        laterNote.textContent = '';
        /* an iPhone in a Safari tab cannot be buzzed: say so at once, and offer no time to pick */
        var home = MM.buzz.state() === 'need-home';
        when.hidden = go.hidden = home;
        if (timeIn && home) timeIn.hidden = true;
        if (!laterBox.hidden && home) laterNote.textContent = t('On an iPhone the buzz works only from the Home Screen app. In Safari tap Share, then “Add to Home Screen”. Open Main Marks from the new icon, sign in, and plan it there.');
        /* build 188: the panel opened below the fold on a phone and looked like nothing happened (Muhanad) */
        if (!laterBox.hidden) setTimeout(function () { try { laterBox.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch (e) { laterBox.scrollIntoView(false); } }, 30);
      });
      go.addEventListener('click', function () {
        var d = chosen && chosen.d();
        if (!d) { laterNote.textContent = t(chosen && chosen.k === 'other' ? 'Choose the time.' : 'Choose when.'); return; }
        var tomorrow = d.toDateString() !== new Date().toDateString();
        var time = hhmm(d) + (tomorrow ? ' ' + t('tomorrow') : '');
        var url = 'project.html?p=' + encodeURIComponent(o.project.id) + '&line=' + encodeURIComponent(o.line.id) +
                  '&buzz=' + encodeURIComponent(o.unit.code + (o.plan && o.plan.id ? ':' + o.plan.id : ''));
        go.disabled = true;
        laterNote.textContent = t('Planning…');
        /* inside the tap: an iPhone asks for permission only from a tap */
        MM.buzz.plan({ when: d, url: url, title: t('Your {time} offer is ready', { time: hhmm(d) }),
                       body: String(o.unit.code) + ' · ' + t('Tap to open the post and send it.') }).then(function () {
          go.disabled = false;
          laterNote.textContent = t('Planned. Your phone will buzz at {time}. Tap the buzz to send this post.', { time: time });
          laterBtn.textContent = t('Planned for {time} · plan another', { time: time });
        }, function (e) {
          go.disabled = false;
          var c = e && e.code;
          laterNote.textContent = c === 'need-home' ? t('On an iPhone the buzz works only from the Home Screen app. In Safari tap Share, then “Add to Home Screen”. Open Main Marks from the new icon, sign in, and plan it there.')
            : c === 'blocked' ? t('Notifications are off for Main Marks. Turn them on in the phone’s Settings, then try again.')
            : c === 'unsupported' ? t('This phone or browser cannot be buzzed. Use the Home Screen app on an iPhone (iOS 16.4 or newer), or Chrome on Android.')
            : t('It could not be planned: {e}', { e: (e && e.message) || '' });
        });
      });
    }

    box.appendChild(dim); box.appendChild(card);

    function flash(msg) { note.textContent = msg; }
    function writeText() {
      try {
        var ag = agentOn.checked ? { name: nameIn.value, phone: phoneIn.value } : null;
        ta.value = many
          ? captionOptions({ project: o.project, line: o.line, options: o.options, all: o.all, lang: lang, agent: ag })
          : caption({ project: o.project, line: o.line, unit: o.unit, plan: o.plan, buildingName: o.buildingName, lang: lang, agent: ag });
        copy.disabled = false;
      } catch (e) {
        ta.value = '';
        copy.disabled = send.disabled = true;
        flash(t('The post could not be made: {e}', { e: e.message }));
      }
      ta.dir = lang === 'ar' ? 'rtl' : 'ltr';
      send.disabled = !ta.value || (hasPic && !file);
    }
    agentOn.addEventListener('change', function () {
      agentBox.hidden = !agentOn.checked;
      saveAgent({ on: agentOn.checked, name: nameIn.value, phone: phoneIn.value });
      writeText();
      if (agentOn.checked && !phoneIn.value) phoneIn.focus();
    });
    [nameIn, phoneIn].forEach(function (i) {
      i.addEventListener('input', function () { saveAgent({ on: agentOn.checked, name: nameIn.value, phone: phoneIn.value }); writeText(); });
    });

    /* copy without awaiting anything first, with a fallback for pages the
       clipboard API refuses (plain http on a phone is one) */
    function copyNow() {
      var done = false;
      try {
        if (navigator.clipboard && root.isSecureContext) {
          navigator.clipboard.writeText(ta.value).catch(function () { /* refused: the text is still in the box */ });
          done = true;
        }
      } catch (e) { done = false; }
      if (!done) {
        ta.focus(); ta.select();
        try { done = document.execCommand('copy'); } catch (e2) { done = false; }
        ta.setSelectionRange(0, 0);
      }
      return done;
    }
    copy.addEventListener('click', function () {
      flash(copyNow() ? t('Copied. Paste it into WhatsApp.') : t('Select the text above and copy it.'));
    });

    /* build 127: the post left the app, so the sales app saves it (o.onSent, js/lineflow.js) */
    function left(stage) {
      if (stage === 'ok') { sends += 1; paintSent(); }
      if (typeof o.onSent === 'function') o.onSent(stage, function (e) {
        answered = Math.min(sends, answered + 1);
        if (e && Number(e.rounds) >= known) { known = Number(e.rounds); row = e; }
        paintSent();
      });
    }
    send.addEventListener('click', function () {
      if (send.disabled) return;
      /* the demo's phone answers inside the demo (demo.html) */
      if (o.demo && typeof o.demo.sharePost === 'function') {
        o.demo.sharePost({ text: ta.value, image: file, unit: codes.join(', '), audience: o.who && o.who.audience, company: o.who && o.who.company,
          /* which cards went: the manager's view will want to know what sells */
          options: many ? o.options.map(function (x) { return { unit: x.unit.code, role: x.role }; }) : null });
        close();
        return;
      }
      /* the picture was made when the sheet opened, so the share runs
         straight from the tap: an iPhone refuses a share after an await */
      var copied = copyNow();
      if (file && kit.handheld() && kit.canShare({ files: [file] })) {
        var payload = kit.canShare({ files: [file], text: ta.value }) ? { files: [file], text: ta.value } : { files: [file] };
        left('start');
        kit.shareOrTimeOut(payload).then(function () {
          left('ok');
          /* WhatsApp on an iPhone often drops the caption from a shared picture */
          flash(copied ? t('Sent to the share sheet. If WhatsApp shows the picture without the text, paste it: it is copied.') : t('Sent to the share sheet.'));
        }, function (e) {
          if (e && e.name === 'AbortError') { left('no'); flash(t('Not sent.')); return; }
          left('ok');
          kit.saveFile(file);
          flash(t('The share sheet did not open, so the picture was saved and the text copied. Attach the picture in WhatsApp and paste the text.'));
        });
        return;
      }
      /* a laptop: WhatsApp Web with the text, the picture saved to attach
         (a web page cannot hand WhatsApp Web a picture) */
      /* NOT wa.me: its redirect turns every emoji into U+FFFD (seen 2026-10-03);
         WhatsApp's own address keeps them */
      root.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(ta.value), '_blank', 'noopener');
      left('ok');
      if (file) { kit.saveFile(file); flash(t('WhatsApp opened with the text. The picture is saved: attach it there.')); }
    });

    function close() {
      box.classList.remove('in');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); if (fileUrl) URL.revokeObjectURL(fileUrl); }, 300);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    x.addEventListener('click', close);
    dim.addEventListener('click', close);
    document.addEventListener('keydown', onKey);

    writeText();
    if (hasPic) {
      shot.appendChild(el('p', 'q-who-note', t('Making the picture…')));
      (many ? pictureOptions({ project: o.project, options: o.options, lang: lang })
            : picture({ project: o.project, unit: o.unit, buildingName: o.buildingName, lang: lang })).then(function (blob) {
        file = new File([blob], ((MM.pdf && MM.pdf.lineOffer(o.project, many ? o.options[0].unit : o.unit)) || { name: 'Moray' }).name + ' - ' + codes.join(' ') + '.jpg', { type: 'image/jpeg' });
        fileUrl = URL.createObjectURL(blob);
        shot.textContent = '';
        var im = el('img');
        im.src = fileUrl;
        im.alt = many ? t('The picture that goes with the post: the master plan with the building lit, and the options numbered on their floor')
          : t('The picture that goes with the post: the master plan with the building lit, and the unit on its floor');
        shot.appendChild(im);
        writeText();
      }, function (e) {
        shot.textContent = '';
        shot.appendChild(el('p', 'q-who-note', t('The picture could not be made: {e}. The text can still be sent.', { e: e.message })));
        file = null;
        send.disabled = !ta.value;
      });
    } else {
      shot.appendChild(el('p', 'q-who-note', many
        ? t('No picture for these units yet: one of them has no traced floor drawing. The text goes alone.')
        : t('No picture for this unit yet: its floor drawing is not traced. The text goes alone.')));
    }

    document.body.appendChild(box);
    void box.offsetWidth;
    box.classList.add('in');
    x.focus();
  }

  MM.post = { caption: caption, picture: picture, canPicture: canPicture, open: open,
              captionOptions: captionOptions, pictureOptions: pictureOptions, canPictureOptions: canPictureOptions, warm: warm, warmShared: warmShared };
  if (typeof module === 'object' && module.exports) module.exports = MM.post;
}(typeof window !== 'undefined' ? window : globalThis));
