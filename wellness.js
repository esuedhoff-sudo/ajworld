/* AJ World · Wellness & Discipline 5-KPI tracker (Habit-app style mechanics, AJ World dark theme)
   Live AJOS Mode renders data/live.json -> wellness_kpis (from AJOS wellness_log.json).
   Investor Demo Mode renders a deterministic 90-day sample history.
   Check-mark clicks are a LOCAL BROWSER PREVIEW only. Nothing here writes to AJOS. */
(function () {
  'use strict';
  var d = document, route = d.body.getAttribute('data-route');
  if (route !== 'wellness' && route !== 'home') return;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function mode() { try { var m = sessionStorage.getItem('ajworld_mode'); return m === 'live' ? 'live' : 'demo'; } catch (e) { return 'demo'; } }

  /* ---------- dates (calendar math in UTC to avoid TZ drift) ---------- */
  var DAY = 864e5;
  function todayET() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { var x = new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); } }
  function D(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function S(dt) { return dt.toISOString().slice(0, 10); }
  function add(s, n) { return S(new Date(D(s).getTime() + n * DAY)); }
  function dow(s) { return (D(s).getUTCDay() + 6) % 7; } /* 0 = Monday */
  function monday(s) { return add(s, -dow(s)); }
  function diff(a, b) { return Math.round((D(b) - D(a)) / DAY); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD2 = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], WD1 = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], WDL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function fmtLong(s) { var x = D(s); return WDL[dow(s)] + ', ' + MON[x.getUTCMonth()] + ' ' + x.getUTCDate(); }
  function fmtMD(s) { var x = D(s); return (x.getUTCMonth() + 1) + '/' + x.getUTCDate(); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }

  /* ---------- habit definitions ---------- */
  var IC = {
    workout: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
    diet: '<path d="M5 3v8a3 3 0 0 0 6 0V3M8 3v18M18 3c-2 2-3 5-3 8h3v10"/>',
    cardio: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    peptides_test: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>',
    supplements: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9.5 9.5l5 5"/>',
    shot_test: '<path d="M14 4l6 6M17 7l-9 9-3 1 1-3 9-9M4 20l3-3"/>',
    cold_plunge: '<path d="M12 2v20M4 7l16 10M20 7L4 17M9 4l3 3 3-3M9 20l3-3 3 3"/>',
    personal_dev: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM8 7h7M8 11h7"/>',
    back_extensions: '<path d="M4 18c4-1 6-4 8-8 1-2 3-3 5-3M12 10l4 2M6 14l2 3"/>',
    mood: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8M9 9.5h.01M15 9.5h.01"/>'
  };
  function icon(id, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[id] || '') + '</svg>'; }
  var CORE = [
    { id: 'workout', name: 'Workout', short: 'Workout' },
    { id: 'diet', name: 'Follow diet', short: 'Diet' },
    { id: 'cardio', name: 'Cardio', short: 'Cardio' },
    { id: 'peptides_test', name: 'Peptides / Test', short: 'Peptides' },
    { id: 'supplements', name: 'Take supplements', short: 'Supplements' }
  ];
  var SCHED = [{ id: 'shot_test', name: 'Shot / Test', short: 'Shot / Test', days: [1, 4] }];
  var QUOTA = [
    { id: 'cold_plunge', name: 'Cold Plunge', target: 3 },
    { id: 'personal_dev', name: 'Personal development 30 min', target: 4 },
    { id: 'back_extensions', name: 'Back extensions', target: 2 }
  ];
  var CORE_IDS = CORE.map(function (h) { return h.id; });
  var CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- data sources ---------- */
  var live = null, liveState = 'idle'; /* idle | loading | ok | err */
  function fetchLive() {
    if (liveState === 'loading') return;
    liveState = 'loading';
    fetch('/data/live.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { live = j && j.wellness_kpis ? j.wellness_kpis : null; liveState = live ? 'ok' : 'err'; render(); })
      .catch(function () { live = null; liveState = 'err'; render(); });
  }
  function demoDays(today) {
    var out = {}, start = add(today, -89);
    var seed = 20261224;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    for (var i = 0; i < 90; i++) {
      var ds = add(start, i), w = dow(ds), trend = 0.62 + 0.25 * (i / 89), row = { logged: true };
      CORE_IDS.forEach(function (k, j) { var p = trend - (j === 2 ? 0.12 : 0) - ((w >= 5) ? 0.08 : 0); row[k] = rnd() < p; });
      if (i === 89) { row.workout = true; row.diet = true; row.cardio = false; row.peptides_test = true; row.supplements = true; }
      if (i > 70 && i < 80) CORE_IDS.forEach(function (k) { row[k] = rnd() < 0.9; });
      if (SCHED[0].days.indexOf(w) >= 0) row.shot_test = rnd() < 0.85;
      QUOTA.forEach(function (q) { row[q.id] = rnd() < (q.target / 6.2); });
      row.mood = 2 + Math.floor(rnd() * 4);
      out[ds] = row;
    }
    return { days: out, start: start };
  }
  function baseData() {
    var today = todayET();
    if (mode() === 'live') {
      var days = {}, start = '2026-12-24';
      if (live) {
        start = live.tracking_start || start;
        (live.days || []).forEach(function (r) { days[r.date] = r; });
      }
      return { days: days, start: start, today: today, live: true, ready: liveState === 'ok' };
    }
    var dm = demoDays(today);
    return { days: dm.days, start: dm.start, today: today, live: false, ready: true };
  }
  function pkey() { return 'ajw-wk-preview-' + mode(); }
  function preview() { var p = lsGet(pkey()); return p && typeof p === 'object' ? p : {}; }
  function merged(B) {
    var out = {}, k;
    for (k in B.days) out[k] = Object.assign({}, B.days[k]);
    var P = preview();
    for (k in P) {
      if (B.live && k < B.start) continue;
      out[k] = Object.assign({}, out[k] || { logged: false }, P[k]);
      out[k].logged = true; out[k].preview = true;
    }
    return out;
  }
  function previewCount() { return Object.keys(preview()).length; }

  /* ---------- scoring ---------- */
  function coreDone(r) { return r && r.logged ? CORE_IDS.filter(function (k) { return r[k] === true; }).length : null; }
  function scheduled(h, ds) { return !h.days || h.days.indexOf(dow(ds)) >= 0; }
  function pct(a, b) { return b ? Math.round(a / b * 100) : null; }
  function fmtPct(v) { return v == null ? '—' : v + '%'; }
  function loggedIn(M, from, to) { var out = []; for (var k in M) if (k >= from && k <= to && M[k].logged) out.push(k); return out.sort(); }
  function rates(M, from, to) {
    var L = loggedIn(M, from, to), res = { logged: L.length, checks: 0 };
    CORE_IDS.forEach(function (k) { res[k] = L.filter(function (ds) { return M[ds][k] === true; }).length; res.checks += res[k]; });
    res.overall = pct(res.checks, 5 * L.length);
    return res;
  }
  function streaks(M, B) {
    var cur = 0, best = 0, run = 0, perfect = 0, ds = B.start, today = B.today;
    while (ds <= today) {
      var r = M[ds], lg = r && r.logged, ok = lg && coreDone(r) >= 4;
      if (lg && coreDone(r) === 5) perfect++;
      if (!(ds === today && !lg)) { run = ok ? run + 1 : 0; best = Math.max(best, run); }
      ds = add(ds, 1);
    }
    cur = run;
    return { cur: cur, best: best, perfect: perfect };
  }
  function tierOf(v) { return v == null ? null : v >= 85 ? 'Apex' : v >= 70 ? 'Gold' : v >= 50 ? 'Silver' : 'Bronze'; }
  function habitStreak(M, B, h) {
    /* consecutive scheduled occurrences done, counting back from selected/today */
    var n = 0, ds = B.today, guard = 0;
    while (ds >= B.start && guard++ < 800) {
      if (scheduled(h, ds)) {
        var r = M[ds];
        if (ds === B.today && !(r && r.logged && r[h.id] != null)) { ds = add(ds, -1); continue; }
        if (r && r[h.id] === true) n++; else break;
      }
      ds = add(ds, -1);
    }
    return n;
  }
  function weekQuota(M, wkStart, q, today) {
    var n = 0; for (var i = 0; i < 7; i++) { var ds = add(wkStart, i); if (ds > today) break; if (M[ds] && M[ds][q.id] === true) n++; }
    return n;
  }

  /* ---------- UI state ---------- */
  var ui = { view: 'today', day: null, filter: 'all', wk: 0, mo: 0, yr: 0, rateMode: 'month', habit: 'all', menu: false };
  if (location.hash === '#matrix') ui.view = 'weekly';
  if (/^#(weekly|monthly|yearly|today)$/.test(location.hash)) ui.view = location.hash.slice(1);
  var FILTERS = [['all', 'All'], ['core', 'Core 5'], ['sched', 'Scheduled'], ['quota', 'Weekly Quotas']];

  function srcBadge(B) {
    var T = window.AJWT, L = window.AJW_LIVE;
    if (!T) return '';
    if (!B.live) return T.pv('demo', 'DEMO · SAMPLE DATA');
    var feed = L && L.data;
    return (feed ? T.liveBadge(feed) : T.pv('unverified', 'LIVE FEED NOT LOADED')) + (previewCount() ? ' ' + T.pv('local', 'LOCAL PREVIEW · ' + previewCount() + ' day(s)') : '');
  }
  function srcNote(B) {
    if (B.live) {
      var pc = previewCount();
      return '<div class="wk-note" data-wk-note><span class="mono wk-note-tag">LIVE AJOS</span><span>Source: AJOS wellness log via the sanitized live feed. Check-marks you tap here are a <b>local preview in this browser only</b> (Undo available) — production saves from this site are <b>blocked</b> until an authenticated backend exists. To save for real, use <b>Copy for Grok Bot</b> or tell Grok Bot e.g. <b>“log today: workout, diet, supplements”</b>.' + (pc ? ' <button type="button" class="wk-link" data-wk-clear>Clear ' + pc + ' local preview day' + (pc > 1 ? 's' : '') + '</button>' : '') + '</span></div>';
    }
    return '<div class="wk-note" data-wk-note><span class="mono wk-note-tag">INVESTOR DEMO</span><span>Illustrative 90-day sample history. Check-marks are saved in this browser only.</span></div>';
  }

  /* ---------- ring helpers ---------- */
  function ringSvg(size, r, frac, cls, label, sub) {
    var c = 2 * Math.PI * r, cx = size / 2;
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="wk-ring ' + (cls || '') + '" role="img" aria-label="' + esc(label + (sub ? ' ' + sub : '')) + '"><circle cx="' + cx + '" cy="' + cx + '" r="' + r + '" class="wr-bg"/><circle cx="' + cx + '" cy="' + cx + '" r="' + r + '" class="wr-fg" stroke-dasharray="' + (c * Math.max(0, Math.min(1, frac || 0))).toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cx + ')"/>' +
      '<text x="' + cx + '" y="' + (cx + (sub ? -2 : 6)) + '" text-anchor="middle" class="wr-num">' + esc(label) + '</text>' + (sub ? '<text x="' + cx + '" y="' + (cx + 18) + '" text-anchor="middle" class="wr-sub">' + esc(sub) + '</text>' : '') + '</svg>';
  }

  /* ================= TODAY VIEW ================= */
  function weekStrip(M, B, sel) {
    var ws = monday(sel), h = '<div class="wk-week" role="group" aria-label="Week strip">';
    for (var i = 0; i < 7; i++) {
      var ds = add(ws, i), r = M[ds], n = coreDone(r), x = D(ds);
      var future = ds > B.today, before = ds < B.start;
      h += '<button type="button" class="wk-wd' + (ds === sel ? ' sel' : '') + (ds === B.today ? ' today' : '') + (future ? ' future' : '') + '" data-wk-day="' + ds + '"' + (future ? ' disabled' : '') + ' aria-pressed="' + (ds === sel) + '" aria-label="' + esc(fmtLong(ds)) + (n != null ? ', ' + n + ' of 5' : '') + '">' +
        '<span class="wk-wd-n">' + WD2[i] + '</span><span class="wk-wd-c" style="--p:' + (n == null ? 0 : n / 5) + '"><i>' + x.getUTCDate() + '</i></span>' +
        '<span class="wk-wd-dots" aria-hidden="true">' + (n == null ? (before && B.live ? '' : '') : n === 5 ? '★' : n + '/5') + '</span></button>';
    }
    return h + '</div>';
  }
  function habitCard(M, B, sel, h, kind) {
    var r = M[sel] || {}, on = r[h.id] === true, sched = scheduled(h, sel), future = sel > B.today;
    var st = habitStreak(M, B, h), unit = h.days ? (st === 1 ? 'Week' : 'Weeks') : (st === 1 ? 'Day' : 'Days');
    var status = !sched ? 'Not scheduled · ' + WDL[dow(sel)] : (on ? '1/1' : '0/1');
    return '<article class="wk-card' + (on ? ' on' : '') + (!sched ? ' off' : '') + '">' +
      '<span class="wk-ic">' + icon(h.id, 22) + '</span>' +
      '<div class="wk-card-b"><div class="wk-card-t">' + esc(h.name) + (kind === 'core' ? '' : ' <span class="wk-mini mono">' + (kind === 'sched' ? 'TUE · FRI' : '') + '</span>') + '</div><span class="wk-pill mono">' + esc(status) + '</span></div>' +
      '<span class="wk-streak mono" title="Current streak">🔥 ' + st + ' ' + unit + '</span>' +
      (!sched ? '<span class="wk-skip" aria-label="Not scheduled this day" title="Not scheduled">⊘</span>' :
        '<button type="button" class="wk-check" data-wk-toggle="' + h.id + '" data-wk-date="' + sel + '" aria-pressed="' + on + '"' + (future ? ' disabled' : '') + ' aria-label="' + esc(h.name) + ': ' + (on ? 'done' : 'not done') + '">' + CHECK + '</button>') +
      '</article>';
  }
  function quotaCard(M, B, sel, q) {
    var ws = monday(sel), n = weekQuota(M, ws, q, B.today), r = M[sel] || {}, on = r[q.id] === true, future = sel > B.today;
    var weeks = 0, w = ws, guard = 0;
    while (w >= monday(B.start) && guard++ < 120) { if (weekQuota(M, w, q, B.today) >= q.target) weeks++; else if (w !== ws) break; w = add(w, -7); }
    return '<article class="wk-card quota' + (on ? ' on' : '') + '">' +
      '<span class="wk-ic">' + icon(q.id, 22) + '</span>' +
      '<div class="wk-card-b"><div class="wk-card-t">' + esc(q.name) + ' <span class="wk-mini mono">WEEKLY</span></div><span class="wk-pill mono">' + n + '/' + q.target + ' this week</span><span class="wk-qbar" aria-hidden="true"><i style="width:' + Math.min(100, n / q.target * 100) + '%"></i></span></div>' +
      '<span class="wk-streak mono">🔥 ' + weeks + ' ' + (weeks === 1 ? 'Week' : 'Weeks') + '</span>' +
      '<button type="button" class="wk-check" data-wk-toggle="' + q.id + '" data-wk-date="' + sel + '" aria-pressed="' + on + '"' + (future ? ' disabled' : '') + ' aria-label="' + esc(q.name) + ' on ' + esc(fmtLong(sel)) + ': ' + (on ? 'done' : 'not done') + '">' + CHECK + '</button></article>';
  }
  function viewToday(M, B) {
    var sel = ui.day || B.today, r = M[sel], n = coreDone(r), isToday = sel === B.today;
    var h = '<div class="wk-top"><div class="wk-filterwrap"><button type="button" class="wk-filter" data-wk-menu aria-expanded="' + ui.menu + '" aria-haspopup="true">' + esc(FILTERS.filter(function (f) { return f[0] === ui.filter; })[0][1]) + ' <span aria-hidden="true">∨</span></button>' +
      (ui.menu ? '<div class="wk-menu" role="menu">' + FILTERS.map(function (f) { return '<button type="button" role="menuitemradio" aria-checked="' + (ui.filter === f[0]) + '" data-wk-filter="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<h1 class="wk-title">' + (isToday ? 'Today' : fmtMD(sel)) + '</h1><span class="wk-top-r mono">' + esc(fmtLong(sel).split(',')[0].slice(0, 3).toUpperCase()) + '</span></div>';
    h += '<div class="wk-step"><button type="button" class="wk-nav" data-wk-shift="-7" aria-label="Previous week">‹</button><span class="mono">' + fmtMD(monday(sel)) + ' ~ ' + fmtMD(add(monday(sel), 6)) + '</span><button type="button" class="wk-nav" data-wk-shift="7" aria-label="Next week"' + (monday(sel) >= monday(B.today) ? ' disabled' : '') + '>›</button>' + (isToday ? '' : '<button type="button" class="wk-link" data-wk-today>Back to today</button>') + '</div>';
    h += weekStrip(M, B, sel);
    h += '<div class="wk-dayprog">' + ringSvg(84, 34, (n || 0) / 5, 'sm', (n == null ? 0 : n) + '/5', 'CORE') +
      '<div><div class="wk-dayprog-t">' + (n == null ? (isToday ? 'No check-in yet' : 'Not logged') : n === 5 ? 'Perfect day · 5/5' : n + ' of 5 core KPIs done') + '</div><div class="wk-dayprog-s">Core 5 completion: <b>' + (n == null ? '—' : Math.round(n / 5 * 100) + '%') + '</b>' + (r && r.preview ? ' · <span class="wk-prev">local preview</span>' : '') + '</div>' +
      '<div class="wk-core-dots">' + CORE.map(function (c) { var on = r && r[c.id] === true; return '<span class="' + (on ? 'on' : '') + '" title="' + esc(c.short) + '">' + esc(c.short) + '</span>'; }).join('') + '</div></div></div>';
    h += '<div class="wk-cards">';
    if (ui.filter === 'all' || ui.filter === 'core') CORE.forEach(function (c) { h += habitCard(M, B, sel, c, 'core'); });
    if (ui.filter === 'all' || ui.filter === 'sched') SCHED.forEach(function (c) { h += habitCard(M, B, sel, c, 'sched'); });
    if (ui.filter === 'all' || ui.filter === 'quota') QUOTA.forEach(function (q) { h += quotaCard(M, B, sel, q); });
    h += '</div>';
    return h;
  }

  /* ================= MATRIX (Weekly / Monthly / Yearly) ================= */
  function rangeInfo(B) {
    var t = B.today, x;
    if (ui.view === 'weekly') { var ws = add(monday(t), 7 * ui.wk); return { from: ws, to: add(ws, 6), label: fmtMD(ws) + ' ~ ' + fmtMD(add(ws, 6)), cols: 7 }; }
    if (ui.view === 'monthly') { x = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1 + ui.mo, 1)); var y = x.getUTCFullYear(), m = x.getUTCMonth(); var f = S(x); return { from: f, to: S(new Date(Date.UTC(y, m, daysInMonth(y, m)))), label: MON[m] + ' ' + y, y: y, m: m }; }
    var yy = +t.slice(0, 4) + ui.yr; return { from: yy + '-01-01', to: yy + '-12-31', label: String(yy), y: yy };
  }
  function cellFor(M, B, ds, h) {
    if (ds > B.today) return '<span class="mx-c future" aria-hidden="true"></span>';
    if (!scheduled(h, ds)) return '<span class="mx-c skip" title="Not scheduled" aria-label="' + esc(h.name + ' ' + fmtMD(ds) + ': not scheduled') + '">⊘</span>';
    var r = M[ds], on = r && r[h.id] === true;
    return '<button type="button" class="mx-c' + (on ? ' on' : '') + (ds === B.today ? ' today' : '') + '" data-wk-toggle="' + h.id + '" data-wk-date="' + ds + '" aria-pressed="' + on + '" aria-label="' + esc(h.name + ' ' + fmtLong(ds) + ': ' + (on ? 'done' : 'not done')) + '">' + (on ? '✓' : '') + '</button>';
  }
  function matrixRows(M, B, R) {
    var h = '', list = [];
    if (ui.filter === 'all' || ui.filter === 'core') list = list.concat(CORE);
    if (ui.filter === 'all' || ui.filter === 'sched') list = list.concat(SCHED);
    if (ui.view === 'weekly') {
      h += '<div class="mx mx-week"><div class="mx-row mx-head"><span></span>' + WD1.map(function (w, i) { var ds = add(R.from, i); return '<span class="' + (ds === B.today ? 'today' : '') + '">' + w + '<small>' + D(ds).getUTCDate() + '</small></span>'; }).join('') + '</div>';
      list.forEach(function (hb) {
        h += '<div class="mx-row"><span class="mx-name"><i>' + icon(hb.id, 16) + '</i>' + esc(hb.name) + '</span>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return cellFor(M, B, add(R.from, i), hb); }).join('') + '</div>';
      });
      if (ui.filter === 'all' || ui.filter === 'quota') QUOTA.forEach(function (q) {
        var n = weekQuota(M, R.from, q, B.today);
        h += '<div class="mx-row mx-q"><span class="mx-name"><i>' + icon(q.id, 16) + '</i>' + esc(q.name) + '</span><span class="mx-qbar"><i style="width:' + Math.min(100, n / q.target * 100) + '%"></i><b class="mono">' + n + '/' + q.target + '</b></span></div>';
      });
      h += '</div>';
      return h;
    }
    if (ui.view === 'monthly') {
      var nd = daysInMonth(R.y, R.m);
      h += '<div class="mx-scroll"><div class="mx mx-month" style="--n:' + nd + '"><div class="mx-row mx-head"><span></span>';
      for (var i = 0; i < nd; i++) { var ds = add(R.from, i); h += '<span class="' + (ds === B.today ? 'today' : '') + '">' + WD1[dow(ds)] + '<small>' + (i + 1) + '</small></span>'; }
      h += '</div>';
      list.forEach(function (hb) {
        h += '<div class="mx-row"><span class="mx-name"><i>' + icon(hb.id, 16) + '</i>' + esc(hb.name) + '</span>';
        for (var j = 0; j < nd; j++) h += cellFor(M, B, add(R.from, j), hb);
        h += '</div>';
      });
      h += '</div></div>';
      if (ui.filter === 'all' || ui.filter === 'quota') {
        h += '<div class="mx mx-week" style="margin-top:14px">';
        QUOTA.forEach(function (q) {
          var w = monday(R.from), parts = '';
          while (w <= R.to) { var n = weekQuota(M, w, q, B.today); parts += '<span class="mx-qw" title="Week of ' + fmtMD(w) + '"><i style="height:' + Math.min(100, n / q.target * 100) + '%"></i><small class="mono">' + n + '/' + q.target + '</small></span>'; w = add(w, 7); }
          h += '<div class="mx-row mx-q"><span class="mx-name"><i>' + icon(q.id, 16) + '</i>' + esc(q.name) + '</span><span class="mx-qweeks">' + parts + '</span></div>';
        });
        h += '</div>';
      }
      return h;
    }
    /* yearly: 12 month cells per habit showing monthly completion % */
    h += '<div class="mx-scroll"><div class="mx mx-year" style="--n:12"><div class="mx-row mx-head"><span></span>' + MON.map(function (m, i) { return '<span class="' + (R.y + '-' + String(i + 1).padStart(2, '0') === B.today.slice(0, 7) ? 'today' : '') + '">' + m[0] + '</span>'; }).join('') + '</div>';
    list.forEach(function (hb) {
      h += '<div class="mx-row"><span class="mx-name"><i>' + icon(hb.id, 16) + '</i>' + esc(hb.name) + '</span>';
      for (var m2 = 0; m2 < 12; m2++) {
        var f = R.y + '-' + String(m2 + 1).padStart(2, '0') + '-01', to = R.y + '-' + String(m2 + 1).padStart(2, '0') + '-' + daysInMonth(R.y, m2);
        var L = loggedIn(M, f, to).filter(function (ds) { return scheduled(hb, ds); });
        var v = pct(L.filter(function (ds) { return M[ds][hb.id] === true; }).length, L.length);
        h += '<span class="mx-c yr' + (v == null ? ' empty' : '') + '" style="--p:' + (v == null ? 0 : v / 100) + '" title="' + MON[m2] + ' ' + R.y + ' · ' + fmtPct(v) + '">' + (v == null ? '' : v) + '</span>';
      }
      h += '</div>';
    });
    h += '</div></div>';
    if (ui.filter === 'all' || ui.filter === 'quota') {
      h += '<div class="mx mx-week" style="margin-top:14px">';
      QUOTA.forEach(function (q) {
        var parts = '';
        for (var m3 = 0; m3 < 12; m3++) {
          var f2 = R.y + '-' + String(m3 + 1).padStart(2, '0') + '-01', t2 = R.y + '-' + String(m3 + 1).padStart(2, '0') + '-' + daysInMonth(R.y, m3), tot = 0, wk = 0, w2 = monday(f2);
          while (w2 <= t2) { if (w2 <= B.today && add(w2, 6) >= B.start) { tot += weekQuota(M, w2, q, B.today); wk++; } w2 = add(w2, 7); }
          var v2 = wk ? Math.min(100, Math.round(tot / (wk * q.target) * 100)) : null;
          parts += '<span class="mx-qw" title="' + MON[m3] + '"><i style="height:' + (v2 || 0) + '%"></i><small class="mono">' + (v2 == null ? '—' : v2 + '%') + '</small></span>';
        }
        h += '<div class="mx-row mx-q"><span class="mx-name"><i>' + icon(q.id, 16) + '</i>' + esc(q.name) + '</span><span class="mx-qweeks">' + parts + '</span></div>';
      });
      h += '</div>';
    }
    return h;
  }

  /* ================= MONTH CALENDAR + DONUT + MOODS ================= */
  function calendarBlock(M, B, R) {
    var y = R.y, m = R.m, nd = daysInMonth(y, m), first = dow(R.from), h = '<div class="wk-cal"><div class="wk-cal-h">' + WD1.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="wk-cal-g">';
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var dd = 1; dd <= nd; dd++) {
      var ds = add(R.from, dd - 1), r = M[ds], n;
      if (ui.habit === 'all') n = coreDone(r); else n = r && r.logged && r[ui.habit] != null ? (r[ui.habit] ? 1 : 0) : null;
      var den = ui.habit === 'all' ? 5 : 1, frac = n == null ? 0 : n / den;
      var future = ds > B.today;
      h += '<button type="button" class="wk-cd' + (ds === B.today ? ' today' : '') + (future ? ' future' : '') + (n === den && n != null ? ' perfect' : '') + '" style="--p:' + frac + '" data-wk-pick="' + ds + '"' + (future ? ' disabled' : '') + ' aria-label="' + esc(fmtLong(ds) + (n == null ? ', not logged' : ', ' + n + '/' + den)) + '"><i>' + dd + '</i>' + (ds === B.today ? '<b class="wk-cd-dot" aria-hidden="true"></b>' : '') + '</button>';
    }
    return h + '</div></div>';
  }
  function moodsBlock(M, B) {
    var ws = monday(ui.day || B.today), h = '<div class="wk-moods"><div class="wk-sub-h"><span>Weekly Moods</span><span class="mono dim">' + fmtMD(ws) + ' ~ ' + fmtMD(add(ws, 6)) + '</span></div><div class="wk-mood-row">';
    var FACE = ['', '😞', '😕', '😐', '🙂', '😄'];
    for (var i = 0; i < 7; i++) {
      var ds = add(ws, i), r = M[ds], mv = !B.live && r && r.mood ? r.mood : 0;
      h += '<span class="wk-mood' + (mv ? ' has' : '') + (ds === B.today ? ' today' : '') + '"><i>' + (mv ? FACE[mv] : '') + '</i><small>' + WD1[i] + '</small></span>';
    }
    h += '</div>' + (B.live ? '<p class="wk-fine">Moods aren’t tracked in AJOS yet, so this strip stays empty in Live Mode.</p>' : '<p class="wk-fine">Sample moods (demo only).</p>') + '</div>';
    return h;
  }

  /* ================= RATES + GAMIFICATION ================= */
  function ratesBlock(M, B, title, RT) {
    return '<div class="wk-rates"><div class="wk-rates-top"><div><span class="mono wk-k">' + esc(title.toUpperCase()) + ' COMPLETION SUCCESS RATE</span><div class="wk-big">' + fmtPct(RT.overall) + '</div><span class="wk-fine">' + RT.logged + ' logged day' + (RT.logged === 1 ? '' : 's') + ' · ' + RT.checks + ' of ' + (5 * RT.logged) + ' core checks</span></div></div>' +
      '<div class="wk-bars">' + CORE.map(function (c) { var v = pct(RT[c.id], RT.logged); return '<div class="wk-bar"><span>' + esc(c.short) + '</span><span class="wk-bar-t"><i style="width:' + (v || 0) + '%"></i></span><b class="mono">' + fmtPct(v) + '</b></div>'; }).join('') + '</div></div>';
  }
  function gameBlock(M, B) {
    var st = streaks(M, B), r30 = rates(M, add(B.today, -29), B.today), tier = tierOf(r30.overall);
    var TIERS = ['Bronze', 'Silver', 'Gold', 'Apex'];
    return '<div class="wk-game">' +
      '<div class="wk-g"><span class="mono wk-k">CURRENT STREAK</span><b>' + st.cur + '<small> d</small></b><span class="wk-fine">days with ≥ 4/5</span></div>' +
      '<div class="wk-g"><span class="mono wk-k">BEST STREAK</span><b>' + st.best + '<small> d</small></b><span class="wk-fine">longest run</span></div>' +
      '<div class="wk-g"><span class="mono wk-k">PERFECT DAYS</span><b>' + st.perfect + '</b><span class="wk-badge' + (st.perfect ? ' lit' : '') + '">★ 5/5</span></div>' +
      '<div class="wk-g tier t-' + (tier || 'none').toLowerCase() + '"><span class="mono wk-k">DISCIPLINE TIER</span><b>' + (tier || '—') + '</b><span class="wk-fine">30-day rate ' + fmtPct(r30.overall) + '</span><span class="wk-tiers mono">' + TIERS.map(function (t) { return '<i class="' + (t === tier ? 'on' : '') + '">' + t + '</i>'; }).join('') + '</span></div>' +
      '</div>';
  }

  /* ================= PAGE ================= */
  function renderWellness() {
    var host = $('[data-wk-app]'); if (!host) return;
    var B = baseData(), M = merged(B);
    if (!ui.day || ui.day > B.today) ui.day = B.today;
    if (B.live && liveState !== 'ok') {
      host.innerHTML = '<div class="wk-top"><h1 class="wk-title">Today</h1></div><p class="dim">' + (liveState === 'err' ? 'The live AJOS feed could not be loaded, so no wellness data is shown.' : 'Loading live AJOS wellness log…') + '</p>';
      if (liveState === 'idle') fetchLive();
      return;
    }
    var V = [['today', 'Today'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']];
    var h = '<div class="wk-viewbar"><div class="wk-views" role="tablist" aria-label="Wellness views" data-wk-tablist>' + V.map(function (v) { var on = ui.view === v[0]; return '<button type="button" role="tab" class="wk-view" id="wkv-' + v[0] + '" data-wk-view="' + v[0] + '" aria-selected="' + on + '" aria-controls="wk-panel" tabindex="' + (on ? '0' : '-1') + '">' + v[1] + '</button>'; }).join('') + '</div>' + srcBadge(B) + '</div><div id="wk-panel" role="tabpanel" aria-labelledby="wkv-' + ui.view + '">';
    var R;
    if (ui.view === 'today') {
      h += viewToday(M, B);
      var sel = ui.day, n = coreDone(M[sel]);
      var RT = { logged: n == null ? 0 : 1, checks: n || 0, overall: n == null ? null : Math.round(n / 5 * 100) };
      CORE_IDS.forEach(function (k) { RT[k] = n == null ? 0 : (M[sel][k] === true ? 1 : 0); });
      h += ratesBlock(M, B, isSelToday(sel, B) ? 'Today' : fmtMD(sel), RT);
    } else {
      R = rangeInfo(B);
      var atNow = (ui.view === 'weekly' ? ui.wk : ui.view === 'monthly' ? ui.mo : ui.yr) >= 0;
      h += '<div class="wk-range">' + /* duplicate Weekly/Monthly/Yearly selector removed: the single view bar above is the only view switch */
        '<div class="wk-step"><button type="button" class="wk-nav" data-wk-range="-1" aria-label="Previous">‹</button><span class="mono">' + esc(R.label) + '</span><button type="button" class="wk-nav" data-wk-range="1" aria-label="Next"' + (atNow ? ' disabled' : '') + '>›</button></div>' +
        '<div class="wk-filterwrap"><button type="button" class="wk-filter" data-wk-menu aria-expanded="' + ui.menu + '">' + esc(FILTERS.filter(function (f) { return f[0] === ui.filter; })[0][1]) + ' <span aria-hidden="true">∨</span></button>' +
        (ui.menu ? '<div class="wk-menu right" role="menu">' + FILTERS.map(function (f) { return '<button type="button" role="menuitemradio" aria-checked="' + (ui.filter === f[0]) + '" data-wk-filter="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' : '') + '</div></div>';
      if (ui.view === 'monthly') {
        h += '<div class="wk-hpills" role="group" aria-label="Habit filter"><button type="button" data-wk-habit="all" aria-pressed="' + (ui.habit === 'all') + '">All</button>' + CORE.map(function (c) { return '<button type="button" data-wk-habit="' + c.id + '" aria-pressed="' + (ui.habit === c.id) + '">' + esc(c.short) + '</button>'; }).join('') + '</div>';
        h += '<div class="wk-cal-wrap"><div class="wk-cal-nav mono"><span>‹</span><b>' + (R.m + 1) + '/' + R.y + '</b><span>›</span></div>' + calendarBlock(M, B, R) + '</div>';
        var MR = rates(M, R.from, R.to), YR = rates(M, R.y + '-01-01', R.y + '-12-31'), useY = ui.rateMode === 'year', RV = useY ? YR : MR;
        h += '<div class="wk-donut"><button type="button" class="wk-donut-btn" data-wk-rateswitch aria-label="Switch between monthly and yearly rate">' + ringSvg(220, 92, (RV.overall || 0) / 100, 'lg', fmtPct(RV.overall), (useY ? 'YEARLY RATE' : 'MONTHLY RATE')) + '<span class="wk-swap" aria-hidden="true">⇄</span></button><p class="wk-fine">Tap the ring to switch Monthly ⇄ Yearly · ' + RV.logged + ' logged days</p></div>';
        h += moodsBlock(M, B);
      }
      if (ui.view === 'yearly') h += yearHeat(M, B, R);
      h += '<div class="wk-matrix" id="matrix">' + matrixRows(M, B, R) + '</div>';
      h += ratesBlock(M, B, ui.view, rates(M, R.from, R.to));
    }
    h += gameBlock(M, B);
    h += srcNote(B);
    h += '<section class="wk-protocol"><b>Low-Energy Mode:</b> on low-capacity days the streak is protected. Hitting the day’s minimum keeps it alive, and nothing here uses guilt language.</section></div>';
    var fv = d.activeElement && d.activeElement.getAttribute && d.activeElement.getAttribute('data-wk-view');
    var ft = d.activeElement && d.activeElement.getAttribute && d.activeElement.getAttribute('data-wk-toggle');
    var fd = d.activeElement && d.activeElement.getAttribute && d.activeElement.getAttribute('data-wk-date');
    host.innerHTML = h;
    /* keep keyboard focus stable across re-renders */
    var keep = fv ? $('[data-wk-view="' + fv + '"]', host) : ft ? $('[data-wk-toggle="' + ft + '"][data-wk-date="' + fd + '"]', host) : null;
    if (keep) keep.focus();
  }
  function isSelToday(sel, B) { return sel === B.today; }
  function yearHeat(M, B, R) {
    var jan1 = R.y + '-01-01', ws = monday(jan1), h = '<div class="wk-yh"><div class="wk-sub-h"><span>' + R.y + ' · 52-week completion heatmap</span><span class="mono dim">Core 5 per day</span></div><div class="wk-yh-scroll"><div class="wk-yh-g">';
    for (var w = 0; w < 53; w++) {
      for (var i = 0; i < 7; i++) {
        var ds = add(ws, 7 * w + i);
        if (ds.slice(0, 4) !== String(R.y)) { h += '<span class="yh-c out"></span>'; continue; }
        var n = coreDone(M[ds]);
        h += '<span class="yh-c' + (ds > B.today ? ' future' : '') + (ds === B.today ? ' today' : '') + '" data-l="' + (n == null ? 0 : n) + '" title="' + esc(fmtLong(ds) + (n == null ? ' · not logged' : ' · ' + n + '/5')) + '"></span>';
      }
    }
    h += '</div></div><div class="wk-yh-legend mono"><span>0/5</span>' + [0, 1, 2, 3, 4, 5].map(function (l) { return '<i data-l="' + l + '"></i>'; }).join('') + '<span>5/5</span></div></div>';
    return h;
  }

  /* ================= HOME COMPACT WIDGET ================= */
  function renderHome() {
    var host = $('[data-home-kpi]'); if (!host) return;
    var B = baseData();
    var tag = $('[data-hk-tag]'); if (tag) { tag.className = 'pv ' + (B.live ? 'pv-live' : 'pv-demo') + ' mono'; tag.innerHTML = '<span class="pv-ic" aria-hidden="true">' + (B.live ? '●' : '◇') + '</span>' + (B.live ? 'LIVE AJOS LOG · TAPS = LOCAL PREVIEW' : 'DEMO · SAMPLE'); }
    if (B.live && liveState !== 'ok') { host.innerHTML = '<p class="dim" style="font-size:13px">' + (liveState === 'err' ? 'Live wellness feed unavailable.' : 'Loading today’s check-marks…') + '</p>'; if (liveState === 'idle') fetchLive(); return; }
    var M = merged(B), r = M[B.today], n = coreDone(r), st = streaks(M, B), mo = rates(M, B.today.slice(0, 7) + '-01', B.today), r30 = rates(M, add(B.today, -29), B.today), tier = tierOf(r30.overall);
    var h = '<div class="hk-main">' + ringSvg(96, 40, (n || 0) / 5, 'sm', (n || 0) + '/5', 'TODAY') + '<div class="hk-list">' +
      CORE.map(function (c) { var on = r && r[c.id] === true; return '<a class="hk-item' + (on ? ' on' : '') + '" href="/wellness/"><span class="hk-box">' + (on ? '✓' : '') + '</span><span>' + esc(c.short) + '</span></a>'; }).join('') + '</div></div>';
    var ws = monday(B.today);
    h += '<div class="hk-strip" aria-label="This week">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { var ds = add(ws, i), k = coreDone(M[ds]); return '<span class="hk-d' + (ds === B.today ? ' today' : '') + '" style="--p:' + (k == null ? 0 : k / 5) + '" title="' + esc(fmtLong(ds)) + '"><i>' + WD1[i] + '</i><b>' + D(ds).getUTCDate() + '</b></span>'; }).join('') + '</div>';
    h += '<dl class="hk-stats"><div><dt>Month rate</dt><dd>' + fmtPct(mo.overall) + '</dd></div><div><dt>Streak</dt><dd>' + st.cur + ' d</dd></div><div><dt>Perfect days</dt><dd>' + st.perfect + '</dd></div><div><dt>Tier</dt><dd>' + (tier || '—') + '</dd></div></dl>';
    if (B.live) h += '<p class="hk-fine">' + (mo.logged ? '' : 'No days logged yet. ') + 'Log with Grok Bot: “log today: workout, diet, supplements”.</p>';
    host.innerHTML = h;
  }

  function render() { if (route === 'wellness') renderWellness(); else renderHome(); }

  /* ---------- events ---------- */
  d.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-wk-view]'))) { ui.view = b.getAttribute('data-wk-view'); ui.menu = false; render(); return; }
    if ((b = t.closest('[data-wk-menu]'))) { ui.menu = !ui.menu; render(); return; }
    if ((b = t.closest('[data-wk-filter]'))) { ui.filter = b.getAttribute('data-wk-filter'); ui.menu = false; render(); return; }
    if (ui.menu && !t.closest('.wk-filterwrap')) { ui.menu = false; render(); }
    if ((b = t.closest('[data-wk-day]'))) { ui.day = b.getAttribute('data-wk-day'); render(); return; }
    if ((b = t.closest('[data-wk-pick]'))) { ui.day = b.getAttribute('data-wk-pick'); ui.view = 'today'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if ((b = t.closest('[data-wk-today]'))) { ui.day = todayET(); render(); return; }
    if ((b = t.closest('[data-wk-shift]'))) { var nd = add(monday(ui.day || todayET()), +b.getAttribute('data-wk-shift') + dow(ui.day || todayET())); ui.day = nd > todayET() ? todayET() : nd; render(); return; }
    if ((b = t.closest('[data-wk-range]'))) { var k = +b.getAttribute('data-wk-range'); if (ui.view === 'weekly') ui.wk = Math.min(0, ui.wk + k); else if (ui.view === 'monthly') ui.mo = Math.min(0, ui.mo + k); else ui.yr = Math.min(0, ui.yr + k); render(); return; }
    if ((b = t.closest('[data-wk-rateswitch]'))) { ui.rateMode = ui.rateMode === 'month' ? 'year' : 'month'; render(); return; }
    if ((b = t.closest('[data-wk-habit]'))) { ui.habit = b.getAttribute('data-wk-habit'); render(); return; }
    if ((b = t.closest('[data-wk-clear]'))) { lsSet(pkey(), null); render(); return; }
    if ((b = t.closest('[data-wk-toggle]'))) {
      if (b.disabled) return;
      var id = b.getAttribute('data-wk-toggle'), ds = b.getAttribute('data-wk-date'), B = baseData(), M = merged(B);
      var P = preview(), cur = M[ds] && M[ds][id] === true;
      P[ds] = Object.assign({}, P[ds] || {});
      if (!P[ds]._seeded) { var base = B.days[ds] || {}; CORE_IDS.concat(['shot_test'], QUOTA.map(function (q) { return q.id; })).forEach(function (x) { if (P[ds][x] == null && base[x] != null) P[ds][x] = base[x] === true; }); P[ds]._seeded = true; }
      P[ds][id] = !cur;
      var before = preview(), after = P, nm = (CORE.concat(SCHED, QUOTA).filter(function (h) { return h.id === id; })[0] || { name: id }).name;
      var dayAfter = Object.assign({}, M[ds] || {}, after[ds]);
      var doneNames = CORE.filter(function (c) { return dayAfter[c.id] === true; }).map(function (c) { return c.short.toLowerCase(); });
      var copyText = 'log ' + (ds === todayET() ? 'today' : ds) + ': ' + (doneNames.length ? doneNames.join(', ') : 'nothing done yet');
      var apply = function () { lsSet(pkey(), after); render(); }, revert = function () { lsSet(pkey(), Object.keys(before).length ? before : null); render(); };
      if (window.AJWPersist) window.AJWPersist.commit({ kind: 'wellness', label: nm + ' ' + (cur ? 'unchecked' : 'checked') + ' for ' + fmtMD(ds), record: { date: ds, kpi: id, value: !cur }, apply: apply, revert: revert, copyText: copyText });
      else apply();
      return;
    }
  });
  d.addEventListener('ajw:mode', function () { if (mode() === 'live' && liveState !== 'ok') fetchLive(); render(); });
  window.addEventListener('storage', render);
  d.addEventListener('ajw:live', function () { setTimeout(render, 0); });
  if (mode() === 'live') fetchLive();
  render();
})();
