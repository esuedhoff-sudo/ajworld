/* AJ World · UI overhaul layer (staging) — executive command shell.
   Additive only: reads window.AJW_LIVE / ajw:live from app.js; never invents numbers.
   - Desktop sidebar rail + mobile bottom dock with live badge counts
   - Hero command strip with SVG rings / bars wired to /data/live.json
   - Filter pills + search on real lists and tables; mobile card tables
   - Vault-console PIN gate (keypad + scan ring); extra ⌘K commands (section jumps, Ask AJ) */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var route = body.getAttribute('data-route') || 'home';
  var T = window.AJWT || {};
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function el(tag, attrs, html) { var n = d.createElement(tag); for (var k in (attrs || {})) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('ux');
  /* swallow benign view-transition aborts on fast navigation */
  ['pagereveal', 'pageswap'].forEach(function (t) { window.addEventListener(t, function (e) { var v = e.viewTransition; if (v) { ['ready', 'finished', 'updateCallbackDone'].forEach(function (k) { if (v[k] && v[k].catch) v[k].catch(function () {}); }); } }); });

  var IC = {
    home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
    wellness: '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
    warehouse: '<path d="M3 9.5 12 5l9 4.5V20H3z"/><path d="M7 20v-6h10v6M7 17h10"/>',
    'chaos-capital': '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    legal: '<path d="M12 4v16M6 20h12M5 8h14M5 8l-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z"/>',
    network: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    social: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    cmd: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
  };
  function icon(k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; }
  var NAV = [
    { r: 'home', href: '/', label: 'Command', full: 'AJ · Command', code: '00', dock: 'AJ' },
    { r: 'wellness', href: '/wellness/', label: 'Wellness', full: 'Wellness & Discipline', code: '01', dock: 'Body' },
    { r: 'warehouse', href: '/warehouse/', label: 'Warehouse', full: 'Warehouse Ops', code: '02', dock: 'Ops' },
    { r: 'chaos-capital', href: '/chaos-capital/', label: 'Chaos Capital', full: 'Chaos Capital', code: '03', dock: 'Capital' },
    { r: 'legal', href: '/legal/', label: 'Legal', full: 'Legal & Equity', code: '04', dock: 'Legal' },
    { r: 'network', href: '/network/', label: 'Network', full: 'Network & Arbitrage', code: '05', dock: 'Network' },
    { r: 'social', href: '/social/', label: 'Social', full: 'Social & Dating', code: '06', dock: 'Social' }
  ];
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  function openCmdk() { d.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: !isMac, metaKey: isMac, bubbles: true, cancelable: true })); }

  /* ---------- 1. Shell: always-visible top tab bar (v2) ---------- */
  var TABS = [
    { r: 'home', href: '/', label: 'Home' }, { r: 'wellness', href: '/wellness/', label: 'Wellness' }, { r: 'warehouse', href: '/warehouse/', label: 'Warehouse' },
    { r: 'chaos-capital', href: '/chaos-capital/', label: 'Capital' }, { r: 'legal', href: '/legal/', label: 'Legal' }, { r: 'network', href: '/network/', label: 'Network' }, { r: 'social', href: '/social/', label: 'Social' }
  ];
  function etClock() { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()); } catch (e) { return ''; } }
  function buildRail() {
    var top = el('div', { class: 'ux-top', 'data-ux-top': '' });
    top.innerHTML = '<div class="ux-top-row">' +
      '<a class="ux-brand" href="/" aria-label="AJ World — Home"><span class="ux-brand-mark"><svg viewBox="0 0 64 64" width="16" height="16" aria-hidden="true"><path d="M14 48 32 14l18 34" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 38h18" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/></svg></span><span class="ux-brand-word">AJ <em>WORLD</em></span><span class="ux-breathe" title="Live AJOS feed" aria-hidden="true"></span></a>' +
      '<nav class="ux-tabs" aria-label="AJ’s lanes">' + TABS.map(function (n, i) {
        var on = n.r === route;
        return '<a href="' + n.href + '" class="ux-tab' + (on ? ' is-on' : '') + '"' + (on ? ' aria-current="page"' : '') + ' aria-keyshortcuts="' + (i + 1) + '" title="' + esc(n.label) + ' · press ' + (i + 1) + '"><span class="ux-tab-ic">' + icon(n.r, 15) + '</span><span class="ux-tab-l">' + esc(n.label) + '</span><span class="ux-badge" data-ux-badge="' + n.r + '" hidden></span></a>';
      }).join('') + '</nav>' +
      '<div class="ux-top-r">' +
        '<button type="button" class="ux-search" data-ux-cmdk aria-label="Search and commands"><span class="ux-search-ic">' + icon('cmd', 14) + '</span><span class="ux-search-t">Search</span><kbd>' + (isMac ? '⌘K' : 'Ctrl K') + '</kbd></button>' +
        '<span class="ux-clock" title="Miami · Eastern Time"><time data-ux-clock>' + esc(etClock()) + '</time><span class="ux-clock-l">ET</span></span>' +
        '<button type="button" class="ux-act" data-ux-mode aria-pressed="false" aria-label="Toggle Low-Energy Mode" title="Low-Energy Mode">' + icon('moon', 15) + '<span class="ux-act-t">Low-E</span></button>' +
        '<button type="button" class="ux-act" data-ux-lock aria-label="Lock portal" title="Lock portal · press L">' + icon('lock', 15) + '<span class="ux-act-t">Lock</span></button>' +
      '</div></div><div class="ux-top-sub" data-ux-sub></div>';
    var hud = $('.hud');
    if (hud && hud.parentNode) hud.parentNode.insertBefore(top, hud.nextSibling); else body.insertBefore(top, body.firstChild);
    top.addEventListener('click', function (e) {
      if (e.target.closest('[data-ux-cmdk]')) openCmdk();
      if (e.target.closest('[data-ux-mode]')) { var m = $('.hud [data-mode-toggle]'); if (m) m.click(); }
      if (e.target.closest('[data-ux-lock]')) { var l = $('[data-portal-lock]'); if (l) l.click(); }
    });
    function syncMode() { var b = $('[data-ux-mode]', top); if (b) b.setAttribute('aria-pressed', String(root.classList.contains('le'))); }
    syncMode(); d.addEventListener('ajw:mode', function () { setTimeout(syncMode, 0); });
    setInterval(function () { var t = $('[data-ux-clock]', top); if (t) t.textContent = etClock(); }, 15000);
    var on = $('.ux-tab.is-on', top), nav = $('.ux-tabs', top);
    if (on && nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2);
    /* 1–7 jump lanes, L locks (never while typing or inside a dialog) */
    d.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      var a = d.activeElement || {}; if (/INPUT|TEXTAREA|SELECT/.test(a.tagName || '') || a.isContentEditable) return;
      if (root.classList.contains('ajw-locked')) return;
      var k = $('.cmdk'); if (k && !k.hidden) return;
      if (/^[1-7]$/.test(e.key)) { var t = TABS[+e.key - 1]; if (t && t.r !== route) { e.preventDefault(); location.href = t.href; } }
      else if (e.key === 'l' || e.key === 'L') { var l = $('[data-portal-lock]'); if (l) { e.preventDefault(); l.click(); } }
    });
    root.classList.add('ux-topnav');
  }

  /* ---------- 2. Viz helpers (real values only) ---------- */
  function ring(val, max, big, label, sub, tone) {
    var v = num(val), m = num(max), ok = v != null && m != null && m > 0, p = ok ? Math.max(0, Math.min(1, v / m)) : 0;
    var R = 34, C = 2 * Math.PI * R, dash = (C * p).toFixed(2);
    var aria = label + ': ' + (ok ? v + ' of ' + m : 'no data yet');
    return '<figure class="ux-ring tone-' + (tone || 'gold') + (ok ? '' : ' is-empty') + '" role="img" aria-label="' + esc(aria) + '">' +
      '<svg viewBox="0 0 84 84" width="84" height="84" aria-hidden="true"><circle class="ux-ring-t" cx="42" cy="42" r="' + R + '"/>' +
      '<g class="ux-ring-ticks">' + Array.apply(null, Array(24)).map(function (_, i) { var a = i / 24 * 2 * Math.PI; return '<line x1="' + (42 + 39.5 * Math.sin(a)).toFixed(1) + '" y1="' + (42 - 39.5 * Math.cos(a)).toFixed(1) + '" x2="' + (42 + 41.5 * Math.sin(a)).toFixed(1) + '" y2="' + (42 - 41.5 * Math.cos(a)).toFixed(1) + '"/>'; }).join('') + '</g>' +
      (ok && p > 0 ? '<circle class="ux-ring-v" cx="42" cy="42" r="' + R + '" stroke-dasharray="' + dash + ' ' + C.toFixed(2) + '" transform="rotate(-90 42 42)" style="--dash:' + dash + ';--circ:' + C.toFixed(2) + '"/>' : '') +
      '</svg><div class="ux-ring-c"><b>' + esc(big) + '</b></div><figcaption><span class="ux-ring-l">' + esc(label) + '</span><span class="ux-ring-s">' + esc(sub) + '</span></figcaption></figure>';
  }
  function seg(parts, label) {
    var tot = parts.reduce(function (a, p) { return a + (num(p.v) || 0); }, 0);
    var aria = label + ': ' + parts.map(function (p) { return p.l + ' ' + (num(p.v) == null ? '—' : p.v); }).join(', ');
    return '<div class="ux-seg" role="img" aria-label="' + esc(aria) + '"><div class="ux-seg-bar' + (tot ? '' : ' is-empty') + '">' + (tot ? parts.map(function (p) { var v = num(p.v) || 0; return v ? '<i class="tone-' + p.t + '" style="flex:' + v + '"></i>' : ''; }).join('') : '') + '</div><div class="ux-seg-leg">' + parts.map(function (p) { return '<span><i class="tone-' + p.t + '"></i>' + esc(p.l) + ' <b>' + (num(p.v) == null ? '—' : p.v) + '</b></span>'; }).join('') + '</div></div>';
  }
  function bar(v, m, label, right) {
    var ok = num(v) != null && num(m) != null && m > 0, p = ok ? Math.max(0, Math.min(1, v / m)) : 0;
    return '<div class="ux-bar" role="img" aria-label="' + esc(label + ': ' + (ok ? v + ' of ' + m : 'no data')) + '"><div class="ux-bar-h"><span>' + esc(label) + '</span><b>' + esc(right) + '</b></div><div class="ux-bar-t"><i style="width:' + (p * 100).toFixed(2) + '%"></i></div></div>';
  }
  function stat(k, v, s) { return '<div class="ux-stat"><span class="ux-stat-k">' + esc(k) + '</span><b class="ux-stat-v">' + esc(v == null ? '—' : v) + '</b>' + (s ? '<span class="ux-stat-s">' + esc(s) + '</span>' : '') + '</div>'; }
  function feedsViz(D) {
    var F = Array.isArray(D.feeds) ? D.feeds : []; if (!F.length) return '';
    var now = Date.parse(D.updated_at_et) || Date.now(), MAXH = 72;
    var pts = F.map(function (f) { var t = Date.parse(f.source_modified_et); return { f: f, h: isNaN(t) ? null : Math.max(0, (now - t) / 36e5) }; });
    var okN = F.filter(function (f) { return f.status === 'ok'; }).length;
    var known = pts.filter(function (p) { return p.h != null; }).map(function (p) { return p.h; });
    var fa = T.fmtAge || function (h) { return Math.round(h) + 'h'; };
    var summ = F.length + ' sources · ' + okN + ' ok' + (known.length ? ' · newest ' + fa(Math.min.apply(null, known)) + ' · oldest ' + fa(Math.max.apply(null, known)) : '');
    return '<div class="ux-feeds" role="img" aria-label="Source freshness: ' + esc(summ) + '"><div class="ux-bar-h"><span>Source freshness · age at last sync</span><b>' + esc(summ) + '</b></div><div class="ux-feeds-t"><span class="ux-feeds-ax" style="left:0">now</span><span class="ux-feeds-ax" style="left:33.3%">24h</span><span class="ux-feeds-ax" style="left:66.6%">48h</span><span class="ux-feeds-ax" style="left:100%">72h+</span>' +
      pts.map(function (p) { var x = p.h == null ? 100 : Math.min(p.h, MAXH) / MAXH * 100; return '<i class="ux-feed-pt ' + (p.f.status === 'ok' ? 'tone-sig' : 'tone-warn') + '" style="left:' + x.toFixed(2) + '%" title="' + esc(p.f.label + ' · ' + (p.f.source_modified_label || 'unknown') + ' · ' + p.f.status) + '"></i>'; }).join('') + '</div></div>';
  }
  function etHour() { try { return +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date()); } catch (e) { return new Date().getHours(); } }
  function wellToday(D) {
    var W = D.wellness_kpis; if (!W || !Array.isArray(W.kpis)) return null;
    var day = (W.days || []).filter(function (x) { return x.date === W.today; })[0];
    var core = W.kpis.slice(0, 5), done = 0;
    if (day && day.logged) core.forEach(function (k) { var key = k.id === 'peptides' ? 'peptides_test' : k.id; if (day[key] || day[k.id]) done++; });
    return { done: done, max: core.length, logged: !!(day && day.logged) };
  }

  /* ---------- 3. Hero command strip ---------- */
  var strip = null;
  function liveBadge(D) { return T.liveBadge ? T.liveBadge(D) : ''; }
  function renderStrip() {
    var LV = window.AJW_LIVE || {}, D = LV.data;
    if (strip) { strip.remove(); strip = null; } if (mini) { mini.remove(); mini = null; } if (io) { io.disconnect(); io = null; }
    $$('.ux-hero-merged').forEach(function (n) { n.classList.remove('ux-hero-merged'); });
    var main = $('#main'); if (!main || !D || !D.summary || root.classList.contains('ajw-locked') || route === 'notfound') return;
    var S = D.summary, L = D.lanes || {}, O = D.ops || {}, h = '', le = root.classList.contains('le');
    if (route === 'home') {
      var hr = etHour(), greet = hr < 5 ? 'Late night' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
      var Q = D.today_queue || [], DEC = D.open_decisions || [], B = D.blocked || [], wt = wellToday(D), wh = L.warehouse || {}, cc = L.chaos_capital || {};
      var drained = num(S.todo_drained_pass1), open = num(S.todo_open_remaining);
      h = '<div class="ux-strip-glow" aria-hidden="true"></div><div class="ux-strip-top"><div class="ux-strip-copy"><p class="ux-eyebrow"><span class="ux-eb-code">AJOS · COMMAND</span>' + liveBadge(D) + '</p>' +
        '<div class="ux-title" role="heading" aria-level="2">' + greet + ', AJ. <span class="serif">' + (le ? 'Two moves. Nothing else.' : 'Everything, at a glance.') + '</span></div>' +
        '<ul class="ux-pulse">' +
        '<li><b>' + Q.length + '</b><span>moves today</span></li>' +
        '<li class="' + (DEC.length ? 'is-gold' : '') + '"><b>' + DEC.length + '</b><span>decisions awaiting AJ</span></li>' +
        '<li class="' + (B.length ? 'is-red' : '') + '"><b>' + B.length + '</b><span>blocked · needs AJ</span></li>' +
        '<li><b>' + (num(S.specialist_agents_live) == null ? '—' : S.specialist_agents_live) + '</b><span>agents live</span></li></ul>' +
        '<div class="ux-strip-cta"><button type="button" class="btn btn-primary" data-ux-cmdk>Open Command <kbd>' + (isMac ? '⌘K' : 'Ctrl K') + '</kbd></button><a class="btn btn-ghost" href="#todayTitle" data-ux-jump="todayTitle">Today’s queue ↓</a></div></div>' +
        '<div class="ux-rings">' +
        ring(O.ledger_ok, O.ledger_runs, num(O.ledger_runs) ? Math.round(O.ledger_ok / O.ledger_runs * 100) + '%' : '—', 'Run ledger health', (O.ledger_ok == null ? '—' : O.ledger_ok) + ' of ' + (O.ledger_runs == null ? '—' : O.ledger_runs) + ' runs ok', 'sig') +
        (wt ? ring(wt.done, wt.max, wt.done + '/' + wt.max, 'Core 5 today', wt.logged ? 'logged today' : 'not logged yet', 'gold') : ring(null, null, '—', 'Core 5 today', 'no wellness feed', 'gold')) +
        ring(cc.rooms_populated, cc.data_rooms_active, (cc.rooms_populated == null ? '—' : cc.rooms_populated) + '/' + (cc.data_rooms_active == null ? '—' : cc.data_rooms_active), 'Data rooms populated', (cc.rooms_empty == null ? '' : cc.rooms_empty + ' still empty'), 'info') +
        ring(wh.done, wh.tickets_total, (wh.done == null ? '—' : wh.done) + '/' + (wh.tickets_total == null ? '—' : wh.tickets_total), 'Warehouse done', (wh.todo == null ? '' : wh.todo + ' to-do · ' + (wh.in_progress || 0) + ' in progress'), 'gold') +
        '</div></div>' +
        '<div class="ux-strip-bottom">' +
        seg([{ l: 'OK', v: O.ledger_ok, t: 'sig' }, { l: 'Partial', v: O.ledger_partial, t: 'warn' }, { l: 'Blocked', v: O.ledger_blocked, t: 'red' }], 'Proof-of-Run ledger') +
        bar(drained, drained != null && open != null ? drained + open : null, 'To Do drain · pass 1', (drained == null ? '—' : drained) + ' drained · ' + (open == null ? '—' : open) + ' open') +
        feedsViz(D) + '</div>';
    } else {
      var n = NAV.filter(function (x) { return x.r === route; })[0] || NAV[0];
      var ph = $('.page-hero'), h1 = ph && $('h1', ph), title = h1 ? h1.innerHTML.replace(/<br\s*\/?>/gi, ' ') : esc(n.full), viz = '';
      if (route === 'wellness') {
        var W = D.wellness_kpis || {}, WS = W.summary || {}, wt2 = wellToday(D), mo = WS.month || {};
        viz = (wt2 ? ring(wt2.done, wt2.max, wt2.done + '/' + wt2.max, 'Core 5 today', wt2.logged ? 'logged today' : 'not logged yet', 'gold') : '') +
          ring(mo.overall, 100, mo.overall == null ? '—' : mo.overall + '%', 'Month rate', mo.overall == null ? 'no logged days yet' : (mo.logged_days || 0) + ' days logged', 'sig') +
          '<div class="ux-stats">' + stat('Current streak', (num(WS.current_streak) == null ? '—' : WS.current_streak + 'd'), 'best ' + (num(WS.best_streak) == null ? '—' : WS.best_streak + 'd')) + stat('Logged days', WS.logged_days, 'since ' + (W.tracking_start || '—')) + stat('Perfect days', WS.perfect_days, WS.tier ? 'tier ' + WS.tier : 'tier pending') + '</div>';
      } else if (route === 'warehouse') {
        var w = L.warehouse || {}, sc = w.sheet_check || {};
        viz = ring(w.priority_set, w.tickets_total, (w.priority_set == null ? '—' : w.priority_set) + '/' + (w.tickets_total == null ? '—' : w.tickets_total), 'Priority set', 'tickets with a priority', 'gold') +
          ring(w.due_set, w.tickets_total, (w.due_set == null ? '—' : w.due_set) + '/' + (w.tickets_total == null ? '—' : w.tickets_total), 'Due date set', 'tickets with a date', 'info') +
          '<div class="ux-stats ux-stats-wide">' + seg([{ l: 'To-Do', v: w.todo, t: 'gold' }, { l: 'In Progress', v: w.in_progress, t: 'info' }, { l: 'Done', v: w.done, t: 'sig' }], 'Board status') +
          stat('Stalled > 72h', w.stalled_72h, 'tickets') + stat('Sheet check', sc.ids_match === true ? 'Match' : sc.ids_match === false ? 'Mismatch' : '—', sc.observed_label ? sc.rows + ' rows · ' + sc.observed_label : '') + '</div>';
      } else if (route === 'chaos-capital') {
        var c = L.chaos_capital || {}, b1 = c.batch1 || {};
        viz = ring(c.data_rooms_active, c.target_rooms, (c.data_rooms_active == null ? '—' : c.data_rooms_active) + '/' + (c.target_rooms == null ? '—' : c.target_rooms), 'Rooms vs target', 'active data rooms', 'gold') +
          ring(c.rooms_populated, c.data_rooms_active, (c.rooms_populated == null ? '—' : c.rooms_populated) + '/' + (c.data_rooms_active == null ? '—' : c.data_rooms_active), 'Populated', (c.files_in_rooms == null ? '' : c.files_in_rooms + ' files in rooms'), 'info') +
          ring(b1.rooms_with_tasks_doc, num(b1.rooms_with_tasks_doc) != null && num(b1.rooms_remaining) != null ? b1.rooms_with_tasks_doc + b1.rooms_remaining : null, (b1.rooms_with_tasks_doc == null ? '—' : b1.rooms_with_tasks_doc) + '/' + (num(b1.rooms_remaining) == null ? '—' : b1.rooms_with_tasks_doc + b1.rooms_remaining), 'Tasks-doc coverage', 'batch 1 · ' + (b1.rooms_remaining == null ? '—' : b1.rooms_remaining) + ' remaining', 'sig') +
          '<div class="ux-stats">' + stat('Wave 5', (c.wave5_built == null ? '—' : c.wave5_built) + '/' + (c.wave5_pending == null ? '—' : c.wave5_pending), 'built / awaiting AJ') + stat('Private archive', c.private_archive_pdfs, 'PDFs') + stat('Missing cap table', c.rooms_missing_cap_table, 'rooms') + '</div>';
      } else if (route === 'legal') {
        var g = L.legal || {}, steps = [num(g.evidence_files_archived) > 0, /prepared/i.test(String(g.counsel_brief || '')), g.counsel_assigned === true], sd = steps.filter(Boolean).length;
        viz = ring(sd, 3, sd + '/3', 'Evidence readiness', 'evidence-backed steps', 'gold') +
          '<div class="ux-stats">' + stat('Open matters', g.open_matters, '') + stat('Evidence files', g.evidence_files_archived, 'archived privately') + stat('Personal counsel', g.counsel_assigned ? 'Assigned' : 'Unassigned', 'next step · AJ') + stat('Approval rule', 'T2', 'policy, not enforced by site') + '</div>';
      } else if (route === 'network') {
        var nw = L.network || {}, tr = nw.tiers || {}, tot = num(nw.contacts_indexed), un = num(nw.tiers_unassigned);
        viz = ring(tot != null && un != null ? tot - un : null, tot, tot != null && un != null ? (tot - un) + '/' + tot : '—', 'Contacts tiered', (un == null ? '' : un + ' untiered'), 'info') +
          '<div class="ux-stats ux-stats-wide">' + seg([{ l: 'Tier A', v: tr.A, t: 'gold' }, { l: 'Tier B', v: tr.B, t: 'info' }, { l: 'Tier C', v: tr.C, t: 'sig' }], 'Tier distribution') + stat('Indexed', tot, 'contacts') + stat('SAM.gov phase 2', nw.phase2_sam_gov || '—', '') + '</div>';
      } else if (route === 'social') {
        var so = L.social || {};
        viz = '<div class="ux-stats ux-stats-wide">' + stat('Published metrics', so.published_metrics, 'separate lane · nothing shared') + stat('Isolation', 'Instruction-only', 'not technically enforced') + '</div>';
      } else return;
      h = '<div class="ux-strip-glow" aria-hidden="true"></div><div class="ux-strip-top ux-lane"><div class="ux-strip-copy"><p class="ux-eyebrow"><span class="ux-eb-code">LANE ' + n.code + ' · ' + esc(n.full.toUpperCase()) + '</span>' + liveBadge(D) + '</p><div class="ux-title" role="heading" aria-level="1">' + title + '</div></div><div class="ux-rings ux-rings-lane">' + viz + '</div></div>';
      if (ph) ph.classList.add('ux-hero-merged');
    }
    strip = el('section', { class: 'wrap ux-strip' + (route === 'home' ? ' ux-strip-home' : ''), 'aria-label': 'Command strip · live AJOS metrics', 'data-ux-strip': '' }, h);
    main.insertBefore(strip, main.firstChild);
    var spot = el('div', { class: 'ux-strip-spot', 'aria-hidden': 'true' }); strip.appendChild(spot);
    if (!reduce) strip.addEventListener('pointermove', function (e) { var r = strip.getBoundingClientRect(); strip.style.setProperty('--sx', (e.clientX - r.left) + 'px'); strip.style.setProperty('--sy', (e.clientY - r.top) + 'px'); strip.classList.add('is-lit'); });
    strip.addEventListener('pointerleave', function () { strip.classList.remove('is-lit'); });
    buildMini();
    strip.addEventListener('click', function (e) {
      if (e.target.closest('[data-ux-cmdk]')) openCmdk();
      var j = e.target.closest('[data-ux-jump]'); if (j) { var t = d.getElementById(j.getAttribute('data-ux-jump')); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
    });
  }

  /* ---------- 3b. Sticky mini pulse (scroll-triggered) ---------- */
  var mini = null, io = null;
  function buildMini() {
    if (mini) { mini.remove(); mini = null; } if (io) { io.disconnect(); io = null; }
    var hud = $('[data-ux-sub]'); if (!hud || !strip) return;
    var items = route === 'home' ? $$('.ux-pulse li', strip).slice(0, 3).map(function (li) { return [$('b', li).textContent, $('span', li).textContent, li.className]; }) : [];
    $$('.ux-ring', strip).slice(0, route === 'home' ? 1 : 3).forEach(function (r) { items.push([$('.ux-ring-c b', r).textContent, $('.ux-ring-l', r).textContent, '']); });
    if (!items.length) return;
    mini = el('div', { class: 'ux-mini', 'aria-hidden': 'true' }, items.map(function (x) { return '<span class="' + esc(x[2]) + '"><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</span>'; }).join(''));
    hud.appendChild(mini);
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (mini) mini.classList.toggle('is-on', !en.isIntersecting && en.boundingClientRect.top < 0); }); }, { threshold: 0 }); io.observe(strip); }
  }

  /* ---------- 4. Badges ---------- */
  function renderBadges() {
    var D = (window.AJW_LIVE || {}).data, B = {};
    if (D && D.summary && !root.classList.contains('ajw-locked')) {
      var L = D.lanes || {}, wt = wellToday(D);
      B.home = [(D.open_decisions || []).length, 'decisions awaiting AJ'];
      if (wt && wt.max - wt.done > 0) B.wellness = [wt.max - wt.done, 'Core 5 check-marks left today'];
      if (L.warehouse) B.warehouse = [L.warehouse.todo, 'tickets to-do'];
      if (L.chaos_capital) B['chaos-capital'] = [L.chaos_capital.wave5_pending, 'Wave 5 rooms awaiting AJ'];
      if (L.legal) B.legal = [L.legal.open_matters, 'open matter'];
      if (L.network) B.network = [L.network.tiers_unassigned, 'contacts without a tier'];
    }
    $$('[data-ux-badge]').forEach(function (b) {
      var v = B[b.getAttribute('data-ux-badge')];
      if (v && num(v[0]) && v[0] > 0) { b.hidden = false; if (!b.classList.contains('ux-badge-dot')) b.textContent = v[0] > 99 ? '99+' : v[0]; b.title = v[0] + ' ' + v[1]; b.setAttribute('aria-label', v[0] + ' ' + v[1]); }
      else b.hidden = true;
    });
  }

  /* ---------- 5. Filters on real lists / tables ---------- */
  function pillsBar(keys, onPick, label, withSearch) {
    var bar = el('div', { class: 'ux-filter', role: 'toolbar', 'aria-label': label });
    bar.innerHTML = (withSearch ? '<label class="ux-filter-q"><span class="sr-only">Search ' + esc(label) + '</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg><input type="search" placeholder="Filter…" data-ux-q></label>' : '') +
      '<div class="ux-pills">' + keys.map(function (k, i) { return '<button type="button" class="ux-pill" data-ux-pill="' + esc(k[0]) + '" aria-pressed="' + (i === 0) + '">' + esc(k[0] === '*' ? 'All' : k[0]) + ' <b>' + k[1] + '</b></button>'; }).join('') + '</div>';
    var cur = '*';
    bar.addEventListener('click', function (e) { var p = e.target.closest('[data-ux-pill]'); if (!p) return; cur = p.getAttribute('data-ux-pill'); $$('[data-ux-pill]', bar).forEach(function (b) { b.setAttribute('aria-pressed', String(b === p)); }); onPick(cur, ($('[data-ux-q]', bar) || {}).value || ''); });
    var q = $('[data-ux-q]', bar); if (q) q.addEventListener('input', function () { onPick(cur, q.value); });
    return bar;
  }
  function count(arr) { var m = {}, o = []; arr.forEach(function (k) { if (!k) return; if (!m[k]) { m[k] = 0; o.push(k); } m[k]++; }); return [['*', arr.length]].concat(o.map(function (k) { return [k, m[k]]; })); }
  function enhanceTables() {
    $$('table.live-table').forEach(function (t) {
      if (t.hasAttribute('data-ux-t')) return; t.setAttribute('data-ux-t', '');
      var heads = $$('thead th', t).map(function (th) { return th.textContent.trim(); });
      var rows = $$('tbody tr', t);
      rows.forEach(function (r) { $$('td', r).forEach(function (td, i) { if (heads[i]) td.setAttribute('data-label', heads[i]); }); });
      t.classList.add('ux-cards-m');
      var si = heads.map(function (h) { return h.toLowerCase(); }).indexOf('status');
      if (rows.length < 3) return;
      var keys = count(rows.map(function (r) { var c = r.children[si]; return c ? c.textContent.replace(/^[^A-Za-z]+/, '').trim() : ''; }));
      var host = t.closest('.tbl-wrap') || t;
      var bar = pillsBar(si >= 0 ? keys : [['*', rows.length]], function (k, q) {
        var shown = 0; q = q.trim().toLowerCase();
        rows.forEach(function (r) { var c = r.children[si], st = c ? c.textContent.replace(/^[^A-Za-z]+/, '').trim() : ''; var ok = (k === '*' || st === k) && (!q || r.textContent.toLowerCase().indexOf(q) >= 0); r.hidden = !ok; if (ok) shown++; });
        var em = host.nextElementSibling && host.nextElementSibling.classList.contains('ux-empty') ? host.nextElementSibling : null;
        if (!shown && !em) host.insertAdjacentHTML('afterend', '<p class="ux-empty" role="status">No rows match this filter.</p>'); else if (shown && em) em.remove();
      }, 'Board rows', true);
      host.parentNode.insertBefore(bar, host);
    });
  }
  function enhanceLists() {
    $$('ul.live-list').forEach(function (ul) {
      if (ul.hasAttribute('data-ux-l')) return;
      var lis = $$(':scope > li', ul); if (lis.length < 3) return;
      var keyOf = function (li) { var k = $(':scope > .st-pill, :scope > .lane', li); return k ? k.textContent.trim() : ''; };
      var keys = count(lis.map(keyOf)); if (keys.length < 3) return; // need at least 2 real groups
      ul.setAttribute('data-ux-l', '');
      var bar = pillsBar(keys, function (k) { lis.forEach(function (li) { li.hidden = !(k === '*' || keyOf(li) === k); }); }, 'List filter', false);
      ul.parentNode.insertBefore(bar, ul);
    });
  }

  /* ---------- 6. Vault-console gate ---------- */
  function enhanceGate() {
    var g = $('.ajw-gate'); if (!g || g.hasAttribute('data-ux-g')) return; g.setAttribute('data-ux-g', '');
    var card = $('.gate-card', g), inp = $('#gatePin', g), mark = $('.gate-mark', g); if (!card || !inp) return;
    if (mark) { var sc = el('div', { class: 'ux-scan', 'aria-hidden': 'true' }, '<svg viewBox="0 0 120 120" width="120" height="120"><circle class="ux-scan-a" cx="60" cy="60" r="56"/><circle class="ux-scan-b" cx="60" cy="60" r="48"/><circle class="ux-scan-c" cx="60" cy="60" r="40"/></svg>'); mark.parentNode.insertBefore(sc, mark); sc.appendChild(mark); }
    var msg = $('[data-gate-msg]', g), pad = el('div', { class: 'ux-keypad', role: 'group', 'aria-label': 'PIN keypad' });
    pad.innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(function (k) { return '<button type="button" class="ux-key' + (k.length > 1 ? ' ux-key-fn' : '') + '" data-ux-key="' + k + '" aria-label="' + (k === 'del' ? 'Delete digit' : k === 'ok' ? 'Unlock' : 'Digit ' + k) + '" tabindex="-1">' + (k === 'del' ? '⌫' : k === 'ok' ? '⏎' : k) + '</button>'; }).join('');
    if (msg) msg.insertAdjacentElement('afterend', pad);
    pad.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pad.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ux-key]'); if (!b) return; var k = b.getAttribute('data-ux-key');
      if (k === 'ok') { if (card.requestSubmit) card.requestSubmit(); else card.dispatchEvent(new Event('submit', { cancelable: true })); }
      else { inp.value = k === 'del' ? inp.value.slice(0, -1) : (inp.value + k).slice(0, 4); inp.dispatchEvent(new Event('input', { bubbles: true })); if (k !== 'del' && inp.value.length === 4) setTimeout(function () { if (inp.value.length === 4) { if (card.requestSubmit) card.requestSubmit(); } }, 120); }
      inp.focus({ preventScroll: true });
    });
    var st = el('p', { class: 'ux-vault-line mono', 'aria-hidden': 'true' }, '<span class="ux-live-dot"></span>VAULT CONSOLE · SESSION SCOPED');
    card.insertBefore(st, card.firstChild);
  }

  /* ---------- 7. Extra ⌘K commands ---------- */
  window.AJW_UX_CMDS = function () {
    var out = [];
    var main = $('#main');
    if (main) $$('h1[id], h2[id], section[aria-label], .card-title', main).forEach(function (h, i) {
      if (h.closest('[hidden]') || !h.offsetParent) return;
      var t; if (h.getAttribute('aria-label') && h.tagName === 'SECTION') t = h.getAttribute('aria-label'); else { var cl = h.cloneNode(true); $$('.ix, .pv, .tier, .sr-only', cl).forEach(function (x) { x.remove(); }); t = cl.textContent.replace(/\s+/g, ' ').trim(); }
      if (!t || t.length > 70 || out.some(function (o) { return o.t === 'Jump to ' + t; })) return;
      out.push({ g: 'On this page', ic: '↘', t: 'Jump to ' + t, sub: 'Scroll to this section', kw: 'section jump scroll', run: function () { var k = $('.cmdk'); if (k) { k.hidden = true; body.style.overflow = ''; } (h.closest('section, article') || h).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } });
    });
    out = out.slice(0, 10);
    var ask = $('.ask-input');
    if (ask) out.push({ g: 'Actions', ic: 'AI', t: 'Ask AJ AI', sub: 'Focus the Ask AJ command bar', kw: 'ask ai chat voice bar question', run: function () { var k = $('.cmdk'); if (k) { k.hidden = true; body.style.overflow = ''; } setTimeout(function () { ask.focus(); }, 30); } });
    return out;
  };

  /* ---------- 8. A+ bento: featured cards, micro-viz on real data, spotlight ---------- */
  function microViz() {
    var D = (window.AJW_LIVE || {}).data; if (!D || !D.summary || root.classList.contains('ajw-locked')) return;
    var Lz = D.lanes || {}, S = D.summary, O = D.ops || {};
    /* telemetry tiles: widen the two richest, add real ratios */
    $$('.live-kpis .live-kpi').forEach(function (t) {
      if (t.hasAttribute('data-ux-mv')) return;
      var k = (($('.k', t) || {}).textContent || '').trim().toUpperCase(), h = '';
      if (k === 'TO DO DRAINED' && num(S.todo_drained_pass1) != null && num(S.todo_open_remaining) != null) { var tot = S.todo_drained_pass1 + S.todo_open_remaining; h = bar(S.todo_drained_pass1, tot, 'Backlog drained', Math.round(S.todo_drained_pass1 / tot * 100) + '% of ' + tot); t.classList.add('ux-kpi-wide'); }
      else if (k === 'LEDGER RUNS' && num(O.ledger_runs) != null) { h = seg([{ l: 'OK', v: O.ledger_ok, t: 'sig' }, { l: 'Partial', v: O.ledger_partial, t: 'warn' }, { l: 'Blocked', v: O.ledger_blocked, t: 'red' }], 'Proof-of-Run ledger'); t.classList.add('ux-kpi-wide'); }
      else if (k === 'DATA ROOMS' && Lz.chaos_capital) h = bar(Lz.chaos_capital.rooms_populated, Lz.chaos_capital.data_rooms_active, 'Populated', Lz.chaos_capital.rooms_populated + '/' + Lz.chaos_capital.data_rooms_active);
      else if (k === 'NETWORK CONTACTS' && Lz.network) { var tr = Lz.network.contacts_indexed - Lz.network.tiers_unassigned; h = bar(tr, Lz.network.contacts_indexed, 'Tiered', tr + '/' + Lz.network.contacts_indexed); }
      else if (k === 'WAREHOUSE BOARD' && Lz.warehouse) h = bar(Lz.warehouse.done, Lz.warehouse.tickets_total, 'Done', Lz.warehouse.done + '/' + Lz.warehouse.tickets_total);
      t.setAttribute('data-ux-mv', '');
      if (h) t.insertAdjacentHTML('beforeend', '<div class="ux-mv">' + h + '</div>');
    });
    /* lane cards: one live micro-viz each */
    var wt = wellToday(D);
    var LV = {
      wellness: wt ? bar(wt.done, wt.max, 'Core check-marks today', wt.done + '/' + wt.max) : '',
      warehouse: Lz.warehouse ? seg([{ l: 'To-do', v: Lz.warehouse.todo, t: 'gold' }, { l: 'Doing', v: Lz.warehouse.in_progress, t: 'info' }, { l: 'Done', v: Lz.warehouse.done, t: 'sig' }], 'Warehouse board') : '',
      'chaos-capital': Lz.chaos_capital ? bar(Lz.chaos_capital.rooms_populated, Lz.chaos_capital.data_rooms_active, 'Rooms populated', Lz.chaos_capital.rooms_populated + '/' + Lz.chaos_capital.data_rooms_active) : '',
      legal: Lz.legal ? '<div class="ux-chips"><span class="ux-chip ' + (Lz.legal.counsel_assigned ? 'tone-sig' : 'tone-warn') + '">Counsel ' + (Lz.legal.counsel_assigned ? 'assigned' : 'unassigned') + '</span><span class="ux-chip">' + esc(Lz.legal.open_matters) + ' open matter</span><span class="ux-chip">' + esc(Lz.legal.evidence_files_archived) + ' evidence files</span></div>' : '',
      network: Lz.network ? bar(Lz.network.contacts_indexed - Lz.network.tiers_unassigned, Lz.network.contacts_indexed, 'Contacts tiered', (Lz.network.contacts_indexed - Lz.network.tiers_unassigned) + '/' + Lz.network.contacts_indexed) : '',
      social: '<div class="ux-chips"><span class="ux-chip">No telemetry published · by design</span></div>'
    };
    $$('.lanes .lane-card[data-lane]').forEach(function (c) {
      var id = c.getAttribute('data-lane'), h = LV[id], ex = $('.ux-mv', c);
      if (!h) return; if (ex) { if (ex.getAttribute('data-h') === h) return; ex.remove(); }
      var m = el('div', { class: 'ux-mv' }, h); m.setAttribute('data-h', h);
      var ag = $('.agent', c); if (ag) c.insertBefore(m, ag); else c.appendChild(m);
    });
  }
  function bento() {
    var q = $('.today-grid .q-card'); if (q) q.classList.add('ux-feat');
    $$('.live-sec:not(.home-live) .live-grid').forEach(function (g) { var f = g.firstElementChild; if (f && f.classList.contains('card')) f.classList.add('ux-feat'); });
    $$('.truth-lane .card').slice(0, 1).forEach(function (c) { c.classList.add('ux-feat'); });
    var lanes = $('.lanes'); if (lanes) lanes.classList.add('ux-bento-lanes');
    $$('.card, .lane-card, .live-kpi').forEach(function (c) { if (!$(':scope > .ux-sheen', c)) c.insertAdjacentHTML('afterbegin', '<i class="ux-sheen" aria-hidden="true"></i>'); });
  }
  if (!reduce) d.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card, .lane-card, .live-kpi'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- boot + keep in sync ---------- */
  buildRail();
  function sync() { renderStrip(); renderBadges(); enhanceTables(); enhanceLists(); bento(); microViz(); }
  d.addEventListener('ajw:live', function () { setTimeout(sync, 0); });
  d.addEventListener('ajw:mode', function () { setTimeout(sync, 0); });
  sync(); enhanceGate();
  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () {
      pending = false; enhanceGate(); enhanceTables(); enhanceLists(); bento(); microViz();
      var m = $('#main'); if (strip && m && m.firstElementChild !== strip && strip.parentNode === m) m.insertBefore(strip, m.firstChild);
      if (!strip && window.AJW_LIVE && window.AJW_LIVE.data && !root.classList.contains('ajw-locked')) { renderStrip(); renderBadges(); }
      if (strip && root.classList.contains('ajw-locked')) { renderStrip(); renderBadges(); }
    });
  }).observe(body, { childList: true, subtree: true });
  new MutationObserver(function () { if (root.classList.contains('ajw-locked') && strip) { renderStrip(); renderBadges(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
