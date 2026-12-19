/* TOP Consulting showroom: shared demo visit tracker (all demos under /demos/<slug>/, or any site with data-demo).
   Sends page/section views, time on each, scroll depth and key clicks to the visit collector.
   Never reads or sends typed text or form values. ?me=1 marks this browser as Kevin's; ?me=0 unmarks it. */
(function () {
  'use strict';
  if (window.__tcTrack) return; window.__tcTrack = 1;
  var ENDPOINT = 'https://top-demo-visits.toodoo-stories-app.workers.dev/e';
  var me = document.currentScript;
  var path = location.pathname;
  var m = path.match(/\/demos\/([^\/]+)/);
  var DEMO, ROOT;
  var attr = me && me.getAttribute('data-demo');
  if (attr) {
    // Stand-alone site (e.g. khmtopconsulting.com): <script src="/_track/track.js" data-demo="khmtopconsulting">
    DEMO = String(attr).replace(/[^a-z0-9_-]/gi, '');
    if (!DEMO) return;
    ROOT = path.replace(/[^\/]*$/, '');
  } else {
    if (!m || m[1] === '_track') return;
    DEMO = m[1];
    ROOT = path.slice(0, m.index) + '/demos/' + DEMO + '/';
  }
  var mr = document.querySelector('meta[http-equiv="refresh" i]');
  if (mr && /url=/i.test(mr.getAttribute('content') || '')) return; // redirect stub
  var LS = window.localStorage, SS = window.sessionStorage;
  function lsGet(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  var now = function () { return Date.now(); };

  // "me" flag
  var q = new URLSearchParams(location.search);
  if (q.get('me') === '1') lsSet('tc_me', '1');
  if (q.get('me') === '0') { try { LS.removeItem('tc_me'); } catch (e) {} }
  var ME = lsGet('tc_me') === '1' ? 1 : 0;

  var VID = lsGet('tc_vid'); if (!VID) { VID = 'v' + rid(); lsSet('tc_vid', VID); }
  // session shared across tabs/pages of the showroom for 30 min of inactivity
  var SIDLE = 30 * 60 * 1000;
  function session() {
    var s = null; try { s = JSON.parse(lsGet('tc_sess') || 'null'); } catch (e) {}
    if (!s || !s.id || now() - (s.last || 0) > SIDLE) s = { id: 's' + rid(), start: now(), ref: document.referrer || '' };
    s.last = now(); lsSet('tc_sess', JSON.stringify(s)); return s;
  }
  var SESS = session();

  var PAGE = (path.slice(ROOT.length) || '') ;
  if (PAGE === '' || /\/$/.test(PAGE)) PAGE += 'index.html';
  var IS_ADMIN_AREA = /(^|\/)(admin|portal|dashboard|owner|backoffice|back-office|kitchen|staff|manage)(\/|$)|dashboard\.html$|owner-dashboard\.html$/i.test(PAGE);

  var SD_ADMIN = { orders: 'Orders', inventory: 'Inventory', prep: 'Broth & recipes', purchasing: 'Purchasing', analytics: 'Forecast & analytics', staff: 'Employees', waste: 'Waste', dishes: 'Best dishes', customers: 'Customers' };
  function clean(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
  function pageName() {
    var p = PAGE.replace(/index\.html$/, '').replace(/\.html$/, '');
    if (DEMO === 'saigondish') {
      if (/^admin\//.test(PAGE)) {
        var app = document.getElementById('app');
        if (app && app.hidden) return 'Admin login';
        var r = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'orders';
        return 'Admin · ' + (SD_ADMIN[r] || 'Orders');
      }
      return 'Site · Home & menu';
    }
    var parts = p.split('/').filter(Boolean);
    var last = parts.length ? parts[parts.length - 1] : 'home';
    if (/^(index)?$/.test(last)) last = 'home';
    var nm = parts.length > 1 ? parts.slice(0, -1).join('/') + '/' + last : last;
    if (parts.length > 1 && /^(home|index)$/.test(last)) nm = parts.slice(0, -1).join('/');
    nm = nm.replace(/[-_]+/g, ' ');
    var h = location.hash;
    if (/^#\/?[\w-]/.test(h) && h.length < 40 && !/^#(top|menu|popular|visit)$/.test(h)) {
      var sec = h.replace(/^#\/?/, '').replace(/[-_\/]+/g, ' ');
      var el = null; try { el = document.querySelector('[data-r="' + h.replace(/^#\/?/, '') + '"] span, [data-view="' + h.replace(/^#\/?/, '') + '"]'); } catch (e) {}
      if (el && clean(el.textContent)) sec = clean(el.textContent);
      nm += ' · ' + sec;
    }
    if (IS_ADMIN_AREA && !/admin|portal|dashboard/i.test(nm)) nm = 'Admin · ' + nm;
    return nm.charAt(0).toUpperCase() + nm.slice(1);
  }

  // ---- queue ----
  var QKEY = 'tc_vq';
  function qLoad() { try { var a = JSON.parse(lsGet(QKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function qSave(a) { if (a.length > 400) a = a.slice(-400); lsSet(QKEY, JSON.stringify(a)); }
  function push(ev) {
    var a = qLoad();
    ev.sid = SESS.id; ev.demo = DEMO; ev.me = ME; ev.ref = SESS.ref || '';
    a.push(ev); qSave(a);
  }
  var sending = false;
  function coalesce(a) { // keep only the latest snapshot of each view
    var best = {}, out = [];
    a.forEach(function (e) {
      if (e.k !== 'view') { out.push(e); return; }
      var k = e.sid + '|' + e.demo + '|' + e.t + '|' + e.n + '|' + e.p;
      if (best[k]) { best[k].ms = Math.max(best[k].ms || 0, e.ms || 0); best[k].sc = Math.max(best[k].sc || 0, e.sc || 0); }
      else { best[k] = e; out.push(e); }
    });
    return out;
  }
  function flush(useBeacon) {
    if (sending) return;
    var a = coalesce(qLoad()); qSave(a); if (!a.length) return;
    // group by session+demo+me
    var groups = {};
    a.forEach(function (e) { var k = e.sid + '|' + e.demo + '|' + e.me; (groups[k] = groups[k] || []).push(e); });
    var keys = Object.keys(groups);
    var g = groups[keys[0]];
    var body = JSON.stringify({
      d: g[0].demo, v: VID, s: g[0].sid, me: g[0].me, r: g[0].ref, w: window.innerWidth,
      l: navigator.language || '', tz: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '',
      ev: g.slice(0, 150).map(function (e) { return { t: e.t, k: e.k, n: e.n, p: e.p, ms: e.ms || 0, sc: e.sc || 0 }; })
    });
    var sentCount = Math.min(g.length, 150);
    var ok = false;
    if (useBeacon && navigator.sendBeacon) {
      try { ok = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' })); } catch (e) { ok = false; }
    }
    function drop() {
      var cur = qLoad(), n = 0, sid = g[0].sid, dm = g[0].demo;
      cur = cur.filter(function (e) { if (n < sentCount && e.sid === sid && e.demo === dm) { n++; return false; } return true; });
      qSave(cur);
    }
    if (ok) { drop(); if (qLoad().length) setTimeout(function () { flush(true); }, 50); return; }
    sending = true;
    try {
      fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' }, mode: 'cors', credentials: 'omit' })
        .then(function (r) { sending = false; if (r.ok || r.status === 204) { drop(); if (qLoad().length) setTimeout(function () { flush(false); }, 50); } })
        .catch(function () { sending = false; });
    } catch (e) { sending = false; }
  }

  // ---- current view timing ----
  var cur = null; // {n, p, t, acc, since, sc}
  function scrollPct() {
    var d = document.documentElement, b = document.body;
    var h = Math.max(d.scrollHeight, b ? b.scrollHeight : 0) - window.innerHeight;
    return h <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / h) * 100));
  }
  function elapsed() { return cur ? cur.acc + (cur.since ? now() - cur.since : 0) : 0; }
  function dropView(c) {
    var a = qLoad().filter(function (e) { return !(e.k === 'view' && e.t === c.t && e.n === c.n && e.sid === SESS.id); });
    qSave(a);
  }
  function startView(name) {
    cur = { n: name, p: PAGE + location.hash.slice(0, 60), t: now(), acc: 0, since: document.visibilityState === 'visible' ? now() : 0, sc: scrollPct() };
  }
  function snapshot(kind) {
    if (!cur) return;
    push({ t: cur.t, k: kind || 'view', n: cur.n, p: cur.p, ms: Math.round(elapsed()), sc: Math.max(cur.sc, scrollPct()) });
  }
  function switchView(name) {
    if (cur && cur.n === name) return;
    if (cur && elapsed() < 700 && !(cur.n === name)) { dropView(cur); cur = null; }
    if (cur) snapshot('view');
    startView(name);
    snapshot('view');
    flushSoon();
  }
  var soonT = null;
  function flushSoon() { clearTimeout(soonT); soonT = setTimeout(function () { flush(false); }, 8000); }

  // overlays (drawers, sheets, modals) count as their own view
  var overlay = null, baseName = null;
  function overlayName() {
    if (DEMO === 'saigondish') {
      var d = document.getElementById('done'); if (d && d.classList.contains('on')) return 'Site · Order confirmation';
      var dr = document.getElementById('drawer'); if (dr && dr.classList.contains('on')) return 'Site · Your order (cart & checkout)';
      var sh = document.getElementById('sheet'); if (sh && sh.classList.contains('on')) return 'Site · Dish details';
      var ms = document.getElementById('moreSheet'); if (ms && ms.classList.contains('on')) return 'Admin · More sheet';
      var md = document.getElementById('modal'); if (md && md.classList.contains('on')) { var h = md.querySelector('h2,h3'); return 'Admin · ' + ((h && clean(h.textContent).slice(0, 50)) || 'Dialog'); }
      return null;
    }
    var dl = document.querySelector('dialog[open]');
    if (dl) { var hh = dl.querySelector('h1,h2,h3'); return 'Dialog · ' + ((hh && clean(hh.textContent).slice(0, 50)) || clean(dl.getAttribute('aria-label')) || 'Dialog'); }
    return null;
  }
  function checkOverlay() {
    var o = overlayName();
    if (o === overlay) return;
    overlay = o;
    if (o) switchView(o); else if (baseName) switchView(baseName);
  }
  function refreshBase() { baseName = pageName(); if (!overlay) switchView(baseName); }

  // ---- clicks ----
  var ITEMDATA = null;
  function dishName(id) {
    try {
      if (!ITEMDATA) { ITEMDATA = {}; ((window.SD && window.SD.items) || []).forEach(function (i) { ITEMDATA[i.id] = clean((i.num ? '#' + i.num + ' ' : '') + (i.en || i.vi || '')); }); }
      return ITEMDATA[id] || '';
    } catch (e) { return ''; }
  }
  function label(el) {
    var t = el.getAttribute('aria-label') || '';
    if (!t && el.tagName === 'INPUT') t = el.value && /^(button|submit|reset)$/i.test(el.type) ? el.value : (el.getAttribute('placeholder') || el.name || 'button');
    if (!t) t = el.textContent || '';
    if (!clean(t)) { var img = el.querySelector('img[alt]'); if (img) t = img.alt; }
    if (!clean(t)) t = el.getAttribute('title') || '';
    return clean(t).slice(0, 60);
  }
  document.addEventListener('click', function (e) {
    try {
      var tg = e.target; if (!tg || !tg.closest) return;
      var el = tg.closest('a,button,[role="button"],[role="tab"],summary,label.tog,[data-track],[onclick],.tab,.chip,.pcard,.item');
      if (!el) { var card = tg.closest('[data-id]'); if (card && DEMO === 'saigondish') el = card; }
      if (!el) return;
      if (el.tagName === 'LABEL' && !el.classList.contains('tog')) return;
      var n = label(el);
      if (DEMO === 'saigondish' && el.hasAttribute('data-id')) { var dn = dishName(el.getAttribute('data-id')); if (dn) n = 'Dish: ' + dn; }
      var href = el.getAttribute('href') || '';
      if (/^tel:/i.test(href)) n = 'Call ' + (n || href.slice(4));
      else if (/^mailto:/i.test(href)) n = 'Email ' + (n || '');
      if (el.tagName === 'A' && href && !/^#/.test(href) && el.hostname && el.hostname !== location.hostname) n = (n || 'Link') + ' (↗ ' + el.hostname.replace(/^www\./, '') + ')';
      if (!n) n = el.tagName.toLowerCase();
      if (DEMO === 'saigondish' && /^admin\//.test(PAGE) && el.closest('#moreSheet')) n = 'More sheet · ' + n;
      push({ t: now(), k: 'click', n: n, p: PAGE, ms: 0, sc: 0 });
      SESS = session();
      flushSoon();
      setTimeout(function () { checkOverlay(); refreshMaybe(); }, 60);
    } catch (err) {}
  }, true);

  // admin login state / SPA changes
  var lastSig = '';
  function refreshMaybe() {
    var sig = PAGE + '|' + location.hash + '|' + (DEMO === 'saigondish' ? (function () { var a = document.getElementById('app'); return a ? a.hidden : ''; })() : '');
    if (sig !== lastSig) { lastSig = sig; refreshBase(); }
  }

  // Saigon Dish home: track which part of the page is on screen (Popular, Menu, Visit)
  var SEC = [['popular', 'Site · Popular dishes'], ['menu', 'Site · Menu'], ['visit', 'Site · Visit & hours']];
  var secCur = null, secT = null;
  function sectionCheck() {
    if (DEMO !== 'saigondish' || /^admin\//.test(PAGE) || overlay) return;
    var mid = window.innerHeight * 0.4, best = null;
    SEC.forEach(function (x) { var el = document.getElementById(x[0]); if (!el) return; var r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) best = x[1]; });
    if (!best && window.scrollY < 200) best = 'Site · Home & menu';
    if (!best || best === secCur) return;
    secCur = best; baseName = best; switchView(best);
  }
  addEventListener('scroll', function () { clearTimeout(secT); secT = setTimeout(sectionCheck, 350); }, { passive: true });

  function boot() {
    refreshMaybe();
    if (DEMO === 'saigondish') {
      ['done', 'drawer', 'sheet', 'moreSheet', 'modal'].forEach(function (id) {
        var el = document.getElementById(id); if (!el) return;
        new MutationObserver(checkOverlay).observe(el, { attributes: true, attributeFilter: ['class'] });
      });
      var app = document.getElementById('app'); if (app) new MutationObserver(refreshMaybe).observe(app, { attributes: true, attributeFilter: ['hidden'] });
    } else {
      new MutationObserver(checkOverlay).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['open'] });
    }
    flush(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  addEventListener('hashchange', function () { refreshMaybe(); });
  addEventListener('popstate', function () { refreshMaybe(); });
  addEventListener('scroll', function () { if (cur) { var p = scrollPct(); if (p > cur.sc) cur.sc = p; } }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (!cur) return;
    if (document.visibilityState === 'hidden') { if (cur.since) { cur.acc += now() - cur.since; cur.since = 0; } snapshot('view'); flush(true); }
    else cur.since = now();
  });
  addEventListener('pagehide', function () { if (cur && cur.since) { cur.acc += now() - cur.since; cur.since = 0; } snapshot('view'); flush(true); });
  addEventListener('pageshow', function (e) { if (e.persisted && cur) { cur.since = now(); } });
  setInterval(function () { if (document.visibilityState === 'visible') { SESS = session(); snapshot('view'); flush(false); } }, 5000);
})();
